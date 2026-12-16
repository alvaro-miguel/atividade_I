export type ReactionKind = 'fogo' | 'palmas' | 'uau'

export type ReactionCounts = Record<ReactionKind, number>

export type StoryScreenSlug = 'numeros' | 'linguagens' | 'destaque' | 'ritmo' | 'resumo'

export const STORY_SCREENS: readonly StoryScreenSlug[] = [
  'numeros',
  'linguagens',
  'destaque',
  'ritmo',
  'resumo',
] as const

export interface LanguageStat {
  name: string
  count: number
  percentage: number
}

export interface FeaturedRepo {
  name: string
  fullName: string
  description: string | null
  stars: number
  forks: number
  language: string | null
  url: string
}

export interface ActivityRhythm {
  busiestDay: string
  busiestDayCount: number
  busiestTimeSlot: string
  busiestTimeSlotCount: number
  totalEventsAnalyzed: number
  periodDays: number
  maxEventsLimit: number
}

export interface WrappedMetrics {
  username: string
  name: string
  avatarUrl: string
  bio: string | null
  profileUrl: string
  year: number
  publicRepos: number
  followers: number
  following: number
  totalStars: number
  topLanguages: LanguageStat[]
  featuredRepo: FeaturedRepo | null
  rhythm: ActivityRhythm
  generatedAt: string
}

export interface WrappedRecord {
  id: string
  username: string
  year: number
  data: WrappedMetrics
  views: number
  created_at: string
  updated_at: string
}

export interface WrappedWithReactions extends WrappedRecord {
  reactions: ReactionCounts
  totalReactions: number
}

export interface RankingItem {
  id: string
  username: string
  name: string
  avatarUrl: string
  year: number
  views: number
  totalStars: number
  topLanguage: string | null
  reactions: ReactionCounts
  totalReactions: number
}

export interface RankingResponse {
  mostViewed: RankingItem[]
  mostReacted: RankingItem[]
  updatedAt: string
}
