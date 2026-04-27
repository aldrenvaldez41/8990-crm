export interface LeadScoreInput {
  buyingTimeline: string
  budgetMonthly: number | null
  status: string
  activityCount: number
  budgetThreshold: number
}

export function calculateLeadScore(input: LeadScoreInput): number {
  let score = 0

  if (input.buyingTimeline === '30 Days') score += 30
  else if (input.buyingTimeline === '60 Days') score += 20

  if (input.budgetMonthly !== null && input.budgetMonthly >= input.budgetThreshold) score += 15

  if (input.status === 'Viewing Set' || input.status === 'Viewing Done') score += 20

  if (input.activityCount >= 2) score += 15

  return Math.min(score, 100)
}
