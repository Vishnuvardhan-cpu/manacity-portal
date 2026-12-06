import React, { useState } from 'react';
import { MessageSquare, Send, CheckCircle2, Clock } from 'lucide-react';

export default function PostComments({ postId, section, comments = [], onAddComment }) {
  const [authorName, setAuthorName] = useState('');
  const [message, setMessage] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  // Public visitors only see comments approved by Super Admin
  const approvedComments = comments.filter(
    (c) => c.post_id === postId && c.section === section && c.status === 'approved'
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!authorName.trim() || !message.trim()) return;

    onAddComment({
      post_id: postId,
      section,
      author_name: authorName.trim(),
      message: message.trim(),
      status: 'pending',
    });

    setAuthorName('');
    setMessage('');
    setSubmittedNotice(true);
    setTimeout(() => setSubmittedNotice(false), 4000);
  };

  return (
    <div className="comments-box">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
        <MessageSquare size={14} /> Approved Comments ({approvedComments.length})
      </div>

      {approvedComments.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
          {approvedComments.map((c) => (
            <div key={c.id} className="comment-item">
              <strong style={{ color: '#f8fafc' }}>{c.author_name}:</strong>{' '}
              <span style={{ color: '#cbd5e1' }}>{c.message}</span>
            </div>
          ))}
        </div>
      )}

      {submittedNotice && (
        <div style={{ fontSize: '0.78rem', color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <Clock size={13} /> Comment sent! It will appear publicly once Super Admin approves it.
        </div>
      )}

      <form className="comment-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="form-input"
          style={{ padding: '0.45rem 0.65rem', fontSize: '0.82rem' }}
          placeholder="Your name..."
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          required
        />
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <input
            type="text"
            className="form-input"
            style={{ padding: '0.45rem 0.65rem', fontSize: '0.82rem', flex: 1 }}
            placeholder="Write a comment (requires Super Admin approval)..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
          />
          <button type="submit" className="btn btn-secondary btn-sm">
            <Send size={13} /> Post
          </button>
        </div>
      </form>
    </div>
  );
}
