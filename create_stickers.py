"""
Telegram ステッカーパック作成スクリプト

使い方:
  python create_stickers.py <BOT_TOKEN> <USER_ID> <パック名> <タイトル> 画像1.png 画像2.png ...

例:
  python create_stickers.py 123:ABC 987654321 my_pack "マイパック" *.png
"""

import sys
from io import BytesIO
from pathlib import Path

import requests
from PIL import Image

API = "https://api.telegram.org/bot{token}/{method}"


def api(token, method, **kwargs):
    r = requests.post(API.format(token=token, method=method), **kwargs)
    r.raise_for_status()
    data = r.json()
    if not data["ok"]:
        raise RuntimeError(data["description"])
    return data["result"]


def to_sticker_png(path: str) -> BytesIO:
    img = Image.open(path).convert("RGBA")
    img.thumbnail((512, 512), Image.LANCZOS)
    canvas = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
    canvas.paste(img, ((512 - img.width) // 2, (512 - img.height) // 2), img)
    buf = BytesIO()
    canvas.save(buf, "PNG")
    buf.seek(0)
    return buf


def main():
    if len(sys.argv) < 6:
        print(__doc__)
        sys.exit(1)

    token, user_id, pack_name, title, *images = sys.argv[1:]
    user_id = int(user_id)

    bot_username = api(token, "getMe")["username"]
    full_name = f"{pack_name}_by_{bot_username}"

    sticker_ids = []
    for path in images:
        print(f"アップロード中: {path}")
        buf = to_sticker_png(path)
        file_id = api(token, "uploadStickerFile",
                      data={"user_id": user_id, "sticker_format": "static"},
                      files={"sticker": ("sticker.png", buf, "image/png")})["file_id"]
        sticker_ids.append(file_id)

    print("ステッカーパック作成中...")
    stickers = [{"sticker": fid, "emoji_list": ["⭐"], "format": "static"} for fid in sticker_ids]
    api(token, "createNewStickerSet",
        json={"user_id": user_id, "name": full_name, "title": title,
              "stickers": stickers, "sticker_format": "static"})

    print(f"完成！ https://t.me/addstickers/{full_name}")


if __name__ == "__main__":
    main()
