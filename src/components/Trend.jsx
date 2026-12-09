import { useState } from 'react';
import { askAI } from '../lib.js';

// AI: plain-English trend over the last 3 reviews, plus actions for low scorers.
export default function Trend({ name, reviews, audience }) {
  const [state, setState] = useState({ loading: false, data: null, error: '' });
  if (!reviews.length) return null;

  const run = async () => {
    setState({ loading: true, data: null, error: '' });
    try {
      const last = reviews.slice(0, 3).reverse().map((r) => ({
        month: r.month,
        output_quality: r.output_quality,
        attendance: r.attendance,
        teamwork: r.teamwork,
        comment: r.comment,
      }));
      const data = await askAI('trend', { name, audience, reviews: last });
      setState({ loading: false, data, error: '' });
    } catch (e) {
      setState({ loading: false, data: null, error: e.message });
    }
  };

  const { loading, data, error } = state;
  return (
    <section className="card">
      <div className="row">
        <h2>Trend summary</h2>
        <button className="btn secondary small" onClick={run} disabled={loading}>
          {loading ? 'Summarising…' : data ? 'Refresh' : 'Summarise last 3 months'}
        </button>
      </div>
      {error && <p className="msg error">{error}</p>}
      {data && (
        <>
          <p>{data.summary}</p>
          {data.actions?.length > 0 && (
            <>
              <h3 className="sub">Suggested actions</h3>
              <ul className="actions-list">
                {data.actions.map((a, i) => <li key={i}>{a}</li>)}
              </ul>
            </>
          )}
        </>
      )}
    </section>
  );
}
