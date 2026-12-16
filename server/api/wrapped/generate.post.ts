import { z } from 'zod'

const generateSchema = z.object({
  username: z
    .string({ required_error: 'Informe o usuário do GitHub.' })
    .trim()
    .min(1, 'Informe o usuário do GitHub.')
    .max(39, 'Nome de usuário do GitHub deve ter no máximo 39 caracteres.')
    .regex(
      /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/,
      'Nome de usuário do GitHub inválido. Use apenas letras, números e hífens.',
    ),
  refresh: z.boolean().optional().default(false),
})

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const parsed = generateSchema.safeParse(body)

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Dados inválidos.'
    throw createError({
      statusCode: 400,
      statusMessage: firstIssue,
    })
  }

  const normalized = normalizeUsername(parsed.data.username)
  const year = getWrappedYear()

  // Se já existe no banco e não foi pedido refresh, reaproveita para poupar a API do GitHub
  if (!parsed.data.refresh) {
    const existing = await getWrappedByUsername(normalized, year)
    if (existing) {
      return {
        wrapped: existing,
        cached: true,
      }
    }
  } else {
    await invalidateWrappedCache(normalized)
  }

  const rawData = parsed.data.refresh
    ? await fetchGitHubRawDataFresh(normalized)
    : await fetchGitHubRawData(normalized)

  const metrics = calculateWrappedMetrics(rawData, year)
  const saved = await upsertWrapped(rawData.user.login, year, metrics)

  await Promise.all([
    invalidateWrappedCache(rawData.user.login),
    invalidateRankingCache(),
  ])

  return {
    wrapped: saved,
    cached: false,
  }
})
