import React, { useState } from 'react';
import {
  Heart,
  Newspaper,
  ShoppingBasket,
  Phone,
  MapPin,
  Calendar,
  Send,
  MessageCircle,
  QrCode,
  TrendingUp,
  TrendingDown,
  Minus,
  Layers,
  Users,
  Sparkles,
  ImagePlus,
  ShieldCheck,
  X,
  Share2,
} from 'lucide-react';
import { uploadPhotos } from '../services/dataService';

const DEFAULT_HERO_PHOTO =
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=75';

const DEFAULT_ABOUT = {
  en: {
    heading: 'About Chowdepalle',
    summary:
      'Chowdepalle is a scenic mandal headquarters and Grama Panchayat under Punganur Assembly constituency, surrounded by hills and connected by road to Punganur, Madanapalle, Piler, and Chittoor. It is known for local agriculture, community life, and the historic Abhishtada Mrutyunjayeswara Swamy Temple.',
  },
  te: {
    heading: 'చౌడేపల్లె గురించి',
    summary:
      'చౌడేపల్లె పుంగనూరు నియోజకవర్గంలోని ఒక మండల కేంద్రం మరియు గ్రామ పంచాయతీ. కొండల మధ్య ప్రశాంతమైన వాతావరణంలో ఉన్న ఈ ప్రాంతం పుంగనూరు, మదనపల్లె, పీలేరు, చిత్తూరు పట్టణాలకు రహదారి మార్గంలో అనుసంధానించబడి ఉంది. వ్యవసాయం, ప్రజాజీవనం మరియు ప్రసిద్ధ అభీష్టద మృత్యుంజయేశ్వర స్వామి ఆలయానికి ఇది ప్రసిద్ధి.',
  },
};

const DEFAULT_WISHING_COSTS = [
  {
    id: 'basic_wish',
    titleEn: 'Text Wish Card',
    titleTe: 'సాధారణ శుభాకాంక్ష కార్డ్',
    price: '₹49',
    descEn: 'Birthday, wedding, or festival greeting message',
    descTe: 'పుట్టినరోజు, పెళ్లి లేదా పండుగ శుభాకాంక్ష సందేశం',
  },
  {
    id: 'photo_wish',
    titleEn: 'Photo Wish Card',
    titleTe: 'ఫోటో శుభాకాంక్ష కార్డ్',
    price: '₹99',
    descEn: 'Greeting with photos in the Wishes section',
    descTe: 'శుభాకాంక్షల విభాగంలో ఫోటోలతో కూడిన కార్డ్',
  },
  {
    id: 'spotlight_wish',
    titleEn: 'Featured Spotlight Wish',
    titleTe: 'ప్రత్యేక హైలైట్ శుభాకాంక్ష',
    price: '₹199',
    descEn: 'Priority highlight for special occasions',
    descTe: 'ప్రత్యేక సందర్భాలకు ప్రాధాన్యత ప్రదర్శన',
  },
];

