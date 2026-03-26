import { createClientFromRequest } from 'npm:@base44/sdk@0.8.20';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);

        // This function can be called by automation (no user auth needed) - use service role
        const now = new Date();
        const todayStr = now.toISOString().slice(0, 10); // YYYY-MM-DD

        // Fetch all enabled alerts
        const alerts = await base44.asServiceRole.entities.Alert.filter({ enabled: true });
        if (!alerts || alerts.length === 0) {
            return Response.json({ message: 'No active alerts found', sent: 0 });
        }

        // Fetch all active lots
        const lots = await base44.asServiceRole.entities.Lot.filter({ status: 'active' });

        // Fetch all categories
        const categories = await base44.asServiceRole.entities.Category.list();
        const categoryMap = {};
        categories.forEach(c => { categoryMap[c.id] = c; });

        // Group alerts by user email to send one consolidated email per user
        const alertsByUser = {};
        alerts.forEach(alert => {
            if (!alertsByUser[alert.user_email]) {
                alertsByUser[alert.user_email] = [];
            }
            alertsByUser[alert.user_email].push(alert);
        });

        let sentCount = 0;

        for (const [userEmail, userAlerts] of Object.entries(alertsByUser)) {
            // Filter alerts by frequency (only send daily alerts today, weekly on Mondays, monthly on 1st)
            const dayOfWeek = now.getDay(); // 0=Sunday, 1=Monday
            const dayOfMonth = now.getDate();

            const matchingAlerts = userAlerts.filter(alert => {
                if (alert.frequency === 'daily') return true;
                if (alert.frequency === 'weekly') return dayOfWeek === 1; // Monday
                if (alert.frequency === 'monthly') return dayOfMonth === 1;
                return true;
            });

            if (matchingAlerts.length === 0) continue;

            // For each alert, find matching lots
            const alertSections = [];

            for (const alert of matchingAlerts) {
                let matchingLots = [];

                if (alert.type === 'category' && alert.category_id) {
                    matchingLots = lots.filter(l => l.category_id === alert.category_id);
                    // Filter by target price if set
                    if (alert.alert_on_price && alert.target_price) {
                        matchingLots = matchingLots.filter(l => (l.current_price || l.starting_price || 0) <= alert.target_price);
                    }
                    // Filter ending soon (within 24h)
                    if (alert.alert_on_ending) {
                        const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
                        matchingLots = matchingLots.filter(l => new Date(l.end_date) <= in24h);
                    }
                } else if (alert.type === 'lot' && alert.lot_id) {
                    matchingLots = lots.filter(l => l.id === alert.lot_id);
                }

                if (matchingLots.length === 0) continue;

                const catName = alert.category_id ? (categoryMap[alert.category_id]?.name || 'Catégorie') : '';
                const lotsHtml = matchingLots.slice(0, 10).map(lot => {
                    const price = lot.current_price || lot.starting_price || 0;
                    const endDate = new Date(lot.end_date).toLocaleDateString('fr-TN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
                    return `
                        <tr>
                            <td style="padding:10px;border-bottom:1px solid #f1f5f9;">
                                <strong style="color:#1e3a5f;">${lot.title}</strong><br/>
                                <span style="color:#64748b;font-size:12px;">${lot.governorate || ''}${lot.city ? ' - ' + lot.city : ''}</span>
                            </td>
                            <td style="padding:10px;border-bottom:1px solid #f1f5f9;text-align:right;">
                                <strong style="color:#1d4ed8;">${price.toLocaleString('fr-TN')} TND</strong><br/>
                                <span style="color:#64748b;font-size:12px;">Fin: ${endDate}</span>
                            </td>
                        </tr>`;
                }).join('');

                alertSections.push({
                    title: alert.type === 'category' ? `Catégorie : ${catName}` : `Suivi de lot`,
                    lotsHtml,
                    count: matchingLots.length,
                });
            }

            if (alertSections.length === 0) continue;

            // Build email body
            const sectionsHtml = alertSections.map(s => `
                <div style="margin-bottom:24px;">
                    <h3 style="color:#1e3a5f;margin:0 0 12px 0;font-size:16px;border-left:4px solid #1d4ed8;padding-left:10px;">
                        ${s.title} <span style="font-size:12px;font-weight:normal;color:#64748b;">(${s.count} lot${s.count > 1 ? 's' : ''} actif${s.count > 1 ? 's' : ''})</span>
                    </h3>
                    <table style="width:100%;border-collapse:collapse;background:#f8fafc;border-radius:8px;overflow:hidden;">
                        ${s.lotsHtml}
                    </table>
                </div>
            `).join('');

            const emailBody = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:Arial,sans-serif;background:#f1f5f9;margin:0;padding:20px;">
    <div style="max-width:600px;margin:0 auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
        <div style="background:linear-gradient(135deg,#1e3a5f,#1d4ed8);padding:32px;text-align:center;">
            <h1 style="color:white;margin:0;font-size:24px;">ðŸ”” Vos Alertes MazadTN</h1>
            <p style="color:#bfdbfe;margin:8px 0 0 0;font-size:14px;">${todayStr}</p>
        </div>
        <div style="padding:28px;">
            <p style="color:#475569;margin:0 0 24px 0;">Bonjour,<br/><br/>
            Voici les lots actifs correspondant Ã  vos alertes :</p>
            ${sectionsHtml}
            <div style="text-align:center;margin-top:28px;">
                <a href="https://mazadtn.base44.app/Catalogue" 
                   style="background:#1d4ed8;color:white;padding:14px 32px;border-radius:10px;text-decoration:none;font-weight:bold;display:inline-block;">
                    Voir tous les lots †’
                </a>
            </div>
        </div>
        <div style="background:#f8fafc;padding:16px;text-align:center;border-top:1px solid #e2e8f0;">
            <p style="color:#94a3b8;font-size:12px;margin:0;">
                Vous recevez cet email car vous avez configuré des alertes sur MazadTN.<br/>
                Pour gérer vos alertes, rendez-vous dans <a href="https://mazadtn.base44.app/Profile" style="color:#1d4ed8;">Mon Profil †’ Alertes</a>.
            </p>
        </div>
    </div>
</body>
</html>`;

            await base44.asServiceRole.integrations.Core.SendEmail({
                to: userEmail,
                subject: `ðŸ”” MazadTN €” Vos alertes du ${todayStr}`,
                body: emailBody,
            });

            sentCount++;
        }

        return Response.json({ message: `Alert emails sent`, sent: sentCount, total_alerts: alerts.length });

    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});