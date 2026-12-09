import { useEffect, useMemo, useState } from 'react';
import { EMPLOYEES } from '../users.js';
import { fetchReviews } from '../db.js';
import { monthKey, monthLabel } from '../lib.js';
import ReviewForm from './ReviewForm.jsx';
import Trend from './Trend.jsx';
import Timeline from './Timeline.jsx';
import AskAI from './AskAI.jsx';

export default function Manager() {
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState('');
  const [selectedId, setSelectedId] = useState(EMPLOYEES[0].id);
  const [tab, setTab] = useState('review');
  const month = monthKey();

  const load = async () => {
    try {
      setReviews(await fetchReviews());
      setError('');
    } catch (e) {
      setError(e.message);
    }
  };
  useEffect(() => { load(); }, []);

  const reviewed = useMemo(
    () => new Set(reviews.filter((r) => r.month === month).map((r) => r.employee_id)),
    [reviews, month]
  );
  const employee = EMPLOYEES.find((e) => e.id === selectedId);
  const mine = reviews.filter((r) => r.employee_id === selectedId);
  const existing = mine.find((r) => r.month === month);

  return (
    <div className="layout">
      <aside className="rail">
        <p className="rail-title">{reviewed.size} of {EMPLOYEES.length} reviewed for {monthLabel(month)}</p>
        <ul>
          {EMPLOYEES.map((e) => (
            <li key={e.id}>
              <button
                className={e.id === selectedId && tab === 'review' ? 'person active' : 'person'}
                onClick={() => { setSelectedId(e.id); setTab('review'); }}
              >
                <span>{e.name}</span>
                <span className={reviewed.has(e.id) ? 'tag done' : 'tag'}>
                  {reviewed.has(e.id) ? 'Reviewed' : 'Pending'}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className="main">
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'review'} onClick={() => setTab('review')}>Reviews</button>
          <button role="tab" aria-selected={tab === 'ask'} onClick={() => setTab('ask')}>Ask AI</button>
        </div>

        {error && <p className="notice warn">{error}</p>}

        {tab === 'ask' ? (
          <AskAI reviews={reviews} />
        ) : (
          <>
            <ReviewForm key={employee.id} employee={employee} existing={existing} onSaved={load} />
            <Trend key={`t-${employee.id}-${mine.length}`} name={employee.name} reviews={mine} audience="manager" />
            <section className="card">
              <h2>Past reviews</h2>
              <Timeline reviews={mine} empty={`No reviews for ${employee.name} yet.`} />
            </section>
          </>
        )}
      </section>
    </div>
  );
}
