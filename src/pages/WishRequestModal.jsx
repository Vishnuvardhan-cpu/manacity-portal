import React, { useState } from 'react';
import { X, Upload, MessageCircle, CheckCircle2, QrCode, ShieldCheck } from 'lucide-react';
import { uploadPhotos, buildWhatsAppWishUrl } from '../services/dataService';
import { PAYMENT_CONFIG } from '../services/seedData';

const WISH_CATEGORIES = [
  'Birthday',
  'Wedding',
  'Festival',
  'Anniversary',
  'Congratulations',
  'Condolences',
  'General',
];

export default function WishRequestModal({
  isOpen,
  onClose,
  city,
  onSubmitWishRequest,
}) {
  const [category, setCategory] = useState('Birthday');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [senderName, setSenderName] = useState('');
  const [contact, setContact] = useState('');
  const [wishFiles, setWishFiles] = useState([]);
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [doneMessage, setDoneMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  if (!isOpen) return null;

  const whatsappLink = buildWhatsAppWishUrl({
    adminPhone: PAYMENT_CONFIG.adminWhatsApp,
    cityName: city.name,
    category,
    title: title || 'New Wish Request',
    description: description || '',
    senderName: senderName || 'Visitor',
    contact,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setDoneMessage('');

    if (!title.trim() || !description.trim() || !senderName.trim()) {
      setErrorMessage('Please enter title, wish message, and your name.');
      return;
    }

    if (!screenshotFile) {
      setErrorMessage('Please upload the payment scanner screenshot for verification.');
      return;
    }

    try {
      setSubmitting(true);
      const uploadedWishPhotos =
        wishFiles.length > 0 ? await uploadPhotos(wishFiles.slice(0, 4), 'wish-requests') : [];
      const [uploadedScreenshot] = await uploadPhotos([screenshotFile], 'payment-screenshots');

      await onSubmitWishRequest({
        city_id: city.id,
        category,
        title: title.trim(),
        description: description.trim(),
        sender_name: senderName.trim(),
        contact: contact.trim(),
        photos: uploadedWishPhotos,
        payment_screenshot: uploadedScreenshot,
        payment_status: 'pending_verification',
        status: 'pending',
      });

      setDoneMessage(
        'Wish photos, text, and payment screenshot submitted! Super Admin will verify payment and approve your wish.'
      );
      setTitle('');
      setDescription('');
      setSenderName('');
      setContact('');
      setWishFiles([]);
      setScreenshotFile(null);
    } catch (err) {
      setErrorMessage(err.message || 'Could not submit wish request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3>Send Wish Photos, Text & Payment Screenshot</h3>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {/* WhatsApp Direct Button */}
        <div
          style={{
            background: 'rgba(16, 185, 129, 0.1)',
            border: '1px solid rgba(16, 185, 129, 0.3)',
            borderRadius: '14px',
            padding: '0.9rem',
            marginBottom: '1.1rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ fontSize: '0.85rem' }}>
            <strong>Prefer WhatsApp?</strong> Send your wish details & payment screenshot directly on WhatsApp:
          </div>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="btn btn-success btn-sm"
          >
            <MessageCircle size={16} /> WhatsApp Wish Desk
          </a>
        </div>

        {/* Payment Scanner QR Box */}
        <div className="qr-scanner-box" style={{ marginBottom: '1.1rem' }}>
          <img
            src={PAYMENT_CONFIG.qrImageUrl}
            alt="ManaCity Payment QR Scanner"
            style={{ width: '110px', height: '110px', borderRadius: '10px', background: '#fff', padding: '4px' }}
          />
          <div style={{ flex: 1, fontSize: '0.84rem' }}>
            <div className="badge badge-amber" style={{ marginBottom: '0.35rem' }}>
              <QrCode size={13} /> Payment Scanner • ₹{PAYMENT_CONFIG.wishFeeInr}
            </div>
            <div>
              <strong>UPI ID:</strong> {PAYMENT_CONFIG.upiId} ({PAYMENT_CONFIG.merchantName})
            </div>
            <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Scan the QR code, complete payment, and upload the payment screenshot below for Super Admin verification.
            </p>
          </div>
        </div>

        {errorMessage && <div className="alert alert-error">{errorMessage}</div>}
        {doneMessage && (
          <div className="alert alert-success">
            <CheckCircle2 size={18} /> {doneMessage}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
                {WISH_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Your Name *</label>
              <input
                className="form-input"
                placeholder="e.g., Siva & Family"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Wish Title *</label>
            <input
              className="form-input"
              placeholder="e.g., Happy Birthday Little Kavya!"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Wish Message / Text *</label>
            <textarea
              rows={3}
              className="form-textarea"
              placeholder="Write your wish text..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">WhatsApp / Phone Number (Optional)</label>
            <input
              type="tel"
              className="form-input"
              placeholder="919876543210"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Wish Photos (Up to 4)</label>
              <label
                style={{
                  border: '1px dashed rgba(255,255,255,0.25)',
                  borderRadius: '10px',
                  padding: '0.75rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                }}
              >
                <Upload size={16} style={{ marginRight: '0.3rem' }} />
                {wishFiles.length > 0 ? `${wishFiles.length} wish photo(s)` : 'Select Wish Photos'}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setWishFiles(Array.from(e.target.files || []).slice(0, 4))}
                  style={{ display: 'none' }}
                />
              </label>
            </div>

            <div className="form-group">
              <label className="form-label">Payment Scanner Screenshot *</label>
              <label
                style={{
                  border: '1px dashed rgba(249,115,22,0.5)',
                  borderRadius: '10px',
                  padding: '0.75rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  fontSize: '0.82rem',
                }}
              >
                <ShieldCheck size={16} color="#fb923c" style={{ marginRight: '0.3rem' }} />
                {screenshotFile ? screenshotFile.name : 'Upload Payment Screenshot'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setScreenshotFile(e.target.files?.[0] || null)}
                  style={{ display: 'none' }}
                  required
                />
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Wish for Verification'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
