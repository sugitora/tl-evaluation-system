# ⚡ 最速起動ガイド

## 🎯 5分で起動する方法

### ステップ1: ZIPを解凍
```
tl-evaluation-app-fixed.zip を解凍
```

### ステップ2: APIキーを取得
1. https://console.anthropic.com/ にアクセス
2. 「API Keys」→「Create Key」
3. APIキーをコピー

### ステップ3: アプリを起動

#### 🪟 Windows の場合
```bash
# ダブルクリックで実行
start.bat
```

#### 🍎 Mac / 🐧 Linux の場合
```bash
# ターミナルで実行
./start.sh
```

または手動で：

**ターミナル1（バックエンド）:**
```bash
cd backend
npm install
npm start
```

**ターミナル2（フロントエンド）:**
```bash
cd frontend
npm install
npm run dev
```

### ステップ4: ブラウザで開く
```
http://localhost:5173
```

### ステップ5: 使用開始
1. APIキーを入力
2. コンテンツをアップロード
3. 評価開始！

## ❓ トラブル？

### 「Failed to fetch」エラー
→ **バックエンドが起動していますか？**
→ 別のターミナルで `cd backend && npm start`

### ポート使用中エラー
→ 既に起動していないか確認
→ または他のアプリがポート3001/5173を使用中

### その他
→ [SETUP.md](SETUP.md) の詳細ガイドを参照

## 🎉 それだけ！

アプリが起動したら、あとは直感的に使えます。
