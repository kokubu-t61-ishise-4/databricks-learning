import { PRACTICAL_CURRICULUM } from '@/lib/examData';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const topicId = searchParams.get('topic');

    const curriculum = PRACTICAL_CURRICULUM.find(c => c.id === topicId);
    if (!curriculum) {
      return Response.json({ error: 'Invalid topic' }, { status: 400 });
    }

    let prompt;

    if (type === 'knowledge') {
      prompt = `あなたはDatabricksのエキスパートエンジニアです。
以下のトピックについて初心者エンジニアに分かりやすく解説してください。
トピック：${curriculum.name}
サブトピック：${curriculum.topics.join('、')}

JSONのみ返してください：
{
  "title": "トピック名",
  "overview": "概要（3〜4文）",
  "keyPoints": ["重要ポイント1", "重要ポイント2", "重要ポイント3"],
  "concepts": [
    {
      "name": "概念名",
      "description": "説明（2〜3文）",
      "example": "具体例"
    }
  ],
  "summary": "まとめ（2文）"
}`;
    } else if (type === 'quiz') {
      prompt = `あなたはDatabricksの教育専門家です。
以下のトピックの理解確認クイズを3問作成してください。
トピック：${curriculum.name}
サブトピック：${curriculum.topics.join('、')}

JSONのみ返してください：
[
  {
    "question": "質問文",
    "choices": {"A": "選択肢A", "B": "選択肢B", "C": "選択肢C", "D": "選択肢D"},
    "answer": "正解（A/B/C/D）",
    "explanation": "解説（2〜3文）"
  }
]`;
    } else if (type === 'notebook') {
      prompt = `あなたはDatabricksの実務エキスパートです。
以下のトピックをDatabricksのVolumes内のノートブックで実践する手順を作成してください。
実際のテーブルやパイプラインは作成できない環境を前提とし、
サンプルデータを使ってノートブック内で完結する実習内容にしてください。
トピック：${curriculum.name}
サブトピック：${curriculum.topics.join('、')}

JSONのみ返してください：
{
  "title": "実習タイトル",
  "objective": "この実習で学ぶこと（2文）",
  "prerequisites": ["前提知識1", "前提知識2"],
  "steps": [
    {
      "stepNumber": 1,
      "title": "ステップタイトル",
      "description": "このステップで行うこと（2文）",
      "code": "実際にノートブックに貼り付けるPythonまたはSQLコード",
      "explanation": "コードの解説（2〜3文）",
      "expectedOutput": "期待される出力結果"
    }
  ],
  "checkpoints": ["確認すべきポイント1", "確認すべきポイント2"],
  "nextSteps": "次に学ぶべきこと（1文）"
}`;
    } else {
      return Response.json({ error: 'Invalid type' }, { status: 400 });
    }

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'user', content: prompt }
        ],
        max_tokens: 4000,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      return Response.json({ error: `Groq API error: ${error}` }, { status: 500 });
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    let result;
    try {
      const jsonMatch = content.match(/[\[{][\s\S]*[\]}]/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        result = JSON.parse(content);
      }
    } catch (parseError) {
      return Response.json({ error: 'Failed to parse response JSON' }, { status: 500 });
    }

    return Response.json({ data: result });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
