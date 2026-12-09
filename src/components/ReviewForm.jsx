import { useState } from 'react';
import { DIMENSIONS, askAI, monthKey, monthLabel } from '../lib.js';
import { saveReview } from '../db.js';
import { ScoreInput } from './Scores.jsx';

export default function ReviewForm({ employee, existing, onSaved }) {
  const month = monthKey();
  const [scores, setScores] = useState({
    output_quality: existing?.output_quality || 0,
    attendance: existing?.attendance || 0,
    teamwork: existing?.teamwork || 0,
  });
  const [comment, setComment] = useState(existing?.comment || '');
  const [check, setCheck] = useState(null);
  const [checking, setChecking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const ready = DIMENSIONS.every((d) => scores[d.key] > 0) && comment.trim().length > 0;

  // AI: flags score/comment mismatch and offers more specific wording.
  const runCheck = async () => {
    setChecking(true);
    setCheck(null);
    setMsg({ type: '', text: '' });
    try {
      setCheck(await askAI('feedback_check', { employee: employee.name, scores, comment }));
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    } finally {
      setChecking(false);
    }
  };

  const save = async () => {
    setSaving(true);
    setMsg({ type: '', text: '' });
    try {
      await saveReview({
        employee_id: employee.id,
        month,
        ...scores,
        comment: comment.trim(),
        created_at: new Date().toISOString(),
      });
      setMsg({ type: 'ok', text: `Review saved for ${employee.name}.` });
      await onSaved();
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="card">
      <h2>{existing ? 'Update' : 'New'} review for {employee.name}</h2>
      <p className="muted">{monthLabel(month)}</p>

      {DIMENSIONS.map((d) => (
        <ScoreInput
          key={d.key}
          label={d.label}
          value={scores[d.key]}
          onChange={(v) => setScores((s) => ({ ...s, [d.key]: v }))}
        />
      ))}

      <label className="field">
        <span>Comment</span>
        <textarea
          rows="4"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="What went well, what should change, with one specific example."
        />
      </label>

      {check && (
        <div className="ai-box">
          <p className={check.consistent ? 'flag ok' : 'flag warn'}>
            {check.consistent ? 'Scores and comment agree.' : check.issue}
          </p>
          {check.suggested_comment && (
            <>
              <p className="sub">Suggested wording</p>
              <p className="suggest">{check.suggested_comment}</p>
              {check.suggested_comment.includes('[') && (
                <p className="muted">Fill in the [brackets] before saving.</p>
              )}
              <button
                className="btn secondary small"
                onClick={() => { setComment(check.suggested_comment); setCheck(null); }}
              >
                Use this wording
              </button>
            </>
          )}
        </div>
      )}

      <div className="actions">
        <button className="btn secondary" onClick={runCheck} disabled={!ready || checking}>
          {checking ? 'Checking…' : 'Check feedback with AI'}
        </button>
        <button className="btn" onClick={save} disabled={!ready || saving}>
          {saving ? 'Saving…' : 'Save review'}
        </button>
      </div>
      {msg.text && <p className={`msg ${msg.type}`}>{msg.text}</p>}
    </section>
  );
}
