import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// ミドルウェア
app.use(cors());
app.use(express.json({ limit: '50mb' }));

// ヘルスチェック
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'TL評価システム バックエンドサーバー' });
});

// Anthropic API プロキシエンドポイント
app.post('/api/evaluate', async (req, res) => {
  try {
    const { apiKey, systemPrompt, userPrompt } = req.body;

    if (!apiKey) {
      return res.status(400).json({ error: 'APIキーが必要です' });
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 4000,
        temperature: 0,  // 再現性を確保：同じ入力には常に同じ出力
        system: systemPrompt,
        messages: [
          { role: 'user', content: userPrompt }
        ],
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      return res.status(response.status).json({
        error: errorData.error?.message || 'API呼び出しエラー',
        details: errorData
      });
    }

    const data = await response.json();
    res.json(data);

  } catch (error) {
    console.error('Server Error:', error);
    res.status(500).json({
      error: 'サーバーエラーが発生しました',
      message: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 バックエンドサーバーが起動しました: http://localhost:${PORT}`);
  console.log(`📊 TL評価システム準備完了`);
});
