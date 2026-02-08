# ⚡ クイックスタート: Hostingerデプロイ

## 🎯 3ステップでデプロイ

### ステップ1: バックエンドをRenderにデプロイ（無料）

1. **GitHubリポジトリを作成**
   - https://github.com/new
   - リポジトリ名: `tl-evaluation-system`
   
2. **コードをプッシュ**
   ```bash
   cd tl-evaluation-deploy
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/tl-evaluation-system.git
   git push -u origin main
   ```

3. **Renderでデプロイ**
   - https://render.com/ にサインアップ
   - New + → Web Service
   - GitHubリポジトリを接続
   - 設定:
     ```
     Build Command: cd backend && npm install
     Start Command: cd backend && npm start
     ```
   - Create Web Service
   - **URLをコピー**（例: https://tl-evaluation-xxx.onrender.com）

---

### ステップ2: フロントエンドをビルド

**Mac/Linux:**
```bash
./build.sh
# バックエンドのURLを入力
```

**Windows:**
```
build.bat をダブルクリック
# バックエンドのURLを入力
```

**成功すると `frontend/dist/` フォルダが作成されます**

---

### ステップ3: Hostingerにアップロード

1. **Hostingerダッシュボード**にログイン
2. **File Manager** を開く
3. **public_html** フォルダに移動
4. **frontend/dist/ の中身を全てアップロード**
   - index.html
   - assets/ フォルダ

---

## ✅ 完了！

ウェブサイトにアクセス: `https://yourwebsite.com`

---

## 🔧 トラブルシューティング

### 「Failed to fetch」エラー
→ `frontend/.env.production` のURLを確認

### CORS エラー  
→ バックエンドが正しくデプロイされているか確認

### 真っ白な画面
→ index.html が public_html のルートにあるか確認

---

詳細は **DEPLOY_HOSTINGER.md** を参照してください。
