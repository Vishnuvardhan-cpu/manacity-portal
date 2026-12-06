export const INITIAL_CITIES = [
  {
    id: 'palamaner',
    name: 'Palamaner',
    state: 'Andhra Pradesh',
    tagline: 'Palamaner is full of stories',
    active: true,
  },
  {
    id: 'chittoor',
    name: 'Chittoor',
    state: 'Andhra Pradesh',
    tagline: 'Chittoor is full of stories',
    active: true,
  },
];

export const PAYMENT_CONFIG = {
  upiId: 'manacity.palamaner@okaxis',
  merchantName: 'ManaCity Palamaner',
  wishFeeInr: 49,
  adminWhatsApp: import.meta.env.VITE_ADMIN_WHATSAPP_NUMBER || '919876543210',
  qrImageUrl:
    'https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=upi://pay?pa=manacity.palamaner@okaxis%26pn=ManaCity%2520Palamaner%26am=49%26cu=INR',
};

const futureDate = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString();
};

const pastDate = (days) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
};

export const INITIAL_POSTS = {
  home: [
    {
      id: 'h-1',
      city_id: 'palamaner',
      category: 'Welcome Highlight',
      title: 'Palamaner Community Pulse – Weekly Highlights',
      description:
        'Stay connected with verified Palamaner updates, daily vegetable market prices, theatre timings, local stores, and family wishes.',
      status: 'published',
      expires_at: null,
      created_at: new Date().toISOString(),
    },
  ],
  wishes: [
    {
      id: 'w-1',
      city_id: 'palamaner',
      category: 'Birthday',
      title: 'Happy 1st Birthday Little Aarav!',
      description:
        'Wishing our little bundle of joy a lifetime of happiness, good health, and endless smiles. Warm wishes from Amma, Nanna & Grandparents in Palamaner.',
      sender_name: 'Karthik & Divya',
      contact: '919876543210',
      photos: [
        'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1464349153735-7db50ed83c84?auto=format&fit=crop&w=900&q=80',
      ],
      status: 'published',
      expires_at: futureDate(7),
      created_at: new Date().toISOString(),
    },
    {
      id: 'w-2',
      city_id: 'palamaner',
      category: 'Wedding',
      title: 'Hearty Wedding Congratulations to Harsha & Swathi',
      description:
        'May your journey together be filled with love, understanding, and prosperity. Best wishes from all friends at Gangavaram Junction.',
      sender_name: 'Palamaner Youth Friends',
      contact: '',
      photos: [
        'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
        'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80',
      ],
      status: 'published',
      expires_at: futureDate(14),
      created_at: new Date().toISOString(),
    },
  ],
  news: [
    {
      id: 'n-1',
      city_id: 'palamaner',
      category: 'Infrastructure',
      title: 'NH-69 Bypass Road Widening & Streetlight Upgrade Near Palamaner',
      description:
        'Highway authorities have completed LED streetlight installation along the Palamaner–Kuppam stretch, improving night-time visibility and safety for commuters.',
      author: 'Ramesh Babu',
      photo:
        'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=900&q=80',
      status: 'published',
      expires_at: null,
      created_at: new Date().toISOString(),
    },
    {
      id: 'n-2',
      city_id: 'palamaner',
      category: 'Agriculture',
      title: 'Record Tomato Arrivals at Palamaner Agricultural Market Yard',
      description:
        'Farmers from Baireddipalle and Gangavaram brought over 4,500 crates of fresh grade-A tomatoes to the Palamaner market yard this morning.',
      author: 'ManaCity Desk',
      photo:
        'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=900&q=80',
      status: 'published',
      expires_at: futureDate(7),
      created_at: new Date().toISOString(),
    },
  ],
  market_rates: [
    {
      id: 'm-1',
      city_id: 'palamaner',
      vegetable_name: 'Tomato (Local Grade-A)',
      today_price: 24,
      previous_price: 28,
      unit: 'kg',
      updated_date: new Date().toISOString().slice(0, 10),
      status: 'published',
      expires_at: futureDate(1),
    },
    {
      id: 'm-2',
      city_id: 'palamaner',
      vegetable_name: 'Onion (Kurnool Red)',
      today_price: 36,
      previous_price: 32,
      unit: 'kg',
      updated_date: new Date().toISOString().slice(0, 10),
      status: 'published',
      expires_at: futureDate(1),
    },
    {
      id: 'm-3',
      city_id: 'palamaner',
      vegetable_name: 'Banana (Yelakki)',
      today_price: 55,
      previous_price: 55,
      unit: 'dozen',
      updated_date: new Date().toISOString().slice(0, 10),
      status: 'published',
      expires_at: futureDate(1),
    },
    {
      id: 'm-4',
      city_id: 'palamaner',
      vegetable_name: 'Fresh Coconut',
      today_price: 28,
      previous_price: 30,
      unit: 'piece',
      updated_date: new Date().toISOString().slice(0, 10),
      status: 'published',
      expires_at: futureDate(1),
    },
  ],
  cinema: [
    {
      id: 'c-1',
      city_id: 'palamaner',
      movie_name: 'Devara: Part 1 (Telugu)',
      theatre_name: 'Sri Venkateswara Picture Palace, Palamaner',
      show_timings: '11:15 AM, 2:30 PM, 6:15 PM, 9:30 PM',
      show_date: new Date().toISOString().slice(0, 10),
      poster:
        'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=900&q=80',
      status: 'published',
      expires_at: futureDate(7),
    },
    {
      id: 'c-2',
      city_id: 'palamaner',
      movie_name: 'Pushpa 2: The Rule (Telugu)',
      theatre_name: 'Lakshmi Narasimha Deluxe 2K Dolby',
      show_timings: '11:00 AM, 2:15 PM, 6:00 PM, 9:15 PM',
      show_date: new Date().toISOString().slice(0, 10),
      poster:
        'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=900&q=80',
      status: 'published',
      expires_at: futureDate(7),
    },
  ],
  businesses: [
    {
      id: 'b-1',
      city_id: 'palamaner',
      name: 'Sri Balaji Silk & Readymades',
      category: 'Clothing & Textiles',
      description:
        'Pure Dharmavaram & Kanchipuram wedding silk sarees, kids ethnic wear, and festive collections in the heart of Palamaner.',
      address: 'Main Bazaar Road, Near Clock Tower, Palamaner',
      phone: '919849011223',
      whatsapp: '919849011223',
      website: 'https://instagram.com',
      featured: true,
      photos: [
        'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80',
      ],
      status: 'published',
      expires_at: null,
    },
    {
      id: 'b-2',
      city_id: 'palamaner',
      name: 'Palamaner Grand Tiffins & Meals',
      category: 'Restaurant & Dining',
      description:
        'Authentic Andhra ghee podi idli, masala dosa, and full banana-leaf vegetarian meals served hot daily from 6:30 AM.',
      address: 'MBT Road, Opp. APSRTC Bus Stand, Palamaner',
      phone: '919440122334',
      whatsapp: '919440122334',
      website: '',
      featured: false,
      photos: [
        'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=900&q=80',
      ],
      status: 'published',
      expires_at: null,
    },
  ],
  promotions: [
    {
      id: 'p-1',
      city_id: 'palamaner',
      title: 'Grand Festival Gold Exchange Offer – Zero Wastage on Select Chains',
      description:
        'Visit Sri Vasavi Jewellers Palamaner this week for 100% value on old gold exchange and free silver coin on purchases above ₹25,000.',
      contact: '919988776655',
      image:
        'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80',
      sponsored: true,
      status: 'published',
      expires_at: futureDate(10),
    },
  ],
  notices: [
    {
      id: 'no-1',
      city_id: 'palamaner',
      type: 'Important Notice',
      title: 'APSPDCL Scheduled Power Maintenance – Sunday 9:00 AM to 1:00 PM',
      description:
        'Power supply will be temporarily suspended in Old Pet, Gandhi Nagar, and Chittoor Road feeders for 33kV substation maintenance.',
      event_date: new Date().toISOString().slice(0, 10),
      location: 'Palamaner Town Substation',
      photo:
        'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=900&q=80',
      status: 'published',
      expires_at: null,
    },
    {
      id: 'no-2',
      city_id: 'palamaner',
      type: 'Local Event',
      title: 'Free Mega Eye & Dental Checkup Camp',
      description:
        'Organized by Lions Club of Palamaner with free spectacles distribution and cataract screening for senior citizens.',
      event_date: futureDate(4).slice(0, 10),
      location: 'Government Junior College Grounds, Palamaner',
      photo:
        'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=900&q=80',
      status: 'published',
      expires_at: futureDate(5),
    },
    {
      id: 'no-archived-1',
      city_id: 'palamaner',
      type: 'Local Event',
      title: 'Karthika Masam Deepotsavam at Sri Prasanna Venkateswara Temple',
      description: 'Archived past community celebration record.',
      event_date: pastDate(5).slice(0, 10),
      location: 'Palamaner Temple Street',
      photo: '',
      status: 'archived',
      expires_at: pastDate(2),
    },
  ],
};

