import { useState } from "react";
import { Card } from "../../../components/common/Card/Card";
import { Button } from "../../../components/common/Button/Button";
import { Modal } from "../../../components/common/Modal/Modal";
import { StatusModal } from "../../../components/common/StatusModal/StatusModal";
import { Pagination } from "../../../components/common/Pagination/Pagination";
import { useVendorDropdown } from "../../vendors/hooks/useVendors";
import { useAddGang, useGangs } from "../hooks/useGangs";
import { INITIAL_GANG_FORM, SKILL_TYPES, buildGangPayload } from "../utils/gangUtils";

export function GangManagePage() {
  const [showForm, setShowForm] = useState(false);
  const [filterVendorId, setFilterVendorId] = useState("");
  const [form, setForm] = useState(INITIAL_GANG_FORM);
  const [page, setPage] = useState(0);

  const { data: vendorDropdownRes } = useVendorDropdown();
  const vendorOptions = vendorDropdownRes?.data || [];

  const { mutate, isPending, isSuccess, isError, error, reset } = useAddGang();
  const { data: gangsRes, isLoading } = useGangs({
    vendorId: filterVendorId || undefined,
    page,
    size: 10,
  });

  const pagedData = gangsRes?.data;
  const gangs = pagedData?.content || [];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    mutate(buildGangPayload(form), {
      onSuccess: () => {
        setForm(INITIAL_GANG_FORM);
        setShowForm(false);
      },
    });
  };

  return (
    <div className="stack-gap">
      <div className="page-header">
        <h1 className="page-header__title">Gang Manage</h1>
        <p className="page-header__subtitle">
          Add and browse gang master records under vendors
        </p>
      </div>

      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          reset();
        }}
        title="Add New Gang"
        subtitle="Select a vendor and enter gang master details"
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
              <label className="form-label" htmlFor="skillType">Skill Type</label>
              <select
                id="skillType"
                name="skillType"
                className="form-select"
                value={form.skillType}
                onChange={handleChange}
              >
                {SKILL_TYPES.map((skill) => (
                  <option key={skill} value={skill}>
                    {skill}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="leaderName">Leader Name</label>
              <input
                id="leaderName"
                name="leaderName"
                className="form-input"
                value={form.leaderName}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="leaderPhone">Leader Phone</label>
              <input
                id="leaderPhone"
                name="leaderPhone"
                className="form-input"
                value={form.leaderPhone}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="memberCount">Member Count</label>
              <input
                id="memberCount"
                name="memberCount"
                type="number"
                className="form-input"
                value={form.memberCount}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="gangStatus">Status</label>
              <select
                id="gangStatus"
                name="status"
                className="form-select"
                value={form.status}
                onChange={handleChange}
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          </div>

          <div className="form-actions">
            <Button
              variant="secondary"
              onClick={() => {
                setForm(INITIAL_GANG_FORM);
                reset();
              }}
            >
              Reset
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Create Gang"}
            </Button>
          </div>
        </form>
      </Modal>

      <StatusModal
        isOpen={isSuccess || isError}
        type={isError ? "error" : "success"}
        message={
          isError
            ? error?.message || "Failed to create gang."
            : "Gang created successfully."
        }
        onClose={reset}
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
            {!showForm && <Button onClick={() => setShowForm(true)}>+ Add Gang</Button>}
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
                    <th>Skill</th>
                    <th>Leader</th>
                    <th>Members</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {gangs.map((g) => (
                    <tr key={g.gangId}>
                      <td>{g.gangCode}</td>
                      <td>{g.gangName}</td>
                      <td>{g.vendorName || "-"}</td>
                      <td>{g.skillType || "-"}</td>
                      <td>{g.leaderName || "-"}</td>
                      <td>{g.memberCount ?? "-"}</td>
                      <td>{g.status || "-"}</td>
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
