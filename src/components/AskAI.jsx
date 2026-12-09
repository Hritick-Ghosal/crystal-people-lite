import { useState } from 'react';
import { EMPLOYEES } from '../users.js';
import { askAI, average, monthKey } from '../lib.js';

const EXAMPLES = [
  "Who hasn't been reviewed this month?",
  'Who has the lowest recent scores?',
  'Whose scores are dropping?',
];

// AI: HR questions answered from the real review data.
export default function AskAI({ reviews }) {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const ask = async (q) => {
    if (!q.trim()) return;
    setQuestion(q);
    setLoading(true);
    setAnswer('');
    setError('');
    try {
      const month = monthKey();
      const reviewed = new Set(reviews.filter((r) => r.month === month).map((r) => r.employee_id));
      const context = {
        currentMonth: month,
        reviewedThisMonth: EMPLOYEES.filter((e) => reviewed.has(e.id)).map((e) => e.name),
        notReviewedThisMonth: EMPLOYEES.filter((e) => !reviewed.has(e.id)).map((e) => e.name),
        employees: EMPLOYEES.map((e) => ({
          name: e.name,
          recentReviews: reviews
            .filter((r) => r.employee_id === e.id)
            .slice(0, 3)
            .map((r) => ({
              month: r.month,
              output_quality: r.output_quality,
              attendance: r.attendance,
              teamwork: r.teamwork,
              average: average(r),
            })),
        })),
      };
      const data = await askAI('ask', { question: q, data: context });
      setAnswer(data.answer);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="card">
      <h2>Ask about the team</h2>
      <div className="chips">
        {EXAMPLES.map((q) => (
          <button key={q} className="chip" onClick={() => ask(q)} disabled={loading}>{q}</button>
        ))}
      </div>
      <div className="ask-row">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && ask(question)}
          placeholder="Ask in plain English"
          aria-label="Question"
        />
        <button className="btn" onClick={() => ask(question)} disabled={loading || !question.trim()}>
          {loading ? 'Thinking…' : 'Ask'}
        </button>
      </div>
      {error && <p className="msg error">{error}</p>}
      {answer && <p className="answer">{answer}</p>}
    </section>
  );
}
