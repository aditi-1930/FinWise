import { Request } from "express";

export interface JwtPayload {
  userId: string;
  email: string;
  name: string;
}

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

export interface GoalInput {
  targetAmount: number;
  availableFunds: number;
  monthlyContribution: number;
  assumedReturnRate: number;
  preferredTenureMonths: number;
  loanInterestRate: number;
}

export interface ScenarioSimulationRequest {
  name: string;
  waitMonths: number;
  loanInterestRate: number;
  loanTenureMonths: number;
  assumedReturnRate?: number;
  returnAssumptionType?: "GUARANTEED" | "MARKET_LINKED";
}

export interface HealthScoreFactors {
  monthlyIncome: number;
  monthlyExpenses: number;
  totalMonthlyEMI: number;
  emergencyFund: number;
  totalAssets: number;
  totalLiabilities: number;
  hasInsurance: boolean;
}
