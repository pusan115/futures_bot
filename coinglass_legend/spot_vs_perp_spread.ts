// Spot vs Perp Price Spread  -  CoinGlass Legend Script
// 乖離(%) = (Binance先物 - 現物) / 現物 * 100
// 現物は Binance → Bitget → Gate → 指数価格(Index) の順で、データがあるものを自動で使う
// マイナス = 緑 / プラス = 赤 / 薄い線 = SMA5 / 背景色 = SMA5 の符号
// 銘柄ごとの現物の有無(2026-12-25 時点)。ない取引所を要求すると注意書きが出るので、先に選んでおく
const BINANCE = `
0G 1000CAT 1000CHEEMS 1000SATS 1INCH 1MBABYDOGE 2Z A AAVE ACE ACH ACT ADA AERO AEVO AGLD AI AIGENSYN AIXBT
ALGO ALICE ALLO ALPINE ALT ANIME ANKR APE API3 APT AR ARB ARK ARKM ARPA ASR ASTER ASTR AT ATOM AUCTION AVA
AVAX AVNT AWE AXL AXS BABY BANANA BANANAS31 BAND BANK BARD BAT BB BCH BEAMX BEL BERA BICO BIGTIME BIO BLUR BMT
BNB BNT BOME BONK BREV BROCCOLI714 BTC C C98 CAKE CATI CELO CELR CETUS CFG CFX CGPT CHIP CHR CHZ CKB COMP
COOKIE COTI COW CRV CTK CTSI CVC CVX CYBER DASH DEXE DGB DIA DOGE DOGS DOLO DOT DUSK DYDX DYM EDEN EDU EGLD
EIGEN ENA ENJ ENS ENSO ERA ESP ETC ETH ETHFI EUL F FET FF FIDA FIL FLOKI FLOW FLUX FOGO FORM FRAX FTT G GALA
GAS GENIUS GIGGLE GLM GMT GMX GPS GRAM GRT GTC GUN HAEDAL HBAR HEMI HIVE HMSTR HOLO HOME HOT HUMA HYPE HYPER
ICP ID ILV IMX INIT INJ IO IOST IOTA IOTX JASMY JOE JST JTO JUP KAIA KAITO KAT KAVA KERNEL KITE KMNO KNC KSM
LA LAYER LDO LINEA LINK LISTA LPT LQTY LSK LTC LUMIA LUNC MAGIC MANA MANTA MANTRA MARSCOIN MASK MAV ME MEGA
MEME MET METIS MINA MIRA MITO MMT MON MORPHO MOVE MTL MUBARAK NEAR NEIRO NEO NEWT NIGHT NIL NMR NOM NOT NXPC
OG OGN ONDO ONE ONG ONT OP OPEN OPG OPN ORCA ORDI PARTI PAXG PENDLE PENGU PEOPLE PEPE PHA PIXEL PLUME POL
POLYX PORTAL POWR PREDICT PROM PROVE PUMP PUNDIX PYTH QNT QTUM RAD RARE RAY RE RED RENDER RESOLV REZ RIF RLC
ROBO RONIN ROSE RPL RSR RUNE RVN S SAGA SAHARA SAND SANTOS SAPIEN SC SCR SEI SENT SFP SHELL SHIB SIGN SKL SKY
SLP SNX SOL SOLV SOMI SOPH SPELL SPK SSV STEEM STO STRAX STRK STX SUI SUN SUPER SUSHI SXT SYN SYRUP T TAO THE
THETA TIA TLM TNSR TOWNS TRB TREE TRUMP TRX TST TURBO TURTLE TUT TWT UMA UNI USDC USTC USUAL VANA VET VIRTUAL
VTHO W WAL WAXP WCT WIF WLD WLFI WOO XAI XAUT XEC XLM XPL XRP XTZ XVG XVS YB YFI YGG ZAMA ZBT ZEC ZEN ZIL ZK
ZKC ZKP ZRO ZRX 币安人生 牛来
`
const BITGET_GATE = `
AIA AIN AIO ARIA ATH B B2 BIRB BLESS BLUAI BR BSV BTW CARV CC CLANKER COAI CROSS CT CYS DEEP DOS EDGE EVAA
FARTCOIN FHE FLOCK FUN GOAT GRASS GWEI H ICNT IDOL IN IRYS KAS KGEN LAB LIGHT LIT M MAGMA MERL MEW MOCA MOG
MYX NAORIS O ORDER PONS POWER PRL PROMPT PUFFER Q RATS RAVE RECALL RLS SAFE SKR SKYAI SLX SONIC SOON STABLE
SWELL TAG TAIKO TOSHI TRADOOR TRUST UAI US VELVET ZETA ZORA
`
const BITGET = `
ACN APR ARX BILL BSB COLLECT GRVT JCT RBLX RIVER SPACE TAC TRIA
`
const GATE = `
A2Z ACU ACX AGT AIOT AKE AKT ALCH ARC ATA AVAAI AZTEC B3 BADGER BAN BAS BEAT BID BLZ BNC BOB BRETT BTR
CHILLGUY CLO COMMON CTR CUDIS DEGEN DENT DMC DOOD DRIFT ELSA EPIC EPT ESPORTS ETHW FIO FIS FLUID GHST GRIFFAIN
GUA HANA HFT HIGH HIPPO HOOK IDEX INX IR JELLYJELLY KDA KOMA LRC MAVIA MELANIA MLN MOODENG MYRO NFP NKN OBOL
OL ON OPENAI ORBS OXT PERP PIEVERSE PIPPIN PNUT PONKE POPCAT PORT3 PTB PUMPBTC RDNT REEF REN SCRT SIREN SKATE
SNT SPX SQD STAR STBL STORJ SWARMS TA TAKE TOKEN UB USELESS UXLINK VFY VINE VOXEL VVV WAVES WET XAN XCN XEM
XNY XPIN ZEREBRO ZEST ZKJ ZRC
`
const NO_SPOT = `
1000000BOB 4 42 AAOI AAPL ABBV ADBE AGIX AGPU AI16Z AKAM ALAB ALL ALPACA ALPHA AMAT AMB AMC AMD AMDL AMGN AMZN ANDD ANET
ANT ANTHROPIC ANUU APLD APP ARM ARTY ASE ASML ASTS AVGO AXTI BABA BAC BAKE BAL BASED BBX BE BITO BMNR BNX BOND
BOT BRKB BROCCOLIF3B BSP BSW BTCDOM BULLA BWET BX BYD BZ CAP CAT CBRS CCJ CEG CHESS CIEN CL COHR COIN COMBO
COPPER COS COST CRCL CRDO CRM CRML CRWD CRWV CSCO CSOPSAMSUNG2L CSOPSKHYNIX2L CVNA CXMT CYPH D DAM DAMD DAR
DATAIP DDOG DEFI DEGO DELL DF DIS DJT DKNG DODOX DRAM EBAY EIDO EQT ETN EURUSD EWJ EWT EWY EWZ EWZS FIGHT FLEX
FLM FLNC FOLKS FORTH FOXCONN FRHC FTM FTNT FWDI FXS GBPUSD GDX GEV GIGADEV GLMR GLW GME GOOGL GPRO GS GTLB
HANMI HD HEI HIFI HIMS HK0625 HK0700 HK0992 HK1810 HK1888 HOOD HPE HUT HYUNDAI IBIT IBKR IBM ICX IGV INTC INTW
IONQ IP IREN IVV IWM JD JNJ JPM KEY KLAC KLAY KO KODEX200 KORU KSTR KUAISHOU LEVER LGELECTRONICS LINA LITE LLY
LOKA LOOM LRCX LUNA2 LYN LYTE MARA MBOX MCD MDB MDT MEDIATEK MEITUAN MELI MEMEFI META MILK MINIMAX MKR
MOONSHOT MOVR MP MRK MRNA MRVL MSFT MSTR MSTU MU MUU MVLL NATGAS NAVER NBIS NEIROETH NET NFLX NIO NKE NOK NOW
NTRN NU NULS NVD NVDA NVDL NVO OCEAN OKLO OM OMG OMNI ONDS ORCL OURA OXY PANW PATH PAYP PDD PENG PFE PHAROS
PHB PLAY PLTR POPMART PYPL QCOM QNTX QQQ QUICK RAM RAYSOL RDDT RDW REI RIVN RKLB RUM RVV SAMSUNG SAMSUNGEM
SECZ SHAZ SHOP SKDD SKHY SKHYNIX SKUU SLERF SMCI SMH SMR SNDK SNOW SNPS SNXX SOFI SONY SOXL SOXS SOXX SPCX
SPORTFUN SPY SQQQ STG STM STMX STPT STRC STXX SYS TANSSI TBT TEAM TEM TENCENT TER TMF TON TQQQ TROY TRU TRUTH
TSLA TSLL TSM TSMC TTWO TWST TXN TZA UBER UNFI UNH UNITREE URNM USAR USDBRL USDEX USDJPY UVXY V VANRY
VELODROME VIC VIDT VKTX VRT VST WDC WEN WHY WMT X XAG XAU XBI XIAOMI XLE XMR XOM XPD XPT YALA ZCSH ZHIPU
ZHONGJI ZM ZS 哈基米 我踏马来了 龙虾
`
const VENUES = new Map()
const register = (names, venues) => names.trim().split(/\s+/).forEach(name => VENUES.set(name, venues))
register(BINANCE, ['Binance'])
register(BITGET_GATE, ['Bitget', 'Gate'])
register(BITGET, ['Bitget'])
register(GATE, ['Gate'])
register(NO_SPOT, ['Index'])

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
    labelGap: input.int(9, { title: 'Label spacing (bars)', min: 2, max: 100 }),
    negColor: input.color('#4caf50', { title: 'Perp below spot' }),
    posColor: input.color('#ff5252', { title: 'Perp above spot' }),
  },
  requests: ({ inputs, info }) => {
    const pair = info.symbol.toUpperCase().replace(/[-_]?(SWAP|PERP)$/, '').replace(/[-_]/g, '')
    const perp = /^(PEPE|SHIB|FLOKI|BONK|LUNC|XEC)USD/.test(pair) ? '1000' + pair : pair
    // USDC建ての先物も、CoinGlassに現物があるUSDT建てと比べる
    const name = pair.replace(/(USDT|USDC|USD)$/, '')
    const base = VENUES.has(name) ? name : name.replace(/^(1000000|1000|1M)(?=[A-Z])/, '')

    const onPerp = info.exchange === 'Binance' && !info.isSpot
    // 日本語・中国語名の銘柄は symbol に書けないので、チャートの銘柄をそのまま使う
    const at = (exchange, symbol, spot) => (symbol === info.symbol ? { exchange, spot } : { exchange, symbol, spot })
    const wanted = onPerp ? {} : { perp: request.coinglass('kline', at('Binance', perp, false)) }
    if (inputs.spotPair !== 'sync') {
      wanted.custom = request.coinglass('kline', { instrument: inputs.spotPair })
      return wanted
    }
    // 一覧にない新しい銘柄は全部試す(データ要求は4つまで)
    const venues = VENUES.get(base) || ['Binance', 'Bitget', ...(onPerp ? ['Gate'] : []), 'Index']
    for (const venue of venues) {
      wanted[venue] = venue === 'Index'
        ? request.coinglass('market.indexPrice', at('Binance', perp, false))
        : request.coinglass('kline', at(venue, base + (venue === 'Gate' ? '_USDT' : 'USDT'), true))
    }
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
    // 1000PEPE などは先物と現物で1000倍(または100万倍)違うので単位を合わせる
    const unitOf = ratio => (ratio > 3e5 ? 1e6 : ratio > 300 ? 1000 : 1)
    const ratioOf = name => series.last(perp) / series.last(ta.fixnan(priceOf(name)))
    // 価格が5倍以上違うものは、同じ名前の別コインとみなして使わない
    const same = name => {
      const r = ratioOf(name) / unitOf(ratioOf(name))
      return r > 0.2 && r < 5
    }
    const source = ['custom', 'Binance', 'Bitget', 'Gate', 'Index'].find(name => alive(priceOf(name)) && same(name))
    if (!source) {
      log('No spot price found for', info.symbol)
      return
    }
    const spotRaw = ta.fixnan(priceOf(source))
    const venue = source === 'custom' ? inputs.spotPair.split('_')[0] : source

    const spot = series.mul(spotRaw, unitOf(ratioOf(source)))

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
          title, char: '\u2003'.repeat(3) + value.toFixed(3), location: 'absolute', size: 'large',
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
