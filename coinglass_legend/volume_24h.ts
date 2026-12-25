// 24H vol (Binance perpetual, USD)  -  CoinGlass Legend Script
// 各足の時点で「直近24時間の出来高(ドル建て)」を合計した棒グラフ
export default indicator({
  title: '24H vol',
  overlay: false,
  precision: 2,
  format: 'compact',
  channels: ['taker.volume'],
  inputs: {
    values: input.bool(true, { title: 'Show latest value' }),
    barColor: input.color('#4caf50', { title: 'Color' }),
  },
  requests: ({ info }) => {
    const pair = info.symbol.toUpperCase().replace(/[-_]?(SWAP|PERP)$/, '').replace(/[-_]/g, '')
    const perp = /^(PEPE|SHIB|FLOKI|BONK|LUNC|XEC)USD/.test(pair) ? '1000' + pair : pair
    // 日本語・中国語名の銘柄は symbol に書けないので、チャートの銘柄をそのまま使う
    const symbol = perp === info.symbol ? {} : { symbol: perp }
    return { vol: request.coinglass('taker.volume', { exchange: 'Binance', ...symbol, spot: false }) }
  },
  compute({ bar, data, inputs, n }) {
    if (n < 2) return
    const DAY = 24 * 60 * 60 * 1000
    const { buy, sell } = data.vol
    const time = bar.time
    const step = time[n - 1] - time[n - 2]
    const total = series.make(n)

    // 成行買い + 成行売り = その足の全出来高
    let start = -1 // 出来高データがある最初の足
    let from = 0
    let sum = 0
    const usd = i => nz(buy[i]) + nz(sell[i])
    for (let i = 0; i < n; i++) {
      if (start < 0) {
        if (isNa(buy[i]) && isNa(sell[i])) continue
        start = from = i
      }
      sum += usd(i)
      while (from < i && time[from] <= time[i] - DAY) sum -= usd(from++)
      // 24時間分そろってから表示する
      if (time[i] + step - time[start] >= DAY) total[i] = Math.max(0, sum)
    }
    if (start < 0) log('No Binance perpetual volume for this symbol')
    plot(total, { title: '24H vol', style: 'columns', color: inputs.barColor })

    // 最新値を最新の足の右に出す(全角スペースで右へずらす)
    const last = series.last(total)
    if (inputs.values && last > 0) {
      const text = last >= 1e9 ? (last / 1e9).toFixed(2) + 'B'
        : last >= 1e6 ? (last / 1e6).toFixed(2) + 'M'
        : (last / 1e3).toFixed(2) + 'K'
      const at = series.make(n, 0)
      at[n - 1] = last
      plotchar(at, {
        title: 'Latest value', char: '\u2003'.repeat(4) + text, location: 'absolute', size: 'large',
        color: inputs.barColor,
      })
    }
  },
})
