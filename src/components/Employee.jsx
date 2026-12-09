import { useEffect, useState } from 'react';
import { fetchReviews } from '../db.js';
import Trend from './Trend.jsx';
import Timeline from './Timeline.jsx';

export default function Employee({ user }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReviews(user.id)
      .then(setReviews)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [user.id]);

  return (
    <div className="narrow">
      <h1>Your check-ins</h1>
      <p className="muted">Scores are out of 5, newest first.</p>
      {error && <p className="notice warn">{error}</p>}
      {loading ? (
        <p className="muted">Loading…</p>
      ) : (
        <>
          <Trend name={user.name} reviews={reviews} audience="employee" />
          <section className="card">
            <h2>Timeline</h2>
            <Timeline
              reviews={reviews}
              empty="No reviews yet. Your manager's monthly review will appear here."
            />
          </section>
        </>
      )}
    </div>
  );
}
