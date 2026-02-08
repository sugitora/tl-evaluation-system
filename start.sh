#!/bin/bash

echo "🚀 TL評価システムを起動中..."
echo ""

# バックエンドを起動（バックグラウンド）
echo "📡 バックエンドサーバーを起動しています..."
cd backend
npm install > /dev/null 2>&1
npm start &
BACKEND_PID=$!
cd ..

# 少し待つ
sleep 3

# フロントエンドを起動
echo "🎨 フロントエンドを起動しています..."
cd frontend
npm install > /dev/null 2>&1
npm run dev

# Ctrl+Cで終了時にバックエンドも停止
trap "kill $BACKEND_PID" EXIT
