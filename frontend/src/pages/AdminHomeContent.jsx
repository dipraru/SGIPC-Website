import React, { useEffect, useState } from 'react';
import { achievementsAPI, alumniAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Save, Edit3, Trash2, Image, Award, Users } from 'lucide-react';

const emptyAchievement = { title: '', description: '', imageUrl: '', achievedAt: '', tags: '' };
const emptyAlumni = { name: '', role: '', address: '', quote: '', photoUrl: '', graduationYear: '' };

const AdminHomeContent = () => {
  const { isAdmin } = useAuth();
  const [achievements, setAchievements] = useState([]);
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [achievementForm, setAchievementForm] = useState(emptyAchievement);
  const [editingAchievementId, setEditingAchievementId] = useState(null);

  const [alumniForm, setAlumniForm] = useState(emptyAlumni);
  const [editingAlumniId, setEditingAlumniId] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [achRes, alumRes] = await Promise.all([
        achievementsAPI.getAll(),
        alumniAPI.getAll()
      ]);
      setAchievements(achRes.data || []);
      setAlumni(alumRes.data || []);
    } catch (error) {
      console.error('Error loading home content:', error);
      alert('Failed to load home content');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAchievement = async () => {
    if (!achievementForm.title || !achievementForm.description || !achievementForm.imageUrl) {
      alert('Title, description, and image URL are required');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...achievementForm,
        tags: achievementForm.tags
          ? achievementForm.tags.split(',').map(t => t.trim()).filter(Boolean)
          : [],
      };

      if (editingAchievementId) {
        await achievementsAPI.update(editingAchievementId, payload);
      } else {
        await achievementsAPI.create(payload);
      }

      setAchievementForm(emptyAchievement);
      setEditingAchievementId(null);
      loadData();
    } catch (error) {
      console.error('Error saving achievement:', error);
      alert(error.response?.data?.message || 'Failed to save achievement');
    } finally {
      setSaving(false);
    }
  };

  const handleEditAchievement = (item) => {
    setEditingAchievementId(item._id);
    setAchievementForm({
      title: item.title || '',
      description: item.description || '',
      imageUrl: item.imageUrl || '',
      achievedAt: item.achievedAt ? item.achievedAt.slice(0, 10) : '',
      tags: item.tags?.join(', ') || ''
    });
  };

  const handleDeleteAchievement = async (id) => {
    if (!confirm('Delete this achievement?')) return;
    try {
      await achievementsAPI.remove(id);
      setAchievements(prev => prev.filter(a => a._id !== id));
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete');
    }
  };

  const handleSaveAlumni = async () => {
    if (!alumniForm.name || !alumniForm.photoUrl) {
      alert('Name and photo URL are required');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...alumniForm,
        graduationYear: alumniForm.graduationYear || null,
      };

      if (editingAlumniId) {
        await alumniAPI.update(editingAlumniId, payload);
      } else {
        await alumniAPI.create(payload);
      }

      setAlumniForm(emptyAlumni);
      setEditingAlumniId(null);
      loadData();
    } catch (error) {
      console.error('Error saving alumni:', error);
      alert(error.response?.data?.message || 'Failed to save alumni');
    } finally {
      setSaving(false);
    }
  };

  const handleEditAlumni = (item) => {
    setEditingAlumniId(item._id);
    setAlumniForm({
      name: item.name || '',
      role: item.role || '',
      address: item.address || '',
      quote: item.quote || '',
      photoUrl: item.photoUrl || '',
      graduationYear: item.graduationYear || ''
    });
  };

  const handleDeleteAlumni = async (id) => {
    if (!confirm('Delete this alumni?')) return;
    try {
      await alumniAPI.remove(id);
      setAlumni(prev => prev.filter(a => a._id !== id));
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to delete');
    }
  };

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-light-50 dark:bg-dark-950 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold gradient-text mb-2">Home Content</h1>
            <p className="text-light-600 dark:text-dark-300">Manage achievements and alumni shown on the Home page.</p>
          </div>
          <button
            onClick={loadData}
            className="btn-outline"
            disabled={loading}
          >
            Refresh
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Achievements */}
          <div className="card p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-primary-500" />
                <h2 className="text-xl font-bold text-light-900 dark:text-white">Achievements</h2>
              </div>
              {editingAchievementId && (
                <button
                  className="text-sm text-primary-600 dark:text-primary-400"
                  onClick={() => {
                    setAchievementForm(emptyAchievement);
                    setEditingAchievementId(null);
                  }}
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div className="grid gap-4">
              <input
                className="input"
                placeholder="Title"
                value={achievementForm.title}
                onChange={(e) => setAchievementForm({ ...achievementForm, title: e.target.value })}
              />
              <textarea
                className="input min-h-[120px]"
                placeholder="Description"
                value={achievementForm.description}
                onChange={(e) => setAchievementForm({ ...achievementForm, description: e.target.value })}
              />
              <input
                className="input"
                placeholder="Image URL"
                value={achievementForm.imageUrl}
                onChange={(e) => setAchievementForm({ ...achievementForm, imageUrl: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="date"
                  className="input"
                  value={achievementForm.achievedAt}
                  onChange={(e) => setAchievementForm({ ...achievementForm, achievedAt: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Tags (comma separated)"
                  value={achievementForm.tags}
                  onChange={(e) => setAchievementForm({ ...achievementForm, tags: e.target.value })}
                />
              </div>

              <button
                className="btn-primary flex items-center justify-center gap-2"
                onClick={handleSaveAchievement}
                disabled={saving}
              >
                {saving ? 'Saving...' : editingAchievementId ? 'Update Achievement' : 'Add Achievement'}
                <Save className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
              {achievements.map((item) => (
                <div key={item._id} className="flex items-center justify-between p-3 rounded-lg bg-light-100 dark:bg-dark-800 border border-light-200 dark:border-dark-700">
                  <div className="flex items-center gap-3">
                    <div className="h-14 w-20 rounded-md overflow-hidden bg-dark-800">
                      <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
                    </div>
                    <div className="leading-tight">
                      <div className="font-semibold text-light-900 dark:text-white">{item.title}</div>
                      <div className="text-xs text-light-600 dark:text-dark-400 line-clamp-2">{item.description}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="icon-button" onClick={() => handleEditAchievement(item)}>
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button className="icon-button text-red-500" onClick={() => handleDeleteAchievement(item._id)}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Alumni */}
          <div className="card p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary-500" />
                <h2 className="text-xl font-bold text-light-900 dark:text-white">Alumni</h2>
              </div>
              {editingAlumniId && (
                <button
                  className="text-sm text-primary-600 dark:text-primary-400"
                  onClick={() => {
                    setAlumniForm(emptyAlumni);
                    setEditingAlumniId(null);
                  }}
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div className="grid gap-4">
              <input
                className="input"
                placeholder="Name"
                value={alumniForm.name}
                onChange={(e) => setAlumniForm({ ...alumniForm, name: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  className="input"
                  placeholder="Role / Position"
                  value={alumniForm.role}
                  onChange={(e) => setAlumniForm({ ...alumniForm, role: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Graduation Year"
                  value={alumniForm.graduationYear}
                  onChange={(e) => setAlumniForm({ ...alumniForm, graduationYear: e.target.value })}
                />
              </div>
              <input
                className="input"
                placeholder="Address / Location"
                value={alumniForm.address}
                onChange={(e) => setAlumniForm({ ...alumniForm, address: e.target.value })}
              />
              <textarea
                className="input min-h-[100px]"
                placeholder="Quote / Short say"
                value={alumniForm.quote}
                onChange={(e) => setAlumniForm({ ...alumniForm, quote: e.target.value })}
              />
              <input
                className="input"
                placeholder="Photo URL"
                value={alumniForm.photoUrl}
                onChange={(e) => setAlumniForm({ ...alumniForm, photoUrl: e.target.value })}
              />

              <button
                className="btn-primary flex items-center justify-center gap-2"
                onClick={handleSaveAlumni}
                disabled={saving}
              >
                {saving ? 'Saving...' : editingAlumniId ? 'Update Alumni' : 'Add Alumni'}
                <Save className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
              {alumni.map((item) => (
                <div key={item._id} className="flex items-center justify-between p-3 rounded-lg bg-light-100 dark:bg-dark-800 border border-light-200 dark:border-dark-700">
                  <div className="flex items-center gap-3">
                    <div className="h-14 w-14 rounded-full overflow-hidden bg-dark-800">
                      <img src={item.photoUrl} alt={item.name} className="h-full w-full object-cover" />
                    </div>
                    <div className="leading-tight">
                      <div className="font-semibold text-light-900 dark:text-white">{item.name}</div>
                      <div className="text-xs text-primary-600 dark:text-primary-400">{item.role || 'Alumni'}</div>
                      <div className="text-[11px] text-light-600 dark:text-dark-400 line-clamp-2">{item.quote || item.address}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="icon-button" onClick={() => handleEditAlumni(item)}>
                      <Edit3 className="h-4 w-4" />
                    </button>
                    <button className="icon-button text-red-500" onClick={() => handleDeleteAlumni(item._id)}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminHomeContent;
