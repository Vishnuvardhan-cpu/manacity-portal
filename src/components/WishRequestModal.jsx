import React, { useState } from 'react';
import { supabase } from '../supabaseClient';

export default function WishRequestModal({ isOpen, onClose, selectedCity = 'Chowdepalle' }) {
  const [category, setCategory] = useState('Congratulation');
  const [headline, setHeadline] = useState('');
  const [message, setMessage] = useState('');
  const [senderName, setSenderName] = useState('');
  const [phone, setPhone] = useState('');
  const [screenshotFile, setScreenshotFile] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const resetAndClose = () => {
    setHeadline('');
    setMessage('');
    setSenderName('');
    setPhone('');
    setScreenshotFile(null);
    setIsSuccess(false);
    setIsSubmitting(false);
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      let screenshotUrl = '';

      // Upload payment scanner screenshot if selected
      if (screenshotFile) {
        const fileExt = screenshotFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from('payment-screenshots') // match your bucket name
          .upload(fileName, screenshotFile);

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from('payment-screenshots')
          .getPublicUrl(fileName);

        screenshotUrl = publicUrlData?.publicUrl || '';
      }

      // Insert wish request with 'Pending' status for Admin approval
      const { error: insertError } = await supabase.from('wishes').insert([
        {
          city: selectedCity,
          category,
          headline,
          message,
          sender_name: senderName,
          phone,
          payment_screenshot_url: screenshotUrl,
          status: 'Pending',
        },
      ]);

      if (insertError) throw insertError;

      // Show confirmation view instead of staying on the form
      setIsSuccess(true);
    } catch (err) {
      alert('Error submitting wish request: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        {isSuccess ? (
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
              ✓
            </div>
            <h3 className="text-xl font-bold text-gray-900">
              Successfully Submitted!
            </h3>
            <p className="text-sm text-gray-600">
              Thank you! Your wish request has been sent to the admin. You will get a response in a few minutes and your wish will appear live once approved.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-2 rounded-lg bg-gradient-to-r from-orange-500 to-purple-600 px-6 py-2.5 text-sm font-semibold text-white hover:opacity-95"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700">Occasion / Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm"
              >
                <option value="Congratulation">Congratulation</option>
                <option value="Birthday">Birthday</option>
                <option value="Wedding">Wedding / Anniversary</option>
                <option value="Festival">Festival Greetings</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700">Wish Headline / Name</label>
              <input
                type="text"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="Enter headline or person's name"
                className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700">Wish Message</label>
              <textarea
                rows={3}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your message..."
                className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold text-gray-700">Your Name</label>
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700">Phone / WhatsApp</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700">
                Upload Payment Scanner Screenshot
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setScreenshotFile(e.target.files?.[0] || null)}
                className="mt-1 block w-full text-sm text-gray-600"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={resetAndClose}
                disabled={isSubmitting}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-lg bg-gradient-to-r from-orange-500 to-purple-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Wish Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
