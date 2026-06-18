import { ASSOCIATE_DOMAINS, PROFESSIONAL_DOMAINS } from '@/lib/examData';

export async function POST(request) {
  try {
    const { type, domain, count } = await request.json();

    const domains = type === 'associate' ? ASSOCIATE_DOMAINS : PROFESSIONAL_DOMAINS;
    const domainData = domains.find(d => d.id === domain);

    if (!domainData) {
      return Response.json({ error: 'Invalid domain' }, { status: 400 });
    }

    const examTypeName = type === 'associate'
      ? 'Data Engineer Associate'
      : 'Data Engineer Professional';

    const prompt = `あなたはDatabricks認定試験の問題作成専門家です。
以下の公式試験ガイドのセクションに準拠した問題を${count}問作成してください。

試験種別：${type}（associate=Data Engineer Associate、professional=Data Engineer Professional）
セクション：${domainData.name}
対象トピック：${domainData.topics.join('、')}

以下の形式で問題を作成してください：
- 実際の業務シナリオベースの問題（公式サンプル問題のスタイルに準拠）
- 4択（A・B・C・D）
- 各選択肢は具体的で紛らわしいものにする
- Professionalレベルは実装の詳細や複数の制約条件を含む高難度問題

JSONの配列のみ返してください。マークダウン不要：
[
  {
    "id": "一意のID文字列",
    "domain": "${domainData.id}",
    "domainName": "${domainData.name}",
    "difficulty": "easy または medium または hard",
    "question": "問題文（具体的なシナリオ形式）",
    "choices": {
      "A": "選択肢A",
      "B": "選択肢B",
      "C": "選択肢C",
      "D": "選択肢D"
    },
    "answer": "正解の選択肢（A・B・C・Dのいずれか）",
    "explanation": "正解の理由と他の選択肢が不正解の理由（3〜4文）",
    "objective": "この問題が測定する公式試験ガイドの目標"
  }
]`;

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

    let questions;
    try {
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        questions = JSON.parse(jsonMatch[0]);
      } else {
        questions = JSON.parse(content);
      }
    } catch (parseError) {
      return Response.json({ error: 'Failed to parse questions JSON' }, { status: 500 });
    }

    return Response.json({ questions });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
