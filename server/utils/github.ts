export interface GitHubUserResponse {
  login: string
  name: string | null
  avatar_url: string
  bio: string | null
  html_url: string
  public_repos: number
  followers: number
  following: number
}

export interface GitHubRepoResponse {
  name: string
  full_name: string
  description: string | null
  html_url: string
  stargazers_count: number
  forks_count: number
  language: string | null
  fork: boolean
}

export interface GitHubEventResponse {
  id: string
  type: string
  created_at: string
}

export interface GitHubRawData {
  user: GitHubUserResponse
  repos: GitHubRepoResponse[]
  events: GitHubEventResponse[]
}

const GITHUB_API_BASE = 'https://api.github.com'

function getGitHubHeaders(): Record<string, string> {
  const config = useRuntimeConfig()
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'github-wrapped-nuxt',
    'X-GitHub-Api-Version': '2022-11-28',
  }

  if (config.githubToken) {
    headers.Authorization = `Bearer ${config.githubToken}`
  }

  return headers
}

async function githubFetch<T>(path: string): Promise<T> {
  const response = await fetch(`${GITHUB_API_BASE}${path}`, {
    headers: getGitHubHeaders(),
  })

  if (response.status === 404) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Usuário não encontrado no GitHub.',
    })
  }

  if (response.status === 403 || response.status === 429) {
    throw createError({
      statusCode: 429,
      statusMessage:
        'Limite de requisições da API do GitHub atingido. Tente novamente em alguns minutos.',
    })
  }

  if (!response.ok) {
    throw createError({
      statusCode: 502,
      statusMessage: `Erro ao consultar a API do GitHub (HTTP ${response.status}).`,
    })
  }

  return (await response.json()) as T
}

async function fetchRecentPublicEvents(username: string): Promise<GitHubEventResponse[]> {
  const encoded = encodeURIComponent(username)
  const firstPage = await githubFetch<GitHubEventResponse[]>(
    `/users/${encoded}/events/public?per_page=100&page=1`,
  )

  if (firstPage.length < 100) {
    return firstPage
  }

  // A API pública de eventos do GitHub retorna no máximo 300 eventos (3 páginas de 100)
  const [page2, page3] = await Promise.all([
    githubFetch<GitHubEventResponse[]>(
      `/users/${encoded}/events/public?per_page=100&page=2`,
    ).catch(() => [] as GitHubEventResponse[]),
    githubFetch<GitHubEventResponse[]>(
      `/users/${encoded}/events/public?per_page=100&page=3`,
    ).catch(() => [] as GitHubEventResponse[]),
  ])

  return [...firstPage, ...page2, ...page3].slice(0, 300)
}

import { normalizeCacheKeyPart } from './cache'

export async function fetchGitHubRawDataFresh(username: string): Promise<GitHubRawData> {
  const encoded = encodeURIComponent(username.trim())

  const [user, repos, events] = await Promise.all([
    githubFetch<GitHubUserResponse>(`/users/${encoded}`),
    githubFetch<GitHubRepoResponse[]>(
      `/users/${encoded}/repos?per_page=100&sort=updated&type=owner`,
    ),
    fetchRecentPublicEvents(username.trim()),
  ])

  return { user, repos, events }
}

// Cache no Nitro: mantém os dados brutos do GitHub por 1 hora para poupar o rate limit
export const fetchGitHubRawData = defineCachedFunction(
  async (username: string): Promise<GitHubRawData> => {
    return fetchGitHubRawDataFresh(username)
  },
  {
    maxAge: 60 * 60,
    swr: false,
    group: 'github',
    name: 'userRawData',
    getKey: (username: string) => normalizeCacheKeyPart(username),
  },
)
