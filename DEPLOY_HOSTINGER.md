# 🚀 Hostingerデプロイ完全ガイド

## 📋 デプロイ戦略

**フロントエンド**: Hostinger静的サイト
**バックエンド**: Render（無料プラン）

## 🎯 ステップ1: バックエンドをRenderにデプロイ

### 1-1. GitHubリポジトリを作成

```bash
# ローカルでGitリポジトリを初期化
cd ~/Downloads/Desktop/App/tl-evaluation-app-v2.2

# .gitignoreを作成
cat > .gitignore << 'EOF'
node_modules/
.DS_Store
.env
.env.local
dist/
*.log
EOF

# Gitリポジトリを初期化
git init
git add .
git commit -m "Initial commit"
```

**GitHubで新しいリポジトリを作成**:
1. https://github.com/new にアクセス
2. リポジトリ名: `tl-evaluation-system`
3. Public または Private を選択
4. Create repository

**ローカルをGitHubにプッシュ**:
```bash
git remote add origin https://github.com/YOUR_USERNAME/tl-evaluation-system.git
git branch -M main
git push -u origin main
```

### 1-2. Renderでバックエンドをデプロイ

1. **Renderにサインアップ**: https://render.com/
2. **New +** → **Web Service** をクリック
3. **GitHubリポジトリを接続**
4. 以下の設定:

```
Name: tl-evaluation-backend
Environment: Node
Region: Singapore (アジアに近い)
Branch: main
Build Command: cd backend && npm install
Start Command: cd backend && npm start
Instance Type: Free
```

5. **Create Web Service** をクリック

6. **デプロイ完了を待つ**（5〜10分）

7. **バックエンドのURLをコピー**:
   - 例: `https://tl-evaluation-backend.onrender.com`

---

## 🎯 ステップ2: フロントエンドをビルド

### 2-1. 環境変数を設定

```bash
cd frontend

# .env.production ファイルを作成
cat > .env.production << 'EOF'
VITE_API_URL=https://tl-evaluation-backend.onrender.com
EOF
```

**重要**: `https://tl-evaluation-backend.onrender.com` を実際のRenderのURLに置き換えてください。

### 2-2. ビルドを実行

```bash
# 依存関係をインストール（まだの場合）
npm install

# 本番用にビルド
npm run build
```

**成功メッセージ**:
```
✓ built in XXXms
dist フォルダが作成されました
```

### 2-3. ビルド結果を確認

```bash
ls dist/
# 以下が表示されるはず:
# index.html
# assets/
```

---

## 🎯 ステップ3: Hostingerにフロントエンドをデプロイ

### 方法A: Hostinger Website Builder（推奨・簡単）

1. **Hostingerダッシュボード**にログイン
2. **Websites** → あなたのウェブサイトを選択
3. **File Manager** を開く
4. **public_html** フォルダに移動
5. **dist** フォルダの中身を全てアップロード:
   - `index.html`
   - `assets/` フォルダ（全て）

### 方法B: FTP経由でアップロード

**FTP情報をHostingerから取得**:
1. Hostingerダッシュボード
2. **Hosting** → **FTP Accounts**
3. FTP認証情報をコピー

**FileZillaなどのFTPクライアントを使用**:
```
Host: ftp.yourwebsite.com
Username: your-ftp-username
Password: your-ftp-password
Port: 21
```

**アップロード**:
1. `public_html` フォルダに移動
2. `dist` フォルダの中身を全てアップロード

### 方法C: Git経由（上級者向け）

Hostingerが Git デプロイをサポートしている場合:

```bash
# Hostinger Git リポジトリにプッシュ
git remote add hostinger ssh://user@host/~/path
git push hostinger main
```

---

## 🎯 ステップ4: 動作確認

1. **ウェブサイトにアクセス**: `https://yourwebsite.com`
2. **APIキーを入力**
3. **コンテンツを評価**

### トラブルシューティング

#### ❌ 「Failed to fetch」エラー
**原因**: バックエンドURLが正しくない

**解決**:
```bash
# frontend/.env.production を確認
cat frontend/.env.production

# 正しいRenderのURLに修正
echo "VITE_API_URL=https://your-actual-backend-url.onrender.com" > frontend/.env.production

# 再ビルド
npm run build

# 再アップロード
```

#### ❌ CORS エラー
**原因**: バックエンドのCORS設定

**解決**: `backend/server.js` を確認:
```javascript
app.use(cors()); // これがあることを確認
```

#### ❌ ページが真っ白
**原因**: ファイルパスの問題

**解決**: `index.html` が `public_html` のルートにあることを確認

---

## 💰 コスト

| サービス | 料金 |
|---------|------|
| **Render（バックエンド）** | 無料（月750時間まで） |
| **Hostinger（フロントエンド）** | 既存プランに含まれる |
| **Anthropic API** | 従量課金（1評価 約$0.05〜$3） |

---

## 🔐 セキュリティ

### ❌ やってはいけないこと
- APIキーをコードにハードコード
- GitHubに `.env` ファイルをコミット

### ✅ ベストプラクティス
- APIキーはユーザーがUIで入力
- 環境変数は `.env.production` で管理
- `.gitignore` に `.env*` を追加

---

## 📊 Renderの制限（無料プラン）

- **スリープ**: 15分間アクセスがないとスリープ
- **起動**: 初回アクセス時に30秒〜1分かかる
- **月間時間**: 750時間（約31日）

**ヒント**: ユーザーに「初回アクセス時は1分ほどお待ちください」と表示

---

## 🔄 アップデート方法

### コードを変更した場合:

```bash
# 1. コードを修正
# 2. フロントエンドを再ビルド
cd frontend
npm run build

# 3. Hostingerに再アップロード
# （FTPまたはFile Manager経由）

# 4. バックエンドを変更した場合
cd backend
git add .
git commit -m "Update backend"
git push origin main
# → Renderが自動的に再デプロイ
```

---

## 📚 参考リンク

- [Render Documentation](https://render.com/docs)
- [Hostinger Help Center](https://support.hostinger.com/)
- [Vite Build Guide](https://vitejs.dev/guide/build.html)

---

## 🎉 完了！

これでTL評価システムが本番環境で動作します！
