import { useState } from "react";
import { Card } from "../../../components/common/Card/Card";
import { Button } from "../../../components/common/Button/Button";
import { Modal } from "../../../components/common/Modal/Modal";
import { StatusModal } from "../../../components/common/StatusModal/StatusModal";
import { Pagination } from "../../../components/common/Pagination/Pagination";
import { useSectionDropdown } from "../../sections/hooks/useSections";
import { useAddSectionTowers, useSectionTowers } from "../hooks/useTowers";
import { INITIAL_TOWER_FORM, buildSectionTowersPayload } from "../utils/towerUtils";

export function TowerManagePage() {
  const [showForm, setShowForm] = useState(false);
  const [sectionId, setSectionId] = useState("");
  const [filterSectionId, setFilterSectionId] = useState("");
  const [page, setPage] = useState(0);
  const [tower, setTower] = useState(INITIAL_TOWER_FORM);

  const { data: sectionDropdownRes } = useSectionDropdown();
  const sectionOptions = sectionDropdownRes?.data || [];

  const { mutate, isPending, isSuccess, isError, error, reset } = useAddSectionTowers();
  const { data: towersRes, isLoading: isLoadingTowers } = useSectionTowers({
    sectionId: filterSectionId || undefined,
    page,
    size: 10,
  });

  const pagedData = towersRes?.data;
  const towers = pagedData?.content || [];

  const handleTowerChange = (e) => {
    const { name, value } = e.target;
    setTower((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    mutate(buildSectionTowersPayload(sectionId, tower), {
      onSuccess: () => {
        setTower(INITIAL_TOWER_FORM);
        setShowForm(false);
      },
    });
  };

  return (
    <div className="stack-gap">
      <div className="page-header">
        <h1 className="page-header__title">Tower Manage</h1>
        <p className="page-header__subtitle">
          Add and browse towers in a section
        </p>
      </div>

      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          reset();
        }}
        title="Add Section Tower"
        subtitle="Choose a section and enter tower details"
      >
          {isError && (
            <div className="alert-banner alert-banner--error">
              {error?.message || "Failed to add tower."}
            </div>
          )}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="sectionId">Section *</label>
              <select
                id="sectionId"
                name="sectionId"
                className="form-select"
                value={sectionId}
                onChange={(e) => setSectionId(e.target.value)}
                required
              >
                <option value="">Select Section</option>
                {sectionOptions.map((s) => (
                  <option key={s.sectionId} value={s.sectionId}>
                    {s.sectionName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="towerNumber">Tower Number *</label>
              <input
                id="towerNumber"
                name="towerNumber"
                className="form-input"
                value={tower.towerNumber}
                onChange={handleTowerChange}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="towerName">Tower Name</label>
              <input
                id="towerName"
                name="towerName"
                className="form-input"
                value={tower.towerName}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="towerType">Tower Type</label>
              <input
                id="towerType"
                name="towerType"
                className="form-input"
                value={tower.towerType}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="towerCategory">Tower Category</label>
              <input
                id="towerCategory"
                name="towerCategory"
                className="form-input"
                value={tower.towerCategory}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="sequenceNumber">Sequence Number</label>
              <input
                id="sequenceNumber"
                name="sequenceNumber"
                type="number"
                className="form-input"
                value={tower.sequenceNumber}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="chainageKm">Chainage (km)</label>
              <input
                id="chainageKm"
                name="chainageKm"
                type="number"
                step="0.01"
                className="form-input"
                value={tower.chainageKm}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="towerHeightM">Height (m)</label>
              <input
                id="towerHeightM"
                name="towerHeightM"
                type="number"
                step="0.01"
                className="form-input"
                value={tower.towerHeightM}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="foundationType">Foundation Type</label>
              <input
                id="foundationType"
                name="foundationType"
                className="form-input"
                value={tower.foundationType}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="village">Village</label>
              <input
                id="village"
                name="village"
                className="form-input"
                value={tower.village}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="district">District</label>
              <input
                id="district"
                name="district"
                className="form-input"
                value={tower.district}
                onChange={handleTowerChange}
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="accessStatus">Access Status</label>
              <select
                id="accessStatus"
                name="accessStatus"
                className="form-select"
                value={tower.accessStatus}
                onChange={handleTowerChange}
              >
                <option value="CLEAR">CLEAR</option>
                <option value="BLOCKED">BLOCKED</option>
                <option value="RESTRICTED">RESTRICTED</option>
              </select>
            </div>
          </div>

          <div className="form-actions">
            <Button
              variant="secondary"
              onClick={() => {
                setTower(INITIAL_TOWER_FORM);
                reset();
              }}
            >
              Reset
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Saving..." : "Add Tower"}
            </Button>
          </div>
        </form>
      </Modal>

      <StatusModal
        isOpen={isSuccess || isError}
        type={isError ? "error" : "success"}
        message={
          isError
            ? error?.message || "Failed to add tower."
            : "Tower added to section successfully."
        }
        onClose={reset}
      />

      <Card
        title="Section Towers"
        className="ui-card--fill"
        action={
          <div className="table-actions">
            <select
              className="form-select table-filter-select"
              aria-label="Filter towers by section"
              value={filterSectionId}
              onChange={(e) => {
                setFilterSectionId(e.target.value);
                setPage(0);
              }}
            >
              <option value="">All Sections</option>
              {sectionOptions.map((s) => (
                <option key={s.sectionId} value={s.sectionId}>
                  {s.sectionName}
                </option>
              ))}
            </select>
            {!showForm && (
              <Button onClick={() => setShowForm(true)}>+ Add Tower</Button>
            )}
          </div>
        }
      >
        {isLoadingTowers ? (
          <p>Loading towers...</p>
        ) : towers.length === 0 ? (
          <p>No towers found.</p>
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Seq</th>
                    <th>Tower No</th>
                    <th>Tower Name</th>
                    <th>Section</th>
                    <th>Type</th>
                    <th>Village</th>
                    <th>Access</th>
                  </tr>
                </thead>
                <tbody>
                  {towers.map((t) => (
                    <tr key={t.mappingId}>
                      <td>{t.sequenceNumber ?? "-"}</td>
                      <td>{t.towerNumber}</td>
                      <td>{t.towerName || "-"}</td>
                      <td>{t.sectionName || "-"}</td>
                      <td>{t.towerType || "-"}</td>
                      <td>{t.village || "-"}</td>
                      <td>{t.accessStatus || "-"}</td>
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
