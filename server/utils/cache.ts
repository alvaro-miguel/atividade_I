export function normalizeCacheKeyPart(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '_')
}

export async function invalidateGitHubUserCache(username: string): Promise<void> {
  const storage = useStorage('cache')
  const key = `github:userRawData:${normalizeCacheKeyPart(username)}.json`
  await storage.removeItem(key)
}

export async function invalidateWrappedCache(username: string): Promise<void> {
  const storage = useStorage('cache')
  const normalized = normalizeCacheKeyPart(username)
  await Promise.all([
    storage.removeItem(`github:userRawData:${normalized}.json`),
    storage.removeItem(`wrapped:byUser:${normalized}.json`),
  ])
}

export async function invalidateRankingCache(): Promise<void> {
  const storage = useStorage('cache')
  const keys = await storage.getKeys('api:ranking')
  await Promise.all(keys.map((key) => storage.removeItem(key)))
}
