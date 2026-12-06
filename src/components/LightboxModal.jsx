import React, { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

export default function LightboxModal({ photos, currentIndex, onClose, onNavigate }) {
  useEffect(() => {
    if (!photos || photos.length === 0) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate((currentIndex + 1) % photos.length);
      if (e.key === 'ArrowLeft') onNavigate((currentIndex - 1 + photos.length) % photos.length);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [photos, currentIndex, onClose, onNavigate]);

  if (!photos || photos.length === 0) return null;

  return (
    <div className="lightbox-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <button
        className="lightbox-btn"
        style={{ top: '1.25rem', right: '1.25rem' }}
        onClick={onClose}
        aria-label="Close photo viewer"
      >
        <X size={22} />
      </button>

      {photos.length > 1 && (
        <button
          className="lightbox-btn"
          style={{ left: '1.25rem' }}
          onClick={(e) => {
            e.stopPropagation();
            onNavigate((currentIndex - 1 + photos.length) % photos.length);
          }}
          aria-label="Previous photo"
        >
          <ChevronLeft size={24} />
        </button>
      )}

      <img
        src={photos[currentIndex]}
        alt={`Full view ${currentIndex + 1}`}
        className="lightbox-img"
        onClick={(e) => e.stopPropagation()}
      />

      {photos.length > 1 && (
        <button
          className="lightbox-btn"
          style={{ right: '1.25rem' }}
          onClick={(e) => {
            e.stopPropagation();
            onNavigate((currentIndex + 1) % photos.length);
          }}
          aria-label="Next photo"
        >
          <ChevronRight size={24} />
        </button>
      )}

      <div
        style={{
          position: 'absolute',
          bottom: '1.25rem',
          background: 'rgba(0,0,0,0.65)',
          padding: '0.35rem 0.9rem',
          borderRadius: '999px',
          fontSize: '0.85rem',
          fontWeight: 700,
        }}
      >
        {currentIndex + 1} / {photos.length}
      </div>
    </div>
  );
}
