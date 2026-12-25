// Spot vs Perp Price Spread  -  CoinGlass Legend Script
// 乖離(%) = (Binance先物 - 現物) / 現物 * 100
// 現物は Binance → Bitget → Gate → 指数価格(Index) の順で、データがあるものを自動で使う
// マイナス = 緑 / プラス = 赤 / 薄い線 = SMA5 / 背景色 = SMA5 の符号
export default indicator({
  title: 'Spot vs Perp Price Spread',
  shortTitle: 'Spot vs Perp',
  overlay: false,
  precision: 3,
  channels: ['kline', 'market.indexPrice'],
  inputs: {
    maLength: input.int(5, { title: 'MA length', min: 1, max: 200 }),
    spotPair: input.symbol({ title: 'Spot pair (default: auto)' }),
    values: input.bool(true, { title: 'Show latest values' }),
    labels: input.bool(true, { title: 'Show Perp / Spot / Diff labels' }),
    labelGap: input.int(12, { title: 'Label spacing (bars)', min: 2, max: 100 }),
    negColor: input.color('#4caf50', { title: 'Perp below spot' }),
    posColor: input.color('#ff5252', { title: 'Perp above spot' }),
  },
  requests: ({ inputs, info }) => {
    const pair = info.symbol.toUpperCase().replace(/[-_]?(SWAP|PERP)$/, '').replace(/[-_]/g, '')
    const perp = /^(PEPE|SHIB|FLOKI|BONK|LUNC|XEC)USD/.test(pair) ? '1000' + pair : pair
    const spot = /^1000(SATS|CAT|CHEEMS)USD/.test(pair) ? pair : pair.replace(/^1000(?=[A-Z])/, '')
    const kline = (exchange, symbol, isSpot) => request.coinglass('kline', { exchange, symbol, spot: isSpot })

    // データ要求は4つまで。Binance先物のチャートなら先物価格はチャートの足を使い、枠を節約する
    const onPerp = info.exchange === 'Binance' && !info.isSpot
    const wanted = onPerp ? {} : { perp: kline('Binance', perp, false) }
    if (inputs.spotPair !== 'sync') {
      wanted.custom = request.coinglass('kline', { instrument: inputs.spotPair })
      return wanted
    }
    wanted.Binance = kline('Binance', spot, true)
    wanted.Bitget = kline('Bitget', spot, true)
    if (onPerp) wanted.Gate = kline('Gate', spot.replace(/(USDT|USDC|USD)$/, '_$1'), true)
    wanted.Index = request.coinglass('market.indexPrice', { exchange: 'Binance', symbol: perp, spot: false })
    return wanted
  },
  compute({ bar, data, inputs, info, n }) {
    if (!n) return
    const perp = ta.fixnan(data.perp ? data.perp.close : bar.close)

    // 直近100本以内にデータがある、最初の現物を使う
    const priceOf = name => data[name] && (data[name].close || data[name].value)
    const alive = x => {
      for (let i = n - 1; x && i >= 0 && i >= n - 100; i--) if (x[i] > 0) return true
      return false
    }
    const source = ['custom', 'Binance', 'Bitget', 'Gate', 'Index'].find(name => alive(priceOf(name)))
    if (!source || !alive(perp)) {
      log('No spot price found for', info.symbol)
      return
    }
    const spotRaw = ta.fixnan(priceOf(source))
    const venue = source === 'custom' ? inputs.spotPair.split('_')[0] : source

    // 1000PEPE などは先物と現物で1000倍違うので単位を合わせる
    const ratio = series.last(perp) / series.last(spotRaw)
    const spot = series.mul(spotRaw, ratio > 300 && ratio < 3000 ? 1000 : 1)

    const diff = series.mul(series.sub(series.div(perp, spot), 1), 100)
    const ma = ta.sma(diff, inputs.maLength)

    const shade = t => [color.new(inputs.negColor, t), color.new(inputs.posColor, t)]
    const strong = shade(0)
    const faint = shade(60)
    const back = shade(90)
    // 線は「次の足に着いたときの符号」で塗る(TradingView と同じ見え方)
    const paint = (x, pair) => i => pair[x[Math.min(i + 1, n - 1)] < 0 ? 0 : 1]

    bgcolor(i => (isNa(ma[i]) ? null : back[ma[i] < 0 ? 0 : 1]))
    plot(ma, { title: 'MA', lineWidth: 2, color: paint(ma, faint) })
    plot(diff, { title: 'Diff %', lineWidth: 2, color: paint(diff, strong) })

    hline(0, { title: 'Zero', color: color.white, lineWidth: 2 })
    const last = series.last(diff)

    // 最新値を最新の足の右に出す。スクリプトは軸にタグを出せないので、全角スペースで右へずらす
    if (inputs.values) {
      const lastMa = series.last(ma)
      let hi = 0
      let lo = 0
      for (let i = Math.max(0, n - 100); i < n; i++) {
        if (diff[i] > hi) hi = diff[i]
        if (diff[i] < lo) lo = diff[i]
      }
      // 2つの数字が重ならないように、近いときは上下に離す
      const push = isNa(lastMa) ? 0 : Math.max(0, (hi - lo) * 0.22 - Math.abs(last - lastMa)) / 2
      const up = last >= lastMa ? 1 : -1
      const tag = (title, value, height, pair) => {
        if (isNa(value)) return
        const at = series.make(n, 0)
        at[n - 1] = height || 1e-9
        plotchar(at, {
          title, char: '\u2003'.repeat(5) + value.toFixed(3), location: 'absolute', size: 'large',
          color: pair[value < 0 ? 0 : 1],
        })
      }
      tag('Diff value', last, last + up * push, strong)
      tag('MA value', lastMa, lastMa - up * push, shade(30))
    }

    if (inputs.labels) {
      const fmt = v => {
        const s = String(Number(v.toFixed(v >= 1000 ? 2 : v >= 1 ? 4 : v >= 0.01 ? 5 : 8)))
        return s.includes('e') ? v.toFixed(8) : s
      }
      const label = (title, text, slot, paintWith) => {
        const at = series.make(n, 0)
        const i = n - 1 - slot * inputs.labelGap
        if (i >= 0) at[i] = 1
        plotchar(at, { title, char: text, location: 'bottom', size: 'normal', color: paintWith })
      }
      // 縮小表示で重なるときは先に描いたものが残るので、Diffを最優先にする
      label('Diff', 'Diff: ' + last.toFixed(2) + '%', 2, color.white)
      label('Perp', 'Perp: ' + fmt(series.last(perp)), 4, color.white)
      label('Spot', 'Spot: ' + fmt(series.last(spot)), 3, color.white)
      // Binance以外の現物を使っているときは赤字
      label('Venue', venue, 1, venue === 'Binance' ? color.white : inputs.posColor)
    }
  },
})
