// Volume Profile (pink / cyan, right aligned)  -  CoinGlass Legend Script
// 直近N本の価格帯別出来高。右端から 陽線(水色) → 陰線(ピンク)、白線 = POC
export default indicator({
  title: 'Volume Profile',
  overlay: true,
  channels: [],
  inputs: {
    lookback: input.int(200, { title: 'Bars to include', min: 20, max: 3000 }),
    rows: input.int(24, { title: 'Rows', min: 5, max: 32 }),
    width: input.int(30, { title: 'Width (% of the bars)', min: 5, max: 100 }),
    valueArea: input.int(70, { title: 'Value area (%)', min: 10, max: 100 }),
    upColor: input.color('#3db2d5', { title: 'Up volume' }),
    downColor: input.color('#ec4f8d', { title: 'Down volume' }),
    upDim: input.color('#2a7287', { title: 'Up volume (outside value area)' }),
    downDim: input.color('#943a5e', { title: 'Down volume (outside value area)' }),
    pocColor: input.color('#ffffff', { title: 'POC' }),
  },
  compute({ bar, inputs, n }) {
    const first = Math.max(0, n - inputs.lookback)
    const rows = inputs.rows
    let lo = Infinity
    let hi = -Infinity
    for (let i = first; i < n; i++) {
      if (bar.low[i] < lo) lo = bar.low[i]
      if (bar.high[i] > hi) hi = bar.high[i]
    }
    if (!(hi > lo)) return

    // 各足の出来高を、高値〜安値が重なる価格帯へ比例配分する
    const h = (hi - lo) / rows
    const up = series.make(rows, 0)
    const down = series.make(rows, 0)
    const rowOf = p => Math.min(rows - 1, Math.max(0, Math.floor((p - lo) / h)))
    for (let i = first; i < n; i++) {
      const vol = bar.volume[i]
      if (!(vol > 0)) continue
      const side = bar.close[i] > bar.open[i] ? up : down
      const range = bar.high[i] - bar.low[i]
      const a = rowOf(bar.low[i])
      const b = rowOf(bar.high[i])
      if (!(range > 0)) { side[a] += vol; continue }
      for (let r = a; r <= b; r++) {
        const part = Math.min(bar.high[i], lo + (r + 1) * h) - Math.max(bar.low[i], lo + r * h)
        if (part > 0) side[r] += (vol * part) / range
      }
    }

    const total = series.add(up, down)
    let poc = 0
    let sum = 0
    for (let r = 0; r < rows; r++) {
      sum += total[r]
      if (total[r] > total[poc]) poc = r
    }
    if (!(sum > 0)) return

    // バリューエリア: POCから、大きい側へ広げていく
    let vaLow = poc
    let vaHigh = poc
    let acc = total[poc]
    while (acc < (sum * inputs.valueArea) / 100 && (vaLow > 0 || vaHigh < rows - 1)) {
      const below = vaLow > 0 ? total[vaLow - 1] : -1
      const above = vaHigh < rows - 1 ? total[vaHigh + 1] : -1
      if (below >= above) acc += total[--vaLow]
      else acc += total[++vaHigh]
    }

    // 半透明だと足の境目の縦線が目立つため、不透明色を使う
    const upIn = color.new(inputs.upColor, 0)
    const downIn = color.new(inputs.downColor, 0)
    const upOut = color.new(inputs.upDim, 0)
    const downOut = color.new(inputs.downDim, 0)
    const maxBars = Math.max(1, ((n - 1 - first) * inputs.width) / 100)
    const gap = h * 0.04

    for (let r = 0; r < rows; r++) {
      if (!(total[r] > 0)) continue
      const inside = r >= vaLow && r <= vaHigh
      const upBars = Math.round((up[r] / total[poc]) * maxBars)
      const allBars = Math.max(1, Math.round((total[r] / total[poc]) * maxBars))
      const upFrom = n - 1 - upBars
      const allFrom = n - 1 - allBars
      const upPaint = inside ? upIn : upOut
      const downPaint = inside ? downIn : downOut
      // 色iは足iから足i+1までの区間に塗られる
      fill(lo + r * h + gap, lo + (r + 1) * h - gap, {
        color: i => (i < allFrom ? null : i < upFrom ? downPaint : upPaint),
      })
    }
    hline(lo + (poc + 0.5) * h, { title: 'POC', color: inputs.pocColor, lineWidth: 2 })
  },
})
