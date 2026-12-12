import { useState } from "react";
import { Card } from "../../../components/common/Card/Card";
import { Button } from "../../../components/common/Button/Button";
import { Modal } from "../../../components/common/Modal/Modal";
import { StatusModal } from "../../../components/common/StatusModal/StatusModal";
import { Pagination } from "../../../components/common/Pagination/Pagination";
import { useAddVendor, useVendors } from "../hooks/useVendors";
import { INITIAL_VENDOR_FORM, buildVendorPayload } from "../utils/vendorUtils";

export function VendorManagePage() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(INITIAL_VENDOR_FORM);
  const [page, setPage] = useState(0);

  const { mutate, isPending, isSuccess, isError, error, reset } = useAddVendor();
  const { data: vendorsRes, isLoading } = useVendors({ page, size: 10 });

  const pagedData = vendorsRes?.data;
  const vendors = pagedData?.content || [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    mutate(buildVendorPayload(form), {
      onSuccess: () => {
        setForm(INITIAL_VENDOR_FORM);
        setShowForm(false);
      },
    });
  };

  return (
    <div className="stack-gap">
      <div className="page-header">
        <h1 className="page-header__title">Vendor Manage</h1>
        <p className="page-header__subtitle">Add and browse vendor master records</p>
      </div>

      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          reset();
        }}
        title="Add New Vendor"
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
            <Button
              variant="secondary"
              onClick={() => {
                setForm(INITIAL_VENDOR_FORM);
                reset();
              }}
            >
              Reset
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Create Vendor"}
            </Button>
          </div>
        </form>
      </Modal>

      <StatusModal
        isOpen={isSuccess || isError}
        type={isError ? "error" : "success"}
        message={
          isError
            ? error?.message || "Failed to create vendor."
            : "Vendor created successfully."
        }
        onClose={reset}
      />

      <Card
        title="Vendors"
        className="ui-card--fill"
        action={!showForm && <Button onClick={() => setShowForm(true)}>+ Add Vendor</Button>}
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
