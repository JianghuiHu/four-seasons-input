#!/bin/bash
cd "$(dirname "$0")"
echo "=================================================="
echo "  Four-Seasons AI Input -> 从 Antigravity 卸载"
echo "=================================================="
echo ""
node scripts/antigravity-patch.mjs uninstall
echo ""
read -n 1 -s -r -p "按任意键关闭窗口..."
echo ""
