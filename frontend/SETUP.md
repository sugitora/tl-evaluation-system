# 🚀 クイックスタートガイド

## 最速でアプリを起動する方法

### ステップ1: Node.jsのインストール確認

```bash
node --version
```

Node.jsがインストールされていない場合は、[nodejs.org](https://nodejs.org/)からダウンロードしてインストールしてください。

### ステップ2: プロジェクトディレクトリに移動

```bash
cd tl-evaluation-app
```

### ステップ3: 依存関係のインストール

```bash
npm install
```

**所要時間**: 約1〜2分

### ステップ4: 開発サーバーの起動

```bash
npm run dev
```

ブラウザで `http://localhost:5173` を開きます。

### ステップ5: Anthropic APIキーの取得

1. [https://console.anthropic.com/](https://console.anthropic.com/)にアクセス
2. サインアップ/ログイン
3. 左メニューの「API Keys」をクリック
4. 「Create Key」でAPIキーを作成
5. APIキーをコピー（`sk-ant-api...`で始まる）

### ステップ6: アプリで使用

1. アプリの「Anthropic API キー」フィールドにAPIキーを貼り付け
2. 評価したいコンテンツ情報を入力
3. 「評価を開始」をクリック

## トラブルシューティング

### `npm install`でエラーが出る場合

```bash
# キャッシュをクリア
npm cache clean --force

# もう一度インストール
npm install
```

### ポート5173が既に使用されている場合

```bash
# 別のポートで起動
npm run dev -- --port 3000
```

### PDFが読み込めない場合

- PDFファイルが大きすぎないか確認（推奨: 10MB以下）
- PDFがテキスト形式か確認（画像スキャンPDFは非対応）

## 💡 ヒント

- **APIコスト**: Claude APIは従量課金です。テスト時は短いテキストで試しましょう
- **テキスト長**: 長文の場合、評価に30秒〜1分かかる場合があります
- **ブラウザ**: Chrome、Firefox、Edge、Safariの最新版を推奨

## 次のステップ

詳しい使い方は `README.md` を参照してください。
