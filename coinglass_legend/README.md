# CoinGlass Legend 用インジケーター

| ファイル | 内容 | 表示場所 |
| --- | --- | --- |
| `spot_vs_perp_spread.ts` | Binance 現物と先物の乖離(%)と SMA5 | 別ペイン |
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

- Binance に現物がない銘柄は乖離が出ない。設定の Spot pair で他取引所の現物を選ぶ。
- 24H vol は24時間分のデータがそろった足から表示する。
- Script は画面の表示範囲を取得できないため、`vpvr.ts` は Bars to include の本数で計算する。
