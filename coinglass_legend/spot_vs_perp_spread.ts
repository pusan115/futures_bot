// Spot vs Perp Price Spread (Binance)  -  CoinGlass Legend Script
// 乖離(%) = (先物 - 現物) / 現物 * 100
// マイナス(先物が安い) = 緑 / プラス(先物が高い) = 赤 / 濃い線 = SMA5
export default indicator({
  title: 'Spot vs Perp Price Spread',
  shortTitle: 'Spot vs Perp',
  overlay: false,
  precision: 3,
  channels: ['kline'],
  inputs: {
    maLength: input.int(5, { title: 'MA length', min: 1, max: 200 }),
    // 'sync' = チャートの銘柄に対応するBinance現物。別の現物ペアを選ぶとそちらを使う
    spotPair: input.symbol({ title: 'Spot pair (default: Binance)' }),
    labels: input.bool(true, { title: 'Show Perp / Spot / Diff labels' }),
    labelGap: input.int(12, { title: 'Label spacing (bars)', min: 2, max: 100 }),
    negColor: input.color('#4caf50', { title: 'Perp below spot' }),
    posColor: input.color('#ff5252', { title: 'Perp above spot' }),
  },
  requests: ({ inputs, info }) => {
    // チャートが他取引所や現物でも、Binanceの銘柄名(例 INITUSDT)に揃える
    const pair = info.symbol.toUpperCase().replace(/[-_]?(SWAP|PERP)$/, '').replace(/[-_]/g, '')
    // 先物だけ 1000PEPE のような単位の銘柄。現物名もそのままなのは SATS / CAT / CHEEMS
    const spot = /^1000(SATS|CAT|CHEEMS)USD/.test(pair) ? pair : pair.replace(/^1000(?=[A-Z])/, '')
    const perp = /^(PEPE|SHIB|FLOKI|BONK|LUNC|XEC)USD/.test(pair) ? '1000' + pair : pair
    return {
      perp: request.coinglass('kline', { exchange: 'Binance', symbol: perp, spot: false }),
      spot: inputs.spotPair === 'sync'
        ? request.coinglass('kline', { exchange: 'Binance', symbol: spot, spot: true })
        : request.coinglass('kline', { instrument: inputs.spotPair }),
    }
  },
  compute({ data, inputs, info, n }) {
    if (!n) return
    const perp = ta.fixnan(data.perp.close)
    const spotRaw = ta.fixnan(data.spot.close)

    // 1000PEPE などは先物と現物で1000倍違うので単位を合わせる
    const ratio = series.last(perp) / series.last(spotRaw)
    const unit = ratio > 300 && ratio < 3000 ? 1000 : 1
    const spot = series.mul(spotRaw, unit)

    const diff = series.mul(series.sub(series.div(perp, spot), 1), 100)
    const ma = ta.sma(diff, inputs.maLength)

    const neg = color.new(inputs.negColor, 0)
    const pos = color.new(inputs.posColor, 0)
    const negMa = color.new(inputs.negColor, 60)
    const posMa = color.new(inputs.posColor, 60)
    const negBg = color.new(inputs.negColor, 90)
    const posBg = color.new(inputs.posColor, 90)

    bgcolor(i => (isNa(diff[i]) ? null : diff[i] < 0 ? negBg : posBg))
    plot(ma, { title: 'MA', lineWidth: 2, color: i => (ma[i] < 0 ? negMa : posMa) })
    plot(diff, { title: 'Diff %', lineWidth: 2, color: i => (diff[i] < 0 ? neg : pos) })

    const last = series.last(diff)
    if (isNa(last)) {
      log('No Binance spot or perp price for', info.symbol, '- pick another pair in "Spot pair"')
      return
    }
    // 乖離が大きい銘柄(例 INIT -30%)では、0ラインを出すと線が潰れるので出さない
    if (Math.abs(last) < 10) hline(0, { title: 'Zero', color: color.white, lineWidth: 2 })

    if (inputs.labels) {
      const fmt = v => {
        const digits = v >= 1000 ? 2 : v >= 1 ? 4 : v >= 0.01 ? 5 : 8
        return String(Number(v.toFixed(digits))).includes('e') ? v.toFixed(8) : String(Number(v.toFixed(digits)))
      }
      const venue = inputs.spotPair === 'sync' ? 'Binance' : inputs.spotPair.split('_')[0]
      const label = (text, slot) => {
        const at = series.make(n, 0)
        const i = n - 1 - slot * inputs.labelGap
        if (i >= 0) at[i] = 1
        plotchar(at, { title: text.split(':')[0], char: text, location: 'bottom', size: 'normal', color: color.white })
      }
      // 縮小表示で重なるときは先に描いたものが残るので、Diffを最優先にする
      label('Diff: ' + last.toFixed(2) + '%', 1)
      label('Perp: ' + fmt(series.last(perp)), 3)
      label('Spot: ' + fmt(series.last(spot)), 2)
      label(venue, 0)
    }
  },
})
