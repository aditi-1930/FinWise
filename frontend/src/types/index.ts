export interface User {
  id: number;
  name: string;
  email: string;
  profileCompleted?: boolean;
}

export interface AuthResponse {
  message: string;
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface Asset {
  id: number;
  profileId: number;
  assetType: "SAVINGS" | "FD" | "MUTUAL_FUND" | "STOCK" | "GOLD" | "PROPERTY" | "PPF" | "NPS" | "OTHER";
  name: string;
  currentValue: number;
  purchaseValue?: number | null;
  institution?: string | null;
}

export interface Liability {
  id: number;
  profileId: number;
  liabilityType: "EDUCATION_LOAN" | "HOME_LOAN" | "PERSONAL_LOAN" | "VEHICLE_LOAN" | "CREDIT_CARD" | "OTHER";
  name: string;
  principalAmount: number;
  outstandingAmount: number;
  interestRate: number;
  monthlyEmi: number;
  remainingMonths: number;
  institution?: string | null;
  startDate: string;
  endDate?: string | null;
  status: "ACTIVE" | "CLOSED" | "DEFAULTED";
}

export interface UserInsurancePolicy {
  id: number;
  profileId: number;
  policyType: "HEALTH" | "LIFE" | "VEHICLE" | "OTHER";
  provider: string;
  policyName: string;
  coverageAmount: number;
  premiumAmount: number;
  premiumFrequency: "MONTHLY" | "ANNUAL";
  startDate: string;
  renewalDate?: string | null;
  status: "ACTIVE" | "LAPSED" | "CLOSED";
}

export interface RiskProfile {
  id: number;
  profileId: number;
  score: number;
  category: "CONSERVATIVE" | "MODERATE" | "AGGRESSIVE";
  assessmentVersion: string;
  assessedAt: string;
}

export interface HealthAnalysis {
  score: number;
  breakdown: {
    savingsScore: number;
    debtScore: number;
    emergencyScore: number;
    assetLiabilityScore: number;
    insuranceScore: number;
  };
  metrics: {
    savingsRatePct: number;
    debtToIncomePct: number;
    emergencyFundMonths: number;
    assetsToLiabilitiesRatio: number;
    netWorth: number;
  };
}

export interface FinancialProfile {
  id: number;
  userId: number;
  monthlyIncome: number;
  annualIncome: number;
  monthlyExpenses: number;
  emergencyFund: number;
  creditScore?: number | null;
  profileCompleted: boolean;
  totalAssets: number;
  totalLiabilities: number;
  totalMonthlyEMI: number;
  netWorth: number;
  assets: Asset[];
  liabilities: Liability[];
  insurancePolicies: UserInsurancePolicy[];
  riskProfile?: RiskProfile | null;
}

export interface ProfileHistoryPoint {
  id: number;
  profileId: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  totalAssets: number;
  totalLiabilities: number;
  changedAt: string;
  changeReason?: string | null;
}

export interface GoalContribution {
  id: number;
  goalId: number;
  amount: number;
  contributedAt: string;
  source?: string | null;
}

export interface GoalScenario {
  id: number;
  goalId: number;
  scenarioName: string;
  monthsToGoal: number;
  initialAmount: number;
  monthlyContribution: number;
  investmentAmount: number;
  expectedReturnRate: number;
  returnAssumptionType: "GUARANTEED" | "MARKET_LINKED";
  loanAmount: number;
  loanInterestRate: number;
  loanTenureMonths: number;
  emi: number;
  totalInterest: number;
  projectedValue: number;
  totalCost: number;
  isStale: boolean;
  calculatedAt: string;
  investmentGain?: number;
  projectedSavings?: number;
}

export interface Goal {
  id: number;
  userId: number;
  goalType: "VEHICLE" | "EDUCATION" | "HOUSE" | "TRAVEL" | "MARRIAGE" | "RETIREMENT" | "EMERGENCY_FUND" | "INVESTMENT" | "OTHER";
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  status: "ACTIVE" | "ACHIEVED" | "ABANDONED" | "PAUSED";
  goalDetails?: any;
  percentComplete?: number;
  contributions?: GoalContribution[];
  scenarios?: GoalScenario[];
}

export interface GoalProgress {
  goalId: number;
  goalName: string;
  targetAmount: number;
  currentAmount: number;
  percentComplete: number;
  monthsRemaining: number;
  requiredMonthlySavings: number;
  monthlySurplus: number;
  onTrack: boolean;
  projectedShortfall: number;
  status: string;
}

export interface LoanProductItem {
  id: number;
  providerName: string;
  productName: string;
  productType: string;
  description?: string | null;
  sourceUrl: string;
  lastUpdatedAt: string;
  interestRateMin: number;
  interestRateMax: number;
  maxTenureMonths: number;
  processingFee: number;
  minimumAmount: number;
  maximumAmount: number;
  collateralRequired: boolean;
  eligibility: string;
  pros: string;
  cons: string;
  simulatedQuote?: {
    loanAmount: number;
    tenureMonths: number;
    minMonthlyEmi: number;
    maxMonthlyEmi: number;
    minTotalInterest: number;
    maxTotalInterest: number;
  };
}

export interface InsuranceProductItem {
  id: number;
  providerName: string;
  productName: string;
  productType: string;
  description?: string | null;
  sourceUrl: string;
  lastUpdatedAt: string;
  coverageAmount: number;
  premiumFrequency: string;
  waitingPeriod: string;
  networkHospitals?: number | null;
  roomRentLimit?: string | null;
  restorationBenefit: boolean;
  pros: string;
  cons: string;
}

export interface MarketHistoryPoint {
  id: number;
  symbol: string;
  companyName: string;
  date: string;
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  closePrice: number;
  volume: string;
  source: string;
}

export interface StockAnalytics {
  symbol: string;
  companyName: string;
  currentPrice: number;
  annualizedReturnPct: number;
  volatilityPct: number;
  maxDrawdownPct: number;
  movingAverage50: number | null;
  movingAverage200: number | null;
  currentPE: number | null;
  dataPointsCount: number;
  firstDate: string;
  lastDate: string;
  disclaimer: string;
}

export interface RecommendationItem {
  id: number;
  userId: number;
  goalId?: number | null;
  planId?: number | null;
  recommendationType: string;
  title: string;
  description: string;
  priority: "LOW" | "MEDIUM" | "HIGH";
  status: "ACTIVE" | "DISMISSED" | "ACTED_ON" | "EXPIRED";
  createdAt: string;
}

export interface NotificationItem {
  id: number;
  userId: number;
  goalId?: number | null;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  content: string;
  toolCallsUsed?: string[];
  timestamp: string;
}