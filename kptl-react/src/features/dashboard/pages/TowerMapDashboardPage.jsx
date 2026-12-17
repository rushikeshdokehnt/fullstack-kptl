import { useEffect, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { GeoJSON, LayersControl, MapContainer, Marker, Polyline, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { apiClient } from "../../../api/apiClient";
import { Card } from "../../../components/common/Card/Card";
import { useProjectDropdown } from "../../projects/hooks/useProjects";

const STATUS_META = {
  BLOCKED: { label: "Blocked", base: "#dc2626", body: "#dc2626", arms: "#dc2626", badge: "!" },
  FOUNDATION_PENDING: { label: "Foundation Pending", base: "#f59e0b", body: "#9ca3af", arms: "#9ca3af", badge: "" },
  ERECTION_PENDING: { label: "Erection Pending", base: "#16a34a", body: "#f59e0b", arms: "#9ca3af", badge: "" },
  STRINGING_PENDING: { label: "Stringing Pending", base: "#16a34a", body: "#16a34a", arms: "#f59e0b", badge: "" },
  IN_PROGRESS: { label: "In Progress", base: "#2563eb", body: "#2563eb", arms: "#60a5fa", badge: "" },
  COMPLETED: { label: "Completed", base: "#16a34a", body: "#16a34a", arms: "#16a34a", badge: "✓" },
};

function getTowerIcon(status) {
  const meta = STATUS_META[status] || STATUS_META.FOUNDATION_PENDING;
  const badgeHtml = meta.badge
    ? `<circle cx="29" cy="7" r="6" fill="${meta.base}" stroke="#fff" stroke-width="1.5"/>
       <text x="29" y="10" text-anchor="middle" fill="#fff" font-size="8" font-weight="bold">${meta.badge}</text>`
    : "";

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="44" viewBox="0 0 36 44">
      <!-- Cross-arms (Stringing) -->
      <path d="M5 12 L31 12 M8 18 L28 18" stroke="${meta.arms}" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Lattice Body (Erection) -->
      <path d="M18 4 L12 32 M18 4 L24 32 M13 24 L23 24 M14 18 L22 24 M22 18 L14 24" stroke="${meta.body}" stroke-width="2" fill="none" stroke-linejoin="round"/>
      <!-- Base / Foundation -->
      <path d="M8 38 L12 32 L24 32 L28 38 Z" fill="${meta.base}" stroke="#1f2937" stroke-width="1"/>
      ${badgeHtml}
    </svg>
  `;

  return L.divIcon({
    html: svg,
    className: "kptl-tower-icon",
    iconSize: [36, 44],
    iconAnchor: [18, 40],
    popupAnchor: [0, -36],
  });
}

function FitBounds({ positions, focusCoords, boundaryGeoJson, boundaryKey }) {
  const map = useMap();
  const posKey = `${positions.length}:${positions[0]?.join(",") || ""}:${positions[positions.length - 1]?.join(",") || ""}`;
  useEffect(() => {
    if (boundaryGeoJson) {
      try {
        const bounds = L.geoJSON(boundaryGeoJson).getBounds();
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [30, 30] });
          return;
        }
      } catch {
        // Fallback to focusCoords/positions
      }
    }
    if (focusCoords) {
      map.setView(focusCoords, 11, { animate: true });
      return;
    }
    if (positions.length > 0) {
      map.fitBounds(positions, { padding: [40, 40], maxZoom: 14 });
    }
  }, [map, posKey, focusCoords, boundaryKey]);
  return null;
}

function ZoomWatcher({ onZoomChange }) {
  const map = useMapEvents({
    zoomend: () => onZoomChange(map.getZoom()),
  });
  useEffect(() => {
    onZoomChange(map.getZoom());
  }, [map, onZoomChange]);
  return null;
}

function getGangIcon() {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 26 26">
      <circle cx="13" cy="13" r="11" fill="#7c3aed" stroke="#ffffff" stroke-width="2"/>
      <text x="13" y="17" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="bold">G</text>
    </svg>
  `;
  return L.divIcon({
    html: svg,
    className: "",
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -13],
  });
}

export function TowerMapDashboardPage() {
  const [zoom, setZoom] = useState(6);
  const [gangs, setGangs] = useState([]);
  const [boundaryGeoJson, setBoundaryGeoJson] = useState(null);
  const [boundaryKey, setBoundaryKey] = useState(0);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [towers, setTowers] = useState([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [focusCoords, setFocusCoords] = useState(null);
  const [loading, setLoading] = useState(false);

  const { data: projectsRes } = useProjectDropdown();
  const projectOptions = projectsRes?.data || [];

  useEffect(() => {
    setLoading(true);
    const url = selectedProjectId
      ? `/dashboard/towers?projectId=${selectedProjectId}`
      : "/dashboard/towers";
    const gangUrl = selectedProjectId
      ? `/dashboard/gangs?projectId=${selectedProjectId}`
      : "/dashboard/gangs";
    apiClient
      .get(gangUrl)
      .then((res) => {
        const list = res?.data ?? [];
        setGangs(Array.isArray(list) ? list : []);
      })
      .catch(() => setGangs([]));
    apiClient
      .get(url)
      .then((res) => {
        const list = res?.data?.data ?? res?.data ?? [];
        setTowers(Array.isArray(list) ? list : []);
      })
      .catch(() => setTowers([]))
      .finally(() => setLoading(false));
  }, [selectedProjectId]);

  const filteredTowers = towers.filter((t) => {
    const matchesStatus = statusFilter === "ALL" || t.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (t.towerNumber || "").toLowerCase().includes(q) ||
      (t.towerName || "").toLowerCase().includes(q) ||
      (t.remarks || "").toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });
  const positions = filteredTowers.map((t) => [Number(t.latitude), Number(t.longitude)]);
  const center = positions[0] || [20.5937, 78.9629];

  const linesByProject = filteredTowers.reduce((acc, t) => {
    const pid = t.projectId || "default";
    if (!acc[pid]) acc[pid] = [];
    acc[pid].push([Number(t.latitude), Number(t.longitude)]);
    return acc;
  }, {});

  const handleLocationSearch = async (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      setFocusCoords(null);
      return;
    }
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=5&polygon_geojson=1&q=${encodeURIComponent(q)}`
      );
      const data = await res.json();
      const polyMatch = Array.isArray(data)
        ? data.find(
            (d) =>
              d.geojson?.type === "Polygon" || d.geojson?.type === "MultiPolygon"
          )
        : null;
      if (polyMatch?.geojson) {
        setBoundaryGeoJson(polyMatch.geojson);
        setBoundaryKey((k) => k + 1);
      } else {
        setBoundaryGeoJson(null);
      }
      if (Array.isArray(data) && data.length > 0) {
        setFocusCoords([Number(data[0].lat), Number(data[0].lon)]);
      }
    } catch {
      // Ignore geocoding errors and keep tower filter active
    }
  };

  return (
    <div className="stack-gap">
      <div className="page-header">
        <h1 className="page-header__title">Tower Map Dashboard</h1>
        <p className="page-header__subtitle">
          Visualize project-wise transmission lines and tower progress using custom status icons
        </p>
      </div>

      <Card
        title="Transmission Line Map"
        className="ui-card--fill"
        action={
          <form
            onSubmit={handleLocationSearch}
            style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "nowrap" }}
          >
            <select
              className="form-select table-filter-select"
              aria-label="Select project for map"
              value={selectedProjectId}
              onChange={(e) => {
                setSelectedProjectId(e.target.value);
                setFocusCoords(null);
              }}
            >
              <option value="">All Projects</option>
              {projectOptions.map((p) => (
                <option key={p.projectId} value={p.projectId}>
                  {p.projectName}
                </option>
              ))}
            </select>
            <input
              type="text"
              className="form-input"
              placeholder="Search city / location / tower..."
              aria-label="Search city, location, or tower"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (!e.target.value.trim()) setFocusCoords(null);
              }}
              style={{ minWidth: "220px" }}
            />
            <button
              type="submit"
              style={{
                padding: "8px 14px",
                borderRadius: "6px",
                border: "none",
                background: "#2563eb",
                color: "#fff",
                fontWeight: 600,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              Go
            </button>
          </form>
        }
      >
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px", fontSize: "12px", alignItems: "center" }}>
          <button
            type="button"
            onClick={() => setStatusFilter("ALL")}
            style={{
              padding: "4px 10px",
              borderRadius: "999px",
              border: "1px solid var(--border-color)",
              background: statusFilter === "ALL" ? "#1f2937" : "transparent",
              color: statusFilter === "ALL" ? "#fff" : "inherit",
              cursor: "pointer",
            }}
          >
            All ({towers.length})
          </button>
          {Object.entries(STATUS_META).map(([key, meta]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                padding: "4px 10px",
                borderRadius: "999px",
                border: "1px solid var(--border-color)",
                background: statusFilter === key ? meta.base : "transparent",
                color: statusFilter === key ? "#fff" : "inherit",
                cursor: "pointer",
              }}
            >
              <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: statusFilter === key ? "#fff" : meta.base }} />
              {meta.label}
            </button>
          ))}
        </div>

        {loading ? (
          <p>Loading towers...</p>
        ) : (
          <div style={{ height: "520px", width: "100%", borderRadius: "8px", overflow: "hidden" }}>
            <MapContainer center={center} zoom={positions.length ? 11 : 5} scrollWheelZoom={true} style={{ height: "100%", width: "100%" }}>
              <LayersControl position="topright">
                <LayersControl.BaseLayer checked name="Street Map">
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                </LayersControl.BaseLayer>
                <LayersControl.BaseLayer name="Satellite">
                  <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" />
                </LayersControl.BaseLayer>
              </LayersControl>

              <FitBounds
                positions={positions}
                focusCoords={focusCoords}
                boundaryGeoJson={boundaryGeoJson}
                boundaryKey={boundaryKey}
              />

              {boundaryGeoJson && (
                <GeoJSON
                  key={boundaryKey}
                  data={boundaryGeoJson}
                  style={{ color: "#6d28d9", weight: 2, fillColor: "#6d28d9", fillOpacity: 0.06 }}
                />
              )}

              {Object.entries(linesByProject).map(
                ([pid, pts]) =>
                  pts.length > 1 && (
                    <Polyline
                      key={pid}
                      positions={pts}
                      pathOptions={{ color: "#2563eb", weight: 3, dashArray: "6 4" }}
                    />
                  )
              )}

              <ZoomWatcher onZoomChange={setZoom} />
              {filteredTowers
                .filter((_, idx) => {
                  const step = zoom < 9 ? 20 : zoom < 11 ? 8 : zoom < 13 ? 3 : 1;
                  return idx % step === 0;
                })
                .map((t) => (
                  <Marker
                    key={t.towerId}
                    position={[Number(t.latitude), Number(t.longitude)]}
                    icon={getTowerIcon(t.status)}
                  >
                    <Popup>
                      <div style={{ fontSize: "12px" }}>
                        <strong>{t.towerNumber || t.towerName}</strong>
                        <div>Status: {STATUS_META[t.status]?.label || t.status}</div>
                        <div>Lat: {t.latitude}, Lng: {t.longitude}</div>
                        {t.remarks && <div>Remarks: {t.remarks}</div>}
                      </div>
                    </Popup>
                  </Marker>
                ))}
              {gangs.map((g) => (
                <Marker
                  key={`gang-${g.gangId}`}
                  position={[Number(g.latitude), Number(g.longitude)]}
                  icon={getGangIcon()}
                >
                  <Popup>
                    <div style={{ fontSize: "12px" }}>
                      <strong>Gang: {g.gangName}</strong>
                      <div>Vendor: {g.vendorName || "-"}</div>
                      <div>Status: {g.status || "-"}</div>
                      <div>Lat: {g.latitude}, Lng: {g.longitude}</div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        )}
      </Card>
    </div>
  );
}
