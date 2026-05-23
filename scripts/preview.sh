#!/bin/bash
# 无需 Node：Python 静态服务，默认从 standalone/ 目录提供页面
PORT="${1:-8000}"
DIR="$(cd "$(dirname "$0")/../standalone" && pwd)"
IP="$(ipconfig getifaddr en0 2>/dev/null || ipconfig getifaddr en1 2>/dev/null || echo "你的Mac局域网IP")"

# 若已有同端口进程，先结束（避免旧服务指向错误目录）
if command -v lsof >/dev/null 2>&1; then
  lsof -ti:"$PORT" 2>/dev/null | xargs kill -9 2>/dev/null || true
fi

echo ""
echo "  潮汐 · 入眠 — 本地预览"
echo "  ─────────────────────────"
echo "  本机:   http://127.0.0.1:${PORT}/"
echo "  本机:   http://localhost:${PORT}/"
echo "  手机:   http://${IP}:${PORT}/  （需与 Mac 同一 Wi‑Fi）"
echo ""
echo "  资源目录: ${DIR}"
echo "  按 Ctrl+C 停止"
echo ""

cd "$DIR" && exec python3 -m http.server "$PORT" --bind 127.0.0.1
