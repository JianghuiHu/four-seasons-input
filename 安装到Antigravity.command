#!/bin/bash
cd "$(dirname "$0")"
echo "=================================================="
echo "  Four-Seasons AI Input -> Antigravity 一键注入"
echo "=================================================="
echo ""
node scripts/antigravity-patch.mjs install
echo ""
read -n 1 -s -r -p "按任意键关闭窗口..."
echo ""
