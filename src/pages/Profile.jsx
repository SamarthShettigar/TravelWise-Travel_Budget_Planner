import React, { useEffect, useState } from 'react';
import { Settings, Bell, Shield, Check } from 'lucide-react';
import Modal from '../components/UI/Modal';
import { apiRequest } from '../api/client';

export default function Profile({ onLogout }) {
  const [user, setUser] = useState({ name: '', email: '', is_demo: false });
  const [editName, setEditName] = useState('');
  const [savedNotice, setSavedNotice] = useState('');
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('notifications');
    return saved !== null ? saved === 'true' : true;
  });
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
  });
  const [passwordMsg, setPasswordMsg] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await apiRequest('/api/auth/profile/');
        setUser({
          name: data.name || 'Traveler',
          email: data.email || '',
          is_demo: Boolean(data.is_demo),
        });
        setEditName(data.name || '');
      } catch (err) {
        console.error(err);
      }
    };
    loadProfile();
  }, []);

  useEffect(() => {
    localStorage.setItem('notifications', String(notifications));
  }, [notifications]);

  const handleSaveName = async (e) => {
    e.preventDefault();
    setSavedNotice('');
    try {
      const data = await apiRequest('/api/auth/profile/', {
        method: 'PATCH',
        body: { name: editName },
      });
      setUser((u) => ({ ...u, name: data.name }));
      setSavedNotice('Name updated');
      setTimeout(() => setSavedNotice(''), 2500);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Are you sure you want to permanently delete your account?')) return;
    try {
      await apiRequest('/api/auth/delete/', { method: 'DELETE' });
      onLogout();
    } catch (err) {
      alert(err.message);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordMsg('');
    try {
      const data = await apiRequest('/api/auth/change-password/', {
        method: 'POST',
        body: {
          old_password: passwordData.oldPassword,
          new_password: passwordData.newPassword,
        },
      });
      setPasswordMsg(data.message || 'Password updated');
      setPasswordData({ oldPassword: '', newPassword: '' });
      setTimeout(() => {
        setShowPasswordModal(false);
        setPasswordMsg('');
      }, 1200);
    } catch (err) {
      setPasswordMsg(err.message);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      {/* PROFILE CARD */}
      <div className="glass-panel rounded-[2rem] flex flex-col md:flex-row items-center gap-8 p-8 sm:p-10">
        <div className="w-28 h-28 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-3xl flex items-center justify-center text-white text-4xl font-black shrink-0 shadow-xl">
          {user.name ? user.name.charAt(0).toUpperCase() : 'T'}
        </div>

        <div className="text-center md:text-left space-y-2 flex-1">
          <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            {user.name || 'Traveler'}
          </h2>
          <p className="text-slate-300 font-medium">{user.email}</p>
          <span className="inline-block px-3 py-1 bg-blue-600/80 text-white rounded-full text-xs font-bold uppercase">
            {user.is_demo ? 'Demo Traveler' : 'Traveler Account'}
          </span>
        </div>
      </div>

      {/* SETTINGS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bento-card space-y-4">
          <h4 className="font-bold text-lg flex items-center gap-2 text-white">
            <Settings size={18} /> Profile Preferences
          </h4>

          <form onSubmit={handleSaveName} className="space-y-3">
            <label className="text-xs text-slate-300 font-bold uppercase block">Display Name</label>
            <div className="flex gap-2">
              <input
                type="text"
                className="input-glass flex-1"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                required
              />
              <button className="bg-blue-600 hover:bg-blue-500 text-white px-4 rounded-xl font-bold text-sm">
                Save
              </button>
            </div>
            {savedNotice && (
              <p className="text-xs text-emerald-400 flex items-center gap-1 font-semibold">
                <Check size={14} /> {savedNotice}
              </p>
            )}
          </form>

          <div className="flex justify-between p-4 rounded-2xl bg-white/5 border border-white/10 text-sm">
            <span className="text-slate-200">Multi-Currency Support</span>
            <span className="text-blue-400 font-bold">8 Currencies</span>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bento-card">
            <h4 className="font-bold mb-4 text-white flex items-center gap-2">
              <Bell size={18} /> Budget Alerts
            </h4>
            <div className="flex justify-between items-center">
              <span className="text-slate-300 text-sm">Pace &amp; Cushion Warnings</span>
              <button
                onClick={() => setNotifications(!notifications)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold ${
                  notifications ? 'bg-emerald-500 text-slate-950' : 'bg-slate-600 text-white'
                }`}
              >
                {notifications ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          <div className="bento-card space-y-3">
            <h4 className="font-bold text-white flex items-center gap-2">
              <Shield size={18} /> Security
            </h4>
            {user.is_demo ? (
              <p className="text-xs text-slate-400">
                Using shared Demo account. Register your own account to customize password &amp; security.
              </p>
            ) : (
              <button
                onClick={() => setShowPasswordModal(true)}
                className="text-blue-400 hover:text-blue-300 font-bold text-sm"
              >
                Change Password
              </button>
            )}
          </div>

          <div className="flex gap-4">
            <button
              onClick={onLogout}
              className="flex-1 bg-rose-500 hover:bg-rose-600 text-white px-6 py-3 rounded-xl font-bold text-sm transition-colors"
            >
              Logout
            </button>

            {!user.is_demo && (
              <button
                onClick={handleDeleteAccount}
                className="flex-1 bg-white/10 hover:bg-white/20 border border-white/15 text-white px-6 py-3 rounded-xl font-bold text-sm transition-colors"
              >
                Delete Account
              </button>
            )}
          </div>
        </div>
      </div>

      {/* PASSWORD MODAL */}
      <Modal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        maxWidth="max-w-md"
        showCloseButton={false}
        className="space-y-4"
      >
        <h3 className="text-xl font-black text-white">Change Password</h3>
            {passwordMsg && (
              <p className="text-xs font-bold text-blue-300 bg-white/10 p-2.5 rounded-xl">
                {passwordMsg}
              </p>
            )}
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <input
                type="password"
                placeholder="Old Password"
                className="input-glass w-full"
                value={passwordData.oldPassword}
                onChange={(e) => setPasswordData({ ...passwordData, oldPassword: e.target.value })}
                required
              />
              <input
                type="password"
                placeholder="New Password (min 6 chars)"
                className="input-glass w-full"
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                required
              />
              <div className="flex gap-3">
                <button className="flex-1 bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-bold">
                  Update
                </button>
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-3 rounded-xl bg-white/10 text-slate-300 font-bold"
                >
                  Cancel
                </button>
              </div>
            </form>
      </Modal>
    </div>
  );
}
