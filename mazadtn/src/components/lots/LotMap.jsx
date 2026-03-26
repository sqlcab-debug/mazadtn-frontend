import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { MapPin } from "lucide-react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix default marker icon issue with webpack/vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Governorate center coordinates (Tunisia)
const GOVERNORATE_COORDS = {
  "Tunis":       [36.8190, 10.1657],
  "Ariana":      [36.8665, 10.1647],
  "Ben Arous":   [36.7533, 10.2282],
  "Manouba":     [36.8100, 10.0978],
  "Nabeul":      [36.4513, 10.7357],
  "Zaghouan":    [36.4021, 10.1430],
  "Bizerte":     [37.2746, 9.8739],
  "Béja":        [36.7333, 9.1833],
  "Jendouba":    [36.5011, 8.7803],
  "Le Kef":      [36.1827, 8.7149],
  "Siliana":     [36.0844, 9.3697],
  "Sousse":      [35.8254, 10.6360],
  "Monastir":    [35.7643, 10.8113],
  "Mahdia":      [35.5047, 11.0622],
  "Sfax":        [34.7406, 10.7603],
  "Kairouan":    [35.6781, 10.0963],
  "Kasserine":   [35.1676, 8.8366],
  "Sidi Bouzid": [35.0382, 9.4858],
  "Gabès":       [33.8881, 10.0975],
  "Médenine":    [33.3549, 10.5055],
  "Tataouine":   [32.9295, 10.4517],
  "Gafsa":       [34.4250, 8.7840],
  "Tozeur":      [33.9197, 8.1335],
  "Kébili":      [33.7050, 8.9700],
};

function RecenterMap({ position, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.setView(position, zoom, { animate: false });
  }, [position, zoom, map]);
  return null;
}

export default function LotMap({ lot }) {
  const governorate = lot?.governorate;
  const city = lot?.city;
  const [coords, setCoords] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (city) {
      // Geocode the city using Nominatim
      setLoading(true);
      const query = `${city}, Tunisie`;
      fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=1`)
        .then(r => r.json())
        .then(data => {
          if (data && data.length > 0) {
            setCoords([parseFloat(data[0].lat), parseFloat(data[0].lon)]);
          } else {
            // Fallback to governorate coords
            setCoords(governorate ? GOVERNORATE_COORDS[governorate] : null);
          }
        })
        .catch(() => {
          setCoords(governorate ? GOVERNORATE_COORDS[governorate] : null);
        })
        .finally(() => setLoading(false));
    } else if (governorate) {
      setCoords(GOVERNORATE_COORDS[governorate] || null);
    }
  }, [city, governorate]);

  if (!coords && !loading) return null;
  if (loading || !coords) return (
    <div className="mb-6">
      <h3 className="font-semibold text-sm text-slate-900 mb-3 flex items-center gap-2">
        <MapPin className="w-4 h-4 text-slate-400" /> Localisation du lot
      </h3>
      <div className="rounded-2xl bg-slate-100 animate-pulse border border-slate-200" style={{ height: 260 }} />
    </div>
  );

  const label = [city, governorate].filter(Boolean).join(", ");

  return (
    <div className="mb-6">
      <h3 className="font-semibold text-sm text-slate-900 mb-3 flex items-center gap-2">
        <MapPin className="w-4 h-4 text-slate-400" /> Localisation du lot
      </h3>
      <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm" style={{ height: 260 }}>
        <MapContainer
          center={coords}
          zoom={city ? 13 : 9}
          scrollWheelZoom={false}
          style={{ height: "100%", width: "100%" }}
          attributionControl={false}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <RecenterMap position={coords} zoom={city ? 13 : 9} />
          <Marker position={coords}>
            <Popup>
              <div className="text-sm font-medium text-slate-800">{label}</div>
              {lot.seller_name && <div className="text-xs text-slate-500 mt-0.5">Vendeur : {lot.seller_name}</div>}
            </Popup>
          </Marker>
        </MapContainer>
      </div>
      <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-1">
        <MapPin className="w-3 h-3" /> {label}
      </p>
    </div>
  );
}