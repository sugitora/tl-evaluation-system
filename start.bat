@echo off
echo 🚀 TL評価システムを起動中...
echo.

REM バックエンドをインストール
echo 📡 バックエンドサーバーをセットアップしています...
cd backend
call npm install
echo バックエンドを起動しています...
start "TL評価-バックエンド" cmd /k npm start
cd ..

REM 少し待つ
timeout /t 5 /nobreak >nul

REM フロントエンドをインストールして起動
echo 🎨 フロントエンドをセットアップしています...
cd frontend
call npm install
echo フロントエンドを起動しています...
call npm run dev

pause
