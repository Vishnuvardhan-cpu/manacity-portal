import React, { useState, useEffect, useMemo } from 'react';
import Navbar from './components/Navbar';
import PublicSections from './pages/PublicSections';
import AdminDashboard from './admin/AdminDashboard';
import LightboxModal from './components/LightboxModal';
import {
  INITIAL_CITIES,
  INITIAL_POSTS,
  INITIAL_PENDING_ADMIN_CHANGES,
  INITIAL_WISH_REQUESTS,
  INITIAL_COMMENTS,
  INITIAL_ADMINS,
} from './services/seedData';
import { computeExpiryDate } from './services/dataService';

export default function App() {
  const [cities, setCities] = useState(INITIAL_CITIES);
  const [selectedCityId, setSelectedCityId] = useState('palamaner');
  const [activeTab, setActiveTab] = useState('home');

  const [posts, setPosts] = useState(INITIAL_POSTS);
  const [pendingAdminChanges, setPendingAdminChanges] = useState(INITIAL_PENDING_ADMIN_CHANGES);
  const [wishRequests, setWishRequests] = useState(INITIAL_WISH_REQUESTS);
  const [comments, setComments] = useState(INITIAL_COMMENTS);
  const [admins, setAdmins] = useState(INITIAL_ADMINS);
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [toast, setToast] = useState('');

  const [lightboxPhotos, setLightboxPhotos] = useState([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 4000);
  };

  useEffect(() => {
    const checkExpirations = () => {
      const now = Date.now();
      setPosts((prev) => {
        const updated = { ...prev };
        let changed = false;

        Object.keys(updated).forEach((section) => {
          updated[section] = updated[section].map((item) => {
            if (
              item.status === 'published' &&
              item.expires_at &&
              new Date(item.expires_at).getTime() <= now
            ) {
              changed = true;
              return { ...item, status: 'archived' };
            }
            return item;
          });
        });

        return changed ? updated : prev;
      });
    };

    checkExpirations();
    const timer = setInterval(checkExpirations, 30000);
    return () => clearInterval(timer);
  }, []);

  const currentCity = useMemo(
    () => cities.find((c) => c.id === selectedCityId) || cities[0],
    [cities, selectedCityId]
  );

  const publicCityPosts = useMemo(() => {
    const now = Date.now();
    const filterVisible = (arr) =>
      (arr || []).filter(
        (item) =>
          item.city_id === selectedCityId &&
          item.status === 'published' &&
          (!item.expires_at || new Date(item.expires_at).getTime() > now)
      );

    return {
      home: filterVisible(posts.home),
      wishes: filterVisible(posts.wishes),
      news: filterVisible(posts.news),
      market_rates: filterVisible(posts.market_rates),
      cinema: filterVisible(posts.cinema),
      businesses: filterVisible(posts.businesses),
      promotions: filterVisible(posts.promotions),
      notices: filterVisible(posts.notices),
    };
  }, [posts, selectedCityId]);

  const applyPostDirectly = (section, item) => {
    setPosts((prev) => {
      const list = prev[section] || [];
      const exists = list.some((p) => p.id === item.id);
      return {
        ...prev,
        [section]: exists ? list.map((p) => (p.id === item.id ? item : p)) : [item, ...list],
      };
    });
  };

  const handleProposeOrSavePost = (section, item, action = 'update') => {
    if (currentAdmin?.role === 'super_admin') {
      applyPostDirectly(section, item);
      showToast('Published directly by Super Admin.');
    } else {
      setPendingAdminChanges((prev) => [
        {
          id: `chg-${Date.now()}`,
          section,
          action,
          submitted_by_name: currentAdmin?.name || 'Section Admin',
          submitted_by_role: currentAdmin?.role || 'section_admin',
          payload: item,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
      showToast('Sent to Super Admin for approval before going live.');
    }
  };

  const handleApproveAdminChange = (chg) => {
    if (chg.action === 'delete') {
      setPosts((prev) => ({
        ...prev,
        [chg.section]: (prev[chg.section] || []).filter((p) => p.id !== chg.payload.id),
      }));
    } else {
      applyPostDirectly(chg.section, { ...chg.payload, status: chg.payload.status || 'published' });
    }
    setPendingAdminChanges((prev) => prev.filter((c) => c.id !== chg.id));
    showToast('Role admin change approved and published!');
  };

  const handleDeletePost = (section, id) => {
    if (currentAdmin?.role === 'super_admin') {
      setPosts((prev) => ({
        ...prev,
        [section]: (prev[section] || []).filter((p) => p.id !== id),
      }));
      showToast('Post removed.');
    } else {
      setPendingAdminChanges((prev) => [
        {
          id: `chg-${Date.now()}`,
          section,
          action: 'delete',
          submitted_by_name: currentAdmin?.name || 'Section Admin',
          submitted_by_role: currentAdmin?.role || 'section_admin',
          payload: { id, title: `Delete item (${id})` },
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
      showToast('Delete request sent to Super Admin for approval.');
    }
  };

  const handleToggleArchive = (section, id) => {
    const target = (posts[section] || []).find((p) => p.id === id);
    if (!target) return;
    const nextStatus = target.status === 'archived' ? 'published' : 'archived';
    const updated = {
      ...target,
      status: nextStatus,
      expires_at: nextStatus === 'published' ? computeExpiryDate('1_week') : target.expires_at,
    };
    handleProposeOrSavePost(section, updated, 'update');
  };

  const handleSubmitWishRequest = async (req) => {
    setWishRequests((prev) => [
      { ...req, id: `wishreq-${Date.now()}`, created_at: new Date().toISOString() },
      ...prev,
    ]);
  };

  const handleApproveWishRequest = (req) => {
    const newWish = {
      id: `w-${Date.now()}`,
      city_id: req.city_id,
      category: req.category,
      title: req.title,
      description: req.description,
      sender_name: req.sender_name,
      contact: req.contact,
      photos: req.photos || [],
      status: 'published',
      expires_at: computeExpiryDate('1_week'),
      created_at: new Date().toISOString(),
    };
    setPosts((prev) => ({ ...prev, wishes: [newWish, ...prev.wishes] }));
    setWishRequests((prev) => prev.filter((r) => r.id !== req.id));
    showToast('Payment verified & Wish published!');
  };

  const handleAddComment = (newCmt) => {
    setComments((prev) => [
      { ...newCmt, id: `cmt-${Date.now()}`, status: 'pending', created_at: new Date().toISOString() },
      ...prev,
    ]);
  };

  return (
    <div>
      <Navbar
        cities={cities}
        selectedCityId={selectedCityId}
        onSelectCity={setSelectedCityId}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        currentAdmin={currentAdmin}
      />

      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: '1.25rem',
            right: '1.25rem',
            zIndex: 80,
            background: '#182035',
            border: '1px solid #f97316',
            color: '#f8fafc',
            padding: '0.75rem 1.1rem',
            borderRadius: '12px',
            fontWeight: 700,
            fontSize: '0.88rem',
            boxShadow: '0 12px 30px rgba(0,0,0,0.5)',
          }}
        >
          {toast}
        </div>
      )}

      <main className="container">
        {activeTab === 'admin' ? (
          <AdminDashboard
            currentAdmin={currentAdmin}
            admins={admins}
            cities={cities}
            posts={posts}
            pendingAdminChanges={pendingAdminChanges}
            wishRequests={wishRequests}
            comments={comments}
            onLogin={setCurrentAdmin}
            onLogout={() => setCurrentAdmin(null)}
            onProposeOrSavePost={handleProposeOrSavePost}
            onDeletePost={handleDeletePost}
            onToggleArchive={handleToggleArchive}
            onApproveAdminChange={handleApproveAdminChange}
            onRejectAdminChange={(id) =>
              setPendingAdminChanges((prev) => prev.filter((c) => c.id !== id))
            }
            onApproveWishRequest={handleApproveWishRequest}
            onRejectWishRequest={(id) =>
              setWishRequests((prev) => prev.filter((r) => r.id !== id))
            }
            onApproveComment={(id) =>
              setComments((prev) =>
                prev.map((c) => (c.id === id ? { ...c, status: 'approved' } : c))
              )
            }
            onRejectComment={(id) =>
              setComments((prev) => prev.filter((c) => c.id !== id))
            }
            onAddCity={(city) => setCities((prev) => [...prev, city])}
            onSaveAdmin={(adm) => setAdmins((prev) => [...prev, adm])}
            onOpenLightbox={(photos, index) => {
              setLightboxPhotos(photos);
              setLightboxIndex(index);
            }}
          />
        ) : (
          <PublicSections
            activeTab={activeTab}
            onNavigate={setActiveTab}
            city={currentCity}
            posts={publicCityPosts}
            comments={comments}
            onAddComment={handleAddComment}
            onSubmitWishRequest={handleSubmitWishRequest}
            onOpenLightbox={(photos, index) => {
              setLightboxPhotos(photos);
              setLightboxIndex(index);
            }}
          />
        )}
      </main>

      <footer
        style={{
          borderTop: '1px solid var(--border-color)',
          padding: '1.75rem 1.25rem',
          textAlign: 'center',
          color: 'var(--text-secondary)',
          fontSize: '0.85rem',
        }}
      >
        <strong>ManaCity</strong> • {currentCity.name}, {currentCity.state} •{' '}
        <em>"{currentCity.tagline}"</em>
      </footer>

      <LightboxModal
        photos={lightboxPhotos}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxPhotos([])}
        onNavigate={setLightboxIndex}
      />
    </div>
  );
}
