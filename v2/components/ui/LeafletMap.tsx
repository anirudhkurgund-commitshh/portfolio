"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

function createMarkerIcon(color: string): L.DivIcon {
  return L.divIcon({
    html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 32" width="22" height="30">
      <path fill="${color}" stroke="rgba(0,0,0,0.4)" stroke-width="1"
        d="M12 1C7.58 1 4 4.58 4 9c0 6.08 8 22 8 22s8-15.92 8-22c0-4.42-3.58-8-8-8z"/>
      <circle fill="rgba(0,0,0,0.3)" cx="12" cy="9" r="3"/>
      <circle fill="rgba(255,255,255,0.9)" cx="12" cy="9" r="2"/>
    </svg>`,
    className: "",
    iconSize: [22, 30],
    iconAnchor: [11, 30],
    popupAnchor: [0, -32],
  });
}

interface MapPin {
  lat: number;
  lng: number;
  label: string;
  note: string;
  type: "home" | "visited" | "future";
}

const PINS: MapPin[] = [
  { lat: 15.3647, lng: 75.1240, label: "Dharwad, Karnataka",   note: "Home city",                               type: "home"    },
  { lat: 12.9716, lng: 77.5946, label: "Bengaluru, Karnataka", note: "Tech hub — often here for work",          type: "visited" },
  { lat: 15.4909, lng: 73.8278, label: "Goa",                  note: "Favourite escape — beaches and open roads",type: "visited" },
  { lat: 19.0760, lng: 72.8777, label: "Mumbai, Maharashtra",  note: "City of ambition — want to explore more", type: "future"  },
];

const COLOR: Record<MapPin["type"], string> = {
  home:    "#6EE7D8",
  visited: "#A78BFA",
  future:  "#F2B880",
};

export default function LeafletMap() {
  useEffect(() => {
    // Fix default icon paths broken by webpack
    const proto = L.Icon.Default.prototype as L.Icon.Default & { _getIconUrl?: unknown };
    delete proto._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: "",
      iconUrl: "",
      shadowUrl: "",
    });
  }, []);

  return (
    <>
      {/* Dark map tile CSS overrides */}
      <style>{`
        .leaflet-container {
          background: #0d1522 !important;
          font-family: var(--font-sans, system-ui) !important;
        }
        .leaflet-popup-content-wrapper {
          background: #111827 !important;
          color: #E6ECF4 !important;
          border: 1px solid rgba(110,231,216,0.15) !important;
          border-radius: 2px !important;
          box-shadow: 0 4px 24px rgba(0,0,0,0.5) !important;
          padding: 0 !important;
        }
        .leaflet-popup-content {
          margin: 0 !important;
          padding: 0.75rem 1rem !important;
        }
        .leaflet-popup-tip {
          background: #111827 !important;
        }
        .leaflet-popup-close-button {
          color: rgba(230,236,244,0.4) !important;
          font-size: 16px !important;
          padding: 4px 6px !important;
        }
        .leaflet-popup-close-button:hover {
          color: #6EE7D8 !important;
        }
        .leaflet-control-zoom a {
          background: #111827 !important;
          color: rgba(230,236,244,0.6) !important;
          border-color: rgba(110,231,216,0.15) !important;
        }
        .leaflet-control-zoom a:hover {
          background: #1a2740 !important;
          color: #6EE7D8 !important;
        }
        .leaflet-control-attribution {
          background: rgba(13,21,34,0.8) !important;
          color: rgba(230,236,244,0.2) !important;
          font-size: 9px !important;
        }
        .leaflet-control-attribution a {
          color: rgba(110,231,216,0.4) !important;
        }
      `}</style>

      <MapContainer
        center={[15.5, 76.0]}
        zoom={6}
        style={{ height: "420px", width: "100%" }}
        scrollWheelZoom={false}
        dragging={true}
        touchZoom={true}
        doubleClickZoom={true}
        zoomControl={true}
      >
        {/* Dark CartoDB tiles */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          maxZoom={19}
        />

        {PINS.map((pin) => (
          <Marker
            key={pin.label}
            position={[pin.lat, pin.lng]}
            icon={createMarkerIcon(COLOR[pin.type])}
          >
            <Popup>
              <div>
                <p
                  style={{
                    fontFamily: "var(--font-sans, system-ui)",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    color: "#E6ECF4",
                    margin: "0 0 0.3rem",
                  }}
                >
                  {pin.label}
                </p>
                <p
                  style={{
                    fontFamily: "var(--font-sans, system-ui)",
                    fontSize: "0.75rem",
                    color: "rgba(230,236,244,0.55)",
                    margin: 0,
                    lineHeight: 1.5,
                  }}
                >
                  {pin.note}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </>
  );
}
