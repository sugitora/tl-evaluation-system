import React, { useState } from 'react';
import { FileText, Upload, BarChart3, BookOpen, Lightbulb, TrendingUp, Download } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import Papa from 'papaparse';

// PDF.jsのworkerを設定
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

const TLEvaluationApp = () => {
  const [stage, setStage] = useState('input'); // input, evaluating, result
  const [apiKey, setApiKey] = useState('');
  const [contentInfo, setContentInfo] = useState({
    title: '',
    industry: '',
    type: 'ホワイトペーパー',
    text: ''
  });
  const [evaluation, setEvaluation] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');
  const [uploadProgress, setUploadProgress] = useState('');

  // PDFからテキストを抽出
  const extractTextFromPDF = async (file) => {
    try {
      setUploadProgress('PDFを読み込み中...');
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      
      let fullText = '';
      const numPages = pdf.numPages;
      
      for (let i = 1; i <= numPages; i++) {
        setUploadProgress(`ページ ${i} / ${numPages} を処理中...`);
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += `\n\n=== ページ ${i} ===\n${pageText}`;
      }
      
      setUploadProgress('');
      return fullText;
    } catch (error) {
      setUploadProgress('');
      throw new Error(`PDF読み込みエラー: ${error.message}`);
    }
  };

  // テキストファイルを読み込み
  const readTextFile = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(new Error('ファイル読み込みエラー'));
      reader.readAsText(file, 'UTF-8');
    });
  };

  // ファイルアップロード処理
  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      let text = '';
      
      if (file.type === 'application/pdf') {
        text = await extractTextFromPDF(file);
      } else {
        text = await readTextFile(file);
      }
      
      setContentInfo(prev => ({
        ...prev,
        text: text,
        title: prev.title || file.name.replace(/\.[^/.]+$/, "")
      }));
      
    } catch (error) {
      setError(error.message);
      setTimeout(() => setError(''), 5000);
    }
  };

  // Claude API呼び出し
  const evaluateContent = async () => {
    if (!apiKey.trim()) {
      setError('Anthropic APIキーを入力してください');
      setTimeout(() => setError(''), 5000);
      return;
    }

    setIsProcessing(true);
    setError('');
    setStage('evaluating');

    const systemPrompt = `あなたはThought Leadership（TL）コンテンツの評価者である。
評価は以下の5観点で行う：①先進性 ②独自性 ③社会的意義 ④信頼性 ⑤ストーリー性と発信姿勢。
各観点は1.0〜5.0点（0.1刻み）で採点する。スラッシュ表記（4/5）は使わず、「4.3点」の形式で出力する。
根拠は必ず本文の引用箇所（ページ、章、見出し、または原文の短い抜粋）として示す。推測で断定しない。
与えられたテキストに存在しない事実・数値・固有名詞を作らない。
最終的に、Accenture（思想）／Deloitte（実装）／NTT DATA（実証）の三層モデルのどこに最も近いかを判定する。

【評価ルーブリック】
①先進性（Foresight / Innovation）
5.0：非連続な未来像＋時間軸＋産業再定義（新概念が強い）
4.0：構造転換を示すが時間軸や非連続シナリオが弱い
3.0：既存潮流の上手い整理中心
2.0：既知の一般論中心
1.0：先進性がほぼない

②独自性（Original Insight）
5.0：命名された独自フレーム/概念＋他者が再利用可能
4.0：立場依存の洞察が明確、実装知もある
3.0：整理として有用だが独自性は中程度
2.0：一般論の再整理
1.0：独自洞察がない

③社会的意義（Relevance / Purpose）
5.0：公共性/制度/倫理を含む射程＋業界横断の価値
4.0：業界課題への貢献が明確、応用可能性も高い
3.0：有用だが範囲が限定
2.0：自社都合が強い
1.0：意義が不明

④信頼性（Credibility）
5.0：定量実績＋事例多数＋方法論明確（誰が見ても追える）
4.0：事例や実務知見が厚いが定量が限定
3.0：根拠はあるが薄い
2.0：主張中心で裏付け弱い
1.0：信頼性がない

⑤ストーリー性と発信姿勢（Authenticity）
5.0：強い問い→論旨一貫→次の一手まで自然、誠実
4.0：構成明瞭で実務に落ちる
3.0：読みやすいが公式/レポート色が強い
2.0：売り込み色強い
1.0：ストーリーが破綻

【三層モデル判定】
- 思想（Accenture寄り）：抽象度が高く、社会/信頼/責任を含む再定義が強い
- 実装（Deloitte寄り）：現実制約込みで「どうやるか」を体系化
- 実証（NTT DATA寄り）：導入事例・定量実績・運用知で証明`;

    const userPrompt = `以下の資料を、指定のTL評価基準（5観点）で評価してください。
必ず本文根拠を添え、推測で断定しないこと。

【入力】
- 資料タイトル：${contentInfo.title}
- 対象業界：${contentInfo.industry}
- 資料種別：${contentInfo.type}
- テキスト：
${contentInfo.text}

【出力要件】
必ず次のJSON形式のみで出力してください。説明文は書かないこと。

{
  "scores": {
    "foresight_innovation": 0.0,
    "original_insight": 0.0,
    "relevance_purpose": 0.0,
    "credibility": 0.0,
    "authenticity": 0.0,
    "overall_avg": 0.0
  },
  "rationales": {
    "foresight_innovation": "要件に照らした判定理由を2〜4行で",
    "original_insight": "要件に照らした判定理由を2〜4行で",
    "relevance_purpose": "要件に照らした判定理由を2〜4行で",
    "credibility": "要件に照らした判定理由を2〜4行で",
    "authenticity": "要件に照らした判定理由を2〜4行で"
  },
  "evidence": {
    "foresight_innovation": ["根拠1", "根拠2"],
    "original_insight": ["根拠1", "根拠2"],
    "relevance_purpose": ["根拠1", "根拠2"],
    "credibility": ["根拠1", "根拠2"],
    "authenticity": ["根拠1", "根拠2"]
  },
  "layer_model": {
    "classification": "思想|実装|実証のいずれか",
    "reason": "判定理由"
  },
  "improvement_actions": ["改善提案1", "改善提案2", "改善提案3"],
  "benchmark_comparison": {
    "vs_accenture": "Accenture上限4.7点との差分と位置づけ",
    "vs_average": "12記事平均3.4点との差分と位置づけ"
  }
}`;

    try {
      // バックエンドサーバー経由でAPI呼び出し
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
      const response = await fetch(`${API_URL}/api/evaluate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          apiKey: apiKey,
          systemPrompt: systemPrompt,
          userPrompt: userPrompt
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`API Error: ${response.status} - ${errorData.error || 'Unknown error'}`);
      }

      const data = await response.json();
      const responseText = data.content[0].text;
      
      // JSONを抽出
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const evaluationData = JSON.parse(jsonMatch[0]);
        setEvaluation(evaluationData);
        setStage('result');
      } else {
        throw new Error('評価結果のJSON解析に失敗しました');
      }
    } catch (err) {
      console.error('Evaluation Error:', err);
      setError(`評価エラー: ${err.message}`);
      setStage('input');
    } finally {
      setIsProcessing(false);
    }
  };

  // CSV形式でエクスポート
  const exportToCSV = () => {
    if (!evaluation) return;

    const csvData = [
      // ヘッダー
      ['評価項目', '点数', '判定理由', '根拠'],
      // 総合評価
      ['総合評価', evaluation.scores.overall_avg.toFixed(1), '', ''],
      ['', '', '', ''],
      // 各観点
      ['先進性', evaluation.scores.foresight_innovation.toFixed(1), evaluation.rationales.foresight_innovation, evaluation.evidence.foresight_innovation.join(' | ')],
      ['独自性', evaluation.scores.original_insight.toFixed(1), evaluation.rationales.original_insight, evaluation.evidence.original_insight.join(' | ')],
      ['社会的意義', evaluation.scores.relevance_purpose.toFixed(1), evaluation.rationales.relevance_purpose, evaluation.evidence.relevance_purpose.join(' | ')],
      ['信頼性', evaluation.scores.credibility.toFixed(1), evaluation.rationales.credibility, evaluation.evidence.credibility.join(' | ')],
      ['ストーリー性', evaluation.scores.authenticity.toFixed(1), evaluation.rationales.authenticity, evaluation.evidence.authenticity.join(' | ')],
      ['', '', '', ''],
      // 三層モデル
      ['三層モデル判定', evaluation.layer_model.classification, evaluation.layer_model.reason, ''],
      ['', '', '', ''],
      // 改善提案
      ['改善提案1', '', evaluation.improvement_actions[0] || '', ''],
      ['改善提案2', '', evaluation.improvement_actions[1] || '', ''],
      ['改善提案3', '', evaluation.improvement_actions[2] || '', ''],
      ['', '', '', ''],
      // メタデータ
      ['資料タイトル', contentInfo.title, '', ''],
      ['対象業界', contentInfo.industry, '', ''],
      ['資料種別', contentInfo.type, '', ''],
    ];

    const csv = Papa.unparse(csvData, {
      quotes: true,
      delimiter: ','
    });

    // BOM付きでダウンロード（Excelで文字化けしないように）
    const bom = new Uint8Array([0xEF, 0xBB, 0xBF]);
    const blob = new Blob([bom, csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `TL評価_${contentInfo.title}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // JSON形式でエクスポート
  const exportToJSON = () => {
    if (!evaluation) return;

    const exportData = {
      metadata: {
        title: contentInfo.title,
        industry: contentInfo.industry,
        type: contentInfo.type,
        evaluated_at: new Date().toISOString()
      },
      evaluation: evaluation
    };

    const json = JSON.stringify(exportData, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `TL評価_${contentInfo.title}_${new Date().toISOString().split('T')[0]}.json`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetApp = () => {
    setStage('input');
    setContentInfo({
      title: '',
      industry: '',
      type: 'ホワイトペーパー',
      text: ''
    });
    setEvaluation(null);
    setError('');
    setUploadProgress('');
  };

  const criteriaLabels = {
    foresight_innovation: '先進性',
    original_insight: '独自性',
    relevance_purpose: '社会的意義',
    credibility: '信頼性',
    authenticity: 'ストーリー性'
  };

  const getScoreColor = (score) => {
    if (score >= 4.5) return 'text-green-600 bg-green-50 border-green-500';
    if (score >= 3.5) return 'text-blue-600 bg-blue-50 border-blue-500';
    if (score >= 2.5) return 'text-yellow-600 bg-yellow-50 border-yellow-500';
    return 'text-red-600 bg-red-50 border-red-500';
  };

  const getLayerIcon = (layer) => {
    if (layer === '思想') return '🧠';
    if (layer === '実装') return '⚙️';
    if (layer === '実証') return '📊';
    return '📄';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-100 p-4">
      <div className="max-w-6xl mx-auto">
        <header className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h1 className="text-3xl font-bold text-purple-900 flex items-center gap-3">
            <BookOpen className="w-8 h-8" />
            Thought Leadership 評価システム
          </h1>
          <p className="text-gray-600 mt-2">
            AI（Claude）がコンテンツを5観点で評価し、詳細なフィードバックと改善提案を提供します
          </p>
        </header>

        {error && (
          <div className="bg-red-50 border border-red-300 text-red-800 rounded-lg p-4 mb-6">
            <p className="font-semibold">エラー</p>
            <p>{error}</p>
          </div>
        )}

        {uploadProgress && (
          <div className="bg-blue-50 border border-blue-300 text-blue-800 rounded-lg p-4 mb-6">
            <p className="font-semibold">{uploadProgress}</p>
          </div>
        )}

        {stage === 'input' && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center gap-2 mb-6">
              <FileText className="w-6 h-6 text-purple-600" />
              <h2 className="text-2xl font-bold text-gray-800">コンテンツ情報入力</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Anthropic API キー *
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="sk-ant-api..."
                />
                <p className="text-xs text-gray-500 mt-1">
                  APIキーは <a href="https://console.anthropic.com/" target="_blank" rel="noopener noreferrer" className="text-purple-600 underline">Anthropic Console</a> で取得できます
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  資料タイトル *
                </label>
                <input
                  type="text"
                  value={contentInfo.title}
                  onChange={(e) => setContentInfo({...contentInfo, title: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="例: DXによる産業構造の再定義"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  対象業界 *
                </label>
                <select
                  value={contentInfo.industry}
                  onChange={(e) => setContentInfo({...contentInfo, industry: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="">業界を選択してください</option>
                  <option value="テクノロジー">テクノロジー</option>
                  <option value="金融">金融</option>
                  <option value="保険">保険</option>
                  <option value="自動車">自動車</option>
                  <option value="製造業">製造業</option>
                  <option value="ヘルスケア">ヘルスケア</option>
                  <option value="小売・流通">小売・流通</option>
                  <option value="通信・メディア">通信・メディア</option>
                  <option value="エネルギー・公共">エネルギー・公共</option>
                  <option value="業界横断">業界横断</option>
                  <option value="その他">その他</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  資料種別
                </label>
                <select
                  value={contentInfo.type}
                  onChange={(e) => setContentInfo({...contentInfo, type: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="ホワイトペーパー">ホワイトペーパー</option>
                  <option value="イベント">イベント</option>
                  <option value="記事">記事</option>
                  <option value="ブログ">ブログ</option>
                  <option value="Web記事">Web記事</option>
                  <option value="イベントレポート">イベントレポート</option>
                  <option value="その他">その他</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  ファイルをアップロード（PDF / テキストファイル）
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="file"
                    accept=".txt,.md,.pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="fileUpload"
                  />
                  <label
                    htmlFor="fileUpload"
                    className="cursor-pointer bg-purple-100 hover:bg-purple-200 text-purple-700 font-semibold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
                  >
                    <Upload className="w-5 h-5" />
                    ファイルを選択
                  </label>
                  <span className="text-sm text-gray-500">（.pdf, .txt, .md形式）</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  またはテキストを直接入力 *
                </label>
                <textarea
                  value={contentInfo.text}
                  onChange={(e) => setContentInfo({...contentInfo, text: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent h-64 font-mono text-sm"
                  placeholder="評価対象のテキストをここに貼り付けるか、上のファイルアップロードを使用してください"
                />
                <p className="text-xs text-gray-500 mt-1">
                  文字数: {contentInfo.text.length.toLocaleString()}
                </p>
              </div>

              <button
                onClick={evaluateContent}
                disabled={!contentInfo.title || !contentInfo.industry || !contentInfo.text || !apiKey || isProcessing}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <BarChart3 className="w-5 h-5" />
                評価を開始
              </button>
            </div>
          </div>
        )}

        {stage === 'evaluating' && (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-xl font-semibold text-gray-800 mb-2">AI評価を実行中...</p>
            <p className="text-gray-600">
              5つの観点で詳細に分析しています
            </p>
          </div>
        )}

        {stage === 'result' && evaluation && (
          <div className="space-y-6">
            {/* エクスポートボタン */}
            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="flex gap-3 justify-end">
                <button
                  onClick={exportToCSV}
                  className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
                >
                  <Download className="w-5 h-5" />
                  CSV出力
                </button>
              </div>
            </div>

            {/* 総合評価 */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-6 h-6 text-purple-600" />
                <h2 className="text-2xl font-bold text-gray-800">総合評価</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-baseline gap-4 mb-4">
                    <div className="text-6xl font-bold text-purple-600">
                      {evaluation.scores.overall_avg.toFixed(1)}
                    </div>
                    <div className="text-gray-600">/ 5.0</div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-4">
                    <div
                      className="bg-purple-600 h-4 rounded-full transition-all duration-1000"
                      style={{width: `${(evaluation.scores.overall_avg / 5.0) * 100}%`}}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="font-semibold">Accenture上限比</span>
                    <span className={`font-bold ${evaluation.scores.overall_avg >= 4.0 ? 'text-green-600' : 'text-gray-600'}`}>
                      {evaluation.scores.overall_avg >= 4.4 ? '上限達成' : `${(4.4 - evaluation.scores.overall_avg).toFixed(1)}点差`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <span className="font-semibold">12記事平均比</span>
                    <span className={`font-bold ${evaluation.scores.overall_avg >= 3.0 ? 'text-blue-600' : 'text-gray-600'}`}>
                      {evaluation.scores.overall_avg >= 3.0 ? `+${(evaluation.scores.overall_avg - 3.0).toFixed(1)}点` : `${(3.0 - evaluation.scores.overall_avg).toFixed(1)}点差`}
                    </span>
                  </div>
                </div>
              </div>

              {evaluation.benchmark_comparison && (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h3 className="font-bold text-blue-900 mb-2">ベンチマーク比較</h3>
                  <p className="text-sm text-blue-800 mb-2">
                    <strong>Accenture比:</strong> {evaluation.benchmark_comparison.vs_accenture}
                  </p>
                  <p className="text-sm text-blue-800">
                    <strong>平均比:</strong> {evaluation.benchmark_comparison.vs_average}
                  </p>
                </div>
              )}
            </div>

            {/* 三層モデル判定 */}
            {evaluation.layer_model && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  {getLayerIcon(evaluation.layer_model.classification)}
                  三層モデル判定
                </h3>
                <div className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border-l-4 border-purple-500">
                  <p className="text-2xl font-bold text-purple-900 mb-2">
                    {evaluation.layer_model.classification}
                  </p>
                  <p className="text-gray-700">{evaluation.layer_model.reason}</p>
                </div>
              </div>
            )}

            {/* 5観点の詳細評価 */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <BarChart3 className="w-6 h-6 text-purple-600" />
                5観点の詳細評価
              </h3>

              <div className="space-y-4">
                {Object.entries(criteriaLabels).map(([key, label]) => (
                  <div key={key} className={`p-4 rounded-lg border-l-4 ${getScoreColor(evaluation.scores[key])}`}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-lg font-bold">{label}</h4>
                      <span className="text-2xl font-bold">
                        {evaluation.scores[key].toFixed(1)}点
                      </span>
                    </div>

                    <p className="text-gray-700 mb-3">
                      <strong>判定理由:</strong> {evaluation.rationales[key]}
                    </p>

                    {evaluation.evidence[key] && evaluation.evidence[key].length > 0 && (
                      <div className="mt-2">
                        <p className="text-sm font-semibold text-gray-600 mb-1">根拠:</p>
                        <ul className="text-sm text-gray-600 space-y-1">
                          {evaluation.evidence[key].map((ev, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-purple-600 mt-1">•</span>
                              <span>{ev}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 改善提案 */}
            {evaluation.improvement_actions && evaluation.improvement_actions.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-bold text-orange-700 mb-4 flex items-center gap-2">
                  <Lightbulb className="w-6 h-6" />
                  TL向上のための改善提案
                </h3>

                <div className="space-y-3">
                  {evaluation.improvement_actions.map((action, idx) => (
                    <div key={idx} className="p-4 bg-orange-50 rounded-lg border-l-4 border-orange-500">
                      <div className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                          {idx + 1}
                        </span>
                        <p className="text-gray-700">{action}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button
              onClick={resetApp}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              新しい評価を始める
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TLEvaluationApp;
