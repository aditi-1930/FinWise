import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  profileApi,
  goalsApi,
  simulatorApi,
  productsApi,
  marketApi,
  notificationsApi,
  recommendationsApi,
  assistantApi,
} from "../api/client";

export function useProfile() {
  const queryClient = useQueryClient();

  const profileQuery = useQuery({
    queryKey: ["profile"],
    queryFn: profileApi.getProfile,
    staleTime: 1000 * 60 * 5,
  });

  const updateProfileMutation = useMutation({
    mutationFn: profileApi.updateProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["profile-history"] });
    },
  });

  const addAssetMutation = useMutation({
    mutationFn: profileApi.addAsset,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["profile"] }),
  });

  const deleteAssetMutation = useMutation({
    mutationFn: profileApi.deleteAsset,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["profile"] }),
  });

  const addLiabilityMutation = useMutation({
    mutationFn: profileApi.addLiability,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["profile"] }),
  });

  const deleteLiabilityMutation = useMutation({
    mutationFn: profileApi.deleteLiability,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["profile"] }),
  });

  const addInsuranceMutation = useMutation({
    mutationFn: profileApi.addInsurance,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["profile"] }),
  });

  const deleteInsuranceMutation = useMutation({
    mutationFn: profileApi.deleteInsurance,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["profile"] }),
  });

  const riskAssessmentMutation = useMutation({
    mutationFn: profileApi.submitRiskAssessment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["profile"] }),
  });

  return {
    ...profileQuery,
    profile: profileQuery.data?.profile,
    healthAnalysis: profileQuery.data?.healthAnalysis,
    updateProfile: updateProfileMutation.mutateAsync,
    addAsset: addAssetMutation.mutateAsync,
    deleteAsset: deleteAssetMutation.mutateAsync,
    addLiability: addLiabilityMutation.mutateAsync,
    deleteLiability: deleteLiabilityMutation.mutateAsync,
    addInsurance: addInsuranceMutation.mutateAsync,
    deleteInsurance: deleteInsuranceMutation.mutateAsync,
    submitRiskAssessment: riskAssessmentMutation.mutateAsync,
  };
}

export function useGoals() {
  const queryClient = useQueryClient();

  const goalsQuery = useQuery({
    queryKey: ["goals"],
    queryFn: goalsApi.getGoals,
  });

  const createGoalMutation = useMutation({
    mutationFn: goalsApi.createGoal,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goals"] }),
  });

  const addContributionMutation = useMutation({
    mutationFn: ({ goalId, data }: { goalId: number; data: { amount: number; source?: string } }) =>
      goalsApi.addContribution(goalId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["goals"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
  });

  const deleteGoalMutation = useMutation({
    mutationFn: goalsApi.deleteGoal,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["goals"] }),
  });

  return {
    ...goalsQuery,
    goals: goalsQuery.data?.goals || [],
    createGoal: createGoalMutation.mutateAsync,
    addContribution: addContributionMutation.mutateAsync,
    deleteGoal: deleteGoalMutation.mutateAsync,
  };
}

export function useGoalDetail(id: number) {
  const queryClient = useQueryClient();

  const goalQuery = useQuery({
    queryKey: ["goal", id],
    queryFn: () => goalsApi.getGoalById(id),
    enabled: !!id,
  });

  const progressQuery = useQuery({
    queryKey: ["goal-progress", id],
    queryFn: () => goalsApi.getGoalProgress(id),
    enabled: !!id,
  });

  return {
    goal: goalQuery.data?.goal,
    progress: progressQuery.data,
    isLoading: goalQuery.isLoading || progressQuery.isLoading,
    refetch: () => {
      goalQuery.refetch();
      progressQuery.refetch();
    },
  };
}

export function useScenarios() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ goalId, scenarios }: { goalId: number; scenarios: any[] }) =>
      simulatorApi.simulateScenarios(goalId, scenarios),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["goal", variables.goalId] });
    },
  });
}

export function useProducts(type?: string, amount?: number, tenureMonths?: number) {
  const loansQuery = useQuery({
    queryKey: ["loan-products", type, amount, tenureMonths],
    queryFn: () => productsApi.getLoans({ type: type === "ALL" ? undefined : type, amount, tenureMonths }),
  });

  const insuranceQuery = useQuery({
    queryKey: ["insurance-products", type],
    queryFn: () => productsApi.getInsurance({ type: type === "ALL" ? undefined : type }),
  });

  return {
    loans: loansQuery.data?.products || [],
    isLoadingLoans: loansQuery.isLoading,
    insurance: insuranceQuery.data?.products || [],
    isLoadingInsurance: insuranceQuery.isLoading,
  };
}

export function useMarket(symbol: string = "NIFTY50", range: string = "5Y") {
  const symbolsQuery = useQuery({
    queryKey: ["market-symbols"],
    queryFn: marketApi.getSymbols,
  });

  const historyQuery = useQuery({
    queryKey: ["market-history", symbol, range],
    queryFn: () => marketApi.getHistory(symbol, range),
    enabled: !!symbol,
  });

  const analyticsQuery = useQuery({
    queryKey: ["market-analytics", symbol],
    queryFn: () => marketApi.getAnalytics(symbol),
    enabled: !!symbol,
  });

  return {
    symbols: symbolsQuery.data?.symbols || [],
    history: historyQuery.data?.history || [],
    analytics: analyticsQuery.data?.analytics,
    isLoading: historyQuery.isLoading || analyticsQuery.isLoading,
  };
}

export function useNotifications() {
  const queryClient = useQueryClient();

  const notificationsQuery = useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationsApi.getNotifications(),
    refetchInterval: 30000,
  });

  const markReadMutation = useMutation({
    mutationFn: notificationsApi.markAsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  const markAllReadMutation = useMutation({
    mutationFn: notificationsApi.markAllAsRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  return {
    notifications: notificationsQuery.data?.notifications || [],
    unreadCount: notificationsQuery.data?.unreadCount || 0,
    markAsRead: markReadMutation.mutateAsync,
    markAllAsRead: markAllReadMutation.mutateAsync,
  };
}