"""
Telegram ステッカー作成ボット

使い方:
1. .env.example を .env にコピーして BOT_TOKEN を設定する
2. pip install -r requirements.txt
3. python sticker_bot.py

コマンド一覧:
  /start        - ユーザーIDを表示
  /new <名前>   - 新しいステッカーパックを作成
  /add <名前>   - 既存のパックに画像を追加 (画像と同時に送信)
  /list <名前>  - パックの情報を表示
  /delete <名前> <emoji番号> - パックからステッカーを削除
"""

import logging
import os
from io import BytesIO

from dotenv import load_dotenv
from PIL import Image
from telegram import Update
from telegram.ext import (
    Application,
    CommandHandler,
    ContextTypes,
    MessageHandler,
    filters,
)

load_dotenv()

BOT_TOKEN = os.getenv("BOT_TOKEN")
OWNER_USER_ID = int(os.getenv("OWNER_USER_ID", "0"))

STICKER_SIZE = (512, 512)

logging.basicConfig(
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    level=logging.INFO,
)
logger = logging.getLogger(__name__)


def resize_to_sticker(image_bytes: bytes) -> BytesIO:
    """画像を Telegram ステッカー用の 512x512 PNG に変換する。"""
    img = Image.open(BytesIO(image_bytes)).convert("RGBA")
    img.thumbnail(STICKER_SIZE, Image.LANCZOS)

    # 透明背景の 512x512 キャンバスに中央配置
    canvas = Image.new("RGBA", STICKER_SIZE, (0, 0, 0, 0))
    offset = ((STICKER_SIZE[0] - img.width) // 2, (STICKER_SIZE[1] - img.height) // 2)
    canvas.paste(img, offset, img)

    output = BytesIO()
    canvas.save(output, format="PNG")
    output.seek(0)
    return output


async def start(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """/start - ユーザーIDを表示する。"""
    user = update.effective_user
    await update.message.reply_text(
        f"こんにちは、{user.first_name} さん！\n"
        f"あなたのユーザーID: <code>{user.id}</code>\n\n"
        "ステッカーボットの使い方:\n"
        "  /new &lt;pack_name&gt; &lt;タイトル&gt; — 新しいパックを作成\n"
        "  /add &lt;pack_name&gt; — 画像と一緒に送るとパックに追加\n"
        "  /list &lt;pack_name&gt; — パック情報を確認\n"
        "  /delete &lt;pack_name&gt; &lt;index&gt; — ステッカーを削除",
        parse_mode="HTML",
    )


async def new_pack(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """/new <pack_name> <タイトル> — 新しいステッカーパックを作成する。"""
    if len(context.args) < 2:
        await update.message.reply_text(
            "使い方: /new <pack_name> <タイトル>\n"
            "例: /new my_stickers マイステッカー"
        )
        return

    pack_name = context.args[0]
    title = " ".join(context.args[1:])
    bot = context.bot
    user_id = update.effective_user.id

    # ボット名をサフィックスとして付加 (Telegram の要件)
    bot_info = await bot.get_me()
    full_name = f"{pack_name}_by_{bot_info.username}"

    # 最初のステッカー用プレースホルダー画像を生成
    placeholder = Image.new("RGBA", STICKER_SIZE, (100, 149, 237, 255))
    buf = BytesIO()
    placeholder.save(buf, format="PNG")
    buf.seek(0)

    try:
        sticker_file = await bot.upload_sticker_file(
            user_id=user_id,
            sticker=buf,
            sticker_format="static",
        )
        await bot.create_new_sticker_set(
            user_id=user_id,
            name=full_name,
            title=title,
            stickers=[
                {
                    "sticker": sticker_file.file_id,
                    "emoji_list": ["⭐"],
                    "format": "static",
                }
            ],
            sticker_format="static",
        )
        await update.message.reply_text(
            f"ステッカーパック「{title}」を作成しました！\n"
            f"パック名: <code>{full_name}</code>\n"
            f"リンク: https://t.me/addstickers/{full_name}",
            parse_mode="HTML",
        )
    except Exception as e:
        logger.error("create_new_sticker_set failed: %s", e)
        await update.message.reply_text(f"作成に失敗しました: {e}")


async def add_sticker(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """/add <pack_name> — 画像をステッカーパックに追加する。"""
    if not context.args:
        await update.message.reply_text(
            "使い方: 画像に /add <pack_name> をキャプションとして付けて送信してください。\n"
            "例: /add my_stickers"
        )
        return

    pack_name = context.args[0]
    photo = update.message.photo or (
        [update.message.document] if update.message.document else None
    )

    if not photo:
        await update.message.reply_text("画像を一緒に送信してください。")
        return

    bot = context.bot
    user_id = update.effective_user.id
    bot_info = await bot.get_me()
    full_name = f"{pack_name}_by_{bot_info.username}"

    # 最高解像度の画像を取得
    file_id = photo[-1].file_id
    file = await bot.get_file(file_id)
    image_bytes = await file.download_as_bytearray()

    sticker_buf = resize_to_sticker(bytes(image_bytes))

    try:
        sticker_file = await bot.upload_sticker_file(
            user_id=user_id,
            sticker=sticker_buf,
            sticker_format="static",
        )
        await bot.add_sticker_to_set(
            user_id=user_id,
            name=full_name,
            sticker={
                "sticker": sticker_file.file_id,
                "emoji_list": ["😊"],
                "format": "static",
            },
        )
        await update.message.reply_text(
            f"ステッカーをパック「{full_name}」に追加しました！\n"
            f"リンク: https://t.me/addstickers/{full_name}",
            parse_mode="HTML",
        )
    except Exception as e:
        logger.error("add_sticker_to_set failed: %s", e)
        await update.message.reply_text(f"追加に失敗しました: {e}")


async def list_pack(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """/list <pack_name> — ステッカーパックの情報を表示する。"""
    if not context.args:
        await update.message.reply_text("使い方: /list <pack_name>")
        return

    pack_name = context.args[0]
    bot = context.bot
    bot_info = await bot.get_me()

    # ボットサフィックスが含まれていない場合は補完
    if f"_by_{bot_info.username}" not in pack_name:
        pack_name = f"{pack_name}_by_{bot_info.username}"

    try:
        sticker_set = await bot.get_sticker_set(pack_name)
        count = len(sticker_set.stickers)
        await update.message.reply_text(
            f"パック名: {sticker_set.name}\n"
            f"タイトル: {sticker_set.title}\n"
            f"ステッカー数: {count}\n"
            f"リンク: https://t.me/addstickers/{sticker_set.name}"
        )
    except Exception as e:
        logger.error("get_sticker_set failed: %s", e)
        await update.message.reply_text(f"取得に失敗しました: {e}")


async def delete_sticker(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """/delete <pack_name> <index> — 指定したステッカーを削除する (0始まり)。"""
    if len(context.args) < 2:
        await update.message.reply_text(
            "使い方: /delete <pack_name> <index>\n"
            "例: /delete my_stickers 0  (最初のステッカーを削除)"
        )
        return

    pack_name = context.args[0]
    try:
        index = int(context.args[1])
    except ValueError:
        await update.message.reply_text("index は整数で指定してください。")
        return

    bot = context.bot
    bot_info = await bot.get_me()

    if f"_by_{bot_info.username}" not in pack_name:
        pack_name = f"{pack_name}_by_{bot_info.username}"

    try:
        sticker_set = await bot.get_sticker_set(pack_name)
        if index < 0 or index >= len(sticker_set.stickers):
            await update.message.reply_text(
                f"index の範囲外です。0〜{len(sticker_set.stickers) - 1} を指定してください。"
            )
            return

        file_id = sticker_set.stickers[index].file_id
        await bot.delete_sticker_from_set(file_id)
        await update.message.reply_text(f"ステッカー #{index} を削除しました。")
    except Exception as e:
        logger.error("delete_sticker_from_set failed: %s", e)
        await update.message.reply_text(f"削除に失敗しました: {e}")


def main() -> None:
    if not BOT_TOKEN:
        raise RuntimeError("BOT_TOKEN が設定されていません。.env ファイルを確認してください。")

    app = Application.builder().token(BOT_TOKEN).build()

    app.add_handler(CommandHandler("start", start))
    app.add_handler(CommandHandler("new", new_pack))
    app.add_handler(
        MessageHandler(filters.PHOTO & filters.Caption(r"^/add"), add_sticker)
    )
    app.add_handler(CommandHandler("list", list_pack))
    app.add_handler(CommandHandler("delete", delete_sticker))

    logger.info("ボット起動中...")
    app.run_polling()


if __name__ == "__main__":
    main()
