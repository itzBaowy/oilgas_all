import { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, LayersControl } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { X } from "lucide-react";
import { useTheme } from "next-themes";
import { worldBounds, TILES, BASE_MAPS } from "./components/tileConfig";
import { createDivIcon, pickerIcon } from "./components/markerIcons";
import RecenterControl from "./components/RecenterControl";
import LocationPicker from "./components/LocationPicker";

const OffshoreTacticalMap = ({
  assets = [],
  onLocationSelect,
  center = [12, 107],
  zoom = 6,
  className = "",
  style: customStyle,
  interactive = true,
}) => {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const tile = isDark ? TILES.dark : TILES.light;

  const [pickerPos, setPickerPos] = useState(null);

  const handleClear = () => {
    setPickerPos(null);
    onLocationSelect?.(null);
  };

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", ...customStyle }}>
      <MapContainer
        center={center}
        zoom={zoom}
        className={className}
        style={{ width: "100%", height: "100%", background: tile.bg }}
        zoomControl={interactive}
        minZoom={2}
        maxZoom={18}
        maxBounds={worldBounds}
        maxBoundsViscosity={1.0}
        dragging={interactive}
        scrollWheelZoom={interactive}
        doubleClickZoom={interactive}
        touchZoom={interactive}
      >
        {interactive ? (
          <LayersControl position="topright" collapsed={true}>
            {BASE_MAPS.map((t) => (
              <LayersControl.BaseLayer key={t.label} name={t.label} checked={!!t.isDefault}>
                <TileLayer
                  url={t.url}
                  attribution={t.attr}
                  {...(t.subdomains ? { subdomains: t.subdomains } : {})}
                  maxZoom={t.maxZoom}
                  noWrap={true}
                />
              </LayersControl.BaseLayer>
            ))}
          </LayersControl>
        ) : (
          <TileLayer url={tile.url} attribution={tile.attr} noWrap={true} />
        )}
        {interactive && <RecenterControl />}

        {onLocationSelect && interactive && (
          <LocationPicker
            onLocationSelect={onLocationSelect}
            setPickerPos={setPickerPos}
          />
        )}

        {pickerPos && (
          <Marker position={[pickerPos.lat, pickerPos.lng]} icon={pickerIcon}>
            <Popup>
              <div style={{ fontFamily: "monospace", fontSize: 12 }}>
                <strong>Selected Location</strong>
                <br />
                Lat: {pickerPos.lat.toFixed(5)}
                <br />
                Lng: {pickerPos.lng.toFixed(5)}
              </div>
            </Popup>
          </Marker>
        )}

        {assets.map((asset) => (
          <Marker
            key={asset.id}
            position={[asset.coordinate.lat, asset.coordinate.lng]}
            icon={createDivIcon(asset.type, isDark, asset.status)}
          >
            <Popup>
              <div style={{ fontFamily: "Lexend, sans-serif", fontSize: 12, minWidth: 140 }}>
                <strong style={{ fontSize: 13 }}>{asset.name}</strong>
                <br />
                <span style={{ color: "#999", textTransform: "uppercase", fontSize: 10 }}>
                  {asset.type}
                </span>
                {asset.status && (
                  <>
                    <br />
                    <span style={{ fontSize: 11 }}>Status: {asset.status}</span>
                  </>
                )}
                <br />
                <span style={{ fontFamily: "monospace", fontSize: 10, color: "#777" }}>
                  {asset.coordinate.lat.toFixed(4)}, {asset.coordinate.lng.toFixed(4)}
                </span>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {pickerPos && onLocationSelect && (
        <button
          type="button"
          onClick={handleClear}
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            zIndex: 1000,
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "6px 12px",
            background: "#1e293b",
            color: "#f8fafc",
            border: "1px solid #334155",
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 500,
            cursor: "pointer",
            boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
          }}
        >
          <X size={14} />
          Clear
        </button>
      )}
    </div>
  );
};

export default OffshoreTacticalMap;