// Role Admins: every change requires Super Admin approval before going live on public site
export const INITIAL_PENDING_ADMIN_CHANGES = [
  {
    id: 'chg-1',
    section: 'market_rates',
    action: 'update',
    submitted_by_name: 'Market Rates Admin',
    submitted_by_role: 'section_admin',
    payload: {
      id: 'm-1',
      city_id: 'palamaner',
      vegetable_name: 'Tomato (Local Grade-A)',
      today_price: 22,
      previous_price: 24,
      unit: 'kg',
      updated_date: new Date().toISOString().slice(0, 10),
      status: 'published',
      expires_at: futureDate(1),
    },
    created_at: new Date().toISOString(),
  },
];

// Wish requests with WhatsApp button + Payment Scanner Screenshot verification
export const INITIAL_WISH_REQUESTS = [
  {
    id: 'wishreq-1',
    city_id: 'palamaner',
    category: 'Birthday',
    title: 'Happy Birthday Amma!',
    description: 'Wishing Amma a joyful birthday filled with health and peace.',
    sender_name: 'Praveen Kumar',
    contact: '919845011122',
    photos: [
      'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=900&q=80',
    ],
    payment_screenshot:
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=800&q=80',
    payment_status: 'pending_verification',
    status: 'pending',
    created_at: new Date().toISOString(),
  },
];