const COPY = {
  en: {
    badge: 'OFFICIAL COMMUNITY HUB',
    taglineFallback: 'Chowdepalle is full of stories',
    subtitle:
      'Explore verified Chowdepalle news, daily vegetable mandi prices, cinema timings, trusted local shops, promotions, and community wishes.',
    sendWish: 'Send Wish (WhatsApp & Scanner)',
    vegPrices: "Today's Vegetable Prices",
    leadersHeading: 'Political Leaders & Constituency',
    leadersSub:
      'Key political leaders and public representatives associated with Chowdepalle mandal and the Punganur Assembly constituency.',
    viewAllLeaders: 'All Political Leaders',
    recentWishes: 'Community Wishes',
    latestNews: 'Local News',
    wishingCostsHeading: 'Wishing Charges',
    sendWishNow: 'Send a Wish',
    sendWishModalTitle: 'Send Community Wish (Photos & Scanner)',
    sendWishModalSub:
      'Add wish photos for the public card and upload your payment screenshot separately for quick verification.',
    categoryLabel: 'Occasion / Category',
    titleLabel: 'Wish Headline / Name',
    titlePlaceholder: 'e.g., Happy Birthday / Wedding Wishes',
    descLabel: 'Wish Message',
    descPlaceholder: 'Write your greeting message...',
    senderLabel: 'Your Name',
    contactLabel: 'Phone / WhatsApp',
    wishPhotosLabel: 'Wish Photos (Shown on Public Card — up to 3)',
    wishPhotosHint: 'These photos will appear publicly once approved.',
    scannerLabel: 'Payment Scanner Screenshot (Private Verification)',
    scannerHint: 'Used only by admin to verify payment; never shown on public wish cards.',
    submitWish: 'Submit Wish Request',
    submittingWish: 'Uploading & Submitting...',
    wishSuccessTitle: 'Successfully Submitted!',
    wishSuccessMessage:
      'Your wish request and photos have been received. You will get a response in a few minutes after verification.',
    whatsappShare: 'Share on WhatsApp',
    close: 'Close',
    commentsHeading: 'Community Comments',
    commentPlaceholder: 'Write a comment...',
    postComment: 'Post Comment',
    noWishes: 'No wishes published for this town yet. Click "Send Wish" to share one!',
  },
  te: {
    badge: 'అధికారిక కమ్యూనిటీ హబ్',
    taglineFallback: 'చౌడేపల్లె కథల నిలయం',
    subtitle:
      'చౌడేపల్లె తాజా వార్తలు, రోజువారీ కూరగాయల ధరలు, సినిమా సమయాలు, స్థానిక వ్యాపారాలు, ఆఫర్లు మరియు శుభాకాంక్షలను చూడండి.',
    sendWish: 'శుభాకాంక్షలు పంపండి (WhatsApp & Scanner)',
    vegPrices: 'నేటి కూరగాయల ధరలు',
    leadersHeading: 'రాజకీయ నాయకులు & నియోజకవర్గం',
    leadersSub:
      'చౌడేపల్లె మండలం మరియు పుంగనూరు అసెంబ్లీ నియోజకవర్గానికి చెందిన ప్రధాన రాజకీయ నాయకులు మరియు ప్రజాప్రతినిధులు.',
    viewAllLeaders: 'నాయకులందరూ',
    recentWishes: 'శుభాకాంక్షలు',
    latestNews: 'స్థానిక వార్తలు',
    wishingCostsHeading: 'శుభాకాంక్షల ధరలు',
    sendWishNow: 'శుభాకాంక్ష పంపండి',
    sendWishModalTitle: 'శుభాకాంక్షలు పంపండి (ఫోటోలు & స్కానర్)',
    sendWishModalSub:
      'పబ్లిక్ కార్డ్ కోసం శుభాకాంక్షల ఫోటోలు మరియు పేమెంట్ నిర్ధారణ కోసం స్కానర్ స్క్రీన్‌షాట్ వేర్వేరుగా అప్‌లోడ్ చేయండి.',
    categoryLabel: 'సందర్భం / విభాగం',
    titleLabel: 'శుభాకాంక్ష శీర్షిక / పేరు',
    titlePlaceholder: 'ఉదా: పుట్టినరోజు / పెళ్లి శుభాకాంక్షలు',
    descLabel: 'సందేశం',
    descPlaceholder: 'మీ శుభాకాంక్ష సందేశాన్ని రాయండి...',
    senderLabel: 'మీ పేరు',
    contactLabel: 'ఫోన్ / WhatsApp',
    wishPhotosLabel: 'శుభాకాంక్షల ఫోటోలు (పబ్లిక్ కార్డ్‌లో కనిపిస్తాయి — గరిష్టంగా 3)',
    wishPhotosHint: 'అడ్మిన్ ఆమోదించిన తర్వాత ఈ ఫోటోలు అందరికీ కనిపిస్తాయి.',
    scannerLabel: 'పేమెంట్ స్కానర్ స్క్రీన్‌షాట్ (పరిశీలన కోసం మాత్రమే)',
    scannerHint: 'పేమెంట్ నిర్ధారణ కోసం అడ్మిన్ మాత్రమే చూస్తారు; పబ్లిక్ కార్డ్‌లో కనిపించదు.',
    submitWish: 'రిక్వెస్ట్ పంపండి',
    submittingWish: 'అప్‌లోడ్ చేస్తోంది...',
    wishSuccessTitle: 'విజయవంతంగా సమర్పించబడింది!',
    wishSuccessMessage:
      'మీ శుభాకాంక్ష రిక్వెస్ట్ మరియు ఫోటోలు అందాయి. పరిశీలన తర్వాత కొన్ని నిమిషాల్లో మీకు స్పందన అందుతుంది.',
    whatsappShare: 'WhatsApp లో పంపండి',
    close: 'మూసివేయండి',
    commentsHeading: 'కమ్యూనిటీ కామెంట్స్',
    commentPlaceholder: 'కామెంట్ రాయండి...',
    postComment: 'కామెంట్ చేయండి',
    noWishes: 'ఈ ఊరికి ఇంకా శుభాకాంక్షలు ప్రచురించబడలేదు. పంపడానికి "శుభాకాంక్షలు పంపండి" క్లిక్ చేయండి.',
  },
};

const EMPTY_WISH_FORM = {
  category: 'Birthday',
  title: '',
  description: '',
  sender_name: '',
  contact: '',
  payment_screenshot: '',
};

function getItemPhotos(item) {
  if (!item) return [];
  if (Array.isArray(item.photos) && item.photos.length > 0) {
    return item.photos.filter(Boolean);
  }
  if (typeof item.photos === 'string' && item.photos.trim()) {
    try {
      const parsed = JSON.parse(item.photos);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.filter(Boolean);
      }
    } catch {
      return [item.photos.trim()];
    }
  }
  if (item.photo) return [item.photo];
  return [];
}

