export default defineEventHandler(async (event) => {
  const usuario = getRouterParam(event, 'usuario')

  if (!usuario || !usuario.trim()) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Parâmetro "usuario" é obrigatório.',
    })
  }

  const wrapped = await getWrappedByUsername(usuario)

  if (!wrapped) {
    throw createError({
      statusCode: 404,
      statusMessage: `Wrapped não encontrado para o usuário "${usuario}".`,
    })
  }

  await incrementWrappedViews(wrapped.id)

  return {
    ok: true,
    views: wrapped.views + 1,
  }
})
