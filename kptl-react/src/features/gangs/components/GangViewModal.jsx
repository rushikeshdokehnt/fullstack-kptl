import { useState } from "react";
import { Modal } from "../../../components/common/Modal/Modal";
import { Button } from "../../../components/common/Button/Button";
import {
  useActivityTypeDropdown,
  useAddGangAvailability,
  useAddGangSkill,
  useGangAvailability,
  useGangSkills,
} from "../hooks/useGangs";
import "./GangViewModal.css";

const INITIAL_AVAILABILITY = {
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

export function GangViewModal({ gang, onClose }) {
  const [activeTab, setActiveTab] = useState("details");
  const [showAddAvail, setShowAddAvail] = useState(false);
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [availForm, setAvailForm] = useState(INITIAL_AVAILABILITY);
  const [skillForm, setSkillForm] = useState(INITIAL_SKILL);

  const gangId = gang?.gangId;
  const { data: availRes, isLoading: loadingAvail } = useGangAvailability(gangId);
  const { data: skillsRes, isLoading: loadingSkills } = useGangSkills(gangId);
  const { data: activityRes } = useActivityTypeDropdown();

  const { mutate: addAvail, isPending: savingAvail } = useAddGangAvailability(gangId);
  const { mutate: addSkill, isPending: savingSkill } = useAddGangSkill(gangId);

  const availabilities = availRes?.data || [];
  const skills = skillsRes?.data || [];
  const activityTypes = activityRes?.data || [];

  const handleAddAvail = (e) => {
    e.preventDefault();
    addAvail(
      {
        gangId,
        ...availForm,
        availableManpower: availForm.availableManpower ? Number(availForm.availableManpower) : null,
        workingHoursPerDay: availForm.workingHoursPerDay
          ? Number(availForm.workingHoursPerDay)
          : null,
      },
      {
        onSuccess: () => {
          setAvailForm(INITIAL_AVAILABILITY);
          setShowAddAvail(false);
        },
      }
    );
  };

  const handleAddSkill = (e) => {
    e.preventDefault();
    addSkill(
      {
        gangId,
        ...skillForm,
        activityTypeId: Number(skillForm.activityTypeId),
        proficiencyScore: skillForm.proficiencyScore ? Number(skillForm.proficiencyScore) : null,
        experienceMonths: skillForm.experienceMonths ? Number(skillForm.experienceMonths) : null,
        standardProductivity: skillForm.standardProductivity
          ? Number(skillForm.standardProductivity)
          : null,
        minimumManpower: skillForm.minimumManpower ? Number(skillForm.minimumManpower) : null,
      },
      {
        onSuccess: () => {
          setSkillForm(INITIAL_SKILL);
          setShowAddSkill(false);
        },
      }
    );
  };

  return (
    <Modal
      isOpen={Boolean(gang)}
      onClose={onClose}
      title={gang ? `${gang.gangName} (${gang.gangCode})` : "Gang Details"}
      subtitle={gang?.vendorName ? `Vendor: ${gang.vendorName}` : undefined}
    >
      <div className="gang-tabs">
        {[
          { id: "details", label: "Details" },
          { id: "availability", label: `Availability (${availabilities.length})` },
          { id: "skills", label: `Skills (${skills.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`gang-tab-btn ${activeTab === tab.id ? "gang-tab-btn--active" : ""}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "details" && gang && (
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
      )}

      {activeTab === "availability" && (
        <div>
          <div className="gang-section-bar">
            <strong>Availability Windows</strong>
            <Button onClick={() => setShowAddAvail((v) => !v)}>
              {showAddAvail ? "Cancel" : "+ Add Availability"}
            </Button>
          </div>

          {showAddAvail && (
            <form onSubmit={handleAddAvail} style={{ marginBottom: "16px" }}>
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
                    onChange={(e) =>
                      setAvailForm((p) => ({ ...p, availableUntil: e.target.value }))
                    }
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
              </div>
              <div className="form-actions">
                <Button type="submit" disabled={savingAvail}>
                  {savingAvail ? "Saving..." : "Save Availability"}
                </Button>
              </div>
            </form>
          )}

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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "skills" && (
        <div>
          <div className="gang-section-bar">
            <strong>Gang Skills</strong>
            <Button onClick={() => setShowAddSkill((v) => !v)}>
              {showAddSkill ? "Cancel" : "+ Add Skill"}
            </Button>
          </div>

          {showAddSkill && (
            <form onSubmit={handleAddSkill} style={{ marginBottom: "16px" }}>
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
                <Button type="submit" disabled={savingSkill}>
                  {savingSkill ? "Saving..." : "Save Skill"}
                </Button>
              </div>
            </form>
          )}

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
                  </tr>
                </thead>
                <tbody>
                  {skills.map((s) => (
                    <tr key={s.gangSkillId}>
                      <td>{s.activityType}</td>
                      <td>{s.proficiencyScore ?? "-"}</td>
                      <td>{s.experienceMonths ?? "-"}</td>
                      <td>{s.isPrimarySkill ? "Yes" : "No"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
