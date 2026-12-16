import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type {
  RankingItem,
  RankingResponse,
  ReactionCounts,
  ReactionKind,
  WrappedMetrics,
  WrappedRecord,
  WrappedWithReactions,
} from '#shared/types/wrapped'

let cachedClient: SupabaseClient | null = null

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase()
}

export function getWrappedYear(): number {
  const config = useRuntimeConfig()
  return Number(config.public.wrappedYear) || 2026
}

export function getSupabaseServerClient(): SupabaseClient {
  if (cachedClient) {
    return cachedClient
  }

  const config = useRuntimeConfig()
  const rawUrl = (config.supabaseUrl || '').trim().replace(/\/+$/, '')
  const secretKey = (config.supabaseSecretKey || '').trim()

  if (!rawUrl || !secretKey) {
    throw createError({
      statusCode: 500,
      statusMessage:
        'Configuração do Supabase ausente no servidor. Defina SUPABASE_URL e SUPABASE_SECRET_KEY no .env.',
    })
  }

  let parsedUrl: URL
  try {
    parsedUrl = new URL(rawUrl)
  } catch {
    throw createError({
      statusCode: 500,
      statusMessage: 'SUPABASE_URL inválida no .env. Use o formato https://<projeto>.supabase.co',
    })
  }

  if (parsedUrl.pathname !== '/' && parsedUrl.pathname !== '') {
    throw createError({
      statusCode: 500,
      statusMessage: `SUPABASE_URL não deve conter caminho extra ("${parsedUrl.pathname}"). Use apenas "${parsedUrl.origin}".`,
    })
  }

  cachedClient = createClient(parsedUrl.origin, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    ...(typeof WebSocket === 'undefined'
      ? {
          // Node 20 não possui WebSocket nativo; não usamos Realtime no servidor
          realtime: {
            transport: class {} as unknown as typeof WebSocket,
          },
        }
      : {}),
  })

  return cachedClient
}

export function createEmptyReactions(): ReactionCounts {
  return { fogo: 0, palmas: 0, uau: 0 }
}

export async function getReactionCountsForWrapped(wrappedId: string): Promise<ReactionCounts> {
  const supabase = getSupabaseServerClient()
  const { data, error } = await supabase
    .from('reactions')
    .select('kind')
    .eq('wrapped_id', wrappedId)

  if (error) {
    throw createError({
      statusCode: 500,
      statusMessage: `Erro ao consultar reações no banco: ${error.message}`,
    })
  }

  const counts = createEmptyReactions()
  for (const row of data ?? []) {
    const kind = row.kind as ReactionKind
    if (kind in counts) {
      counts[kind] += 1
    }
  }
  return counts
}

export async function getWrappedByUsername(
  username: string,
  year = getWrappedYear(),
): Promise<WrappedWithReactions | null> {
  const supabase = getSupabaseServerClient()
  const normalized = normalizeUsername(username)

  const { data, error } = await supabase
    .from('wrapped')
    .select('*')
    .eq('username', normalized)
    .eq('year', year)
    .maybeSingle()

  if (error) {
    throw createError({
      statusCode: 500,
      statusMessage: `Erro ao buscar Wrapped no banco: ${error.message}`,
    })
  }

  if (!data) {
    return null
  }

  const record = data as WrappedRecord
  const reactions = await getReactionCountsForWrapped(record.id)
  const totalReactions = reactions.fogo + reactions.palmas + reactions.uau

  return {
    ...record,
    reactions,
    totalReactions,
  }
}

export async function upsertWrapped(
  username: string,
  year: number,
  metrics: WrappedMetrics,
): Promise<WrappedWithReactions> {
  const supabase = getSupabaseServerClient()
  const normalized = normalizeUsername(username)

  const { data, error } = await supabase
    .from('wrapped')
    .upsert(
      {
        username: normalized,
        year,
        data: metrics,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'username,year' },
    )
    .select('*')
    .single()

  if (error || !data) {
    throw createError({
      statusCode: 500,
      statusMessage: `Erro ao salvar Wrapped no banco: ${error?.message ?? 'resposta vazia'}`,
    })
  }

  const record = data as WrappedRecord
  const reactions = await getReactionCountsForWrapped(record.id)
  const totalReactions = reactions.fogo + reactions.palmas + reactions.uau

  return {
    ...record,
    reactions,
    totalReactions,
  }
}

export async function incrementWrappedViews(wrappedId: string): Promise<void> {
  const supabase = getSupabaseServerClient()
  const { error } = await supabase.rpc('increment_views', { w: wrappedId })

  if (error) {
    throw createError({
      statusCode: 500,
      statusMessage: `Erro ao registrar visualização: ${error.message}`,
    })
  }
}

export async function addWrappedReaction(
  wrappedId: string,
  kind: ReactionKind,
): Promise<{ reactions: ReactionCounts; totalReactions: number }> {
  const supabase = getSupabaseServerClient()
  const { error } = await supabase.from('reactions').insert({
    wrapped_id: wrappedId,
    kind,
  })

  if (error) {
    throw createError({
      statusCode: 500,
      statusMessage: `Erro ao salvar reação: ${error.message}`,
    })
  }

  const reactions = await getReactionCountsForWrapped(wrappedId)
  const totalReactions = reactions.fogo + reactions.palmas + reactions.uau
  return { reactions, totalReactions }
}

export async function getRankingData(limit = 10): Promise<RankingResponse> {
  const supabase = getSupabaseServerClient()

  const [{ data: wrappedRows, error: wrappedError }, { data: reactionRows, error: reactionError }] =
    await Promise.all([
      supabase.from('wrapped').select('*').order('views', { ascending: false }).limit(50),
      supabase.from('reactions').select('wrapped_id, kind'),
    ])

  if (wrappedError) {
    throw createError({
      statusCode: 500,
      statusMessage: `Erro ao carregar ranking: ${wrappedError.message}`,
    })
  }

  if (reactionError) {
    throw createError({
      statusCode: 500,
      statusMessage: `Erro ao carregar reações do ranking: ${reactionError.message}`,
    })
  }

  const reactionMap = new Map<string, ReactionCounts>()
  for (const row of reactionRows ?? []) {
    const id = row.wrapped_id as string
    const kind = row.kind as ReactionKind
    const current = reactionMap.get(id) ?? createEmptyReactions()
    if (kind in current) {
      current[kind] += 1
    }
    reactionMap.set(id, current)
  }

  const items: RankingItem[] = ((wrappedRows ?? []) as WrappedRecord[]).map((row) => {
    const reactions = reactionMap.get(row.id) ?? createEmptyReactions()
    const totalReactions = reactions.fogo + reactions.palmas + reactions.uau

    return {
      id: row.id,
      username: row.username,
      name: row.data.name || row.username,
      avatarUrl: row.data.avatarUrl,
      year: row.year,
      views: row.views,
      totalStars: row.data.totalStars ?? 0,
      topLanguage: row.data.topLanguages?.[0]?.name ?? null,
      reactions,
      totalReactions,
    }
  })

  const mostViewed = [...items].sort((a, b) => b.views - a.views).slice(0, limit)
  const mostReacted = [...items]
    .sort((a, b) => b.totalReactions - a.totalReactions || b.views - a.views)
    .slice(0, limit)

  return {
    mostViewed,
    mostReacted,
    updatedAt: new Date().toISOString(),
  }
}
