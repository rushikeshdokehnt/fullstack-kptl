import { useState } from "react";
import { Card } from "../../../components/common/Card/Card";
import { Button } from "../../../components/common/Button/Button";
import { Modal } from "../../../components/common/Modal/Modal";
import { StatusModal } from "../../../components/common/StatusModal/StatusModal";
import { Pagination } from "../../../components/common/Pagination/Pagination";
import {
  DeleteIconButton,
  EditIconButton,
  ViewIconButton,
} from "../../../components/common/ActionIcons/ActionIcons";
import { useVendorDropdown } from "../../vendors/hooks/useVendors";
import { GangDetailPage } from "./GangDetailPage";
import { useAddGang, useDeleteGang, useGangs, useUpdateGang } from "../hooks/useGangs";
import { INITIAL_GANG_FORM, buildGangPayload } from "../utils/gangUtils";

export function GangManagePage() {
  const [showForm, setShowForm] = useState(false);
  const [editingGangId, setEditingGangId] = useState(null);
  const [viewingGang, setViewingGang] = useState(null);
  const [filterVendorId, setFilterVendorId] = useState("");
  const [form, setForm] = useState(INITIAL_GANG_FORM);
  const [page, setPage] = useState(0);
  const [feedback, setFeedback] = useState(null);

  const { data: vendorDropdownRes } = useVendorDropdown();
  const vendorOptions = vendorDropdownRes?.data || [];

  const { mutate: addGang, isPending: adding } = useAddGang();
  const { mutate: updateGang, isPending: updating } = useUpdateGang();
  const { mutate: deleteGang } = useDeleteGang();
  const { data: gangsRes, isLoading } = useGangs({
    vendorId: filterVendorId || undefined,
    page,
    size: 10,
  });

  if (viewingGang) {
    return <GangDetailPage gang={viewingGang} onBack={() => setViewingGang(null)} />;
  }

  const pagedData = gangsRes?.data;
  const gangs = pagedData?.content || [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const openAdd = () => {
    setEditingGangId(null);
    setForm(INITIAL_GANG_FORM);
    setShowForm(true);
  };

  const openEdit = (g) => {
    setEditingGangId(g.gangId);
    setForm({
      vendorId: g.vendorId || "",
      gangCode: g.gangCode || "",
      gangName: g.gangName || "",
      gangSize: g.gangSize ?? "",
      supervisorName: g.supervisorName || "",
      supervisorContact: g.supervisorContact || "",
      gangLatitude: g.gangLatitude ?? "",
      gangLongitude: g.gangLongitude ?? "",
    });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = buildGangPayload(form);
    if (editingGangId) {
      updateGang(
        { gangId: editingGangId, payload },
        {
          onSuccess: () => {
            setShowForm(false);
            setFeedback({ type: "success", message: "Gang updated successfully." });
          },
          onError: (err) => setFeedback({ type: "error", message: err.message }),
        }
      );
    } else {
      addGang(payload, {
        onSuccess: () => {
          setForm(INITIAL_GANG_FORM);
          setShowForm(false);
          setFeedback({ type: "success", message: "Gang created successfully." });
        },
        onError: (err) => setFeedback({ type: "error", message: err.message }),
      });
    }
  };

  return (
    <div className="stack-gap">
      <div className="page-header">
        <h1 className="page-header__title">Gang Manage</h1>
        <p className="page-header__subtitle">
          Add and browse gang details, availability, and skills
        </p>
      </div>

      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title={editingGangId ? "Edit Gang" : "Add New Gang"}
        subtitle="Select a vendor and enter gang details"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="gangVendorId">Vendor *</label>
              <select
                id="gangVendorId"
                name="vendorId"
                className="form-select"
                value={form.vendorId}
                onChange={handleChange}
                required
              >
                <option value="">Select Vendor</option>
                {vendorOptions.map((v) => (
                  <option key={v.vendorId} value={v.vendorId}>
                    {v.vendorName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="gangCode">Gang Code *</label>
              <input
                id="gangCode"
                name="gangCode"
                className="form-input"
                value={form.gangCode}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="gangName">Gang Name *</label>
              <input
                id="gangName"
                name="gangName"
                className="form-input"
                value={form.gangName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="gangSize">Gang Size *</label>
              <input
                id="gangSize"
                name="gangSize"
                type="number"
                className="form-input"
                value={form.gangSize}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="gangLatitude">Latitude</label>
              <input
                id="gangLatitude"
                name="gangLatitude"
                type="number"
                step="any"
                placeholder="e.g. 22.725279"
                className="form-input"
                value={form.gangLatitude}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="gangLongitude">Longitude</label>
              <input
                id="gangLongitude"
                name="gangLongitude"
                type="number"
                step="any"
                placeholder="e.g. 72.718936"
                className="form-input"
                value={form.gangLongitude}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="supervisorName">Supervisor Name</label>
              <input
                id="supervisorName"
                name="supervisorName"
                className="form-input"
                value={form.supervisorName}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="supervisorContact">Supervisor Contact</label>
              <input
                id="supervisorContact"
                name="supervisorContact"
                className="form-input"
                value={form.supervisorContact}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-actions">
            <Button variant="secondary" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={adding || updating}>
              {adding || updating ? "Saving..." : editingGangId ? "Update Gang" : "Create Gang"}
            </Button>
          </div>
        </form>
      </Modal>

      <StatusModal
        isOpen={Boolean(feedback)}
        type={feedback?.type || "success"}
        message={feedback?.message}
        onClose={() => setFeedback(null)}
      />

      <Card
        title="Gangs"
        className="ui-card--fill"
        action={
          <div className="table-actions">
            <select
              className="form-select table-filter-select"
              aria-label="Filter gangs by vendor"
              value={filterVendorId}
              onChange={(e) => {
                setFilterVendorId(e.target.value);
                setPage(0);
              }}
            >
              <option value="">All Vendors</option>
              {vendorOptions.map((v) => (
                <option key={v.vendorId} value={v.vendorId}>
                  {v.vendorName}
                </option>
              ))}
            </select>
            {!showForm && <Button onClick={openAdd}>+ Add Gang</Button>}
          </div>
        }
      >
        {isLoading ? (
          <p>Loading gangs...</p>
        ) : gangs.length === 0 ? (
          <p>No gangs found.</p>
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Gang Name</th>
                    <th>Vendor</th>
                    <th>Size</th>
                    <th>Supervisor</th>
                    <th>Contact</th>
                    <th className="actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {gangs.map((g) => (
                    <tr key={g.gangId}>
                      <td>{g.gangCode}</td>
                      <td>{g.gangName}</td>
                      <td>{g.vendorName || "-"}</td>
                      <td>{g.gangSize ?? "-"}</td>
                      <td>{g.supervisorName || "-"}</td>
                      <td>{g.supervisorContact || "-"}</td>
                      <td className="actions-col">
                        <div className="action-icons">
                          <ViewIconButton onClick={() => setViewingGang(g)} />
                          <EditIconButton onClick={() => openEdit(g)} />
                          <DeleteIconButton
                            onClick={() =>
                              deleteGang(g.gangId, {
                                onSuccess: () =>
                                  setFeedback({
                                    type: "success",
                                    message: "Gang deleted successfully.",
                                  }),
                                onError: (err) =>
                                  setFeedback({ type: "error", message: err.message }),
                              })
                            }
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={pagedData?.page ?? page}
              totalPages={pagedData?.totalPages ?? 1}
              isLast={pagedData?.last ?? true}
              onPageChange={setPage}
            />
          </>
        )}
      </Card>
    </div>
  );
}
