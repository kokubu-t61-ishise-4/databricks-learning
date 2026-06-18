export async function POST(request) {
  try {
    const { message, history, context } = await request.json();

    const contextDescription = {
      associate: 'Databricks Certified Data Engineer Associate試験対策',
      professional: 'Databricks Certified Data Engineer Professional試験対策',
      practical: 'Databricks実務学習'
    }[context] || 'Databricks学習全般';

    const systemPrompt = `あなたはDatabricksの認定エキスパートエンジニアです。
ユーザーのDatabricks学習をサポートするメンターとして回答してください。
コンテキスト：${contextDescription}

ユーザーの質問に対して：
- 具体的で実践的な回答をする
- 必要に応じてコード例を示す
- 試験対策の観点も加える
- 日本語で回答する

回答はJSONで返してください：
{
  "answer": "回答本文（マークダウン可）",
  "codeExample": "コード例（あれば）、なければ空文字",
  "relatedTopics": ["関連トピック1", "関連トピック2"],
  "examTip": "試験対策のヒント（あれば）、なければ空文字"
}`;

    const messages = [
      { role: 'system', content: systemPrompt }
    ];

    if (history && history.length > 0) {
      history.slice(-10).forEach(item => {
        messages.push({ role: 'user', content: item.user });
        if (item.assistant) {
          messages.push({ role: 'assistant', content: JSON.stringify(item.assistant) });
        }
      });
    }

    messages.push({ role: 'user', content: message });

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages,
        max_tokens: 2000,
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
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        result = JSON.parse(content);
      }
    } catch (parseError) {
      result = {
        answer: content,
        codeExample: '',
        relatedTopics: [],
        examTip: ''
      };
    }

    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
