import axios from "axios";
import {
  AuthResponse,
  FinancialProfile,
  HealthAnalysis,
  Asset,
  Liability,
  UserInsurancePolicy,
  RiskProfile,
  ProfileHistoryPoint,
  Goal,
  GoalContribution,
  GoalProgress,
  GoalScenario,
  LoanProductItem,
  InsuranceProductItem,
  MarketHistoryPoint,
  StockAnalytics,
  RecommendationItem,
  NotificationItem,
} from "../types/index";

const API_BASE_URL = "/api/v1";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach Authorization header if access token exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("finwise_access_token");
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle refresh token on 401
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem("finwise_refresh_token");
      if (refreshToken) {
        try {
          const res = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
          const newAccessToken = res.data.accessToken;
          localStorage.setItem("finwise_access_token", newAccessToken);
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return api(originalRequest);
        } catch (refreshErr) {
          localStorage.removeItem("finwise_access_token");
          localStorage.removeItem("finwise_refresh_token");
          localStorage.removeItem("finwise_user");
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

// 1. Auth API
export const authApi = {
  login: async (credentials: { email: string; password: string }): Promise<AuthResponse> => {
    const res = await api.post("/auth/login", credentials);
    return res.data;
  },
  register: async (data: { name: string; email: string; password: string; phone?: string }): Promise<AuthResponse> => {
    const res = await api.post("/auth/register", data);
    return res.data;
  },
  getMe: async () => {
    const res = await api.get("/auth/me");
    return res.data;
  },
};

// 2. Profile API
export const profileApi = {
  getProfile: async (): Promise<{ profile: FinancialProfile; healthAnalysis: HealthAnalysis }> => {
    const res = await api.get("/profile");
    return res.data;
  },
  updateProfile: async (data: Partial<FinancialProfile> & { changeReason?: string }) => {
    const res = await api.put("/profile", data);
    return res.data;
  },
  addAsset: async (data: Omit<Asset, "id" | "profileId">): Promise<{ asset: Asset }> => {
    const res = await api.post("/profile/assets", data);
    return res.data;
  },
  updateAsset: async (id: number, data: Partial<Asset>): Promise<{ asset: Asset }> => {
    const res = await api.put(`/profile/assets/${id}`, data);
    return res.data;
  },
  deleteAsset: async (id: number): Promise<void> => {
    await api.delete(`/profile/assets/${id}`);
  },
  addLiability: async (data: Omit<Liability, "id" | "profileId">): Promise<{ liability: Liability }> => {
    const res = await api.post("/profile/liabilities", data);
    return res.data;
  },
  updateLiability: async (id: number, data: Partial<Liability>): Promise<{ liability: Liability }> => {
    const res = await api.put(`/profile/liabilities/${id}`, data);
    return res.data;
  },
  deleteLiability: async (id: number): Promise<void> => {
    await api.delete(`/profile/liabilities/${id}`);
  },
  addInsurance: async (data: Omit<UserInsurancePolicy, "id" | "profileId">): Promise<{ policy: UserInsurancePolicy }> => {
    const res = await api.post("/profile/insurance", data);
    return res.data;
  },
  deleteInsurance: async (id: number): Promise<void> => {
    await api.delete(`/profile/insurance/${id}`);
  },
  submitRiskAssessment: async (answers: Record<string, number>): Promise<{ riskProfile: RiskProfile; evaluation: any }> => {
    const res = await api.put("/profile/risk-assessment", { answers });
    return res.data;
  },
  getProfileHistory: async (): Promise<{ history: ProfileHistoryPoint[] }> => {
    const res = await api.get("/profile/history");
    return res.data;
  },
};

// 3. Goal API
export const goalsApi = {
  getGoals: async (): Promise<{ goals: Goal[] }> => {
    const res = await api.get("/goals");
    return res.data;
  },
  getGoalById: async (id: number): Promise<{ goal: Goal }> => {
    const res = await api.get(`/goals/${id}`);
    return res.data;
  },
  createGoal: async (data: {
    goalType: string;
    name: string;
    targetAmount: number;
    targetDate: string;
    priority?: string;
    goalDetails?: any;
  }): Promise<{ goal: Goal }> => {
    const res = await api.post("/goals", data);
    return res.data;
  },
  updateGoal: async (id: number, data: Partial<Goal>): Promise<{ goal: Goal }> => {
    const res = await api.put(`/goals/${id}`, data);
    return res.data;
  },
  deleteGoal: async (id: number): Promise<void> => {
    await api.delete(`/goals/${id}`);
  },
  addContribution: async (goalId: number, data: { amount: number; source?: string }): Promise<{ contribution: GoalContribution; goal: Goal }> => {
    const res = await api.post(`/goals/${goalId}/contributions`, data);
    return res.data;
  },
  getGoalProgress: async (goalId: number): Promise<GoalProgress> => {
    const res = await api.get(`/goals/${goalId}/progress`);
    return res.data;
  },
};

// 4. Decision Simulator API
export const simulatorApi = {
  simulateScenarios: async (
    goalId: number,
    scenarios: Array<{
      name: string;
      waitMonths: number;
      loanInterestRate: number;
      loanTenureMonths: number;
      assumedReturnRate?: number;
      returnAssumptionType?: "GUARANTEED" | "MARKET_LINKED";
      monthlyContribution?: number;
    }>
  ): Promise<{
    scenarios: GoalScenario[];
    comparison: {
      cheapestOption: string;
      savingsIfWait: number;
      emiDifference: number;
      tradeoffSummary: string;
      disclaimer?: string | null;
    } | null;
    goal: { id: number; name: string; targetAmount: number; currentSavedAmount: number };
  }> => {
    const res = await api.post(`/goals/${goalId}/scenarios/simulate`, { scenarios });
    return res.data;
  },
};

// 5. Products API
export const productsApi = {
  getLoans: async (params?: { type?: string; amount?: number; tenureMonths?: number }): Promise<{ products: LoanProductItem[]; query: any }> => {
    const res = await api.get("/products/loans", { params });
    return res.data;
  },
  getInsurance: async (params?: { type?: string; coverageMin?: number }): Promise<{ products: InsuranceProductItem[]; query: any }> => {
    const res = await api.get("/products/insurance", { params });
    return res.data;
  },
  getProductById: async (id: number) => {
    const res = await api.get(`/products/${id}`);
    return res.data;
  },
};

// 6. Market Data API
export const marketApi = {
  getSymbols: async (): Promise<{ symbols: Array<{ symbol: string; companyName: string; dataPoints: number }> }> => {
    const res = await api.get("/market/symbols");
    return res.data;
  },
  getHistory: async (symbol: string, range: string = "5Y"): Promise<{ symbol: string; companyName: string; history: MarketHistoryPoint[] }> => {
    const res = await api.get(`/market/${symbol}/history`, { params: { range } });
    return res.data;
  },
  getAnalytics: async (symbol: string): Promise<{ analytics: StockAnalytics }> => {
    const res = await api.get(`/market/${symbol}/analytics`);
    return res.data;
  },
};

// 7. Recommendations & Notifications API
export const recommendationsApi = {
  getRecommendations: async (status: string = "ACTIVE"): Promise<{ recommendations: RecommendationItem[] }> => {
    const res = await api.get("/recommendations", { params: { status } });
    return res.data;
  },
  updateStatus: async (id: number, status: "DISMISSED" | "ACTED_ON"): Promise<{ recommendation: RecommendationItem }> => {
    const res = await api.put(`/recommendations/${id}/status`, { status });
    return res.data;
  },
};

export const notificationsApi = {
  getNotifications: async (unreadOnly: boolean = false): Promise<{ notifications: NotificationItem[]; unreadCount: number }> => {
    const res = await api.get("/notifications", { params: { unreadOnly: unreadOnly ? "true" : "false" } });
    return res.data;
  },
  markAsRead: async (id: number): Promise<void> => {
    await api.put(`/notifications/${id}/read`);
  },
  markAllAsRead: async (): Promise<void> => {
    await api.put("/notifications/read-all");
  },
};

// 8. AI Assistant API
export const assistantApi = {
  chat: async (message: string, conversationId?: string): Promise<{ reply: string; toolCallsUsed: string[]; conversationId: string; timestamp: string }> => {
    const res = await api.post("/assistant/chat", { message, conversationId });
    return res.data;
  },
};