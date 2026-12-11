import React, { useState } from 'react';
import {
  Heart,
  Newspaper,
  ShoppingBasket,
  Film,
  Store,
  Megaphone,
  Bell,
  Users,
  Sparkles,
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
} from 'lucide-react';

const DEFAULT_HERO_PHOTO =
  'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1400&q=80';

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
    sendWishModalTitle: 'Send Community Wish (WhatsApp & Scanner)',
    categoryLabel: 'Occasion / Category',
    titleLabel: 'Wish Headline / Name',
    descLabel: 'Wish Message',
    senderLabel: 'Your Name',
    contactLabel: 'Phone / WhatsApp',
    scannerLabel: 'Upload Payment Scanner Screenshot',
    submitWish: 'Submit Wish Request',
    whatsappShare: 'Share on WhatsApp',
    close: 'Close',
    commentsHeading: 'Community Comments',
    commentPlaceholder: 'Write a comment for admin approval...',
    postComment: 'Submit Comment',
  },
  te: {
    badge: 'అధిక
