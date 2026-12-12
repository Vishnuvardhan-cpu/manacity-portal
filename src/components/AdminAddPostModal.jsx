import React, { useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

export default function AdminAddPostModal({
  isOpen,
  onClose,
  activeSection = 'leaders', // Pass the currently selected Admin filter tab here
  defaultCity = 'Chowdepalle',
  onSaved,
}) {
  const [section, setSection] = useState(activeSection);
  const [title, setTitle] = useState('');
  const [party, setParty] = useState('General');
  const [roleOrConstituency, setRoleOrConstituency] = useState('');
  const [occasion, setOccasion] = useState('Congratulation');
  const [senderName, setSenderName] = useState('');
  const [priceOrTiming, setPriceOrTiming] = useState('');
  const [city, setCity] = useState(defaultCity);
  const [status, setStatus] = useState('Published');
  const [expiry, setExpiry] = useState('1 Week');
  const [details, setDetails] = useState('');
  const [saving, setSaving] = useState(false);

  // Sync modal section whenever Admin switches tabs/sections in the dashboard
  useEffect(() => {
    if (activeSection) {
      setSection(activeSection);
    }
  }, [activeSection, isOpen]);

  if (!isOpen) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);

    try {
      if (section === 'wishes') {
        // Save directly into 'wishes' table as Approved so it shows immediately on user page
        const { error } = await supabase.from('wishes').insert([
          {
            city,
            category: occasion,
            headline: title,
            message: details,
            sender_name: senderName || 'Admin',
            status: status === 'Published' ? 'Approved' : status,
          },
        ]);
        if (error) throw error;
      } else {
        // Save into 'posts' table for Leaders, News, Vegetables, Cinema, or Businesses
        const { error } = await supabase.from('posts').insert([
          {
            section,
            title,
            party: section === 'leaders' ? party : null,
            role: section === 'leaders' ? roleOrConstituency : priceOrTiming,
            city,
            status,
            expiry,
            description: details,
          },
        ]);
        if (error) throw error;
      }

      setTitle('');
      setRoleOrConstituency('');
      setSenderName('');
      setPriceOrTiming('');
      setDetails('');
      if (onSaved) onSaved();
      onClose();
    } catch (err) {
      alert('Failed to save post: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="mb-4 text-xl font-bold text-gray-900">Add New Post</h2>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Section Selector so Super Admin can add to any section */}
          <div>
            <label className="block text-sm font-semibold text-gray-700">Section</label>
            <select
              value={section}
              onChange={(e) => setSection(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm font-medium"
            >
              <option value="leaders">Political Leaders</option>
              <option value="wishes">Wishes &amp; Greetings</option>
              <option value="news">Local News &amp; Updates</option>
              <option value="vegetables">Vegetable Market Rates</option>
              <option value="cinema">Cinema &amp; Theatres</option>
              <option value="businesses">Local Businesses</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700">
              {section === 'leaders'
                ? 'Leader Name'
                : section === 'wishes'
                ? 'Wish Headline / Person Name'
                : section === 'vegetables'
                ? 'Vegetable Name'
                : 'Title / Name'}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm"
            />
          </div>

          {/* Section-Specific Fields */}
          {section === 'leaders' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-gray-700">
                  Party (e.g., YSRCP, TDP)
                </label>
                <input
                  type="text"
                  value={party}
                  onChange={(e) => setParty(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700">
                  Role / Constituency
                </label>
                <input
                  type="text"
                  value={roleOrConstituency}
                  onChange={(e) => setRoleOrConstituency(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm"
                />
              </div>
            </div>
          )}

          {section === 'wishes' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-gray-700">Occasion</label>
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm"
                >
                  <option value="Congratulation">Congratulation</option>
                  <option value="Birthday">Birthday</option>
                  <option value="Wedding">Wedding / Anniversary</option>
                  <option value="Festival">Festival</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700">From (Sender)</label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Sender name"
                  className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm"
                />
              </div>
            </div>
          )}

          {(section === 'vegetables' || section === 'cinema' || section === 'businesses') && (
            <div>
              <label className="block text-sm font-semibold text-gray-700">
                {section === 'vegetables'
                  ? 'Rate per Kg (e.g., ₹40 / kg)'
                  : section === 'cinema'
                  ? 'Show Timings / Theatre'
                  : 'Contact / Address'}
              </label>
              <input
                type="text"
                value={priceOrTiming}
                onChange={(e) => setPriceOrTiming(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-semibold text-gray-700">City</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm"
              >
                <option value="Chowdepalle">Chowdepalle</option>
                <option value="Punganur">Punganur</option>
                <option value="Madanapalle">Madanapalle</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm"
              >
                <option value="Published">Published</option>
                <option value="Approved">Approved</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700">Expiry</label>
            <select
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm"
            >
              <option value="1 Day">1 Day</option>
              <option value="1 Week">1 Week</option>
              <option value="1 Month">1 Month</option>
              <option value="Permanent">Permanent</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700">Description / Details</label>
            <textarea
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-purple-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
