import { apiClient } from "../../../api/apiClient";

export const pythonPlanService = {
  generateRoughPlan: async ({ projectId, activityType, workStartDate }) => {
    const params = new URLSearchParams({
      projectId,
      activityType: activityType || "FOUNDATION",
    });
    if (workStartDate) {
      params.set("workStartDate", workStartDate);
    }
    const res = await apiClient.post(`/python/rough-plan?${params.toString()}`);
    return res.data;
  },

  approvePlan: async (payload) => {
    const res = await apiClient.post("/python/approve-plan", payload);
    return res.data;
  },

  completeActivity: async (payload) => {
    const res = await apiClient.post("/python/complete-activity", payload);
    return res.data;
  },
};
