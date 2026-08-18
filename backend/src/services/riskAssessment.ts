export type RiskCategory = "CONSERVATIVE" | "MODERATE" | "AGGRESSIVE";

export interface RiskAnswer {
  questionId: string;
  selectedOptionIndex: number;
  weight?: number;
}

export interface RiskAssessmentResult {
  score: number;
  category: RiskCategory;
  assessmentVersion: string;
  summary: string;
  breakdown: {
    horizonScore: number;
    riskToleranceScore: number;
    lossReactionScore: number;
    financialStabilityScore: number;
  };
}

/**
 * Deterministic rubric-based risk scoring
 */
export function evaluateRiskAssessment(answers: { [key: string]: number }): RiskAssessmentResult {
  // Questions mapped to 0-100 scale
  // Q1: Horizon (0 = <1yr, 1 = 1-3yr, 2 = 3-5yr, 3 = 5-10yr, 4 = 10+ yr)
  const q1 = answers["horizon"] ?? 2;
  const horizonScore = Math.min(100, Math.max(0, (q1 / 4) * 100));

  // Q2: Risk Tolerance (0 = Avoid all loss, 1 = Low risk, 2 = Balanced, 3 = High growth, 4 = Maximum growth)
  const q2 = answers["tolerance"] ?? 2;
  const riskToleranceScore = Math.min(100, Math.max(0, (q2 / 4) * 100));

  // Q3: Loss Reaction (0 = Panic sell immediately, 1 = Sell some, 2 = Hold, 3 = Buy more on dips)
  const q3 = answers["lossReaction"] ?? 2;
  const lossReactionScore = Math.min(100, Math.max(0, (q3 / 3) * 100));

  // Q4: Income / Financial Stability (0 = Unstable, 1 = Variable, 2 = Moderate, 3 = Highly Secure)
  const q4 = answers["stability"] ?? 2;
  const financialStabilityScore = Math.min(100, Math.max(0, (q4 / 3) * 100));

  // Weighted average: Horizon (25%), Tolerance (35%), Loss Reaction (25%), Stability (15%)
  const totalScore = Math.round(
    horizonScore * 0.25 +
    riskToleranceScore * 0.35 +
    lossReactionScore * 0.25 +
    financialStabilityScore * 0.15
  );

  let category: RiskCategory;
  let summary: string;

  if (totalScore < 40) {
    category = "CONSERVATIVE";
    summary = "You prioritize capital preservation and guaranteed returns over high growth. Recommended allocation leans towards fixed deposits, debt funds, and PPF.";
  } else if (totalScore < 70) {
    category = "MODERATE";
    summary = "You seek a balanced approach with moderate growth while managing downside risk. Recommended allocation is a blend of diversified equity index funds and debt instruments.";
  } else {
    category = "AGGRESSIVE";
    summary = "You have a high capacity and appetite for volatility with a long investment horizon. Recommended allocation focuses on equity growth funds, large/mid-cap portfolios, and market-linked instruments.";
  }

  return {
    score: totalScore,
    category,
    assessmentVersion: "v1.0-rubric",
    summary,
    breakdown: {
      horizonScore: Math.round(horizonScore),
      riskToleranceScore: Math.round(riskToleranceScore),
      lossReactionScore: Math.round(lossReactionScore),
      financialStabilityScore: Math.round(financialStabilityScore),
    },
  };
}