// Comments on any post: hidden on public site until Super Admin approves
export const INITIAL_COMMENTS = [
  {
    id: 'cmt-1',
    post_id: 'w-1',
    section: 'wishes',
    author_name: 'Lakshmi Narayana',
    message: 'Many many happy returns of the day little Aarav! God bless you.',
    status: 'approved',
    created_at: new Date().toISOString(),
  },
  {
    id: 'cmt-2',
    post_id: 'w-1',
    section: 'wishes',
    author_name: 'Sandhya Rani',
    message: 'Such sweet photos! Warm wishes to the whole family.',
    status: 'pending',
    created_at: new Date().toISOString(),
  },
];

// Dedicated Admin for every section + Super Admin
export const INITIAL_ADMINS = [
  {
    id: 'adm-super',
    name: 'Super Admin',
    email: 'superadmin@manacity.in',
    role: 'super_admin',
    assigned_cities: ['all'],
    assigned_sections: ['all'],
    active: true,
  },
  {
    id: 'adm-home',
    name: 'Home Section Admin',
    email: 'home.admin@manacity.in',
    role: 'section_admin',
    assigned_cities: ['all'],
    assigned_sections: ['home'],
    active: true,
  },
  {
    id: 'adm-wishes',
    name: 'Wishes & Greetings Admin',
    email: 'wishes.admin@manacity.in',
    role: 'section_admin',
    assigned_cities: ['all'],
    assigned_sections: ['wishes'],
    active: true,
  },
  {
    id: 'adm-news',
    name: 'Local News Admin',
    email: 'news.admin@manacity.in',
    role: 'section_admin',
    assigned_cities: ['all'],
    assigned_sections: ['news'],
    active: true,
  },
  {
    id: 'adm-market',
    name: 'Vegetable Rates Admin',
    email: 'market.admin@manacity.in',
    role: 'section_admin',
    assigned_cities: ['all'],
    assigned_sections: ['market_rates'],
    active: true,
  },
  {
    id: 'adm-cinema',
    name: 'Cinema Section Admin',
    email: 'cinema.admin@manacity.in',
    role: 'section_admin',
    assigned_cities: ['all'],
    assigned_sections: ['cinema'],
    active: true,
  },
  {
    id: 'adm-business',
    name: 'Businesses Section Admin',
    email: 'business.admin@manacity.in',
    role: 'section_admin',
    assigned_cities: ['all'],
    assigned_sections: ['businesses'],
    active: true,
  },
  {
    id: 'adm-promo',
    name: 'Promotions Section Admin',
    email: 'promotions.admin@manacity.in',
    role: 'section_admin',
    assigned_cities: ['all'],
    assigned_sections: ['promotions'],
    active: true,
  },
  {
    id: 'adm-notices',
    name: 'Notices & Events Admin',
    email: 'notices.admin@manacity.in',
    role: 'section_admin',
    assigned_cities: ['all'],
    assigned_sections: ['notices'],
    active: true,
  },
];
