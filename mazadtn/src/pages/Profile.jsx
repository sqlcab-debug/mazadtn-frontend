import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, FileCheck, Bell, AlertCircle, Save, Loader2, X, Trophy, Mail, Gavel } from "lucide-react";
import MyBidsSection from "../components/profile/MyBidsSection";

const governorates = [
  "Tunis", "Ariana", "Ben Arous", "Manouba", "Nabeul", "Zaghouan", "Bizerte", "Béja",
  "Jendouba", "Le Kef", "Siliana", "Sousse", "Monastir", "Mahdia", "Sfax", "Kairouan",
  "Kasserine", "Sidi Bouzid", "Gabès", "Médenine", "Tataouine", "Gafsa", "Tozeur", "Kébili"
];

export default function Profile() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [profileData, setProfileData] = useState({});
  const [alertType, setAlertType] = useState("category");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [alertFrequency, setAlertFrequency] = useState("daily");
  const [loading, setLoading] = useState(true);

  const queryClient = useQueryClient();

  useEffect(() => {
    const loadUser = async () => {
      const userData = await base44.auth.me();
      setUser(userData);
      setLoading(false);
    };
    loadUser();
  }, []);

  const { data: userProfile } = useQuery({
    queryKey: ["userProfile", user?.email],
    queryFn: async () => {
      if (!user) return null;
      const profiles = await base44.entities.UserProfile.filter({ user_email: user.email });
      return profiles[0] || null;
    },
    enabled: !!user,
  });

  const { data: categories } = useQuery({
    queryKey: ["categories"],
    queryFn: () => base44.entities.Category.list(),
  });

  const { data: alerts } = useQuery({
    queryKey: ["alerts", user?.email],
    queryFn: async () => {
      if (!user) return [];
      return await base44.entities.Alert.filter({ user_email: user.email });
    },
    enabled: !!user,
  });

  const { data: payments } = useQuery({
    queryKey: ["payments", user?.email],
    queryFn: async () => {
      if (!user) return [];
      return await base44.entities.Payment.filter({ buyer_email: user.email });
    },
    enabled: !!user,
  });

  const { data: wonBids } = useQuery({
    queryKey: ["wonBids", user?.email],
    queryFn: async () => {
      if (!user) return [];
      return await base44.entities.Bid.filter({ bidder_email: user.email, status: "won" });
    },
    enabled: !!user,
  });

  const { data: wonLots } = useQuery({
    queryKey: ["wonLots", user?.email],
    queryFn: async () => {
      if (!wonBids || wonBids.length === 0) return [];
      const lotIds = wonBids.map(bid => bid.lot_id);
      const lots = await Promise.all(lotIds.map(id => base44.entities.Lot.read(id).catch(() => null)));
      return lots.filter(Boolean);
    },
    enabled: !!wonBids,
  });

  const { data: notifications } = useQuery({
    queryKey: ["notifications", user?.email],
    queryFn: async () => {
      if (!user) return [];
      return await base44.entities.Notification.filter({ user_email: user.email });
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (userProfile) {
      setProfileData(userProfile);
    }
  }, [userProfile]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data) => {
      if (userProfile?.id) {
        return await base44.entities.UserProfile.update(userProfile.id, data);
      } else {
        return await base44.entities.UserProfile.create({ user_email: user.email, ...data });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });

  const uploadDocumentMutation = useMutation({
    mutationFn: async ({ file, docType }) => {
      const fileUrl = await base44.integrations.Core.UploadFile({ file });
      const updateData = docType === "id" ? 
        { id_document_url: fileUrl.file_url } : 
        { address_proof_url: fileUrl.file_url };
      
      if (userProfile?.id) {
        await base44.entities.UserProfile.update(userProfile.id, updateData);
      } else {
        await base44.entities.UserProfile.create({ user_email: user.email, ...updateData });
      }
      queryClient.invalidateQueries({ queryKey: ["userProfile"] });
    },
  });

  const createAlertMutation = useMutation({
    mutationFn: async (alertData) => {
      return await base44.entities.Alert.create({
        user_email: user.email,
        ...alertData,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
      setSelectedCategory("");
    },
  });

  const deleteAlertMutation = useMutation({
    mutationFn: (alertId) => base44.entities.Alert.delete(alertId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["alerts"] });
    },
  });

  const handleFileUpload = (e, docType) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadDocumentMutation.mutate({ file, docType });
    }
  };

  const handleAddAlert = (type) => {
    if (type === "category" && !selectedCategory) return;
    
    const alertData = {
      type,
      frequency: alertFrequency,
      ...(type === "category" && { category_id: selectedCategory }),
      enabled: true,
    };
    createAlertMutation.mutate(alertData);
    setAlertFrequency("daily");
  };

  if (loading || !user) {
    return <div className="flex items-center justify-center min-h-screen">Chargement...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Mon Profil</h1>
        <p className="text-slate-600">Gérez vos informations personnelles et préférences</p>
      </div>

      <Tabs defaultValue="mybids" className="space-y-4">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="mybids">Enchères</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="won">Lots Gagnés</TabsTrigger>
          <TabsTrigger value="info">Informations</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="alerts">Alertes</TabsTrigger>
          <TabsTrigger value="invoices">Factures</TabsTrigger>
        </TabsList>

        {/* Mes Enchères */}
        <TabsContent value="mybids" className="space-y-4">
          <MyBidsSection user={user} />
        </TabsContent>

        {/* Notifications */}
        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="h-5 w-5" />
                Notifications Importantes
              </CardTitle>
              <CardDescription>Vos notifications de ventes, enchères et messages</CardDescription>
            </CardHeader>
            <CardContent>
              {notifications && notifications.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-4 border rounded-lg ${
                        notif.read ? "bg-slate-50" : "bg-blue-50 border-blue-200"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="font-medium text-sm">{notif.title}</p>
                            {!notif.read && (
                              <Badge className="bg-blue-600">Nouveau</Badge>
                            )}
                          </div>
                          <p className="text-sm text-slate-600">{notif.message}</p>
                          <p className="text-xs text-slate-500 mt-2">
                            {new Date(notif.created_date).toLocaleDateString('fr-FR', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                        {notif.type === "lot_won" && (
                          <Trophy className="h-5 w-5 text-amber-500 flex-shrink-0 ml-2" />
                        )}
                        {notif.type === "outbid" && (
                          <AlertCircle className="h-5 w-5 text-orange-500 flex-shrink-0 ml-2" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 text-center py-8">Aucune notification pour le moment</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Lots Gagnés */}
        <TabsContent value="won" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-500" />
                Mes Lots Gagnés
              </CardTitle>
              <CardDescription>Lots pour lesquels vous avez remporté l'enchère</CardDescription>
            </CardHeader>
            <CardContent>
              {wonLots && wonLots.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {wonLots.map((lot) => (
                    <div key={lot.id} className="border rounded-lg p-4 hover:bg-slate-50 transition">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-sm mb-1">{lot.title}</p>
                          <div className="flex flex-wrap gap-2 mb-2">
                            <Badge variant="outline">{lot.governorate}</Badge>
                            <Badge className="bg-amber-100 text-amber-800">Gagné</Badge>
                          </div>
                          <p className="text-xs text-slate-500">
                            Référence: {lot.reference || lot.id}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-lg">{lot.current_price} TND</p>
                          <p className="text-xs text-slate-500 mt-1">
                            {new Date(lot.created_date).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 text-center py-8">Vous n'avez pas encore gagné de lot</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Informations Personnelles */}
        <TabsContent value="info" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Informations Personnelles</CardTitle>
              <CardDescription>Mettez à jour votre adresse et vos coordonnées</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Nom complet</label>
                  <Input value={user.full_name} disabled className="mt-1" />
                </div>
                <div>
                  <label className="text-sm font-medium">Email</label>
                  <Input value={user.email} disabled className="mt-1" />
                </div>
                <div>
                  <label className="text-sm font-medium">Téléphone</label>
                  <Input
                    value={profileData.phone || ""}
                    onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                    placeholder="Votre téléphone"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">N° Fiscal</label>
                  <Input
                    value={profileData.tax_number || ""}
                    onChange={(e) => setProfileData({ ...profileData, tax_number: e.target.value })}
                    placeholder="Votre numéro fiscal"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Code postal</label>
                  <Input
                    value={profileData.postal_code || ""}
                    onChange={(e) => setProfileData({ ...profileData, postal_code: e.target.value })}
                    placeholder="Code postal"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Activité</label>
                  <Input
                    value={profileData.activity || ""}
                    onChange={(e) => setProfileData({ ...profileData, activity: e.target.value })}
                    placeholder="Votre activité principale"
                    className="mt-1"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium">Adresse Postale</label>
                <Textarea
                  value={profileData.address || ""}
                  onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                  placeholder="Votre adresse postale complète"
                  className="mt-1 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">Ville</label>
                  <Input
                    value={profileData.city || ""}
                    onChange={(e) => setProfileData({ ...profileData, city: e.target.value })}
                    placeholder="Ville"
                    className="mt-1"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Gouvernorat</label>
                  <Select value={profileData.governorate || ""} onValueChange={(value) => setProfileData({ ...profileData, governorate: value })}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Sélectionner un gouvernorat" />
                    </SelectTrigger>
                    <SelectContent>
                      {governorates.map((gov) => (
                        <SelectItem key={gov} value={gov}>{gov}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Button onClick={() => updateProfileMutation.mutate(profileData)} disabled={updateProfileMutation.isPending} className="w-full gap-2">
                {updateProfileMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Enregistrer les modifications
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Documents */}
        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Documents de Vérification</CardTitle>
              <CardDescription>Téléchargez vos documents d'identité et de domicile</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Justificatif d'Identité */}
              <div className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FileCheck className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="font-medium">Justificatif d'Identité</p>
                      <p className="text-xs text-slate-500">CIN, Passeport ou Permis de conduire</p>
                    </div>
                  </div>
                  {profileData.id_document_url && <Badge className="bg-green-100 text-green-800">Uploadé</Badge>}
                </div>
                <label className="cursor-pointer">
                  <div className="border-2 border-dashed rounded-lg p-4 text-center hover:bg-slate-50 transition">
                    <Upload className="h-6 w-6 mx-auto mb-2 text-slate-400" />
                    <p className="text-sm text-slate-600">Cliquez pour télécharger votre document</p>
                  </div>
                  <input type="file" onChange={(e) => handleFileUpload(e, "id")} hidden accept="image/*,.pdf" />
                </label>
              </div>

              {/* Justificatif de Domicile */}
              <div className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FileCheck className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="font-medium">Justificatif de Domicile</p>
                      <p className="text-xs text-slate-500">Facture d'électricité, eau ou internet</p>
                    </div>
                  </div>
                  {profileData.address_proof_url && <Badge className="bg-green-100 text-green-800">Uploadé</Badge>}
                </div>
                <label className="cursor-pointer">
                  <div className="border-2 border-dashed rounded-lg p-4 text-center hover:bg-slate-50 transition">
                    <Upload className="h-6 w-6 mx-auto mb-2 text-slate-400" />
                    <p className="text-sm text-slate-600">Cliquez pour télécharger votre document</p>
                  </div>
                  <input type="file" onChange={(e) => handleFileUpload(e, "address")} hidden accept="image/*,.pdf" />
                </label>
              </div>

              {profileData.documents_verified && (
                <Badge className="w-full justify-center bg-green-100 text-green-800 py-2">
                  œ“ Tous les documents sont vérifiés
                </Badge>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alertes */}
        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Mes Alertes</CardTitle>
              <CardDescription>Recevez des notifications pour les ventes et lots qui vous intéressent</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Ajouter une alerte */}
              <div className="border rounded-lg p-4">
                <p className="font-medium mb-4">Créer une nouvelle alerte</p>
                <div className="space-y-3">
                  <Select value={alertType} onValueChange={setAlertType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Type d'alerte" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="category">Alerte par catégorie</SelectItem>
                      <SelectItem value="lot">Alerte par lot spécifique</SelectItem>
                    </SelectContent>
                  </Select>

                  {alertType === "category" && (
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner une catégorie" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories?.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}

                  <Select value={alertFrequency} onValueChange={setAlertFrequency}>
                    <SelectTrigger>
                      <SelectValue placeholder="Fréquence d'envoi" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="daily">Quotidienne</SelectItem>
                      <SelectItem value="weekly">Hebdomadaire</SelectItem>
                      <SelectItem value="monthly">Mensuelle</SelectItem>
                    </SelectContent>
                  </Select>

                  <Button onClick={() => handleAddAlert(alertType)} className="w-full gap-2">
                    <Bell className="h-4 w-4" />
                    Ajouter l'alerte
                  </Button>
                </div>
              </div>

              {/* Liste des alertes */}
              <div>
                <p className="font-medium mb-3">Vos alertes actives</p>
                <div className="space-y-2">
                  {alerts && alerts.length > 0 ? (
                    alerts.map((alert) => (
                      <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-2">
                          <Bell className="h-4 w-4 text-blue-600" />
                          <div>
                            <p className="text-sm font-medium">
                              {alert.type === "category" ? `Catégorie: ${categories?.find(c => c.id === alert.category_id)?.name}` : "Lot spécifique"}
                            </p>
                            <p className="text-xs text-slate-500">
                              Fréquence: {alert.frequency === 'daily' ? 'Quotidienne' : alert.frequency === 'weekly' ? 'Hebdomadaire' : 'Mensuelle'}
                              {alert.alert_on_price && alert.target_price ? ` €¢ Prix cible: ${alert.target_price} TND` : ""}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteAlertMutation.mutate(alert.id)}
                          disabled={deleteAlertMutation.isPending}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500 text-center py-4">Aucune alerte créée</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Factures */}
        <TabsContent value="invoices" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Mes Factures d'Achat</CardTitle>
              <CardDescription>Historique de vos achats et paiements</CardDescription>
            </CardHeader>
            <CardContent>
              {payments && payments.length > 0 ? (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {payments.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium text-sm">{payment.lot_id}</p>
                        <p className="text-xs text-slate-500">{new Date(payment.created_date).toLocaleDateString('fr-FR')}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{payment.total_amount} TND</p>
                        <Badge variant={payment.status === 'paid' ? 'default' : 'outline'}>
                          {payment.status === 'paid' ? 'Payée' : payment.status === 'pending' ? 'En attente' : 'Remboursée'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 text-center py-8">Aucune facture pour le moment</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}