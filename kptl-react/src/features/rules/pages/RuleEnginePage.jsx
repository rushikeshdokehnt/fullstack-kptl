import { useEffect, useState } from "react";
import { Card } from "../../../components/common/Card/Card";
import { Button } from "../../../components/common/Button/Button";
import { StatusModal } from "../../../components/common/StatusModal/StatusModal";
import { useProjectDropdown } from "../../projects/hooks/useProjects";
import { useProjectRules, useSaveProjectRules } from "../hooks/useRules";
import {
  DEFAULT_PROJECT_RULES,
  DEFAULT_SOFT_RULE_WEIGHTS,
  HARD_RULE_OPTIONS,
  SOFT_RULE_FACTORS,
  rebalanceWeights,
} from "../utils/ruleUtils";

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
    const weightPayload = SOFT_RULE_FACTORS.reduce((acc, factor) => {
      acc[factor.key] = Number(rules[factor.key]) || 0;
      return acc;
    }, {});

    saveRules(
      {
        projectId: selectedProjectId,
        payload: {
          ...rules,
          ...weightPayload,
        },
      },
      {
        onSuccess: () =>
          setFeedback({ type: "success", message: "Project rules saved successfully." }),
        onError: (err) => setFeedback({ type: "error", message: err.message }),
      }
    );
  };

  const totalWeight = SOFT_RULE_FACTORS.reduce(
    (sum, factor) => sum + (Number(rules[factor.key]) || 0),
    0
  );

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

            <div
              style={{
                marginTop: "20px",
                padding: "16px",
                border: "1px solid var(--border-color)",
                borderRadius: "var(--radius-md, 10px)",
                background: "var(--surface-bg, #ffffff)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "12px",
                  marginBottom: "14px",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <h3 style={{ fontSize: "15px", fontWeight: 600, margin: 0 }}>
                    Project priority configuration
                  </h3>
                  <p style={{ fontSize: "12px", color: "var(--text-muted, #6b7280)", margin: "4px 0 0" }}>
                    Adjust the importance of each planning factor. Weights are automatically normalized.
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: 600,
                      padding: "4px 10px",
                      borderRadius: "999px",
                      background: "var(--bg-subtle, #f3f4f6)",
                    }}
                  >
                    Total: {totalWeight.toFixed(1)}%
                  </span>
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() =>
                      setRules((prev) => ({ ...prev, ...DEFAULT_SOFT_RULE_WEIGHTS }))
                    }
                  >
                    Reset Defaults
                  </Button>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {SOFT_RULE_FACTORS.map((factor) => {
                  const value = Number(rules[factor.key]) || 0;
                  return (
                    <div key={factor.key} style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          fontSize: "13px",
                        }}
                      >
                        <span style={{ fontWeight: 500 }}>{factor.label}</span>
                        <span style={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                          {value.toFixed(1)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="0.5"
                        aria-label={factor.label}
                        value={value}
                        onChange={(e) =>
                          setRules((prev) => rebalanceWeights(prev, factor.key, e.target.value))
                        }
                        style={{ width: "100%", cursor: "pointer" }}
                      />
                    </div>
                  );
                })}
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