function TrendBadge({ trend }) {
  if (trend === 'up') {
    return (
      <span className="badge badge-red">
        <TrendingUp size={13} /> Up
      </span>
    );
  }
  if (trend === 'down') {
    return (
      <span className="badge badge-emerald">
        <TrendingDown size={13} /> Down
      </span>
    );
  }
  return (
    <span className="badge badge-amber">
      <Minus size={13} /> Steady
    </span>
  );
}

export function WishingCostsCard({ wishingCosts = DEFAULT_WISHING_COSTS, lang = 'en', onOpenWishes }) {
  const t = COPY[lang] || COPY.en;
  const list =
    Array.isArray(wishingCosts) && wishingCosts.length > 0 ? wishingCosts : DEFAULT_WISHING_COSTS;

  return (
    <div className="card" style={{ gap: '0.75rem' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.75rem',
          flexWrap: 'wrap',
        }}
      >
        <h3>{t.wishingCostsHeading}</h3>
        {onOpenWishes && (
          <button type="button" className="btn btn-primary btn-sm" onClick={onOpenWishes}>
            <Heart size={14} /> {t.sendWishNow}
          </button>
        )}
      </div>

      <div className="grid-3">
        {list.map((item) => (
          <div
            key={item.id}
            style={{
              padding: '0.85rem',
              borderRadius: '10px',
              border: '1px solid var(--border-color)',
              backgroundColor: '#fffaf5',
            }}
          >
            <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
              {lang === 'te' ? item.titleTe : item.titleEn}
            </div>
            <div
              style={{
                fontWeight: 800,
                fontSize: '1.15rem',
                color: '#ea580c',
                margin: '0.25rem 0',
              }}
            >
              {item.price}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {lang === 'te' ? item.descTe : item.descEn}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PostCommentBox({
  postId,
  section,
  cityId = 'chowdepalle',
  comments = [],
  onAddComment,
  lang = 'en',
}) {
  const t = COPY[lang] || COPY.en;
  const [authorName, setAuthorName] = useState('');
  const [commentText, setCommentText] = useState('');

  if (!postId) return null;

  const postComments = (comments || []).filter(
    (c) => String(c.post_id || '') === String(postId) && c.status !== 'rejected'
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = authorName.trim();
    const cleanText = commentText.trim();
    if (!cleanName || !cleanText) return;

    onAddComment?.({
      post_id: String(postId),
      section,
      city_id: (cityId || 'chowdepalle').toLowerCase(),
      author_name: cleanName,
      message: cleanText,
    });

    setAuthorName('');
    setCommentText('');
  };

  return (
    <div
      style={{
        marginTop: '0.65rem',
        paddingTop: '0.65rem',
        borderTop: '1px solid var(--border-color)',
      }}
    >
      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}
      >
        <input
          type="text"
          className="form-input"
          placeholder={t.senderLabel}
          value={authorName}
          onChange={(e) => setAuthorName(e.target.value)}
          required
        />
        <textarea
          className="form-textarea"
          rows={2}
          placeholder={t.commentPlaceholder}
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          required
        />
        <button
          type="submit"
          className="btn btn-secondary btn-sm"
          style={{ alignSelf: 'flex-start' }}
        >
          <Send size={13} /> {t.postComment}
        </button>
      </form>

      {postComments.length > 0 && (
        <div
          style={{
            marginTop: '0.6rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.35rem',
          }}
        >
          {postComments.map((c) => (
            <div
              key={c.id}
              style={{
                backgroundColor: '#f8fafc',
                padding: '0.45rem 0.65rem',
                borderRadius: '8px',
                fontSize: '0.84rem',
              }}
            >
              <strong>{c.author_name}:</strong> <span>{c.message}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PublicSections({
  activeTab,
  onNavigate,
  city,
  sections = [],
  posts = {},
  comments = [],
  wishingCosts = DEFAULT_WISHING_COSTS,
  lang = 'en',
  heroPhoto,
  aboutChowdepalle,
  getCityDisplayName,
  getStateDisplayName,
  getSectionDisplayName,
  onAddComment,
  onSubmitWishRequest,
  onOpenLightbox,
}) {
  const t = COPY[lang] || COPY.en;
  const fallbackAbout = DEFAULT_ABOUT[lang] || DEFAULT_ABOUT.en;
  const about =
    aboutChowdepalle?.[lang] ||
    (aboutChowdepalle?.heading && aboutChowdepalle?.summary ? aboutChowdepalle : null) ||
    fallbackAbout;
  const bannerUrl = heroPhoto || DEFAULT_HERO_PHOTO;

  const activeCityId = (city?.id || 'chowdepalle').toLowerCase();
  const cityName = getCityDisplayName ? getCityDisplayName(city) : city?.name || 'Chowdepalle';
  const stateName = getStateDisplayName
    ? getStateDisplayName(city?.state)
    : city?.state || 'Andhra Pradesh';

  const sectionTitle = (secId, fallbackLabel) => {
    const found = sections.find((s) => s.id === secId);
    if (getSectionDisplayName) {
      return getSectionDisplayName(found || { id: secId, label: fallbackLabel });
    }
    return found?.label || fallbackLabel;
  };

  const [wishModalOpen, setWishModalOpen] = useState(false);
  const [wishForm, setWishForm] = useState(EMPTY_WISH_FORM);
  const [wishPhotoFiles, setWishPhotoFiles] = useState([]);
  const [wishPhotoPreviews, setWishPhotoPreviews] = useState([]);
  const [scannerPreviewName, setScannerPreviewName] = useState('');
  const [submittingWish, setSubmittingWish] = useState(false);
  const [wishSubmitted, setWishSubmitted] = useState(false);

  const [commentForm, setCommentForm] = useState({ author_name: '', message: '' });
  const [commentSubmitted, setCommentSubmitted] = useState(false);

  const leaders = posts.leaders || [];
  const wishes = posts.wishes || [];
  const news = posts.news || [];
  const marketRates = posts.market_rates || [];
  const cinema = posts.cinema || [];
  const businesses = posts.businesses || [];
  const promotions = posts.promotions || [];
  const notices = posts.notices || [];

  const approvedComments = (comments || []).filter(
    (c) =>
      c.status === 'approved' &&
      !c.post_id &&
      (!c.section || c.section === activeTab) &&
      (!c.city_id || String(c.city_id).toLowerCase() === activeCityId)
  );

  const resetWishUploads = () => {
    setWishPhotoFiles([]);
    setWishPhotoPreviews([]);
    setScannerPreviewName('');
  };

  const openWishModal = () => {
    setWishSubmitted(false);
    setSubmittingWish(false);
    setWishModalOpen(true);
  };

  const closeWishModal = () => {
    setWishSubmitted(false);
    setSubmittingWish(false);
    setWishForm(EMPTY_WISH_FORM);
    resetWishUploads();
    setWishModalOpen(false);
  };

  const handleWishPhotosChange = (e) => {
    const remainingSlots = Math.max(0, 3 - wishPhotoFiles.length);
    const selected = Array.from(e.target.files || []).slice(0, remainingSlots);
    e.target.value = '';
    if (selected.length === 0) return;

    setWishPhotoFiles((prev) => [...prev, ...selected].slice(0, 3));

    selected.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        if (!dataUrl) return;
        setWishPhotoPreviews((prev) =>
          prev.length < 3 ? [...prev, { name: file.name, url: dataUrl }] : prev
        );
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveWishPhoto = (indexToRemove) => {
    setWishPhotoFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    setWishPhotoPreviews((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleScannerFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScannerPreviewName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      setWishForm((prev) => ({ ...prev, payment_screenshot: String(reader.result || '') }));
    };
    reader.readAsDataURL(file);
  };

  const handleWishSubmit = async (e) => {
    e.preventDefault();
    if (submittingWish) return;
    setSubmittingWish(true);
    try {
      let uploadedWishPhotos = [];
      if (wishPhotoFiles.length > 0) {
        uploadedWishPhotos = await uploadPhotos(wishPhotoFiles, 'wishes');
      }

      await onSubmitWishRequest?.({
        ...wishForm,
        photos: uploadedWishPhotos,
        city_id: activeCityId,
        status: 'pending_payment_verification',
      });

      setWishForm(EMPTY_WISH_FORM);
      resetWishUploads();
      setWishSubmitted(true);
    } catch (err) {
      alert(err?.message || 'Failed to submit wish request.');
    } finally {
      setSubmittingWish(false);
    }
  };

  const handleCommentSubmit = (e) => {
    e.preventDefault();
    if (!commentForm.author_name.trim() || !commentForm.message.trim()) return;
    onAddComment?.({
      section: activeTab,
      city_id: activeCityId,
      author_name: commentForm.author_name.trim(),
      message: commentForm.message.trim(),
    });
    setCommentForm({ author_name: '', message: '' });
    setCommentSubmitted(true);
    setTimeout(() => setCommentSubmitted(false), 3000);
  };

  const openWhatsAppWish = (customWish = null) => {
    const headline = customWish?.title || wishForm.title || '';
    const msg = customWish?.description || wishForm.description || '';
    const text = encodeURIComponent(
      `ManaCity (${cityName}) — ${headline}${msg ? `: ${msg}` : ''}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  const renderLeaderCards = (items, withComments = false) => (
    <div className="grid-2">
      {items.map((leader, idx) => {
        const photos = getItemPhotos(leader);
        return (
          <div key={leader.id || idx} className="card">
            {photos[0] && (
              <img
                src={photos[0]}
                alt={leader.name || leader.title}
                loading="lazy"
                style={{
                  width: '100%',
                  height: '190px',
                  objectFit: 'cover',
                  borderRadius: '10px',
                  cursor: 'pointer',
                }}
                onClick={() => onOpenLightbox?.(photos, 0)}
              />
            )}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.5rem',
                flexWrap: 'wrap',
              }}
            >
              <span className="badge badge-orange">{leader.party || 'Leader'}</span>
              {leader.role && (
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                  {leader.role}
                </span>
              )}
            </div>
            <h3>{leader.title || leader.name}</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              {leader.description || leader.bio || ''}
            </p>
            {withComments && (
              <PostCommentBox
                postId={leader.id}
                section="leaders"
                cityId={activeCityId}
                comments={comments}
                onAddComment={onAddComment}
                lang={lang}
              />
            )}
          </div>
        );
      })}
    </div>
  );

  const renderWishCard = (item) => {
    const itemPhotos = getItemPhotos(item);
    return (
      <div key={item.id} className="card" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          {itemPhotos.length === 1 && (
            <img
              src={itemPhotos[0]}
              alt={item.title || 'Wish photo'}
              loading="lazy"
              style={{
                width: '100%',
                height: '220px',
                objectFit: 'cover',
                borderRadius: '12px',
                cursor: 'pointer',
              }}
              onClick={() => onOpenLightbox?.(itemPhotos, 0)}
            />
          )}

          {itemPhotos.length > 1 && (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
                gap: '0.45rem',
              }}
            >
              {itemPhotos.map((src, pIdx) => (
                <img
                  key={`${item.id}-p-${pIdx}`}
                  src={src}
                  alt={`${item.title || 'Wish'} ${pIdx + 1}`}
                  loading="lazy"
                  style={{
                    width: '100%',
                    height: '150px',
                    objectFit: 'cover',
                    borderRadius: '10px',
                    cursor: 'pointer',
                  }}
                  onClick={() => onOpenLightbox?.(itemPhotos, pIdx)}
                />
              ))}
            </div>
          )}

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
              flexWrap: 'wrap',
            }}
          >
            <span className="badge badge-pink">{item.category || 'Greeting'}</span>
            {item.sender_name && (
              <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                — {item.sender_name}
              </span>
            )}
          </div>

          <h3>{item.title}</h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
            {item.description}
          </p>
        </div>

        <div>
          <div
            style={{
              marginTop: '0.5rem',
              paddingTop: '0.65rem',
              borderTop: '1px solid var(--border-color)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              {cityName}
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => openWhatsAppWish(item)}
            >
              <Share2 size={13} /> WhatsApp
            </button>
          </div>

          <PostCommentBox
            postId={item.id}
            section="wishes"
            cityId={activeCityId}
            comments={comments}
            onAddComment={onAddComment}
            lang={lang}
          />
        </div>
      </div>
    );
  };

  return (
    <section>
      {activeTab === 'home' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
          <div
            style={{
              position: 'relative',
              borderRadius: '18px',
              overflow: 'hidden',
              border: '1px solid var(--border-color)',
              minHeight: '320px',
              display: 'flex',
              alignItems: 'flex-end',
              backgroundColor: '#0f172a',
            }}
          >
            <img
              src={bannerUrl}
              alt={`${cityName}, ${stateName}`}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: 0.45,
                cursor: 'pointer',
              }}
              onClick={() => onOpenLightbox?.([bannerUrl], 0)}
            />
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                width: '100%',
                padding: '2rem',
                background:
                  'linear-gradient(180deg, rgba(15,23,42,0.25) 0%, rgba(15,23,42,0.88) 100%)',
                color: '#ffffff',
              }}
            >
              <span
                className="badge badge-orange"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  marginBottom: '0.65rem',
                }}
              >
                <Sparkles size={14} /> {t.badge}
              </span>

              <h1 style={{ fontSize: 'clamp(1.65rem, 3.5vw, 2.4rem)', fontWeight: 900, lineHeight: 1.15 }}>
                {cityName.toUpperCase()}, {stateName.toUpperCase()}
              </h1>

              <p style={{ fontSize: '1.05rem', fontStyle: 'italic', color: '#fed7aa', margin: '0.4rem 0 0.65rem' }}>
                "{city?.tagline || t.taglineFallback}"
              </p>

              <p style={{ maxWidth: '720px', fontSize: '0.94rem', color: '#e2e8f0', marginBottom: '1.25rem' }}>
                {t.subtitle}
              </p>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <button className="btn btn-primary" onClick={openWishModal}>
                  <Heart size={16} /> {t.sendWish}
                </button>
                <button className="btn btn-secondary" onClick={() => onNavigate?.('market_rates')}>
                  <ShoppingBasket size={16} /> {t.vegPrices}
                </button>
                <button className="btn btn-secondary" onClick={() => onNavigate?.('leaders')}>
                  <Users size={16} /> {sectionTitle('leaders', 'Political Leaders')}
                </button>
              </div>
            </div>
          </div>

          <WishingCostsCard
            wishingCosts={wishingCosts}
            lang={lang}
            onOpenWishes={openWishModal}
          />

          <div className="card" style={{ gap: '0.65rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin size={19} color="#ea580c" />
              <h3>{about.heading}</h3>
            </div>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.65 }}>
              {about.summary}
            </p>
          </div>

          <div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                flexWrap: 'wrap',
                marginBottom: '0.85rem',
              }}
            >
              <div>
                <h3>{t.leadersHeading}</h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{t.leadersSub}</p>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => onNavigate?.('leaders')}>
                <Users size={15} /> {t.viewAllLeaders}
              </button>
            </div>
            {renderLeaderCards(leaders, false)}
          </div>

          <div className="grid-2">
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Newspaper size={18} color="#ea580c" />
                <h3>{t.latestNews}</h3>
              </div>
              {news.length === 0 ? (
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {lang === 'te'
                    ? 'ఈ విభాగంలో కొత్త వార్తలు త్వరలో చేర్చబడతాయి.'
                    : 'New local updates will appear here as published.'}
                </p>
              ) : (
                news.slice(0, 3).map((item) => (
                  <div key={item.id} style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.6rem' }}>
                    <strong>{item.title}</strong>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{item.description}</p>
                  </div>
                ))
              )}
            </div>

            <div className="card">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <Heart size={18} color="#db2777" />
                <h3>{t.recentWishes}</h3>
              </div>
              {wishes.length === 0 ? (
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                  {lang === 'te'
                    ? 'శుభాకాంక్షలు పంపడానికి పై బటన్‌ను క్లిక్ చేయండి.'
                    : 'Use "Send Wish" above to post community greetings.'}
                </p>
              ) : (
                wishes.slice(0, 3).map((item) => {
                  const pList = getItemPhotos(item);
                  return (
                    <div
                      key={item.id}
                      style={{
                        borderTop: '1px solid var(--border-color)',
                        paddingTop: '0.65rem',
                        display: 'flex',
                        gap: '0.65rem',
                        alignItems: 'center',
                      }}
                    >
                      {pList[0] && (
                        <img
                          src={pList[0]}
                          alt={item.title}
                          loading="lazy"
                          style={{
                            width: '54px',
                            height: '54px',
                            objectFit: 'cover',
                            borderRadius: '8px',
                            flexShrink: 0,
                            cursor: 'pointer',
                          }}
                          onClick={() => onOpenLightbox?.(pList, 0)}
                        />
                      )}
                      <div>
                        <strong>{item.title}</strong>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'leaders' && (
        <div>
          <div style={{ marginBottom: '1.1rem' }}>
            <h2>{sectionTitle('leaders', 'Political Leaders')}</h2>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{t.leadersSub}</p>
          </div>
          {renderLeaderCards(leaders, true)}
        </div>
      )}

      {activeTab === 'wishes' && (
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '0.75rem',
              marginBottom: '1rem',
            }}
          >
            <h2>{sectionTitle('wishes', 'Wishes & Greetings')}</h2>
            <button className="btn btn-primary btn-sm" onClick={openWishModal}>
              <Heart size={15} /> {t.sendWish}
            </button>
          </div>

          {wishes.length === 0 ? (
            <div className="card">
              <p style={{ fontSize: '0.92rem', color: 'var(--text-secondary)' }}>{t.noWishes}</p>
            </div>
          ) : (
            <div className="grid-2">{wishes.map(renderWishCard)}</div>
          )}
        </div>
      )}

      {activeTab === 'news' && (
        <div>
          <h2 style={{ marginBottom: '1rem' }}>{sectionTitle('news', 'Local News')}</h2>
          <div className="grid-2">
            {news.map((item) => {
              const pList = getItemPhotos(item);
              return (
                <div key={item.id} className="card">
                  {pList[0] && (
                    <img
                      src={pList[0]}
                      alt={item.title}
                      loading="lazy"
                      style={{
                        width: '100%',
                        height: '180px',
                        objectFit: 'cover',
                        borderRadius: '10px',
                        cursor: 'pointer',
                      }}
                      onClick={() => onOpenLightbox?.(pList, 0)}
                    />
                  )}
                  <h3>{item.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{item.description}</p>
                  <PostCommentBox
                    postId={item.id}
                    section="news"
                    cityId={activeCityId}
                    comments={comments}
                    onAddComment={onAddComment}
                    lang={lang}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === 'market_rates' && (
        <div>
          <h2 style={{ marginBottom: '1rem' }}>{sectionTitle('market_rates', 'Vegetable Rates')}</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Vegetable</th>
                  <th>Today Price</th>
                  <th>Trend</th>
                </tr>
              </thead>
              <tbody>
                {marketRates.map((row) => (
                  <tr key={row.id}>
                    <td style={{ fontWeight: 700 }}>{row.vegetable_name || row.title}</td>
                    <td>
                      ₹{row.today_price || row.price || '-'} / {row.unit || 'kg'}
                    </td>
                    <td>
                      <TrendBadge trend={row.trend} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'cinema' && (
        <div>
          <h2 style={{ marginBottom: '1rem' }}>{sectionTitle('cinema', 'Cinema')}</h2>
          <div className="grid-2">
            {cinema.map((movie) => (
              <div key={movie.id} className="card">
                <h3>{movie.movie_name || movie.title}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{movie.description}</p>
                {movie.timings && (
                  <p style={{ fontSize: '0.84rem', fontWeight: 700 }}>{movie.timings}</p>
                )}
                <PostCommentBox
                  postId={movie.id}
                  section="cinema"
                  cityId={activeCityId}
                  comments={comments}
                  onAddComment={onAddComment}
                  lang={lang}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'businesses' && (
        <div>
          <h2 style={{ marginBottom: '1rem' }}>{sectionTitle('businesses', 'Businesses')}</h2>
          <div className="grid-2">
            {businesses.map((biz) => (
              <div key={biz.id} className="card">
                <h3>{biz.name || biz.title}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{biz.description}</p>
                {biz.phone && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                    <Phone size={14} /> {biz.phone}
                  </div>
                )}
                <PostCommentBox
                  postId={biz.id}
                  section="businesses"
                  cityId={activeCityId}
                  comments={comments}
                  onAddComment={onAddComment}
                  lang={lang}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'promotions' && (
        <div>
          <h2 style={{ marginBottom: '1rem' }}>{sectionTitle('promotions', 'Promotions')}</h2>
          <div className="grid-2">
            {promotions.map((promo) => (
              <div key={promo.id} className="card">
                <h3>{promo.title}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{promo.description}</p>
                <PostCommentBox
                  postId={promo.id}
                  section="promotions"
                  cityId={activeCityId}
                  comments={comments}
                  onAddComment={onAddComment}
                  lang={lang}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'notices' && (
        <div>
          <h2 style={{ marginBottom: '1rem' }}>{sectionTitle('notices', 'Notices & Events')}</h2>
          <div className="grid-2">
            {notices.map((notice) => (
              <div key={notice.id} className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Calendar size={15} color="#ea580c" />
                  <h3>{notice.title}</h3>
                </div>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{notice.description}</p>
                <PostCommentBox
                  postId={notice.id}
                  section="notices"
                  cityId={activeCityId}
                  comments={comments}
                  onAddComment={onAddComment}
                  lang={lang}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {![
        'home',
        'leaders',
        'wishes',
        'news',
        'market_rates',
        'cinema',
        'businesses',
        'promotions',
        'notices',
      ].includes(activeTab) && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Layers size={20} color="#ea580c" />
            <h2>{sectionTitle(activeTab, activeTab)}</h2>
          </div>
          <div className="grid-2">
            {(posts[activeTab] || []).map((item) => (
              <div key={item.id} className="card">
                <h3>{item.title || item.name}</h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{item.description}</p>
                <PostCommentBox
                  postId={item.id}
                  section={activeTab}
                  cityId={activeCityId}
                  comments={comments}
                  onAddComment={onAddComment}
                  lang={lang}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab !== 'home' && (
        <div className="form-card" style={{ marginTop: '2rem' }}>
          <h3 style={{ marginBottom: '0.75rem' }}>{t.commentsHeading}</h3>

          {commentSubmitted && (
            <div className="alert alert-success" style={{ marginBottom: '0.75rem' }}>
              {lang === 'te' ? 'మీ కామెంట్ పంపబడింది.' : 'Comment submitted.'}
            </div>
          )}

          <form onSubmit={handleCommentSubmit} style={{ marginBottom: '1rem' }}>
            <div className="form-grid" style={{ marginBottom: '0.6rem' }}>
              <input
                className="form-input"
                placeholder={t.senderLabel}
                value={commentForm.author_name}
                onChange={(e) => setCommentForm({ ...commentForm, author_name: e.target.value })}
                required
              />
              <input
                className="form-input"
                placeholder={t.commentPlaceholder}
                value={commentForm.message}
                onChange={(e) => setCommentForm({ ...commentForm, message: e.target.value })}
                required
              />
            </div>
            <button type="submit" className="btn btn-secondary btn-sm">
              <Send size={14} /> {t.postComment}
            </button>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {approvedComments.map((cmt) => (
              <div
                key={cmt.id}
                style={{
                  padding: '0.65rem 0.85rem',
                  borderRadius: '10px',
                  border: '1px solid var(--border-color)',
                }}
              >
                <strong style={{ fontSize: '0.84rem' }}>{cmt.author_name}</strong>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                  {cmt.message}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {wishModalOpen && (
        <div className="modal-backdrop" onClick={closeWishModal}>
          <div
            className="modal-box"
            style={{ maxWidth: '560px', maxHeight: '90vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ marginBottom: '0.25rem' }}>{t.sendWishModalTitle}</h3>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginBottom: '0.9rem' }}>
              {t.sendWishModalSub}
            </p>

            {wishSubmitted ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div className="alert alert-success">
                  <strong>{t.wishSuccessTitle}</strong>
                  <p style={{ marginTop: '0.35rem', fontSize: '0.9rem' }}>
                    {t.wishSuccessMessage}
                  </p>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="button" className="btn btn-primary btn-sm" onClick={closeWishModal}>
                    {t.close}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleWishSubmit}>
                <div className="form-group">
                  <label className="form-label">{t.categoryLabel}</label>
                  <select
                    className="form-select"
                    value={wishForm.category}
                    onChange={(e) => setWishForm({ ...wishForm, category: e.target.value })}
                  >
                    <option value="Birthday">Birthday</option>
                    <option value="Wedding">Wedding</option>
                    <option value="Festival">Festival</option>
                    <option value="Congratulation">Congratulation</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">{t.titleLabel}</label>
                  <input
                    className="form-input"
                    placeholder={t.titlePlaceholder}
                    value={wishForm.title}
                    onChange={(e) => setWishForm({ ...wishForm, title: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">{t.descLabel}</label>
                  <textarea
                    className="form-textarea"
                    placeholder={t.descPlaceholder}
                    value={wishForm.description}
                    onChange={(e) => setWishForm({ ...wishForm, description: e.target.value })}
                    required
                  />
                </div>

                <div className="form-grid" style={{ marginBottom: '0.85rem' }}>
                  <div className="form-group">
                    <label className="form-label">{t.senderLabel}</label>
                    <input
                      className="form-input"
                      value={wishForm.sender_name}
                      onChange={(e) => setWishForm({ ...wishForm, sender_name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t.contactLabel}</label>
                    <input
                      className="form-input"
                      value={wishForm.contact}
                      onChange={(e) => setWishForm({ ...wishForm, contact: e.target.value })}
                    />
                  </div>
                </div>

                <div
                  className="form-group"
                  style={{
                    padding: '0.75rem',
                    borderRadius: '12px',
                    border: '1px solid var(--border-color)',
                    backgroundColor: '#fff7ed',
                  }}
                >
                  <label
                    className="form-label"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.25rem' }}
                  >
                    <ImagePlus size={15} color="#ea580c" /> {t.wishPhotosLabel}
                  </label>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                    {t.wishPhotosHint}
                  </p>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleWishPhotosChange}
                  />

                  {wishPhotoPreviews.length > 0 && (
                    <div
                      style={{
                        display: 'flex',
                        gap: '0.5rem',
                        flexWrap: 'wrap',
                        marginTop: '0.65rem',
                      }}
                    >
                      {wishPhotoPreviews.map((p, idx) => (
                        <div
                          key={`${p.name}-${idx}`}
                          style={{ position: 'relative', width: '74px', height: '74px' }}
                        >
                          <img
                            src={p.url}
                            alt={p.name}
                            style={{
                              width: '74px',
                              height: '74px',
                              objectFit: 'cover',
                              borderRadius: '8px',
                              border: '1px solid #fdba74',
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveWishPhoto(idx)}
                            aria-label="Remove photo"
                            style={{
                              position: 'absolute',
                              top: '-6px',
                              right: '-6px',
                              width: '20px',
                              height: '20px',
                              borderRadius: '999px',
                              border: 'none',
                              background: '#0f172a',
                              color: '#ffffff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                            }}
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div
                  className="form-group"
                  style={{
                    padding: '0.75rem',
                    borderRadius: '12px',
                    border: '1px solid var(--border-color)',
                    backgroundColor: '#f8fafc',
                  }}
                >
                  <label
                    className="form-label"
                    style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.25rem' }}
                  >
                    <QrCode size={15} color="#0f172a" /> {t.scannerLabel}
                  </label>
                  <p
                    style={{
                      fontSize: '0.78rem',
                      color: 'var(--text-secondary)',
                      marginBottom: '0.5rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                    }}
                  >
                    <ShieldCheck size={14} /> {t.scannerHint}
                  </p>
                  <input type="file" accept="image/*" onChange={handleScannerFileChange} />
                  {scannerPreviewName && (
                    <p style={{ fontSize: '0.78rem', fontWeight: 600, marginTop: '0.35rem' }}>
                      Selected: {scannerPreviewName}
                    </p>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.5rem',
                    marginTop: '0.5rem',
                  }}
                >
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => openWhatsAppWish()}>
                    <MessageCircle size={15} /> {t.whatsappShare}
                  </button>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={submittingWish}
                      onClick={closeWishModal}
                    >
                      {t.close}
                    </button>
                    <button type="submit" className="btn btn-primary btn-sm" disabled={submittingWish}>
                      {submittingWish ? t.submittingWish : t.submitWish}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
```[cite: 11]
