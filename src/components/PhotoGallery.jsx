import React from 'react';

export default function PhotoGallery({ photos = [], onOpenLightbox }) {
  const validPhotos = (photos || []).filter(Boolean).slice(0, 4);
  if (validPhotos.length === 0) return null;

  const gridClass = `photo-grid photo-grid-${validPhotos.length}`;

  return (
    <div className={gridClass}>
      {validPhotos.map((src, idx) => (
        <img
          key={idx}
          src={src}
          alt={`Community upload ${idx + 1}`}
          loading="lazy"
          onClick={() => onOpenLightbox(validPhotos, idx)}
        />
      ))}
    </div>
  );
}
