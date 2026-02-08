# 🚀 TL評価システム - セットアップガイド（修正版）

## ⚠️ 重要な変更点

**CORS問題を解決するため、バックエンドサーバーを追加しました。**

このアプリは2つのサーバーで構成されています：
1. **バックエンド**（ポート3001）：Anthropic APIプロキシ
2. **フロントエンド**（ポート5173）：Reactアプリ

## 📋 前提条件

- Node.js 18.x以上
- npm または yarn
- Anthropic APIキー

## 🎯 セットアップ手順

### ステップ1: Anthropic APIキーの取得

1. [https://console.anthropic.com/](https://console.anthropic.com/) にアクセス
2. アカウント作成/ログイン
3. 「API Keys」から新しいキーを作成
4. APIキーをコピー（`sk-ant-api03-...`で始まる）

### ステップ2: バックエンドサーバーのセットアップ

```bash
# バックエンドディレクトリに移動
cd backend

# 依存関係をインストール
npm install

# サーバーを起動（別のターミナルで実行）
npm start
```

**✅ 成功メッセージ:**
```
🚀 バックエンドサーバーが起動しました: http://localhost:3001
📊 TL評価システム準備完了
```

### ステップ3: フロントエンドのセットアップ

**新しいターミナルウィンドウを開いて:**

```bash
# フロントエンドディレクトリに移動
cd frontend

# 依存関係をインストール
npm install

# 開発サーバーを起動
npm run dev
```

**✅ 成功メッセージ:**
```
  VITE v5.0.8  ready in XXX ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### ステップ4: アプリを使用

1. ブラウザで `http://localhost:5173` を開く
2. Anthropic APIキーを入力
3. コンテンツ情報を入力
4. 評価を開始！

## 📝 使い方のフロー

```
フロントエンド (localhost:5173)
    ↓
バックエンド (localhost:3001)
    ↓
Anthropic API
```

## 🛠️ トラブルシューティング

### 「Failed to fetch」エラーが出る場合

#### 確認1: バックエンドサーバーが起動していますか？
```bash
# 別のターミナルで backend ディレクトリから:
npm start
```

#### 確認2: ポート3001が使用中でないか？
```bash
# Windowsの場合:
netstat -ano | findstr :3001

# Mac/Linuxの場合:
lsof -i :3001
```

#### 確認3: 両方のサーバーが起動していることを確認
- ターミナル1: `backend/` で `npm start`
- ターミナル2: `frontend/` で `npm run dev`

### APIキーエラーが出る場合

- APIキーに余分なスペースがないか確認
- APIキーが正しくコピーされているか確認
- [Anthropic Console](https://console.anthropic.com/) でキーが有効か確認

## 💡 開発のヒント

### バックエンドのログを確認
バックエンドのターミナルで、すべてのAPI呼び出しのログが表示されます。

### フロントエンドの再読み込み
コードを変更すると自動的にリロードされます。

### ポートを変更したい場合

**バックエンドのポート変更:**
```bash
# backend/server.js の PORT を変更
const PORT = process.env.PORT || 3001; // ← ここを変更
```

**フロントエンドのAPI URL変更:**
```bash
# frontend/src/App.jsx で変更
const response = await fetch("http://localhost:3001/api/evaluate", {
# ↑ ポート番号を変更したポートに合わせる
```

## 🚀 本番環境へのデプロイ

本番環境では、以下のサービスが使用できます：
- **バックエンド**: Render, Railway, Fly.io
- **フロントエンド**: Vercel, Netlify, Cloudflare Pages

環境変数でAPIキーを管理してください（`.env`ファイル使用）。

## 📚 参考情報

- [Anthropic API Documentation](https://docs.anthropic.com/)
- [Express.js Documentation](https://expressjs.com/)
- [Vite Documentation](https://vitejs.dev/)
