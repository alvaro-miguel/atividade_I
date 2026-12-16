import { z } from 'zod'

const reactSchema = z.object({
  kind: z.enum(['fogo', 'palmas', 'uau'], {
    errorMap: () => ({ message: 'Reação inválida. Use: fogo, palmas ou uau.' }),
  }),
})

export default defineEventHandler(async (event) => {
  const usuario = getRouterParam(event, 'usuario')

  if (!usuario || !usuario.trim()) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Parâmetro "usuario" é obrigatório.',
    })
  }

  const body = await readBody(event)
  const parsed = reactSchema.safeParse(body)

  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? 'Reação inválida.'
    throw createError({
      statusCode: 400,
      statusMessage: firstIssue,
    })
  }

  const wrapped = await getWrappedByUsername(usuario)

  if (!wrapped) {
    throw createError({
      statusCode: 404,
      statusMessage: `Wrapped não encontrado para o usuário "${usuario}".`,
    })
  }

  const result = await addWrappedReaction(wrapped.id, parsed.data.kind)

  await Promise.all([
    invalidateWrappedCache(usuario),
    invalidateRankingCache(),
  ])

  return {
    ok: true,
    ...result,
  }
})
