import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { GeoJSON, LayersControl, MapContainer, Marker, Polyline, Popup, TileLayer, useMap, useMapEvents } from "react-leaflet";
import { apiClient } from "../../../api/apiClient";
import { Card } from "../../../components/common/Card/Card";
import { useProjectDropdown } from "../../projects/hooks/useProjects";
import { useSectionDropdown } from "../../sections/hooks/useSections";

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

function ZoomWatcher({ onZoomChange, isFullscreen }) {
  const map = useMapEvents({
    zoomend: () => onZoomChange(map.getZoom()),
  });
  useEffect(() => {
    onZoomChange(map.getZoom());
  }, [map, onZoomChange]);
  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 120);
    return () => clearTimeout(timer);
  }, [map, isFullscreen]);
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
  const [summary, setSummary] = useState(null);
  const [selectedSectionId, setSelectedSectionId] = useState("");
  const [progressData, setProgressData] = useState(null);
  const [cardModal, setCardModal] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const mapWrapRef = useRef(null);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const toggleFullscreen = () => {
    setIsFullscreen((v) => !v);
  };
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
  const { data: sectionDropdownRes } = useSectionDropdown(selectedProjectId || undefined);
  const sectionOptions = sectionDropdownRes?.data || [];

  useEffect(() => {
    setLoading(true);
    const url = selectedProjectId
      ? `/dashboard/towers?projectId=${selectedProjectId}`
      : "/dashboard/towers";
    const gangUrl = selectedProjectId
      ? `/dashboard/gangs?projectId=${selectedProjectId}`
      : "/dashboard/gangs";
    const summaryUrl = selectedProjectId
      ? `/dashboard/summary?projectId=${selectedProjectId}`
      : "/dashboard/summary";
    const progParams = new URLSearchParams();
    if (selectedProjectId) progParams.set("projectId", selectedProjectId);
    if (selectedSectionId) progParams.set("sectionId", selectedSectionId);
    const progQs = progParams.toString();
    apiClient
      .get(`/dashboard/progress${progQs ? `?${progQs}` : ""}`)
      .then((res) => setProgressData(res?.data || null))
      .catch(() => setProgressData(null));
    apiClient
      .get(summaryUrl)
      .then((res) => setSummary(res?.data || null))
      .catch(() => setSummary(null));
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
  }, [selectedProjectId, selectedSectionId]);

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
      <div className="page-header" style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
        <div>
          <h1 className="page-header__title">Tower Map &amp; Project Lifecycle</h1>
          <p className="page-header__subtitle">
            Track Survey, ROW Clearance, Access, Material Readiness, and Execution across towers
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <select
            className="form-select"
            style={{ width: "auto", minWidth: "170px" }}
            value={selectedProjectId}
            onChange={(e) => {
              setSelectedProjectId(e.target.value);
              setSelectedSectionId("");
            }}
          >
            <option value="">All Projects</option>
            {projectOptions.map((p) => (
              <option key={p.projectId} value={p.projectId}>
                {p.projectName}
              </option>
            ))}
          </select>
          <select
            className="form-select"
            style={{ width: "auto", minWidth: "170px" }}
            value={selectedSectionId}
            disabled={!selectedProjectId}
            onChange={(e) => setSelectedSectionId(e.target.value)}
          >
            <option value="">
              {selectedProjectId ? "All Sections" : "Select Project for Sections"}
            </option>
            {sectionOptions.map((s) => (
              <option key={s.sectionId} value={s.sectionId}>
                {s.sectionName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* EPC Lifecycle Stepper */}
      {!isFullscreen && (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
          gap: "8px",
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "10px",
          padding: "12px",
        }}
      >
        {[
          {
            step: "1. Projects",
            count: `${summary?.totalProjects ?? projectOptions.length} Total`,
            sub: `${summary?.activeProjects ?? 0} Active • ${summary?.completedProjects ?? 0} Done • ${summary?.pendingProjects ?? 0} Pending`,
          },
          {
            step: "2. Survey",
            count: `${summary?.surveyDone ?? 0} / ${summary?.totalTowers ?? towers.length}`,
            sub: "Survey Done",
          },
          {
            step: "3. ROW Clearance",
            count: `${summary?.rowClear ?? 0} / ${summary?.totalTowers ?? towers.length}`,
            sub: "Clear",
          },
          {
            step: "4. Access",
            count: `${summary?.accessClear ?? 0} / ${summary?.totalTowers ?? towers.length}`,
            sub: "Accessible",
          },
          {
            step: "5. Material",
            count: `${summary?.materialAvail ?? 0} / ${summary?.totalTowers ?? towers.length}`,
            sub: "Available",
          },
          {
            step: "6. Plan & Gangs",
            count: `${summary?.allocatedGangs ?? 0} / ${gangs.length}`,
            sub: "Allocated / Total",
          },
          {
            step: "7. Execution",
            count: `${towers.filter((t) => t.status === "COMPLETED").length} Done`,
            sub: `${towers.filter((t) => t.status === "IN_PROGRESS").length} In Prog • ${towers.filter((t) => t.status === "BLOCKED").length} Blocked`,
          },
        ].map((item) => (
          <div
            key={item.step}
            style={{
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "8px",
              padding: "8px 10px",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "11px", fontWeight: 700, color: "#6d28d9" }}>{item.step}</div>
            <div style={{ fontSize: "13px", fontWeight: 600, color: "#1e293b", marginTop: "2px" }}>
              {item.count}
            </div>
            <div style={{ fontSize: "10px", color: "#64748b", marginTop: "2px" }}>
              {item.sub}
            </div>
          </div>
        ))}
      </div>
      )}

      {/* Progress % Breakdown (Overall / Project / Section) */}
      {!isFullscreen && (
      <div
        style={{
          background: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "10px",
          padding: "12px 16px",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
          <div style={{ fontSize: "13px", fontWeight: 700, color: "#1e293b" }}>
            Progress Breakdown ({progressData?.towerCount ?? 0} Towers)
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "10px" }}>
          {[
            { label: "Overall", pct: progressData?.overallPct ?? 0, color: "#6d28d9" },
            { label: "Foundation", pct: progressData?.foundationPct ?? 0, color: "#2563eb" },
            { label: "Erection", pct: progressData?.erectionPct ?? 0, color: "#059669" },
            { label: "Stringing", pct: progressData?.stringingPct ?? 0, color: "#d97706" },
          ].map((bar) => (
            <div
              key={bar.label}
              onClick={() => {
                const list =
                  bar.label === "Foundation"
                    ? towers.filter((t) => t.status !== "FOUNDATION_PENDING" && t.status !== "BLOCKED")
                    : bar.label === "Erection"
                      ? towers.filter((t) => t.status === "STRINGING_PENDING" || t.status === "COMPLETED")
                      : bar.label === "Stringing"
                        ? towers.filter((t) => t.status === "COMPLETED")
                        : towers;
                setCardModal({
                  title: `${bar.label} (${bar.pct}% — ${list.length} / ${towers.length} Towers)`,
                  items: list,
                });
              }}
              style={{
                background: "#f8fafc",
                padding: "8px 10px",
                borderRadius: "8px",
                border: "1px solid #e2e8f0",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", fontWeight: 600, marginBottom: "4px" }}>
                <span>{bar.label}</span>
                <span>{bar.pct}%</span>
              </div>
              <div style={{ width: "100%", height: "6px", background: "#e2e8f0", borderRadius: "999px", overflow: "hidden" }}>
                <div style={{ width: `${bar.pct}%`, height: "100%", background: bar.color }} />
              </div>
            </div>
          ))}
        </div>

        {selectedSectionId && (progressData?.towers?.length ?? 0) > 0 && (
          <div style={{ maxHeight: "180px", overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px", textAlign: "left" }}>
              <thead style={{ background: "#f8fafc", position: "sticky", top: 0 }}>
                <tr>
                  <th style={{ padding: "6px 10px" }}>Tower</th>
                  <th style={{ padding: "6px 10px" }}>Foundation %</th>
                  <th style={{ padding: "6px 10px" }}>Erection %</th>
                  <th style={{ padding: "6px 10px" }}>Stringing %</th>
                  <th style={{ padding: "6px 10px" }}>Overall %</th>
                </tr>
              </thead>
              <tbody>
                {progressData.towers.map((t) => (
                  <tr key={t.towerId} style={{ borderTop: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "6px 10px", fontWeight: 600 }}>{t.towerNumber}</td>
                    <td style={{ padding: "6px 10px" }}>{t.foundationPct}%</td>
                    <td style={{ padding: "6px 10px" }}>{t.erectionPct}%</td>
                    <td style={{ padding: "6px 10px" }}>{t.stringingPct}%</td>
                    <td style={{ padding: "6px 10px", fontWeight: 600, color: "#6d28d9" }}>{t.overallPct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      )}

      <Card
        title="Transmission Line Map"
        className="ui-card--fill"
        action={
          <form
            onSubmit={handleLocationSearch}
            style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "nowrap" }}
          >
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
            <button
              type="button"
              onClick={toggleFullscreen}
              title="Toggle Fullscreen Map"
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                background: "#ffffff",
                color: "#334155",
                cursor: "pointer",
                fontWeight: 500,
                whiteSpace: "nowrap",
              }}
            >
              {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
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
          <div
            ref={mapWrapRef}
            style={{
              height: isFullscreen ? "calc(100vh - 230px)" : "620px",
              width: "100%",
              borderRadius: "8px",
              overflow: "hidden",
              background: "#fff",
            }}
          >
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

              <ZoomWatcher onZoomChange={setZoom} isFullscreen={isFullscreen} />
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

      {cardModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(15, 23, 42, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
          }}
          onClick={() => setCardModal(null)}
        >
          <div
            style={{
              background: "#ffffff",
              borderRadius: "12px",
              padding: "20px",
              width: "100%",
              maxWidth: "560px",
              maxHeight: "75vh",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, fontSize: "16px", color: "#1e293b" }}>{cardModal.title}</h3>
              <button
                type="button"
                onClick={() => setCardModal(null)}
                style={{ border: "1px solid #cbd5e1", background: "#fff", borderRadius: "6px", padding: "4px 10px", cursor: "pointer" }}
              >
                Close
              </button>
            </div>
            <div style={{ overflowY: "auto", border: "1px solid #e2e8f0", borderRadius: "8px" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px", textAlign: "left" }}>
                <thead style={{ background: "#f8fafc", position: "sticky", top: 0 }}>
                  <tr>
                    <th style={{ padding: "8px 10px" }}>Tower</th>
                    <th style={{ padding: "8px 10px" }}>Status</th>
                    <th style={{ padding: "8px 10px" }}>Coordinates</th>
                  </tr>
                </thead>
                <tbody>
                  {cardModal.items.length === 0 ? (
                    <tr>
                      <td colSpan={3} style={{ padding: "16px", textAlign: "center", color: "#64748b" }}>
                        No towers in this stage.
                      </td>
                    </tr>
                  ) : (
                    cardModal.items.map((t) => (
                      <tr key={t.towerId} style={{ borderTop: "1px solid #f1f5f9" }}>
                        <td style={{ padding: "8px 10px", fontWeight: 600 }}>{t.towerNumber || t.towerName}</td>
                        <td style={{ padding: "8px 10px" }}>{STATUS_META[t.status]?.label || t.status}</td>
                        <td style={{ padding: "8px 10px", color: "#64748b" }}>
                          {t.latitude}, {t.longitude}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
