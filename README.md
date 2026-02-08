# TL評価システム (Thought Leadership Evaluation System)

AI（Claude）を使用してThought Leadershipコンテンツを5つの観点で評価し、詳細なフィードバックと改善提案を提供するWebアプリケーションです。

## 🏗️ アーキテクチャ

```
┌─────────────────┐
│  フロントエンド  │ (React + Vite)
│  localhost:5173 │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│  バックエンド   │ (Node.js + Express)
│  localhost:3001 │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│ Anthropic API   │
│ Claude Sonnet 4 │
└─────────────────┘
```

**なぜバックエンドが必要？**
- ブラウザから直接Anthropic APIを呼び出すとCORSエラーが発生
- バックエンドサーバーがプロキシとして機能
- APIキーを安全に管理

## 📋 主な機能

### 1. コンテンツ入力
- **テキスト直接入力**: コピー&ペースト
- **PDFアップロード**: 自動テキスト抽出
- **テキストファイル**: .txt, .md対応

### 2. AI評価（Claude API）
**5観点評価**（各1.0〜5.0点、0.1刻み）:
1. **先進性**: 一歩先の視点、新概念
2. **独自性**: 独自フレーム、立場依存の洞察
3. **社会的意義**: 業界貢献、社会課題への接続
4. **信頼性**: 根拠、実証、事例
5. **ストーリー性**: 論旨一貫性、発信姿勢

### 3. 三層モデル判定
- **思想（Accenture型）**: 社会/信頼/責任を含む再定義
- **実装（Deloitte型）**: 現実制約込みの体系化
- **実証（NTT DATA型）**: 導入事例・定量実績

### 4. ベンチマーク比較
- Accenture上限（4.7点）との差分
- 12記事平均（3.4点）との比較

### 5. データエクスポート
- **CSV**: Excel対応（BOM付き）
- **JSON**: API連携可能

## 🚀 クイックスタート

### 1. Anthropic APIキーを取得
[https://console.anthropic.com/](https://console.anthropic.com/) でAPIキーを作成

### 2. バックエンドを起動
```bash
cd backend
npm install
npm start
```

### 3. フロントエンドを起動（別のターミナル）
```bash
cd frontend
npm install
npm run dev
```

### 4. ブラウザで開く
`http://localhost:5173` にアクセス

詳細は **[SETUP.md](SETUP.md)** を参照してください。

## 🛠️ 技術スタック

### フロントエンド
- React 18
- Vite
- Tailwind CSS
- Lucide React（アイコン）
- pdfjs-dist（PDF処理）
- papaparse（CSV生成）

### バックエンド
- Node.js
- Express.js
- CORS対応
- Anthropic API統合

## 📊 評価ルーブリック

| 観点 | 5.0点 | 3.0点 | 1.0点 |
|------|-------|-------|-------|
| **先進性** | 非連続な未来像＋時間軸＋産業再定義 | 既存潮流の整理 | 先進性なし |
| **独自性** | 命名された独自フレーム＋再利用可能 | 整理として有用 | 独自洞察なし |
| **社会的意義** | 公共性/制度/倫理＋業界横断 | 有用だが限定的 | 意義不明 |
| **信頼性** | 定量実績＋事例多数＋方法論明確 | 根拠はあるが薄い | 信頼性なし |
| **ストーリー性** | 強い問い→論旨一貫→次の一手 | 読みやすいが公式色 | 破綻 |

## 🔒 セキュリティ

- APIキーはバックエンドのみで使用
- フロントエンドからバックエンドへは平文で送信（開発環境）
- 本番環境では環境変数での管理を推奨

## 📝 使用例

1. Accenture Technology Vision 2025のPDFをアップロード
2. 業界「テクノロジー」、種別「ホワイトペーパー」を選択
3. 評価開始
4. 5観点の詳細スコア、三層モデル判定、改善提案を確認
5. CSVでエクスポートして分析

## ⚠️ 注意事項

- **APIコスト**: Claude APIは従量課金（1評価あたり$0.05〜$0.20程度）
- **処理時間**: 長文は30秒〜1分かかる場合あり
- **PDFサイズ**: 推奨10MB以下
- **ブラウザ**: Chrome、Firefox、Edge、Safariの最新版推奨

## 🆘 トラブルシューティング

### 「Failed to fetch」エラー
→ バックエンドサーバーが起動していますか？

### 「CORS policy」エラー
→ このバージョンではバックエンド経由で解決済み

### APIキーエラー
→ Anthropic Consoleで有効なキーか確認

詳細は **[SETUP.md](SETUP.md)** のトラブルシューティングセクションを参照。

## 📂 プロジェクト構造

```
tl-evaluation-app-fixed/
├── backend/              # Node.js + Express サーバー
│   ├── package.json
│   └── server.js
├── frontend/             # React + Vite アプリ
│   ├── src/
│   │   ├── App.jsx      # メインアプリケーション
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── index.html
├── SETUP.md             # セットアップガイド
└── README.md            # このファイル
```

## 📚 ドキュメント

- **[SETUP.md](SETUP.md)**: 詳細なセットアップ手順
- **[Anthropic API Docs](https://docs.anthropic.com/)**: API仕様

## 📧 お問い合わせ

バグ報告や機能要望は、Issueを作成してください。

## 📄 ライセンス

MIT License
