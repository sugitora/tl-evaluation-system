#!/bin/bash

echo "🚀 TL評価システム - ビルドスクリプト"
echo ""

# バックエンドURLを確認
echo "📡 バックエンドのURLを入力してください:"
echo "例: https://tl-evaluation-backend.onrender.com"
read -p "URL: " BACKEND_URL

if [ -z "$BACKEND_URL" ]; then
    echo "❌ URLが入力されていません"
    exit 1
fi

# .env.productionを作成
echo "📝 環境変数を設定中..."
cd frontend
echo "VITE_API_URL=$BACKEND_URL" > .env.production
echo "✅ .env.production を作成しました"

# ビルドを実行
echo ""
echo "🔨 ビルドを開始..."
npm run build

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ ビルド成功！"
    echo ""
    echo "📂 デプロイファイルの場所: frontend/dist/"
    echo ""
    echo "次のステップ:"
    echo "1. frontend/dist/ フォルダの中身を全てコピー"
    echo "2. Hostingerの public_html にアップロード"
    echo ""
    echo "詳細は DEPLOY_HOSTINGER.md を参照してください"
else
    echo "❌ ビルドに失敗しました"
    exit 1
fi
