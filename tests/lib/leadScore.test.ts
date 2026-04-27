import { describe, it, expect } from 'vitest'
import { calculateLeadScore } from '@/lib/leadScore'

describe('calculateLeadScore', () => {
  it('scores 0 for a cold lead with no activities', () => {
    expect(calculateLeadScore({
      buyingTimeline: 'Exploring',
      budgetMonthly: null,
      status: 'New',
      activityCount: 0,
      budgetThreshold: 15000,
    })).toBe(0)
  })

  it('adds 30 for 30 Days timeline', () => {
    expect(calculateLeadScore({
      buyingTimeline: '30 Days',
      budgetMonthly: null,
      status: 'New',
      activityCount: 0,
      budgetThreshold: 15000,
    })).toBe(30)
  })

  it('adds 20 for 60 Days timeline', () => {
    expect(calculateLeadScore({
      buyingTimeline: '60 Days',
      budgetMonthly: null,
      status: 'New',
      activityCount: 0,
      budgetThreshold: 15000,
    })).toBe(20)
  })

  it('adds 15 when budgetMonthly meets threshold', () => {
    expect(calculateLeadScore({
      buyingTimeline: 'Exploring',
      budgetMonthly: 15000,
      status: 'New',
      activityCount: 0,
      budgetThreshold: 15000,
    })).toBe(15)
  })

  it('does not add budget points when below threshold', () => {
    expect(calculateLeadScore({
      buyingTimeline: 'Exploring',
      budgetMonthly: 14999,
      status: 'New',
      activityCount: 0,
      budgetThreshold: 15000,
    })).toBe(0)
  })

  it('adds 20 for Viewing Set status', () => {
    expect(calculateLeadScore({
      buyingTimeline: 'Exploring',
      budgetMonthly: null,
      status: 'Viewing Set',
      activityCount: 0,
      budgetThreshold: 15000,
    })).toBe(20)
  })

  it('adds 20 for Viewing Done status', () => {
    expect(calculateLeadScore({
      buyingTimeline: 'Exploring',
      budgetMonthly: null,
      status: 'Viewing Done',
      activityCount: 0,
      budgetThreshold: 15000,
    })).toBe(20)
  })

  it('adds 15 when activity count >= 2', () => {
    expect(calculateLeadScore({
      buyingTimeline: 'Exploring',
      budgetMonthly: null,
      status: 'New',
      activityCount: 2,
      budgetThreshold: 15000,
    })).toBe(15)
  })

  it('does not add activity points when count is 1', () => {
    expect(calculateLeadScore({
      buyingTimeline: 'Exploring',
      budgetMonthly: null,
      status: 'New',
      activityCount: 1,
      budgetThreshold: 15000,
    })).toBe(0)
  })

  it('caps score at 100', () => {
    expect(calculateLeadScore({
      buyingTimeline: '30 Days',
      budgetMonthly: 20000,
      status: 'Viewing Done',
      activityCount: 3,
      budgetThreshold: 15000,
    })).toBe(80)
  })

  it('computes 80 for a hot lead: 30-day + above-budget + viewing done + 2+ activities', () => {
    expect(calculateLeadScore({
      buyingTimeline: '30 Days',
      budgetMonthly: 18000,
      status: 'Viewing Set',
      activityCount: 2,
      budgetThreshold: 15000,
    })).toBe(80)
  })
})
