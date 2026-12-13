import { useState } from "react";
import { Card } from "../../../components/common/Card/Card";
import { Button } from "../../../components/common/Button/Button";
import { Modal } from "../../../components/common/Modal/Modal";
import { StatusModal } from "../../../components/common/StatusModal/StatusModal";
import {
  DeleteIconButton,
  EditIconButton,
} from "../../../components/common/ActionIcons/ActionIcons";
import {
  useActivityTypeDropdown,
  useAddGangAvailability,
  useAddGangSkill,
  useDeleteGangAvailability,
  useDeleteGangSkill,
  useGangAvailability,
  useGangSkills,
  useUpdateGangAvailability,
  useUpdateGangSkill,
} from "../hooks/useGangs";
import "./GangDetailPage.css";

const INITIAL_AVAIL = {
  availableFrom: "",
  availableUntil: "",
  availableManpower: "",
  workingHoursPerDay: "8",
  isAvailable: true,
  reason: "",
};

const INITIAL_SKILL = {
  activityTypeId: "",
  proficiencyScore: "",
  experienceMonths: "",
  standardProductivity: "",
  productivityUnit: "",
  minimumManpower: "",
  isPrimarySkill: false,
};

export function GangDetailPage({ gang, onBack }) {
  const gangId = gang?.gangId;

  const [availModalOpen, setAvailModalOpen] = useState(false);
  const [editingAvailId, setEditingAvailId] = useState(null);
  const [availForm, setAvailForm] = useState(INITIAL_AVAIL);

  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [editingSkillId, setEditingSkillId] = useState(null);
  const [skillForm, setSkillForm] = useState(INITIAL_SKILL);

  const [feedback, setFeedback] = useState(null);

  const { data: availRes, isLoading: loadingAvail } = useGangAvailability(gangId);
  const { data: skillsRes, isLoading: loadingSkills } = useGangSkills(gangId);
  const { data: activityRes } = useActivityTypeDropdown();

  const { mutate: addAvail, isPending: addingAvail } = useAddGangAvailability(gangId);
  const { mutate: updateAvail, isPending: updatingAvail } = useUpdateGangAvailability(gangId);
  const { mutate: deleteAvail } = useDeleteGangAvailability(gangId);

  const { mutate: addSkill, isPending: addingSkill } = useAddGangSkill(gangId);
  const { mutate: updateSkill, isPending: updatingSkill } = useUpdateGangSkill(gangId);
  const { mutate: deleteSkill } = useDeleteGangSkill(gangId);

  const availabilities = availRes?.data || [];
  const skills = skillsRes?.data || [];
  const activityTypes = activityRes?.data || [];

  const openAddAvail = () => {
    setEditingAvailId(null);
    setAvailForm(INITIAL_AVAIL);
    setAvailModalOpen(true);
  };

  const openEditAvail = (a) => {
    setEditingAvailId(a.availabilityId);
    setAvailForm({
      availableFrom: a.availableFrom || "",
      availableUntil: a.availableUntil || "",
      availableManpower: a.availableManpower ?? "",
      workingHoursPerDay: a.workingHoursPerDay ?? "8",
      isAvailable: a.isAvailable ?? true,
      reason: a.reason || "",
    });
    setAvailModalOpen(true);
  };

  const handleSaveAvail = (e) => {
    e.preventDefault();
    const payload = {
      gangId,
      ...availForm,
      availableManpower: availForm.availableManpower ? Number(availForm.availableManpower) : null,
      workingHoursPerDay: availForm.workingHoursPerDay
        ? Number(availForm.workingHoursPerDay)
        : null,
    };

    if (editingAvailId) {
      updateAvail(
        { availabilityId: editingAvailId, payload },
        {
          onSuccess: () => {
            setAvailModalOpen(false);
            setFeedback({ type: "success", message: "Availability updated successfully." });
          },
          onError: (err) => setFeedback({ type: "error", message: err.message }),
        }
      );
    } else {
      addAvail(payload, {
        onSuccess: () => {
          setAvailModalOpen(false);
          setFeedback({ type: "success", message: "Availability added successfully." });
        },
        onError: (err) => setFeedback({ type: "error", message: err.message }),
      });
    }
  };

  const openAddSkill = () => {
    setEditingSkillId(null);
    setSkillForm(INITIAL_SKILL);
    setSkillModalOpen(true);
  };

  const openEditSkill = (s) => {
    setEditingSkillId(s.gangSkillId);
    setSkillForm({
      activityTypeId: s.activityTypeId ?? "",
      proficiencyScore: s.proficiencyScore ?? "",
      experienceMonths: s.experienceMonths ?? "",
      standardProductivity: s.standardProductivity ?? "",
      productivityUnit: s.productivityUnit || "",
      minimumManpower: s.minimumManpower ?? "",
      isPrimarySkill: s.isPrimarySkill ?? false,
    });
    setSkillModalOpen(true);
  };

  const handleSaveSkill = (e) => {
    e.preventDefault();
    const payload = {
      gangId,
      ...skillForm,
      activityTypeId: Number(skillForm.activityTypeId),
      proficiencyScore: skillForm.proficiencyScore ? Number(skillForm.proficiencyScore) : null,
      experienceMonths: skillForm.experienceMonths ? Number(skillForm.experienceMonths) : null,
      standardProductivity: skillForm.standardProductivity
        ? Number(skillForm.standardProductivity)
        : null,
      minimumManpower: skillForm.minimumManpower ? Number(skillForm.minimumManpower) : null,
    };

    if (editingSkillId) {
      updateSkill(
        { gangSkillId: editingSkillId, payload },
        {
          onSuccess: () => {
            setSkillModalOpen(false);
            setFeedback({ type: "success", message: "Skill updated successfully." });
          },
          onError: (err) => setFeedback({ type: "error", message: err.message }),
        }
      );
    } else {
      addSkill(payload, {
        onSuccess: () => {
          setSkillModalOpen(false);
          setFeedback({ type: "success", message: "Skill added successfully." });
        },
        onError: (err) => setFeedback({ type: "error", message: err.message }),
      });
    }
  };

  return (
    <div className="stack-gap">
      <div className="gang-detail-header">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1 className="page-header__title">
            {gang.gangName} ({gang.gangCode})
          </h1>
          <p className="page-header__subtitle">Vendor: {gang.vendorName || "-"}</p>
        </div>
        <Button variant="secondary" onClick={onBack}>
          ← Back to Gangs
        </Button>
      </div>

      <div className="gang-detail-scroll">
        <Card title="Gang Details">
          <div className="gang-detail-grid">
            <div className="gang-detail-item">
              <span className="gang-detail-label">Gang Code</span>
              <span className="gang-detail-value">{gang.gangCode}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Gang Name</span>
              <span className="gang-detail-value">{gang.gangName}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Vendor</span>
              <span className="gang-detail-value">{gang.vendorName || "-"}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Gang Size</span>
              <span className="gang-detail-value">{gang.gangSize ?? "-"}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Supervisor Name</span>
              <span className="gang-detail-value">{gang.supervisorName || "-"}</span>
            </div>
            <div className="gang-detail-item">
              <span className="gang-detail-label">Supervisor Contact</span>
              <span className="gang-detail-value">{gang.supervisorContact || "-"}</span>
            </div>
          </div>
        </Card>

        <Card
          title="Gang Availability"
          action={<Button onClick={openAddAvail}>+ Add Availability</Button>}
        >
          {loadingAvail ? (
            <p>Loading availability...</p>
          ) : availabilities.length === 0 ? (
            <p>No availability records found.</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>From</th>
                    <th>Until</th>
                    <th>Manpower</th>
                    <th>Hours/Day</th>
                    <th>Available</th>
                    <th className="actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {availabilities.map((a) => (
                    <tr key={a.availabilityId}>
                      <td>{a.availableFrom}</td>
                      <td>{a.availableUntil}</td>
                      <td>{a.availableManpower ?? "-"}</td>
                      <td>{a.workingHoursPerDay ?? "-"}</td>
                      <td>{a.isAvailable ? "Yes" : "No"}</td>
                      <td className="actions-col">
                        <div className="action-icons">
                          <EditIconButton onClick={() => openEditAvail(a)} />
                          <DeleteIconButton
                            onClick={() =>
                              deleteAvail(a.availabilityId, {
                                onSuccess: () =>
                                  setFeedback({
                                    type: "success",
                                    message: "Availability deleted successfully.",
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
          )}
        </Card>

        <Card title="Gang Skills" action={<Button onClick={openAddSkill}>+ Add Skill</Button>}>
          {loadingSkills ? (
            <p>Loading skills...</p>
          ) : skills.length === 0 ? (
            <p>No skills assigned.</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Activity</th>
                    <th>Proficiency</th>
                    <th>Experience (Mo)</th>
                    <th>Primary</th>
                    <th className="actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {skills.map((s) => (
                    <tr key={s.gangSkillId}>
                      <td>{s.activityType}</td>
                      <td>{s.proficiencyScore ?? "-"}</td>
                      <td>{s.experienceMonths ?? "-"}</td>
                      <td>{s.isPrimarySkill ? "Yes" : "No"}</td>
                      <td className="actions-col">
                        <div className="action-icons">
                          <EditIconButton onClick={() => openEditSkill(s)} />
                          <DeleteIconButton
                            onClick={() =>
                              deleteSkill(s.gangSkillId, {
                                onSuccess: () =>
                                  setFeedback({
                                    type: "success",
                                    message: "Skill deleted successfully.",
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
          )}
        </Card>
      </div>

      <Modal
        isOpen={availModalOpen}
        onClose={() => setAvailModalOpen(false)}
        title={editingAvailId ? "Edit Availability" : "Add Availability"}
      >
        <form onSubmit={handleSaveAvail}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Available From *</label>
              <input
                type="date"
                className="form-input"
                value={availForm.availableFrom}
                onChange={(e) => setAvailForm((p) => ({ ...p, availableFrom: e.target.value }))}
                required
              />
            </div>
            <div className="form-field">
              <label className="form-label">Available Until *</label>
              <input
                type="date"
                className="form-input"
                value={availForm.availableUntil}
                onChange={(e) => setAvailForm((p) => ({ ...p, availableUntil: e.target.value }))}
                required
              />
            </div>
            <div className="form-field">
              <label className="form-label">Manpower</label>
              <input
                type="number"
                className="form-input"
                value={availForm.availableManpower}
                onChange={(e) =>
                  setAvailForm((p) => ({ ...p, availableManpower: e.target.value }))
                }
              />
            </div>
            <div className="form-field">
              <label className="form-label">Hours / Day</label>
              <input
                type="number"
                step="0.5"
                className="form-input"
                value={availForm.workingHoursPerDay}
                onChange={(e) =>
                  setAvailForm((p) => ({ ...p, workingHoursPerDay: e.target.value }))
                }
              />
            </div>
          </div>
          <div className="form-actions">
            <Button variant="secondary" onClick={() => setAvailModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={addingAvail || updatingAvail}>
              {addingAvail || updatingAvail ? "Saving..." : "Save"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={skillModalOpen}
        onClose={() => setSkillModalOpen(false)}
        title={editingSkillId ? "Edit Skill" : "Add Skill"}
      >
        <form onSubmit={handleSaveSkill}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Activity Type *</label>
              <select
                className="form-select"
                value={skillForm.activityTypeId}
                onChange={(e) => setSkillForm((p) => ({ ...p, activityTypeId: e.target.value }))}
                required
              >
                <option value="">Select Activity</option>
                {activityTypes.map((at) => (
                  <option key={at.activityTypeId} value={at.activityTypeId}>
                    {at.activityType}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label className="form-label">Proficiency Score</label>
              <input
                type="number"
                className="form-input"
                value={skillForm.proficiencyScore}
                onChange={(e) =>
                  setSkillForm((p) => ({ ...p, proficiencyScore: e.target.value }))
                }
              />
            </div>
            <div className="form-field">
              <label className="form-label">Experience (Months)</label>
              <input
                type="number"
                className="form-input"
                value={skillForm.experienceMonths}
                onChange={(e) =>
                  setSkillForm((p) => ({ ...p, experienceMonths: e.target.value }))
                }
              />
            </div>
          </div>
          <div className="form-actions">
            <Button variant="secondary" onClick={() => setSkillModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={addingSkill || updatingSkill}>
              {addingSkill || updatingSkill ? "Saving..." : "Save"}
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
    </div>
  );
}
