import React, { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';
import { notifySuperAdminApproval } from '../services/whatsappNotify';

export default function PostComments({ postId, postTitle = '', citySlug = 'chowdepalle' }) {
  const [comments, setComments] = useState([]);
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!postId || !isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    supabase
      .from('post_comments')
      .select('id, author_name, comment_text, created_at')
      .eq('post_id', String(postId))
      .eq('status', 'approved')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (!error && Array.isArray(data)) {
          setComments(data);
        }
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [postId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanComment = comment.trim();
    if (!cleanName || !cleanComment || !isSupabaseConfigured || !supabase) return;

    setSubmitting(true);
    setFeedback('');

    const { data, error } = await supabase
      .from('post_comments')
      .insert([
        {
          post_id: String(postId),
          city_slug: citySlug,
          author_name: cleanName,
          comment_text: cleanComment,
          status: 'approved',
        },
      ])
      .select('id, author_name, comment_text, created_at')
      .single();

    if (error) {
      setSubmitting(false);
      setFeedback('Unable to post comment right now.');
      return;
    }

    if (data) {
      setComments((prev) => [data, ...prev]);
      setName('');
      setComment('');
      setFeedback('Comment posted!');

      // Notify Super Admin via WhatsApp
      notifySuperAdminApproval({
        requestType: 'comment_approval',
        citySlug,
        sectionName: postTitle || `Post #${postId}`,
        referenceId: data.id,
        submittedBy: cleanName,
        summary: `${cleanName}: "${cleanComment}"`,
      });
    }

    setSubmitting(false);
  };

  return (
    <div className="mt-3 border-t border-gray-100 pt-3">
      <form onSubmit={handleSubmit} className="space-y-2">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your Name"
          maxLength={60}
          required
          className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-purple-600 focus:outline-none"
        />
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Write a comment..."
          rows={2}
          maxLength={500}
          required
          className="w-full rounded-lg border border-gray-200 px-3 py-1.5 text-sm focus:border-purple-600 focus:outline-none"
        />
        <div className="flex items-center justify-between">
          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-purple-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-purple-800 disabled:opacity-50"
          >
            {submitting ? 'Posting...' : 'Post Comment'}
          </button>
          {feedback && <span className="text-xs text-green-700">{feedback}</span>}
        </div>
      </form>

      <div className="mt-3 space-y-2">
        {loading ? (
          <p className="text-xs text-gray-400">Loading comments...</p>
        ) : comments.length === 0 ? (
          <p className="text-xs text-gray-400">No comments yet. Be the first to comment.</p>
        ) : (
          comments.map((item) => (
            <div key={item.id} className="rounded-lg bg-gray-50 px-3 py-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-800">{item.author_name}</span>
                <span className="text-[11px] text-gray-400">
                  {new Date(item.created_at).toLocaleDateString()}
                </span>
              </div>
              <p className="mt-0.5 text-gray-700 whitespace-pre-line">{item.comment_text}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
