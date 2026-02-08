@echo off
echo 🚀 TL評価システム - ビルドスクリプト
echo.

set /p BACKEND_URL="📡 バックエンドのURL (例: https://tl-evaluation-backend.onrender.com): "

if "%BACKEND_URL%"=="" (
    echo ❌ URLが入力されていません
    pause
    exit /b 1
)

echo 📝 環境変数を設定中...
cd frontend
echo VITE_API_URL=%BACKEND_URL%> .env.production
echo ✅ .env.production を作成しました

echo.
echo 🔨 ビルドを開始...
call npm run build

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ✅ ビルド成功！
    echo.
    echo 📂 デプロイファイルの場所: frontend\dist\
    echo.
    echo 次のステップ:
    echo 1. frontend\dist\ フォルダの中身を全てコピー
    echo 2. Hostingerの public_html にアップロード
    echo.
    echo 詳細は DEPLOY_HOSTINGER.md を参照してください
) else (
    echo ❌ ビルドに失敗しました
    pause
    exit /b 1
)

pause
