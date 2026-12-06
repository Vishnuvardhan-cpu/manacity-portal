import React, { useState } from 'react';
import {
  Heart,
  Newspaper,
  ShoppingBasket,
  Film,
  Store,
  Megaphone,
  Bell,
  ArrowRight,
  Phone,
  MessageCircle,
  Globe,
  MapPin,
  Calendar,
  TrendingDown,
  TrendingUp,
  Minus,
  Sparkles,
  Award,
} from 'lucide-react';
import PhotoGallery from '../components/PhotoGallery';
import PostComments from '../components/PostComments';
import WishRequestModal from './WishRequestModal';

const WISH_CATEGORIES = [
  'All',
  'Birthday',
  'Wedding',
  'Festival',
  'Anniversary',
  'Congratulations',
  'Condolences',
  'General',
];

export default function PublicSections({
  activeTab,
  onNavigate,
  city,
  posts,
  comments,
  onAddComment,
  onSubmitWishRequest,
  onOpenLightbox,
}) {
  const [wishCategory, setWishCategory] = useState('All');
  const [visibleCount, setVisibleCount] = useState(6);
  const [wishModalOpen, setWishModalOpen] = useState(false);

  const isHome = activeTab === 'home';
  const limitItems = (list) => (isHome ? list.slice(0, 2) : list.slice(0, visibleCount));

  const wishesList = posts.wishes.filter(
    (w) => wishCategory === 'All' || w.category === wishCategory
  );

  return (
    <div>
      {isHome && (
        <section className="hero-banner">
          <div className="hero-pill">
            <Sparkles size={14} /> Official Community Hub
          </div>
          <h1 className="hero-title">
            {city.name.toUpperCase()}, {city.state.toUpperCase()}
          </h1>
          <p className="hero-tagline">"{city.tagline || `${city.name} is full of stories`}"</p>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '640px', marginBottom: '1.5rem' }}>
            Explore verified {city.name} news, daily vegetable mandi prices, cinema timings, trusted
            local shops, promotions, and community wishes.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={() => setWishModalOpen(true)}>
              <MessageCircle size={17} /> Send Wish (WhatsApp & Scanner)
            </button>
            <button className="btn btn-secondary" onClick={() => onNavigate('market_rates')}>
              Today&apos;s Vegetable Prices
            </button>
          </div>

          {posts.home?.length > 0 && (
            <div style={{ marginTop: '1.5rem', display: 'grid', gap: '0.75rem' }}>
              {posts.home.map((hItem) => (
                <div
                  key={hItem.id}
                  style={{
                    background: 'rgba(11, 15, 25, 0.55)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '14px',
                    padding: '0.9rem 1.1rem',
                  }}
                >
                  <span className="badge badge-orange" style={{ marginBottom: '0.35rem' }}>
                    {hItem.category || 'Spotlight'}
                  </span>
                  <h3 style={{ fontSize: '1.05rem' }}>{hItem.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                    {hItem.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* A. WISHES & GREETINGS */}
      {(isHome || activeTab === 'wishes') && (
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">
              <Heart size={22} color="#ec4899" /> Wishes & Greetings
            </h2>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button className="btn btn-success btn-sm" onClick={() => setWishModalOpen(true)}>
                <MessageCircle size={15} /> Send Wish + Payment Scanner
              </button>
              {isHome && (
                <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('wishes')}>
                  View All <ArrowRight size={15} />
                </button>
              )}
            </div>
          </div>

          {!isHome && (
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.25rem' }}>
              {WISH_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  className={`nav-tab ${wishCategory === cat ? 'active' : ''}`}
                  style={{ border: '1px solid var(--border-color)' }}
                  onClick={() => setWishCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {wishesList.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No wishes posted in {city.name} yet.</p>
          ) : (
            <div className="grid-2">
              {limitItems(wishesList).map((wish) => (
                <article key={wish.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="badge badge-pink">{wish.category}</span>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      From {wish.sender_name}
                    </span>
                  </div>
                  <PhotoGallery photos={wish.photos} onOpenLightbox={onOpenLightbox} />
                  <h3>{wish.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                    {wish.description}
                  </p>
                  <PostComments
                    postId={wish.id}
                    section="wishes"
                    comments={comments}
                    onAddComment={onAddComment}
                  />
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* B. LOCAL NEWS */}
      {(isHome || activeTab === 'news') && (
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">
              <Newspaper size={22} color="#06b6d4" /> Local News
            </h2>
            {isHome && (
              <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('news')}>
                View All <ArrowRight size={15} />
              </button>
            )}
          </div>

          <div className="grid-2">
            {limitItems(posts.news).map((item) => (
              <article key={item.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-cyan">{item.category}</span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                    {new Date(item.created_at).toLocaleDateString()} • By {item.author}
                  </span>
                </div>
                {item.photo && (
                  <PhotoGallery photos={[item.photo]} onOpenLightbox={onOpenLightbox} />
                )}
                <h3>{item.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  {item.description}
                </p>
                <PostComments
                  postId={item.id}
                  section="news"
                  comments={comments}
                  onAddComment={onAddComment}
                />
              </article>
            ))}
          </div>
        </section>
      )}

      {/* C. DAILY VEGETABLE MARKET RATES */}
      {(isHome || activeTab === 'market_rates') && (
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">
              <ShoppingBasket size={22} color="#10b981" /> Daily Vegetable Market Rates
            </h2>
            {isHome && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate('market_rates')}
              >
                View All <ArrowRight size={15} />
              </button>
            )}
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Vegetable / Item</th>
                  <th>Today&apos;s Price</th>
                  <th>Previous Price</th>
                  <th>Unit</th>
                  <th>Updated Date</th>
                </tr>
              </thead>
              <tbody>
                {(isHome ? posts.market_rates.slice(0, 3) : posts.market_rates).map((rate) => {
                  const diff =
                    rate.previous_price != null ? rate.today_price - rate.previous_price : 0;
                  return (
                    <tr key={rate.id}>
                      <td style={{ fontWeight: 700 }}>{rate.vegetable_name}</td>
                      <td style={{ fontWeight: 800, color: '#34d399', fontSize: '1rem' }}>
                        ₹{rate.today_price}
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>
                        {rate.previous_price ? `₹${rate.previous_price}` : '—'}{' '}
                        {diff < 0 && <TrendingDown size={14} color="#34d399" />}
                        {diff > 0 && <TrendingUp size={14} color="#f87171" />}
                        {diff === 0 && rate.previous_price && <Minus size={14} />}
                      </td>
                      <td>per {rate.unit}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{rate.updated_date}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* D. CINEMA */}
      {(isHome || activeTab === 'cinema') && (
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">
              <Film size={22} color="#f59e0b" /> Cinema & Show Timings
            </h2>
            {isHome && (
              <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('cinema')}>
                View All <ArrowRight size={15} />
              </button>
            )}
          </div>

          <div className="grid-2">
            {limitItems(posts.cinema).map((movie) => (
              <article key={movie.id} className="card">
                {movie.poster && (
                  <PhotoGallery photos={[movie.poster]} onOpenLightbox={onOpenLightbox} />
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-amber">Now Showing</span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    {movie.show_date}
                  </span>
                </div>
                <h3>{movie.movie_name}</h3>
                <p style={{ fontWeight: 700, color: '#fbbf24' }}>{movie.theatre_name}</p>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                  Show Timings: <strong>{movie.show_timings}</strong>
                </p>
                <PostComments
                  postId={movie.id}
                  section="cinema"
                  comments={comments}
                  onAddComment={onAddComment}
                />
              </article>
            ))}
          </div>
        </section>
      )}

      {/* E. LOCAL BUSINESSES */}
      {(isHome || activeTab === 'businesses') && (
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">
              <Store size={22} color="#8b5cf6" /> Local Businesses
            </h2>
            {isHome && (
              <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('businesses')}>
                View All <ArrowRight size={15} />
              </button>
            )}
          </div>

          <div className="grid-2">
            {limitItems(posts.businesses).map((biz) => (
              <article key={biz.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-violet">{biz.category}</span>
                  {biz.featured && (
                    <span className="badge badge-amber">
                      <Award size={13} /> Featured Business
                    </span>
                  )}
                </div>
                <PhotoGallery photos={biz.photos} onOpenLightbox={onOpenLightbox} />
                <h3>{biz.name}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  {biz.description}
                </p>
                <p style={{ fontSize: '0.85rem', color: '#cbd5e1', display: 'flex', gap: '0.4rem' }}>
                  <MapPin size={16} color="#f97316" /> {biz.address}
                </p>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.3rem' }}>
                  {biz.phone && (
                    <a href={`tel:${biz.phone}`} className="btn btn-secondary btn-sm">
                      <Phone size={14} /> Call
                    </a>
                  )}
                  {biz.whatsapp && (
                    <a
                      href={`https://wa.me/${biz.whatsapp.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-success btn-sm"
                    >
                      <MessageCircle size={14} /> WhatsApp
                    </a>
                  )}
                  {biz.website && (
                    <a
                      href={biz.website}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-secondary btn-sm"
                    >
                      <Globe size={14} /> Website
                    </a>
                  )}
                </div>
                <PostComments
                  postId={biz.id}
                  section="businesses"
                  comments={comments}
                  onAddComment={onAddComment}
                />
              </article>
            ))}
          </div>
        </section>
      )}

      {/* F. PROMOTIONS */}
      {(isHome || activeTab === 'promotions') && (
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">
              <Megaphone size={22} color="#f97316" /> Local Business Promotions
            </h2>
            {isHome && (
              <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('promotions')}>
                View All <ArrowRight size={15} />
              </button>
            )}
          </div>

          <div className="grid-2">
            {limitItems(posts.promotions).map((promo) => (
              <article key={promo.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {promo.sponsored ? (
                    <span className="badge badge-orange">Sponsored</span>
                  ) : (
                    <span className="badge badge-cyan">Local Offer</span>
                  )}
                  {promo.expires_at && (
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      Valid till {new Date(promo.expires_at).toLocaleDateString()}
                    </span>
                  )}
                </div>
                {promo.image && (
                  <PhotoGallery photos={[promo.image]} onOpenLightbox={onOpenLightbox} />
                )}
                <h3>{promo.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  {promo.description}
                </p>
                {promo.contact && (
                  <a
                    href={`https://wa.me/${promo.contact.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary btn-sm"
                    style={{ alignSelf: 'flex-start' }}
                  >
                    Contact Advertiser: {promo.contact}
                  </a>
                )}
                <PostComments
                  postId={promo.id}
                  section="promotions"
                  comments={comments}
                  onAddComment={onAddComment}
                />
              </article>
            ))}
          </div>
        </section>
      )}

      {/* G. NOTICES & EVENTS */}
      {(isHome || activeTab === 'notices') && (
        <section className="section-block">
          <div className="section-header">
            <h2 className="section-title">
              <Bell size={22} color="#34d399" /> Important Notices & Events
            </h2>
            {isHome && (
              <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('notices')}>
                View All <ArrowRight size={15} />
              </button>
            )}
          </div>

          <div className="grid-2">
            {limitItems(posts.notices).map((notice) => (
              <article key={notice.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-emerald">{notice.type}</span>
                  {notice.event_date && (
                    <span
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                      }}
                    >
                      <Calendar size={14} /> {notice.event_date}
                    </span>
                  )}
                </div>
                {notice.photo && (
                  <PhotoGallery photos={[notice.photo]} onOpenLightbox={onOpenLightbox} />
                )}
                <h3>{notice.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
                  {notice.description}
                </p>
                {notice.location && (
                  <p style={{ fontSize: '0.84rem', color: '#cbd5e1' }}>
                    <strong>Location:</strong> {notice.location}
                  </p>
                )}
                <PostComments
                  postId={notice.id}
                  section="notices"
                  comments={comments}
                  onAddComment={onAddComment}
                />
              </article>
            ))}
          </div>
        </section>
      )}

      {!isHome && (
        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <button
            className="btn btn-secondary"
            onClick={() => setVisibleCount((prev) => prev + 6)}
          >
            Load More Posts
          </button>
        </div>
      )}

      <WishRequestModal
        isOpen={wishModalOpen}
        onClose={() => setWishModalOpen(false)}
        city={city}
        onSubmitWishRequest={onSubmitWishRequest}
      />
    </div>
  );
}
