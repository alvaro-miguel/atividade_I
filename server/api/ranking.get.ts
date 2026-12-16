export default defineCachedEventHandler(
  async () => {
    return await getRankingData(10)
  },
  {
    maxAge: 60,
    swr: true,
    group: 'api',
    name: 'ranking',
    getKey: () => 'top10',
  },
)
