import type {
  ActivityRhythm,
  FeaturedRepo,
  LanguageStat,
  WrappedMetrics,
} from '#shared/types/wrapped'
import type { GitHubEventResponse, GitHubRawData, GitHubRepoResponse } from './github'

const WEEKDAYS_PT = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
] as const

const TIME_SLOTS = [
  { label: 'Madrugada (00h–05h)', min: 0, max: 5 },
  { label: 'Manhã (06h–11h)', min: 6, max: 11 },
  { label: 'Tarde (12h–17h)', min: 12, max: 17 },
  { label: 'Noite (18h–23h)', min: 18, max: 23 },
] as const

function calculateTopLanguages(repos: GitHubRepoResponse[]): LanguageStat[] {
  const counts = new Map<string, number>()
  let totalWithLanguage = 0

  for (const repo of repos) {
    if (!repo.language) continue
    counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1)
    totalWithLanguage += 1
  }

  if (totalWithLanguage === 0) {
    return []
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, count]) => ({
      name,
      count,
      percentage: Math.round((count / totalWithLanguage) * 100),
    }))
}

function findFeaturedRepo(repos: GitHubRepoResponse[]): FeaturedRepo | null {
  if (repos.length === 0) {
    return null
  }

  const sorted = [...repos].sort(
    (a, b) => b.stargazers_count - a.stargazers_count || b.forks_count - a.forks_count,
  )
  const best = sorted[0]
  if (!best) return null

  return {
    name: best.name,
    fullName: best.full_name,
    description: best.description,
    stars: best.stargazers_count,
    forks: best.forks_count,
    language: best.language,
    url: best.html_url,
  }
}

function getBrazilDateParts(isoDate: string): { weekday: number; hour: number } {
  const date = new Date(isoDate)
  // Ajusta para America/Sao_Paulo (UTC-3) de forma determinística
  const brazilTime = new Date(date.getTime() - 3 * 60 * 60 * 1000)
  return {
    weekday: brazilTime.getUTCDay(),
    hour: brazilTime.getUTCHours(),
  }
}

function calculateRhythm(events: GitHubEventResponse[]): ActivityRhythm {
  const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000
  const recentEvents = events
    .filter((event) => new Date(event.created_at).getTime() >= thirtyDaysAgo)
    .slice(0, 300)

  if (recentEvents.length === 0) {
    return {
      busiestDay: 'Sem atividade recente',
      busiestDayCount: 0,
      busiestTimeSlot: 'Sem faixa definida',
      busiestTimeSlotCount: 0,
      totalEventsAnalyzed: 0,
      periodDays: 30,
      maxEventsLimit: 300,
    }
  }

  const dayCounts = new Array<number>(7).fill(0)
  const slotCounts = new Map<string, number>()

  for (const event of recentEvents) {
    const { weekday, hour } = getBrazilDateParts(event.created_at)
    dayCounts[weekday] = (dayCounts[weekday] ?? 0) + 1

    const slot =
      TIME_SLOTS.find((s) => hour >= s.min && hour <= s.max)?.label ?? TIME_SLOTS[0].label
    slotCounts.set(slot, (slotCounts.get(slot) ?? 0) + 1)
  }

  let bestDayIndex = 0
  let bestDayCount = -1
  for (let i = 0; i < dayCounts.length; i++) {
    const count = dayCounts[i] ?? 0
    if (count > bestDayCount) {
      bestDayCount = count
      bestDayIndex = i
    }
  }

  let bestSlot = TIME_SLOTS[0].label as string
  let bestSlotCount = 0
  for (const [label, count] of slotCounts.entries()) {
    if (count > bestSlotCount) {
      bestSlotCount = count
      bestSlot = label
    }
  }

  return {
    busiestDay: WEEKDAYS_PT[bestDayIndex] ?? 'Segunda-feira',
    busiestDayCount: bestDayCount,
    busiestTimeSlot: bestSlot,
    busiestTimeSlotCount: bestSlotCount,
    totalEventsAnalyzed: recentEvents.length,
    periodDays: 30,
    maxEventsLimit: 300,
  }
}

export function calculateWrappedMetrics(raw: GitHubRawData, year: number): WrappedMetrics {
  const totalStars = raw.repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0)

  return {
    username: raw.user.login.toLowerCase(),
    name: raw.user.name || raw.user.login,
    avatarUrl: raw.user.avatar_url,
    bio: raw.user.bio,
    profileUrl: raw.user.html_url,
    year,
    publicRepos: raw.user.public_repos,
    followers: raw.user.followers,
    following: raw.user.following,
    totalStars,
    topLanguages: calculateTopLanguages(raw.repos),
    featuredRepo: findFeaturedRepo(raw.repos),
    rhythm: calculateRhythm(raw.events),
    generatedAt: new Date().toISOString(),
  }
}
