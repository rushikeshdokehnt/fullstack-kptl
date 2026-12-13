import { useState } from "react";
import { Card } from "../../../components/common/Card/Card";
import { Button } from "../../../components/common/Button/Button";
import { Modal } from "../../../components/common/Modal/Modal";
import { StatusModal } from "../../../components/common/StatusModal/StatusModal";
import { ConfirmModal } from "../../../components/common/ConfirmModal/ConfirmModal";
import { Pagination } from "../../../components/common/Pagination/Pagination";
import {
  DeleteIconButton,
  EditIconButton,
  ViewIconButton,
} from "../../../components/common/ActionIcons/ActionIcons";
import {
  useAddVendor,
  useDeleteVendor,
  useUpdateVendor,
  useVendors,
} from "../hooks/useVendors";
import { INITIAL_VENDOR_FORM, buildVendorPayload } from "../utils/vendorUtils";

export function VendorManagePage() {
  const [showForm, setShowForm] = useState(false);
  const [viewingVendor, setViewingVendor] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editingVendorId, setEditingVendorId] = useState(null);
  const [form, setForm] = useState(INITIAL_VENDOR_FORM);
  const [page, setPage] = useState(0);
  const [feedback, setFeedback] = useState(null);

  const { mutate: addVendor, isPending: adding } = useAddVendor();
  const { mutate: updateVendor, isPending: updating } = useUpdateVendor();
  const { mutate: deleteVendor, isPending: deleting } = useDeleteVendor();
  const { data: vendorsRes, isLoading } = useVendors({ page, size: 10 });

  const pagedData = vendorsRes?.data;
  const vendors = pagedData?.content || [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const openAdd = () => {
    setEditingVendorId(null);
    setForm(INITIAL_VENDOR_FORM);
    setShowForm(true);
  };

  const openEdit = (v) => {
    setEditingVendorId(v.vendorId);
    setForm({
      vendorName: v.vendorName || "",
      vendorCode: v.vendorCode || "",
      contactPerson: v.contactPerson || "",
      phone: v.phone || "",
      email: v.email || "",
      gstNumber: v.gstNumber || "",
      address: v.address || "",
      status: v.status || "ACTIVE",
    });
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = buildVendorPayload(form);
    if (editingVendorId) {
      updateVendor(
        { vendorId: editingVendorId, payload },
        {
          onSuccess: () => {
            setShowForm(false);
            setFeedback({ type: "success", message: "Vendor updated successfully." });
          },
          onError: (err) => setFeedback({ type: "error", message: err.message }),
        }
      );
    } else {
      addVendor(payload, {
        onSuccess: () => {
          setForm(INITIAL_VENDOR_FORM);
          setShowForm(false);
          setFeedback({ type: "success", message: "Vendor created successfully." });
        },
        onError: (err) => setFeedback({ type: "error", message: err.message }),
      });
    }
  };

  return (
    <div className="stack-gap">
      <div className="page-header">
        <h1 className="page-header__title">Vendor Manage</h1>
        <p className="page-header__subtitle">Add and browse vendor master records</p>
      </div>

      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title={editingVendorId ? "Edit Vendor" : "Add New Vendor"}
        subtitle="Enter vendor master details"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="vendorName">Vendor Name *</label>
              <input
                id="vendorName"
                name="vendorName"
                className="form-input"
                value={form.vendorName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="vendorCode">Vendor Code *</label>
              <input
                id="vendorCode"
                name="vendorCode"
                className="form-input"
                value={form.vendorCode}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="contactPerson">Contact Person</label>
              <input
                id="contactPerson"
                name="contactPerson"
                className="form-input"
                value={form.contactPerson}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="phone">Phone</label>
              <input
                id="phone"
                name="phone"
                className="form-input"
                value={form.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-input"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="gstNumber">GST Number</label>
              <input
                id="gstNumber"
                name="gstNumber"
                className="form-input"
                value={form.gstNumber}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="vendorStatus">Status</label>
              <select
                id="vendorStatus"
                name="status"
                className="form-select"
                value={form.status}
                onChange={handleChange}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>

            <div className="form-field form-field--full">
              <label className="form-label" htmlFor="address">Address</label>
              <textarea
                id="address"
                name="address"
                rows={2}
                className="form-textarea"
                value={form.address}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-actions">
            <Button variant="secondary" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={adding || updating}>
              {adding || updating ? "Saving..." : editingVendorId ? "Update Vendor" : "Create Vendor"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(viewingVendor)}
        onClose={() => setViewingVendor(null)}
        title={viewingVendor ? viewingVendor.vendorName : "Vendor Details"}
        subtitle={viewingVendor?.vendorCode ? `Code: ${viewingVendor.vendorCode}` : undefined}
      >
        {viewingVendor && (
          <div className="gang-detail-grid">
            <div className="gang-detail-item">
              <span className="gang-detail-label">Vendor Code</span>
              <span className="gang-detail-value">{viewingVendor.vendorCode}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Vendor Name</span>
              <span className="gang-detail-value">{viewingVendor.vendorName}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Contact Person</span>
              <span className="gang-detail-value">{viewingVendor.contactPerson || "-"}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Phone</span>
              <span className="gang-detail-value">{viewingVendor.phone || "-"}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Email</span>
              <span className="gang-detail-value">{viewingVendor.email || "-"}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">GST Number</span>
              <span className="gang-detail-value">{viewingVendor.gstNumber || "-"}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Status</span>
              <span className="gang-detail-value">{viewingVendor.status || "-"}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Address</span>
              <span className="gang-detail-value">{viewingVendor.address || "-"}</span>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Vendor?"
        message={`Deleting "${deleteTarget?.vendorName}" will remove this vendor. Do you want to proceed?`}
        isPending={deleting}
        onConfirm={() => {
          if (!deleteTarget) return;
          deleteVendor(deleteTarget.vendorId, {
            onSuccess: () => {
              setDeleteTarget(null);
              setFeedback({ type: "success", message: "Vendor deleted successfully." });
            },
            onError: (err) => {
              setDeleteTarget(null);
              setFeedback({ type: "error", message: err.message });
            },
          });
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      <StatusModal
        isOpen={Boolean(feedback)}
        type={feedback?.type || "success"}
        message={feedback?.message}
        onClose={() => setFeedback(null)}
      />

      <Card
        title="Vendors"
        className="ui-card--fill"
        action={!showForm && <Button onClick={openAdd}>+ Add Vendor</Button>}
      >
        {isLoading ? (
          <p>Loading vendors...</p>
        ) : vendors.length === 0 ? (
          <p>No vendors found.</p>
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Vendor Name</th>
                    <th>Contact Person</th>
                    <th>Phone</th>
                    <th>Email</th>
                    <th>GST</th>
                    <th>Status</th>
                    <th className="actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {vendors.map((v) => (
                    <tr key={v.vendorId}>
                      <td>{v.vendorCode}</td>
                      <td>{v.vendorName}</td>
                      <td>{v.contactPerson || "-"}</td>
                      <td>{v.phone || "-"}</td>
                      <td>{v.email || "-"}</td>
                      <td>{v.gstNumber || "-"}</td>
                      <td>{v.status || "-"}</td>
                      <td className="actions-col">
                        <div className="action-icons">
                          <ViewIconButton onClick={() => setViewingVendor(v)} />
                          <EditIconButton onClick={() => openEdit(v)} />
                          <DeleteIconButton onClick={() => setDeleteTarget(v)} />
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
