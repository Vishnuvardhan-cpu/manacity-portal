import React, { useEffect, useState, useCallback } from 'react';
import { supabase } from './supabaseClient';

const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'leaders', label: 'Political Leaders' },
  { id: 'news', label: 'Local News' },
  { id: 'vegetables', label: 'Vegetable Rates' },
  { id: 'wishes', label: 'Wishes & Greetings' },
  { id: 'cinema', label: 'Cinema & Theatres' },
  { id: 'businesses', label: 'Local Businesses' },
];

const CITIES = ['Chowdepalle', 'Punganur', 'Madanapalle'];

export default function App() {
  const initialParams = new URLSearchParams(window.location.search);
  const initialCityParam = initialParams.get('city') || 'Chowdepalle';
  const matchedCity =
    CITIES.find((c) => c.toLowerCase() === initialCityParam.toLowerCase()) || 'Chowdepalle';

  const [selectedCity, setSelectedCity] = useState(matchedCity);
  const [activeTab, setActiveTab] = useState('home');

  // Admin & Super Admin states (kept in memory only -> auto-logout on refresh)
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [showAdminLoginModal, setShowAdminLoginModal] = useState(false);
  const [adminPasscode, setAdminPasscode] = useState('');
  const [adminRoleChoice, setAdminRoleChoice] = useState('admin');
  const [adminSectionFilter, setAdminSectionFilter] = useState('wishes');

  // Data states
  const [wishes, setWishes] = useState([]);
  const [adminWishes, setAdminWishes] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  // User Wish Request Modal states
  const [showWishModal, setShowWishModal] = useState(false);
  const [wishCategory, setWishCategory] = useState('Congratulation');
  const [wishHeadline, setWishHeadline] = useState('');
  const [wishMessage, setWishMessage] = useState('');
  const [wishSenderName, setWishSenderName] = useState('');
  const [wishPhone, setWishPhone] = useState('');
  const [wishScreenshot, setWishScreenshot] = useState(null);
  const [isSubmittingWish, setIsSubmittingWish] = useState(false);
  const [wishSubmittedSuccess, setWishSubmittedSuccess] = useState(false);

  // Super Admin "Add New Post" Modal states
  const [showAddPostModal, setShowAddPostModal] = useState(false);
  const [postSection, setPostSection] = useState('leaders');
  const [postTitle, setPostTitle] = useState('');
  const [postParty, setPostParty] = useState('General');
  const [postRoleOrConstituency, setPostRoleOrConstituency] = useState('');
  const [postOccasion, setPostOccasion] = useState('Congratulation');
  const [postSender, setPostSender] = useState('');
  const [postExtraInfo, setPostExtraInfo] = useState('');
  const [postCity, setPostCity] = useState(matchedCity);
  const [postStatus, setPostStatus] = useState('Published');
  const [postExpiry, setPostExpiry] = useState('1 Week');
  const [postDetails, setPostDetails] = useState('');
  const [isSavingPost, setIsSavingPost] = useState(false);

  // Sync URL query parameters
  const updateUrlParams = useCallback((cityValue, tabValue) => {
    const params = new URLSearchParams(window.location.search);
    params.set('city', cityValue.toLowerCase());
    if (tabValue && tabValue !== 'home') {
      params.set('tab', tabValue);
    } else {
      params.delete('tab');
    }
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({}, '', newUrl);
  }, []);

  // Auto-logout Admin on every page refresh
  useEffect(() => {
    localStorage.removeItem('isAdmin');
    localStorage.removeItem('isSuperAdmin');
    localStorage.removeItem('manacity_admin');
    sessionStorage.removeItem('isAdmin');
    sessionStorage.removeItem('isSuperAdmin');

    setIsAdmin(false);
    setIsSuperAdmin(false);

    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'admin') {
      params.set('tab', 'home');
      window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`);
      setActiveTab('home');
    }
  }, []);

  // Fetch approved wishes for public user view
  const fetchApprovedWishes = useCallback(async (cityName) => {
    const { data, error } = await supabase
      .from('wishes')
      .select('*')
      .ilike('city', cityName)
      .in('status', ['Approved', 'Published', 'approved', 'published'])
      .order('created_at', { ascending: false });

    if (!error) {
      setWishes(data || []);
    }
  }, []);

  // Fetch all wishes for Admin approval queue
  const fetchAdminWishes = useCallback(async () => {
    const { data, error } = await supabase
      .from('wishes')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error) {
      setAdminWishes(data || []);
    }
  }, []);

  // Fetch published posts for public sections
  const fetchPosts = useCallback(async (cityName) => {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .ilike('city', cityName)
      .in('status', ['Published', 'Approved', 'published', 'approved'])
      .order('created_at', { ascending: false });

    if (!error) {
      setPosts(data || []);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const loadAll = async () => {
      setLoadingData(true);
      await Promise.all([fetchApprovedWishes(selectedCity), fetchPosts(selectedCity)]);
      if (isAdmin || isSuperAdmin) {
        await fetchAdminWishes();
      }
      if (active) setLoadingData(false);
    };
    loadAll();
    return () => {
      active = false;
    };
  }, [selectedCity, isAdmin, isSuperAdmin, fetchApprovedWishes, fetchPosts, fetchAdminWishes]);

  const handleSelectCity = (cityName) => {
    setSelectedCity(cityName);
    setPostCity(cityName);
    updateUrlParams(cityName, activeTab === 'admin' ? 'home' : activeTab);
  };

  const handleSelectTab = (tabId) => {
    if (tabId === 'admin' && !isAdmin && !isSuperAdmin) {
      setShowAdminLoginModal(true);
      return;
    }
    setActiveTab(tabId);
    updateUrlParams(selectedCity, tabId);
  };

  const handleAdminLoginSubmit = (e) => {
    e.preventDefault();
    const expectedCode =
      import.meta.env.VITE_ADMIN_PASSCODE || 'manacity@2026';

    if (!adminPasscode.trim() || adminPasscode !== expectedCode) {
      alert('Invalid admin passcode.');
      return;
    }

    setIsAdmin(true);
    setIsSuperAdmin(adminRoleChoice === 'superadmin');
    setAdminPasscode('');
    setShowAdminLoginModal(false);
    setActiveTab('admin');
    updateUrlParams(selectedCity, 'admin');
    fetchAdminWishes();
  };

  const handleAdminLogout = async () => {
    setIsAdmin(false);
    setIsSuperAdmin(false);
    setActiveTab('home');
    updateUrlParams(selectedCity, 'home');
    try {
      await supabase.auth.signOut();
    } catch {
      // ignore if not using supabase auth session
    }
  };

  // User Wish Request submission
  const handleWishRequestSubmit = async (e) => {
    e.preventDefault();
    if (isSubmittingWish) return;
    setIsSubmittingWish(true);

    try {
      let screenshotUrl = '';

      if (wishScreenshot) {
        const ext = wishScreenshot.name.split('.').pop();
        const filePath = `wishes/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from('payment-screenshots')
          .upload(filePath, wishScreenshot);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from('payment-screenshots')
          .getPublicUrl(filePath);

        screenshotUrl = urlData?.publicUrl || '';
      }

      const { error: insertError } = await supabase.from('wishes').insert([
        {
          city: selectedCity,
          category: wishCategory,
          headline: wishHeadline.trim(),
          message: wishMessage.trim(),
          sender_name: wishSenderName.trim(),
          phone: wishPhone.trim(),
          payment_screenshot_url: screenshotUrl,
          status: 'Pending',
        },
      ]);

      if (insertError) throw insertError;

      setWishHeadline('');
      setWishMessage('');
      setWishSenderName('');
      setWishPhone('');
      setWishScreenshot(null);
      setWishSubmittedSuccess(true);
      await fetchAdminWishes();
    } catch (err) {
      alert('Could not submit wish request: ' + err.message);
    } finally {
      setIsSubmittingWish(false);
    }
  };

  const resetWishModal = () => {
    setWishSubmittedSuccess(false);
    setIsSubmittingWish(false);
    setShowWishModal(false);
  };

  // Admin approve wish handler
  const handleApproveWish = async (wishId) => {
    const { error } = await supabase
      .from('wishes')
      .update({ status: 'Approved' })
      .eq('id', wishId);

    if (error) {
      alert('Failed to approve wish: ' + error.message);
      return;
    }

    await Promise.all([fetchAdminWishes(), fetchApprovedWishes(selectedCity)]);
  };

  // Open Super Admin "Add New Post" modal synced with active section
  const openAddPostForSection = (sectionKey) => {
    const validSection =
      sectionKey && sectionKey !== 'home' ? sectionKey : 'leaders';
    setPostSection(validSection);
    setPostCity(selectedCity);
    setPostStatus('Published');
    setPostExpiry('1 Week');
    setPostTitle('');
    setPostParty('General');
    setPostRoleOrConstituency('');
    setPostOccasion('Congratulation');
    setPostSender('');
    setPostExtraInfo('');
    setPostDetails('');
    setShowAddPostModal(true);
  };

  // Save new post from Super Admin modal
  const handleSaveNewPost = async (e) => {
    e.preventDefault();
    if (isSavingPost) return;
    setIsSavingPost(true);

    try {
      if (postSection === 'wishes') {
        const { error } = await supabase.from('wishes').insert([
          {
            city: postCity,
            category: postOccasion,
            headline: postTitle.trim(),
            message: postDetails.trim(),
            sender_name: postSender.trim() || 'Super Admin',
            status: postStatus === 'Published' ? 'Approved' : postStatus,
          },
        ]);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('posts').insert([
          {
            section: postSection,
            title: postTitle.trim(),
            party: postSection === 'leaders' ? postParty : null,
            role: postSection === 'leaders' ? postRoleOrConstituency : postExtraInfo,
            city: postCity,
            status: postStatus,
            expiry: postExpiry,
            description: postDetails.trim(),
          },
        ]);
        if (error) throw error;
      }

      setShowAddPostModal(false);
      await Promise.all([fetchPosts(selectedCity), fetchApprovedWishes(selectedCity), fetchAdminWishes()]);
    } catch (err) {
      alert('Failed to add post: ' + err.message);
    } finally {
      setIsSavingPost(false);
    }
  };

  const filteredPosts = posts.filter((item) => item.section === activeTab);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <h1 className="text-xl font-bold text-purple-700">
              ManaCity — {selectedCity}
            </h1>
            <p className="text-xs text-slate-500">
              Local Community Portal • {selectedCity} Updates &amp; Wishes
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedCity}
              onChange={(e) => handleSelectCity(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium"
            >
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => {
                setWishSubmittedSuccess(false);
                setShowWishModal(true);
              }}
              className="rounded-lg bg-gradient-to-r from-orange-500 to-purple-600 px-3.5 py-1.5 text-sm font-semibold text-white"
            >
              + Submit Wish
            </button>

            {isAdmin || isSuperAdmin ? (
              <button
                type="button"
                onClick={handleAdminLogout}
                className="rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-sm font-semibold text-red-700"
              >
                Logout ({isSuperAdmin ? 'Super Admin' : 'Admin'})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowAdminLoginModal(true)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
              >
                Admin
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2">
          {SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => handleSelectTab(sec.id)}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium ${
                activeTab === sec.id
                  ? 'bg-purple-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {sec.label}
            </button>
          ))}
          {(isAdmin || isSuperAdmin) && (
            <button
              type="button"
              onClick={() => handleSelectTab('admin')}
              className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium ${
                activeTab === 'admin'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Admin Dashboard
            </button>
          )}
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 py-6">
        {loadingData && (
          <p className="mb-4 text-sm text-slate-500">Loading {selectedCity} updates...</p>
        )}

        {/* Home View */}
        {activeTab === 'home' && (
          <div className="space-y-6">
            <section className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900">
                Welcome to {selectedCity} Community Hub
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                Explore local updates, political leaders, vegetable market rates, cinema schedules, businesses, and approved community wishes for {selectedCity}.
              </p>
            </section>

            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-900">
                  Approved Wishes &amp; Greetings ({selectedCity})
                </h3>
                <button
                  type="button"
                  onClick={() => handleSelectTab('wishes')}
                  className="text-sm font-semibold text-purple-600 hover:underline"
                >
                  View All Wishes →
                </button>
              </div>
              {wishes.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
                  No approved wishes for {selectedCity} yet.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {wishes.map((w) => (
                    <div
                      key={w.id}
                      className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <span className="inline-block rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-semibold text-purple-700">
                        {w.category || 'Wish'}
                      </span>
                      <h4 className="mt-2 text-base font-bold text-slate-900">{w.headline}</h4>
                      <p className="mt-1 text-sm text-slate-600">{w.message}</p>
                      <p className="mt-2 text-xs text-slate-500">
                        From: <span className="font-medium">{w.sender_name}</span> • {w.city}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Dedicated Wishes Tab */}
        {activeTab === 'wishes' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold text-slate-900">
                Wishes &amp; Greetings — {selectedCity}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setWishSubmittedSuccess(false);
                  setShowWishModal(true);
                }}
                className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white"
              >
                + Post a Wish Request
              </button>
            </div>

            {wishes.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
                No approved wishes found for {selectedCity}.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {wishes.map((w) => (
                  <div
                    key={w.id}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-700">
                      {w.category}
                    </span>
                    <h3 className="mt-2 text-lg font-bold text-slate-900">{w.headline}</h3>
                    <p className="mt-1 text-sm text-slate-700">{w.message}</p>
                    <p className="mt-3 text-xs text-slate-500">
                      By {w.sender_name} • {w.city}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Other Content Sections */}
        {activeTab !== 'home' && activeTab !== 'wishes' && activeTab !== 'admin' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold capitalize text-slate-900">
              {activeTab} — {selectedCity}
            </h2>
            {filteredPosts.length === 0 ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500">
                No published items in {activeTab} for {selectedCity} yet.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filteredPosts.map((post) => (
                  <div
                    key={post.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >
                    <h3 className="text-base font-bold text-slate-900">{post.title}</h3>
                    {post.party && (
                      <p className="mt-1 text-xs font-semibold text-purple-700">
                        Party: {post.party} {post.role ? `• ${post.role}` : ''}
                      </p>
                    )}
                    {!post.party && post.role && (
                      <p className="mt-1 text-xs font-semibold text-slate-600">{post.role}</p>
                    )}
                    {post.description && (
                      <p className="mt-2 text-sm text-slate-700">{post.description}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Admin & Super Admin Dashboard */}
        {activeTab === 'admin' && (isAdmin || isSuperAdmin) && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {isSuperAdmin ? 'Super Admin Dashboard' : 'Admin Dashboard'}
                </h2>
                <p className="text-xs text-slate-500">
                  Session is active only until page refresh.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={adminSectionFilter}
                  onChange={(e) => setAdminSectionFilter(e.target.value)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                >
                  <option value="wishes">Wishes &amp; Greetings</option>
                  <option value="leaders">Political Leaders</option>
                  <option value="news">Local News</option>
                  <option value="vegetables">Vegetable Rates</option>
                  <option value="cinema">Cinema &amp; Theatres</option>
                  <option value="businesses">Local Businesses</option>
                </select>

                {isSuperAdmin && (
                  <button
                    type="button"
                    onClick={() => openAddPostForSection(adminSectionFilter)}
                    className="rounded-lg bg-purple-600 px-4 py-1.5 text-sm font-semibold text-white"
                  >
                    + Add New Post
                  </button>
                )}
              </div>
            </div>

            {/* Wish Requests Approval Queue */}
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <h3 className="mb-3 text-base font-bold text-slate-900">
                Wish Requests ({adminWishes.length})
              </h3>
              {adminWishes.length === 0 ? (
                <p className="text-sm text-slate-500">No wish requests found.</p>
              ) : (
                <div className="space-y-3">
                  {adminWishes.map((w) => (
                    <div
                      key={w.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {w.headline}{' '}
                          <span className="ml-2 rounded bg-slate-200 px-2 py-0.5 text-xs font-medium">
                            {w.status}
                          </span>
                        </p>
                        <p className="text-xs text-slate-600">
                          {w.city} • {w.category} • From: {w.sender_name} ({w.phone || 'No phone'})
                        </p>
                        <p className="mt-1 text-sm text-slate-700">{w.message}</p>
                        {w.payment_screenshot_url && (
                          <a
                            href={w.payment_screenshot_url}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 inline-block text-xs font-semibold text-blue-600 underline"
                          >
                            View Payment Screenshot
                          </a>
                        )}
                      </div>

                      {String(w.status).toLowerCase() !== 'approved' && (
                        <button
                          type="button"
                          onClick={() => handleApproveWish(w.id)}
                          className="rounded-lg bg-green-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-green-700"
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Admin Login Modal */}
      {showAdminLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleAdminLoginSubmit}
            className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 className="text-lg font-bold text-slate-900">Admin Sign In</h2>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Role</label>
              <select
                value={adminRoleChoice}
                onChange={(e) => setAdminRoleChoice(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
              >
                <option value="admin">Admin</option>
                <option value="superadmin">Super Admin</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">Passcode</label>
              <input
                type="password"
                required
                value={adminPasscode}
                onChange={(e) => setAdminPasscode(e.target.value)}
                placeholder="Enter admin passcode"
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdminLoginModal(false)}
                className="rounded-lg border border-slate-300 px-4 py-1.5 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-purple-600 px-4 py-1.5 text-sm font-semibold text-white"
              >
                Login
              </button>
            </div>
          </form>
        </div>
      )}

      {/* User Wish Request Modal */}
      {showWishModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            {wishSubmittedSuccess ? (
              <div className="space-y-4 py-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-2xl font-bold text-green-600">
                  ✓
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  Successfully Submitted!
                </h3>
                <p className="text-sm text-slate-600">
                  Your wish request has been submitted. You will get a response in a few minutes and your wish will appear once approved.
                </p>
                <button
                  type="button"
                  onClick={resetWishModal}
                  className="rounded-lg bg-purple-600 px-6 py-2 text-sm font-semibold text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleWishRequestSubmit} className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900">
                  Submit Wish Request — {selectedCity}
                </h2>

                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Occasion / Category
                  </label>
                  <select
                    value={wishCategory}
                    onChange={(e) => setWishCategory(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                  >
                    <option value="Congratulation">Congratulation</option>
                    <option value="Birthday">Birthday</option>
                    <option value="Wedding">Wedding / Anniversary</option>
                    <option value="Festival">Festival Greetings</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Wish Headline / Name
                  </label>
                  <input
                    type="text"
                    required
                    value={wishHeadline}
                    onChange={(e) => setWishHeadline(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Wish Message
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={wishMessage}
                    onChange={(e) => setWishMessage(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700">
                      Your Name
                    </label>
                    <input
                      type="text"
                      required
                      value={wishSenderName}
                      onChange={(e) => setWishSenderName(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-700">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      required
                      value={wishPhone}
                      onChange={(e) => setWishPhone(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Upload Payment Scanner Screenshot
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setWishScreenshot(e.target.files?.[0] || null)}
                    className="mt-1 block w-full text-sm text-slate-600"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={resetWishModal}
                    disabled={isSubmittingWish}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingWish}
                    className="rounded-lg bg-gradient-to-r from-orange-500 to-purple-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {isSubmittingWish ? 'Submitting...' : 'Submit Wish Request'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Super Admin Add New Post Modal */}
      {showAddPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveNewPost}
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <h2 className="text-lg font-bold text-slate-900">Add New Post</h2>

            <div>
              <label className="block text-sm font-semibold text-slate-700">Section</label>
              <select
                value={postSection}
                onChange={(e) => setPostSection(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
              >
                <option value="leaders">Political Leaders</option>
                <option value="wishes">Wishes &amp; Greetings</option>
                <option value="news">Local News</option>
                <option value="vegetables">Vegetable Rates</option>
                <option value="cinema">Cinema &amp; Theatres</option>
                <option value="businesses">Local Businesses</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700">
                {postSection === 'leaders'
                  ? 'Leader Name'
                  : postSection === 'wishes'
                  ? 'Wish Headline / Name'
                  : 'Title / Name'}
              </label>
              <input
                type="text"
                required
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
              />
            </div>

            {postSection === 'leaders' && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Party (e.g., YSRCP, TDP)
                  </label>
                  <input
                    type="text"
                    value={postParty}
                    onChange={(e) => setPostParty(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Role / Constituency
                  </label>
                  <input
                    type="text"
                    value={postRoleOrConstituency}
                    onChange={(e) => setPostRoleOrConstituency(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                  />
                </div>
              </div>
            )}

            {postSection === 'wishes' && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">Occasion</label>
                  <select
                    value={postOccasion}
                    onChange={(e) => setPostOccasion(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                  >
                    <option value="Congratulation">Congratulation</option>
                    <option value="Birthday">Birthday</option>
                    <option value="Wedding">Wedding / Anniversary</option>
                    <option value="Festival">Festival</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700">Sender Name</label>
                  <input
                    type="text"
                    value={postSender}
                    onChange={(e) => setPostSender(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                  />
                </div>
              </div>
            )}

            {(postSection === 'vegetables' ||
              postSection === 'cinema' ||
              postSection === 'businesses') && (
              <div>
                <label className="block text-sm font-semibold text-slate-700">
                  {postSection === 'vegetables'
                    ? 'Price / Rate'
                    : postSection === 'cinema'
                    ? 'Show Timings / Theatre'
                    : 'Contact / Address'}
                </label>
                <input
                  type="text"
                  value={postExtraInfo}
                  onChange={(e) => setPostExtraInfo(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                />
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold text-slate-700">City</label>
                <select
                  value={postCity}
                  onChange={(e) => setPostCity(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700">Status</label>
                <select
                  value={postStatus}
                  onChange={(e) => setPostStatus(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                >
                  <option value="Published">Published</option>
                  <option value="Approved">Approved</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700">Expiry</label>
              <select
                value={postExpiry}
                onChange={(e) => setPostExpiry(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
              >
                <option value="1 Day">1 Day</option>
                <option value="1 Week">1 Week</option>
                <option value="1 Month">1 Month</option>
                <option value="Permanent">Permanent</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700">
                Description / Details
              </label>
              <textarea
                rows={3}
                value={postDetails}
                onChange={(e) => setPostDetails(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddPostModal(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSavingPost}
                className="rounded-lg bg-purple-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {isSavingPost ? 'Saving...' : 'Save Post'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
