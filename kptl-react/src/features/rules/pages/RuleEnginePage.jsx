import { useEffect, useState } from "react";
import { Card } from "../../../components/common/Card/Card";
import { Button } from "../../../components/common/Button/Button";
import { StatusModal } from "../../../components/common/StatusModal/StatusModal";
import { useProjectDropdown } from "../../projects/hooks/useProjects";
import { useProjectRules, useSaveProjectRules } from "../hooks/useRules";
import { DEFAULT_PROJECT_RULES, HARD_RULE_OPTIONS } from "../utils/ruleUtils";

export function RuleEnginePage() {
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [rules, setRules] = useState(DEFAULT_PROJECT_RULES);
  const [feedback, setFeedback] = useState(null);

  const { data: projectsRes } = useProjectDropdown();
  const projectOptions = projectsRes?.data || [];

  useEffect(() => {
    if (!selectedProjectId && projectOptions.length > 0) {
      setSelectedProjectId(projectOptions[0].projectId);
    }
  }, [projectOptions, selectedProjectId]);

  const { data: rulesRes, isLoading } = useProjectRules(selectedProjectId);
  const { mutate: saveRules, isPending: saving } = useSaveProjectRules();

  useEffect(() => {
    if (rulesRes?.data) {
      setRules({ ...DEFAULT_PROJECT_RULES, ...rulesRes.data });
    }
  }, [rulesRes]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!selectedProjectId) return;
    saveRules(
      {
        projectId: selectedProjectId,
        payload: {
          ...rules,
          criticalTowerWeight: Number(rules.criticalTowerWeight),
          nearCompleteSectionWeight: Number(rules.nearCompleteSectionWeight),
          nearCompleteThresholdTowers: Number(rules.nearCompleteThresholdTowers),
        },
      },
      {
        onSuccess: () =>
          setFeedback({ type: "success", message: "Project rules saved successfully." }),
        onError: (err) => setFeedback({ type: "error", message: err.message }),
      }
    );
  };

  return (
    <div className="stack-gap">
      <div className="page-header">
        <h1 className="page-header__title">Rule Engine</h1>
        <p className="page-header__subtitle">
          Configure project-wise Hard Rules (blocking) and Soft Rules (prioritization)
        </p>
      </div>

      <StatusModal
        isOpen={Boolean(feedback)}
        type={feedback?.type || "success"}
        message={feedback?.message}
        onClose={() => setFeedback(null)}
      />

      <Card
        title="Project Rules"
        className="ui-card--fill"
        action={
          <select
            className="form-select table-filter-select"
            aria-label="Select project for rules"
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
          >
            <option value="">Select Project</option>
            {projectOptions.map((p) => (
              <option key={p.projectId} value={p.projectId}>
                {p.projectName}
              </option>
            ))}
          </select>
        }
      >
        {!selectedProjectId ? (
          <p>Select a project to configure its rules.</p>
        ) : isLoading ? (
          <p>Loading project rules...</p>
        ) : (
          <form onSubmit={handleSave} className="gang-detail-scroll">
            <div>
              <h3 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "10px" }}>
                Hard Rules (Blocking Conditions)
              </h3>
              <div className="form-grid">
                {HARD_RULE_OPTIONS.map((opt) => (
                  <label
                    key={opt.key}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "10px 12px",
                      border: "1px solid var(--border-color)",
                      borderRadius: "var(--radius-sm)",
                      cursor: "pointer",
                      fontSize: "13px",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(rules[opt.key])}
                      onChange={(e) =>
                        setRules((prev) => ({ ...prev, [opt.key]: e.target.checked }))
                      }
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "10px" }}>
                Soft Rules (Planning Priority Weights)
              </h3>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Critical Tower Weight (1-10)</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    className="form-input"
                    value={rules.criticalTowerWeight}
                    onChange={(e) =>
                      setRules((p) => ({ ...p, criticalTowerWeight: e.target.value }))
                    }
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Near-Complete Section Weight (1-10)</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    className="form-input"
                    value={rules.nearCompleteSectionWeight}
                    onChange={(e) =>
                      setRules((p) => ({ ...p, nearCompleteSectionWeight: e.target.value }))
                    }
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Near-Complete Threshold (Towers Left)</label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    value={rules.nearCompleteThresholdTowers}
                    onChange={(e) =>
                      setRules((p) => ({ ...p, nearCompleteThresholdTowers: e.target.value }))
                    }
                  />
                </div>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    paddingTop: "22px",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(rules.preferNearestGang)}
                    onChange={(e) =>
                      setRules((p) => ({ ...p, preferNearestGang: e.target.checked }))
                    }
                  />
                  <span>Prefer Nearest Available Gang</span>
                </label>
              </div>
            </div>

            <div className="form-actions">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : "Save Rules"}
              </Button>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
