// Serverless function (Vercel). Keeps the Groq key on the server.

const PROMPTS = {
  // Manager writes a review -> is it consistent, and can the wording be better?
  feedback_check: `You help managers write fair, specific performance feedback.
Scores run from 1 (poor) to 5 (excellent) for output_quality, attendance and teamwork.
Given the scores and the manager's comment:
1. Decide whether the comment agrees with the scores (e.g. glowing praise with a score of 2, or a complaint about a dimension that scored 5).
2. Write a suggested comment: 2-3 sentences, specific and constructive, keeping the manager's facts. Never invent facts. Where a concrete example is missing, add a short [bracketed prompt] for the manager to fill in.
Reply ONLY with JSON: {"consistent": boolean, "issue": string (empty if consistent), "suggested_comment": string}`,

  // Plain-English trend + improvement actions.
  trend: `You summarise an employee's recent performance from monthly reviews (oldest first; scores 1-5; manager comments).
Write 2-4 plain-English sentences: direction of the trend, strongest and weakest area, and themes in the comments. Use only the data given.
If the latest average is below 3.5 or the trend is declining, add 2-3 concrete improvement actions; otherwise return an empty list.
If audience is "employee", speak to them as "you". If "manager", refer to them by name.
Reply ONLY with JSON: {"summary": string, "actions": string[]}`,

  // HR questions answered from real data.
  ask: `You answer HR questions about monthly check-ins using ONLY the data provided.
Be concise (under 80 words). Name people exactly as they appear. If the data cannot answer the question, say so.
Reply ONLY with JSON: {"answer": string}`,
};

// Tries your GROQ_MODEL first, then a list of known Groq models, until one works.
const FALLBACK_MODELS = ['openai/gpt-oss-20b', 'openai/gpt-oss-120b', 'llama-3.3-70b-versatile', 'llama-3.1-8b-instant'];

async function callGroq(system, userContent) {
  const models = [...new Set([process.env.GROQ_MODEL, ...FALLBACK_MODELS].filter(Boolean))];
  let lastError = 'No model available';

  for (const model of models) {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: userContent },
        ],
      }),
    });

    if (response.ok) {
      const data = await response.json();
      return data.choices[0].message.content;
    }

    const body = await response.json().catch(() => ({}));
    lastError = `AI provider error (${response.status}) with ${model}: ${body?.error?.message || 'unknown'}`;
    // Wrong key or rate limit: other models will fail too, so stop here.
    if (response.status === 401 || response.status === 429) break;
  }
  throw new Error(lastError);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST' });
  if (!process.env.GROQ_API_KEY) return res.status(500).json({ error: 'GROQ_API_KEY is not set on the server' });

  const { task, payload } = req.body || {};
  const system = PROMPTS[task];
  if (!system) return res.status(400).json({ error: 'Unknown task' });

  const content = JSON.stringify(payload || {});
  if (content.length > 30000) return res.status(413).json({ error: 'Request too large' });

  try {
    const text = await callGroq(system, content);
    return res.status(200).json(JSON.parse(text));
  } catch (err) {
    return res.status(500).json({ error: err.message || 'AI request failed' });
  }
}
