import React, { useEffect, useState } from "react";
import { towerStockService } from "../service/towerStockService";
import { apiClient } from "../../../api/apiClient";
import { ENDPOINTS } from "../../../api/endpoints";
import { Pagination } from "../../../components/common/Pagination/Pagination";
import {
  DeleteIconButton,
  EditIconButton,
  ViewIconButton,
} from "../../../components/common/ActionIcons/ActionIcons";
import "./TowerStockPage.css";

const EMPTY_FORM = {
  projectId: "",
  plant: "",
  towerType: "",
  structureCode: "",
  structureDescription: "",
  reqQty: 0,
  planningQty: 0,
  dispatchQty: 0,
  foundationQty: 0,
  erectionQty: 0,
  erectionWipQty: 0,
  stockQty: 0,
  netReqQty: 0,
  balanceStock: 0,
};

export default function TowerStockPage() {
  const [projects, setProjects] = useState([]);
  const [lookups, setLookups] = useState({ towerTypes: [], plants: [] });
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [filterTowerType, setFilterTowerType] = useState("");
  const [filterPlant, setFilterPlant] = useState("");
  const [search, setSearch] = useState("");

  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);

  // Add/Edit Modal
  const [showFormModal, setShowFormModal] = useState(false);
  const [viewingRow, setViewingRow] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Bulk Import Modal
  const [showImportModal, setShowImportModal] = useState(false);
  const [importProjectId, setImportProjectId] = useState("");
  const [importFile, setImportFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [importing, setImporting] = useState(false);
  const [importStatus, setImportStatus] = useState(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    fetchTowerStocks();
  }, [selectedProjectId, filterTowerType, filterPlant, search, page]);

  const loadInitialData = async () => {
    try {
      const [projRes, lookupRes] = await Promise.all([
        apiClient.get(ENDPOINTS.PROJECTS.DROPDOWN),
        towerStockService.getLookups(),
      ]);
      const projList = projRes?.data?.content || projRes?.data || [];
      setProjects(Array.isArray(projList) ? projList : []);
      if (lookupRes?.data) {
        setLookups(lookupRes.data);
      }
    } catch (err) {
      console.error("Failed to load initial data", err);
    }
  };

  const fetchTowerStocks = async () => {
    setLoading(true);
    try {
      const res = await towerStockService.getTowerStocks({
        projectId: selectedProjectId || undefined,
        towerType: filterTowerType || undefined,
        plant: filterPlant || undefined,
        search: search || undefined,
        page,
        size: 10,
      });
      const pageData = res?.data;
      setRows(pageData?.content || []);
      setTotalPages(pageData?.totalPages || 0);
    } catch (err) {
      console.error("Failed to fetch tower stocks", err);
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, projectId: selectedProjectId || "" });
    setShowFormModal(true);
  };

  const openEditModal = (row) => {
    setEditingId(row.towerStockId);
    setForm({
      projectId: row.projectId || "",
      plant: row.plant || "",
      towerType: row.towerType || "",
      structureCode: row.structureCode || "",
      structureDescription: row.structureDescription || "",
      reqQty: row.reqQty ?? 0,
      planningQty: row.planningQty ?? 0,
      dispatchQty: row.dispatchQty ?? 0,
      foundationQty: row.foundationQty ?? 0,
      erectionQty: row.erectionQty ?? 0,
      erectionWipQty: row.erectionWipQty ?? 0,
      stockQty: row.stockQty ?? 0,
      netReqQty: row.netReqQty ?? 0,
      balanceStock: row.balanceStock ?? 0,
    });
    setShowFormModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await towerStockService.updateTowerStock(editingId, form);
      } else {
        await towerStockService.createTowerStock(form);
      }
      setShowFormModal(false);
      fetchTowerStocks();
      loadInitialData();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to save tower stock");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this tower stock record?")) return;
    try {
      await towerStockService.deleteTowerStock(id);
      fetchTowerStocks();
    } catch (err) {
      alert(err?.response?.data?.message || "Failed to delete record");
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const res = await towerStockService.downloadTemplate();
      const blob =
        res instanceof Blob
          ? res
          : res?.data instanceof Blob
            ? res.data
            : new Blob([res?.data ?? res], {
                type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
              });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "tower_stock_template.xlsx");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Failed to download template");
    }
  };

  const handleBulkImport = async (e) => {
    e.preventDefault();
    if (!importProjectId || !importFile) {
      alert("Please select a project and a file (.xlsx or .csv)");
      return;
    }
    setImporting(true);
    setUploadProgress(0);
    setImportStatus(null);
    try {
      const res = await towerStockService.bulkImport(
        importProjectId,
        importFile,
        (evt) => {
          if (evt.total) {
            setUploadProgress(Math.round((evt.loaded * 100) / evt.total));
          }
        }
      );
      setImportStatus({ type: "success", message: res?.data?.message || "Import completed" });
      fetchTowerStocks();
      loadInitialData();
    } catch (err) {
      setImportStatus({
        type: "error",
        message:
          err?.response?.data?.message ||
          "Import failed. All changes were rolled back.",
      });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="ts-page">
      <div className="ts-header">
        <h1 className="ts-title">Tower Stock Management</h1>
        <div className="ts-actions">
          <button onClick={handleDownloadTemplate} className="ts-btn">
            Download Template (.xlsx)
          </button>
          <button
            onClick={() => {
              setImportProjectId(selectedProjectId || "");
              setImportFile(null);
              setImportStatus(null);
              setShowImportModal(true);
            }}
            className="ts-btn ts-btn-secondary"
          >
            Bulk Import
          </button>
          <button onClick={openAddModal} className="ts-btn ts-btn-primary">
            + Add Tower Stock
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="ts-filters">
        <select
          value={selectedProjectId}
          onChange={(e) => {
            setSelectedProjectId(e.target.value);
            setPage(0);
          }}
          className="ts-select"
        >
          <option value="">All Projects</option>
          {projects.map((p) => (
            <option key={p.projectId} value={p.projectId}>
              {p.projectName}
            </option>
          ))}
        </select>

        <select
          value={filterTowerType}
          onChange={(e) => {
            setFilterTowerType(e.target.value);
            setPage(0);
          }}
          className="ts-select"
        >
          <option value="">All Tower Types</option>
          {lookups.towerTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={filterPlant}
          onChange={(e) => {
            setFilterPlant(e.target.value);
            setPage(0);
          }}
          className="ts-select"
        >
          <option value="">All Plants</option>
          {lookups.plants.map((pl) => (
            <option key={pl} value={pl}>
              {pl}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Search structure code / desc..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          className="ts-input"
        />
      </div>

      {/* Table */}
      <div className="ts-table-wrap">
        <table className="ts-table">
          <thead>
            <tr>
              <th className="p-3">Project</th>
              <th className="p-3">Plant</th>
              <th className="p-3">Tower Type</th>
              <th className="p-3">Structure Code</th>
              <th className="p-3">Req Qty</th>
              <th className="p-3">Dispatch Qty</th>
              <th className="p-3">Stock Qty</th>
              <th className="p-3">Balance Stock</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="ts-empty">
                  Loading...
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="ts-empty">
                  No records found.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.towerStockId}>
                  <td>{r.projectName}</td>
                  <td>{r.plant}</td>
                  <td>{r.towerType}</td>
                  <td>{r.structureCode}</td>
                  <td>{r.reqQty}</td>
                  <td>{r.dispatchQty}</td>
                  <td>{r.stockQty}</td>
                  <td>{r.balanceStock}</td>
                  <td>
                    <div className="ts-row-actions">
                      <ViewIconButton onClick={() => setViewingRow(r)} />
                      <EditIconButton onClick={() => openEditModal(r)} />
                      <DeleteIconButton onClick={() => handleDelete(r.towerStockId)} />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        page={page}
        totalPages={totalPages || 1}
        isLast={page + 1 >= totalPages}
        onPageChange={setPage}
      />

      {/* Add / Edit Modal */}
      {showFormModal && (
        <div className="ts-modal-backdrop">
          <form onSubmit={handleSave} className="ts-modal">
            <h2 className="ts-modal-title">
              {editingId ? "Edit Tower Stock" : "Add Tower Stock"}
            </h2>
            <div className="ts-form-grid">
              <div>
                <label className="ts-label">Project *</label>
                <select
                  required
                  value={form.projectId}
                  onChange={(e) => setForm({ ...form, projectId: e.target.value })}
                  className="ts-select"
                >
                  <option value="">Select Project</option>
                  {projects.map((p) => (
                    <option key={p.projectId} value={p.projectId}>
                      {p.projectName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="ts-label">Tower Type *</label>
                <select
                  required
                  value={form.towerType}
                  onChange={(e) => setForm({ ...form, towerType: e.target.value })}
                  className="ts-select"
                >
                  <option value="">Select Tower Type</option>
                  {lookups.towerTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="ts-label">Plant</label>
                <input
                  list="plant-options"
                  value={form.plant}
                  onChange={(e) => setForm({ ...form, plant: e.target.value })}
                  placeholder="Select or type plant"
                  className="ts-input"
                />
                <datalist id="plant-options">
                  {lookups.plants.map((pl) => (
                    <option key={pl} value={pl} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="ts-label">Structure Code *</label>
                <input
                  required
                  value={form.structureCode}
                  onChange={(e) => setForm({ ...form, structureCode: e.target.value })}
                  className="ts-input"
                />
              </div>

              <div className="ts-form-full">
                <label className="ts-label">Structure Description</label>
                <input
                  value={form.structureDescription}
                  onChange={(e) =>
                    setForm({ ...form, structureDescription: e.target.value })
                  }
                  className="ts-input"
                />
              </div>

              {[
                ["reqQty", "Req Qty"],
                ["planningQty", "Planning Qty"],
                ["dispatchQty", "Dispatch Qty"],
                ["foundationQty", "Foundation Qty"],
                ["erectionQty", "Erection Qty"],
                ["erectionWipQty", "Erection WIP Qty"],
                ["stockQty", "Stock Qty"],
                ["netReqQty", "Net Req Qty"],
                ["balanceStock", "Balance Stock"],
              ].map(([key, label]) => (
                <div key={key}>
                  <label className="ts-label">{label}</label>
                  <input
                    type="number"
                    step="0.001"
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="ts-input"
                  />
                </div>
              ))}
            </div>

            <div className="ts-modal-footer">
              <button
                type="button"
                onClick={() => setShowFormModal(false)}
                className="ts-btn"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="ts-btn ts-btn-primary"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* View Modal */}
      {viewingRow && (
        <div className="ts-modal-backdrop" onClick={() => setViewingRow(null)}>
          <div className="ts-modal" onClick={(e) => e.stopPropagation()}>
            <h2 className="ts-modal-title">Tower Stock Details</h2>
            <div className="ts-form-grid">
              {[
                ["Project", viewingRow.projectName],
                ["Plant", viewingRow.plant],
                ["Tower Type", viewingRow.towerType],
                ["Structure Code", viewingRow.structureCode],
                ["Description", viewingRow.structureDescription],
                ["Req Qty", viewingRow.reqQty],
                ["Planning Qty", viewingRow.planningQty],
                ["Dispatch Qty", viewingRow.dispatchQty],
                ["Foundation Qty", viewingRow.foundationQty],
                ["Erection Qty", viewingRow.erectionQty],
                ["Erection WIP Qty", viewingRow.erectionWipQty],
                ["Stock Qty", viewingRow.stockQty],
                ["Net Req Qty", viewingRow.netReqQty],
                ["Balance Stock", viewingRow.balanceStock],
              ].map(([label, val]) => (
                <div key={label}>
                  <span className="ts-label">{label}</span>
                  <div style={{ fontSize: "14px", color: "#1e293b" }}>{val ?? "-"}</div>
                </div>
              ))}
            </div>
            <div className="ts-modal-footer">
              <button type="button" onClick={() => setViewingRow(null)} className="ts-btn">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Import Modal */}
      {showImportModal && (
        <div className="ts-modal-backdrop">
          <form onSubmit={handleBulkImport} className="ts-modal ts-modal-sm">
            <h2 className="ts-modal-title">Bulk Import Tower Stock</h2>
            <p style={{ fontSize: "13px", color: "#475569", margin: "0 0 16px 0", lineHeight: 1.5 }}>
              Upload an <code>.xlsx</code> or <code>.csv</code> file. All rows are processed
              in a single transaction—if any row fails, all changes are rolled back.
            </p>

            <div style={{ marginBottom: "14px" }}>
              <label className="ts-label">Project *</label>
              <select
                required
                value={importProjectId}
                onChange={(e) => setImportProjectId(e.target.value)}
                className="ts-select"
              >
                <option value="">Select Project</option>
                {projects.map((p) => (
                  <option key={p.projectId} value={p.projectId}>
                    {p.projectName}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: "14px" }}>
              <label className="ts-label">File (.xlsx or .csv) *</label>
              <input
                type="file"
                accept=".xlsx,.csv"
                required
                onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                className="ts-input"
              />
            </div>

            {importing && (
              <div style={{ marginBottom: "12px" }}>
                <div style={{ fontSize: "12px", color: "#475569" }}>
                  Uploading &amp; Importing... {uploadProgress}%
                </div>
                <div className="ts-progress-bar-bg">
                  <div
                    className="ts-progress-bar-fill"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}

            {importStatus && (
              <div
                className={
                  importStatus.type === "success" ? "ts-alert-success" : "ts-alert-error"
                }
              >
                {importStatus.message}
              </div>
            )}

            <div className="ts-modal-footer" style={{ justifyContent: "space-between", alignItems: "center" }}>
              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="ts-link-edit"
              >
                Download Template (.xlsx)
              </button>
              <div className="ts-actions">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="ts-btn"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={importing}
                  className="ts-btn ts-btn-secondary"
                >
                  {importing ? "Importing..." : "Start Import"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
