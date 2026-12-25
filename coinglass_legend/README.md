# CoinGlass Legend 用インジケーター

| ファイル | 内容 | 表示場所 |
| --- | --- | --- |
| `spot_vs_perp_spread.ts` | Binance 先物と現物の乖離(%)と SMA5 | 別ペイン |
| `volume_24h.ts` | Binance 先物の直近24時間出来高(ドル) | 別ペイン |
| `vpvr.ts` | 直近N本の価格帯別出来高(ピンク / 水色) | メインチャート |

## 入れ方

1. CoinGlass Legend にログインし、Script editor を開く
2. New script を作り、中身を全部消してファイルの内容を貼り付ける
3. 保存して Run を押す(3本とも同じ手順)

## 内蔵 VPVR を使う場合

画面に見えている範囲で計算したいときは、内蔵の Volume Profile Visible Range を追加して次のように設定する。

| 項目 | 値 |
| --- | --- |
| Row | 24 |
| Value area | 70 |
| Width | 30 |
| Placement / Mode | Right / Up / down |
| Up volume | `#3db2d5e6` |
| Down volume | `#ec4f8de6` |
| Value area up | `#3db2d599` |
| Value area down | `#ec4f8d99` |
| POC | `#ffffff` |

内蔵版は水色が外側、ピンクが価格軸側になる(`vpvr.ts` は逆で、元画像と同じ並び)。

## 注意

- 現物は Binance → Bitget → Gate → 指数価格(Index) の順に、データがあるものを自動で使う。Binance 以外のときは取引所名が赤字になる。
- どの取引所に現物があるかは、スクリプト先頭の一覧(2026-12-25 時点)で決める。ない取引所を要求すると Legend が「この銘柄のデータはありません」と出すため。一覧にない新規上場銘柄は全部試すので、その注意書きが出ることがある。
- 一覧にない銘柄を Binance 先物以外のチャートで見るときは、データ要求の上限(4つ)のため Gate を使わない。
- CoinGlass には HTX の現物がないため、TradingView 版が HTX を使う銘柄では数値が少し変わる。
- 24H vol は24時間分のデータがそろった足から表示する。
- Script は画面の表示範囲を取得できないため、`vpvr.ts` は Bars to include の本数で計算する。
- Legend の自作スクリプトは価格軸に値タグを出せないため、最新値は最新の足の右側に文字で表示する。チャートの右に余白がないと切れる。
- ペイン左上に出る「MA / Diff % / 24H vol」の値は Legend 本体の表示。チャート設定 → 凡例(Legend)→ インジケーターの値(Indicator values)をオフにすると消える。
