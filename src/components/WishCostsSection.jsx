import React from 'react';

const WISHING_PLANS = [
  {
    title: 'Text Greeting Wish',
    price: '₹49',
    details: 'Birthday, Anniversary, or Festival message on the Chowdepalle Wishes board',
  },
  {
    title: 'Photo Wish Card',
    price: '₹99',
    details: 'Greeting message with up to 3 photos displayed on the community feed',
  },
  {
    title: 'Featured Banner Wish',
    price: '₹199',
    details: 'Top spotlight placement with photos on the Home & Wishes tabs',
  },
];

export default function WishCostsSection({ onOpenWishModal }) {
  return (
    <section className="my-5 rounded-2xl border border-purple-100 bg-white p-4 shadow-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-gray-900">Community Wishing Charges</h2>
          <p className="text-xs text-gray-500">
            Publish birthday, wedding, and festival wishes for your loved ones
          </p>
        </div>
        {onOpenWishModal && (
          <button
            type="button"
            onClick={onOpenWishModal}
            className="rounded-lg bg-purple-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-purple-800"
          >
            Send a Wish
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {WISHING_PLANS.map((plan) => (
          <div
            key={plan.title}
            className="rounded-xl border border-purple-100 bg-purple-50/40 p-3 transition hover:border-purple-300"
          >
            <div className="text-xs font-semibold text-gray-700">{plan.title}</div>
            <div className="my-1 text-xl font-extrabold text-purple-800">{plan.price}</div>
            <p className="text-xs text-gray-600">{plan.details}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
