import React, { useEffect, useState } from 'react';
import { achievementsAPI, alumniAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Plus, Save, Edit3, Trash2, Image, Award, Users, X, GripVertical, Eye, Calendar, MapPin, GraduationCap, Sparkles, RefreshCw } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';

const emptyAchievement = { title: '', description: '', imageUrl: '', achievedAt: '', tags: '' };
const emptyAlumni = { name: '', role: '', address: '', quote: '', photoUrl: '', graduationYear: '' };

const AdminHomeContent = () => {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const [achievements, setAchievements] = useState([]);
  const [alumni, setAlumni] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [achievementForm, setAchievementForm] = useState(emptyAchievement);
  const [editingAchievementId, setEditingAchievementId] = useState(null);
  const [showAchievementModal, setShowAchievementModal] = useState(false);

  const [alumniForm, setAlumniForm] = useState(emptyAlumni);
  const [editingAlumniId, setEditingAlumniId] = useState(null);
  const [showAlumniModal, setShowAlumniModal] = useState(false);

  // Drag and drop states
  const [draggedAchievement, setDraggedAchievement] = useState(null);
  const [draggedAlumni, setDraggedAlumni] = useState(null);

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
      setShowAchievementModal(false);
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
    setShowAchievementModal(true);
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

  // Drag and drop for achievements
  const handleDragStartAchievement = (e, item) => {
    setDraggedAchievement(item);
    e.dataTransfer.effectAllowed = 'move';
    e.currentTarget.style.opacity = '0.4';
  };

  const handleDragEndAchievement = (e) => {
    e.currentTarget.style.opacity = '1';
    setDraggedAchievement(null);
  };

  const handleDragOverAchievement = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDropAchievement = async (e, targetItem) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!draggedAchievement || draggedAchievement._id === targetItem._id) {
      setDraggedAchievement(null);
      return;
    }

    const items = [...achievements];
    const draggedIndex = items.findIndex(item => item._id === draggedAchievement._id);
    const targetIndex = items.findIndex(item => item._id === targetItem._id);

    if (draggedIndex === -1 || targetIndex === -1) return;

    items.splice(draggedIndex, 1);
    items.splice(targetIndex, 0, draggedAchievement);

    setAchievements(items);

    // Save new order
    try {
      const newOrder = items.map(item => item._id);
      await achievementsAPI.reorder(newOrder);
    } catch (error) {
      console.error('Error reordering achievements:', error);
      alert('Failed to reorder achievements');
      loadData(); // Reload on error
    } finally {
      setDraggedAchievement(null);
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
      setShowAlumniModal(false);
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
    setShowAlumniModal(true);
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

  // Drag and drop for alumni
  const handleDragStartAlumni = (e, item) => {
    setDraggedAlumni(item);
    e.dataTransfer.effectAllowed = 'move';
    e.currentTarget.style.opacity = '0.4';
  };

  const handleDragEndAlumni = (e) => {
    e.currentTarget.style.opacity = '1';
    setDraggedAlumni(null);
  };

  const handleDragOverAlumni = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDropAlumni = async (e, targetItem) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!draggedAlumni || draggedAlumni._id === targetItem._id) {
      setDraggedAlumni(null);
      return;
    }

    const items = [...alumni];
    const draggedIndex = items.findIndex(item => item._id === draggedAlumni._id);
    const targetIndex = items.findIndex(item => item._id === targetItem._id);

    if (draggedIndex === -1 || targetIndex === -1) return;

    items.splice(draggedIndex, 1);
    items.splice(targetIndex, 0, draggedAlumni);

    setAlumni(items);

    // Save new order
    try {
      const newOrder = items.map(item => item._id);
      await alumniAPI.reorder(newOrder);
    } catch (error) {
      console.error('Error reordering alumni:', error);
      alert('Failed to reorder alumni');
      loadData(); // Reload on error
    } finally {
      setDraggedAlumni(null);
    }
  };

  if (!isAdmin) return null;

  if (loading && achievements.length === 0 && alumni.length === 0) {
    return <LoadingSpinner fullScreen message="Loading home content..." />;
  }

  return (
    <div className="min-h-screen bg-light-50 dark:bg-dark-950 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
          <div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-primary-600 to-primary-500 dark:from-primary-400 dark:to-primary-300 bg-clip-text text-transparent mb-2">
              Home Content Manager
            </h1>
            <p className="text-light-600 dark:text-dark-300 text-lg">Manage achievements and alumni displayed on the home page</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold bg-gradient-to-r from-primary-600 to-primary-500 text-white hover:from-primary-700 hover:to-primary-600 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
            >
              <Eye className="h-5 w-5" />
              View as User
            </button>
            <button
              onClick={loadData}
              className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold border-2 border-primary-300 dark:border-primary-700 text-primary-700 dark:text-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-all duration-200"
              disabled={loading}
            >
              <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Achievements Section */}
          <div className="group">
            <div className="bg-white/60 dark:bg-dark-800/60 backdrop-blur-xl rounded-2xl shadow-xl border border-purple-200/50 dark:border-purple-800/50 p-8 space-y-6 hover:shadow-2xl transition-shadow duration-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-500 shadow-lg">
                    <Award className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-cyan-600 to-teal-600 dark:from-cyan-400 dark:to-teal-400 bg-clip-text text-transparent">
                      Achievements
                    </h2>
                    <p className="text-sm text-light-600 dark:text-dark-400">Drag to reorder</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setAchievementForm(emptyAchievement);
                    setEditingAchievementId(null);
                    setShowAchievementModal(true);
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold bg-gradient-to-r from-cyan-500 to-teal-500 text-white hover:from-cyan-600 hover:to-teal-600 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
                >
                  <Plus className="h-4 w-4" />
                  Add New
                </button>
              </div>

              {/* Achievements List */}
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {achievements.length === 0 ? (
                  <div className="text-center py-12 text-light-500 dark:text-dark-500">
                    <Sparkles className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No achievements yet. Add your first one!</p>
                  </div>
                ) : (
                  achievements.map((item) => (
                    <div
                      key={item._id}
                      draggable
                      onDragStart={(e) => handleDragStartAchievement(e, item)}
                      onDragEnd={handleDragEndAchievement}
                      onDragOver={handleDragOverAchievement}
                      onDrop={(e) => handleDropAchievement(e, item)}
                      className="group/item flex items-center gap-3 p-4 rounded-xl bg-gradient-to-br from-cyan-50 to-teal-50 dark:from-cyan-950/30 dark:to-teal-950/30 border border-cyan-200 dark:border-cyan-800/50 hover:shadow-lg transition-all duration-200 cursor-move"
                    >
                      <GripVertical className="h-5 w-5 text-cyan-400 dark:text-cyan-600 opacity-50 group-hover/item:opacity-100 transition-opacity" />
                      <div className="h-16 w-24 rounded-lg overflow-hidden bg-dark-800 shadow-md flex-shrink-0">
                        <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0 leading-tight">
                        <div className="font-bold text-light-900 dark:text-white truncate">{item.title}</div>
                        <div className="text-xs text-light-600 dark:text-dark-400 line-clamp-2 mt-1">{item.description}</div>
                      </div>
                      <div className="flex items-center gap-2 opacity-0 group-hover/item:opacity-100 transition-opacity">
                        <button
                          className="p-2 rounded-lg bg-white dark:bg-dark-700 text-cyan-600 dark:text-cyan-400 hover:bg-cyan-50 dark:hover:bg-cyan-900/30 shadow-sm hover:shadow transition-all"
                          onClick={() => handleEditAchievement(item)}
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          className="p-2 rounded-lg bg-white dark:bg-dark-700 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 shadow-sm hover:shadow transition-all"
                          onClick={() => handleDeleteAchievement(item._id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Alumni Section */}
          <div className="group">
            <div className="bg-white/60 dark:bg-dark-800/60 backdrop-blur-xl rounded-2xl shadow-xl border border-purple-200/50 dark:border-purple-800/50 p-8 space-y-6 hover:shadow-2xl transition-shadow duration-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-green-500 shadow-lg">
                    <Users className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-green-600 dark:from-emerald-400 dark:to-green-400 bg-clip-text text-transparent">
                      Alumni
                    </h2>
                    <p className="text-sm text-light-600 dark:text-dark-400">Drag to reorder</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setAlumniForm(emptyAlumni);
                    setEditingAlumniId(null);
                    setShowAlumniModal(true);
                  }}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold bg-gradient-to-r from-emerald-500 to-green-500 text-white hover:from-emerald-600 hover:to-green-600 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
                >
                  <Plus className="h-4 w-4" />
                  Add New
                </button>
              </div>

              {/* Alumni List */}
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {alumni.length === 0 ? (
                  <div className="text-center py-12 text-light-500 dark:text-dark-500">
                    <Sparkles className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No alumni yet. Add your first one!</p>
                  </div>
                ) : (
                  alumni.map((item) => (
                    <div
                      key={item._id}
                      draggable
                      onDragStart={(e) => handleDragStartAlumni(e, item)}
                      onDragEnd={handleDragEndAlumni}
                      onDragOver={handleDragOverAlumni}
                      onDrop={(e) => handleDropAlumni(e, item)}
                      className="group/item flex items-center gap-3 p-4 rounded-xl bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-950/30 dark:to-green-950/30 border border-emerald-200 dark:border-emerald-800/50 hover:shadow-lg transition-all duration-200 cursor-move"
                    >
                      <GripVertical className="h-5 w-5 text-emerald-400 dark:text-emerald-600 opacity-50 group-hover/item:opacity-100 transition-opacity" />
                      <div className="h-16 w-16 rounded-full overflow-hidden bg-dark-800 shadow-md flex-shrink-0">
                        <img src={item.photoUrl} alt={item.name} className="h-full w-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0 leading-tight">
                        <div className="font-bold text-light-900 dark:text-white truncate">{item.name}</div>
                        <div className="text-sm text-emerald-600 dark:text-emerald-400">{item.role || 'Alumni'}</div>
                        <div className="text-xs text-light-600 dark:text-dark-400 line-clamp-1 mt-0.5">{item.quote || item.address}</div>
                      </div>
                      <div className="flex items-center gap-2 opacity-0 group-hover/item:opacity-100 transition-opacity">
                        <button
                          className="p-2 rounded-lg bg-white dark:bg-dark-700 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/30 shadow-sm hover:shadow transition-all"
                          onClick={() => handleEditAlumni(item)}
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          className="p-2 rounded-lg bg-white dark:bg-dark-700 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 shadow-sm hover:shadow transition-all"
                          onClick={() => handleDeleteAlumni(item._id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Achievement Modal */}
      {showAchievementModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowAchievementModal(false)}>
          <div className="bg-white dark:bg-dark-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border-2 border-light-300 dark:border-dark-700" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-gradient-to-r from-primary-600 to-primary-500 p-6 flex items-center justify-between rounded-t-2xl">
              <div className="flex items-center gap-3">
                <Award className="h-6 w-6 text-white" />
                <h3 className="text-2xl font-bold text-white">
                  {editingAchievementId ? 'Edit Achievement' : 'Add New Achievement'}
                </h3>
              </div>
              <button
                onClick={() => setShowAchievementModal(false)}
                className="p-2 rounded-lg hover:bg-white/20 transition-colors"
              >
                <X className="h-6 w-6 text-white" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-light-700 dark:text-dark-200 mb-2">Title *</label>
                <input
                  className="w-full px-4 py-3 rounded-xl border-2 border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-800 text-light-900 dark:text-white placeholder-light-500 dark:placeholder-dark-500 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all outline-none"
                  placeholder="Achievement title"
                  value={achievementForm.title}
                  onChange={(e) => setAchievementForm({ ...achievementForm, title: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-light-700 dark:text-dark-200 mb-2">Description *</label>
                <textarea
                  className="w-full px-4 py-3 rounded-xl border-2 border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-800 text-light-900 dark:text-white placeholder-light-500 dark:placeholder-dark-500 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all outline-none min-h-[120px] resize-none"
                  placeholder="Describe the achievement..."
                  value={achievementForm.description}
                  onChange={(e) => setAchievementForm({ ...achievementForm, description: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-light-700 dark:text-dark-200 mb-2">Image URL *</label>
                <input
                  className="w-full px-4 py-3 rounded-xl border-2 border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-800 text-light-900 dark:text-white placeholder-light-500 dark:placeholder-dark-500 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all outline-none"
                  placeholder="https://example.com/image.jpg"
                  value={achievementForm.imageUrl}
                  onChange={(e) => setAchievementForm({ ...achievementForm, imageUrl: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-light-700 dark:text-dark-200 mb-2">Date Achieved</label>
                  <input
                    type="date"
                    className="w-full px-4 py-3 rounded-xl border-2 border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-800 text-light-900 dark:text-white focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all outline-none"
                    value={achievementForm.achievedAt}
                    onChange={(e) => setAchievementForm({ ...achievementForm, achievedAt: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-light-700 dark:text-dark-200 mb-2">Tags (comma separated)</label>
                  <input
                    className="w-full px-4 py-3 rounded-xl border-2 border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-800 text-light-900 dark:text-white placeholder-light-500 dark:placeholder-dark-500 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all outline-none"
                    placeholder="award, competition, research"
                    value={achievementForm.tags}
                    onChange={(e) => setAchievementForm({ ...achievementForm, tags: e.target.value })}
                  />
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  className="flex-1 py-3 px-6 rounded-xl font-semibold bg-gradient-to-r from-primary-600 to-primary-500 text-white hover:from-primary-700 hover:to-primary-600 shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={handleSaveAchievement}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : editingAchievementId ? 'Update Achievement' : 'Add Achievement'}
                </button>
                <button
                  className="px-6 py-3 rounded-xl font-semibold border-2 border-light-300 dark:border-dark-600 text-light-700 dark:text-dark-200 hover:bg-light-100 dark:hover:bg-dark-700 transition-all duration-200"
                  onClick={() => setShowAchievementModal(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Alumni Modal */}
      {showAlumniModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setShowAlumniModal(false)}>
          <div className="bg-white dark:bg-dark-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border-2 border-light-300 dark:border-dark-700" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-gradient-to-r from-primary-600 to-primary-500 p-6 flex items-center justify-between rounded-t-2xl">
              <div className="flex items-center gap-3">
                <Users className="h-6 w-6 text-white" />
                <h3 className="text-2xl font-bold text-white">
                  {editingAlumniId ? 'Edit Alumni' : 'Add New Alumni'}
                </h3>
              </div>
              <button
                onClick={() => setShowAlumniModal(false)}
                className="p-2 rounded-lg hover:bg-white/20 transition-colors"
              >
                <X className="h-6 w-6 text-white" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-semibold text-light-700 dark:text-dark-200 mb-2">Name *</label>
                <input
                  className="w-full px-4 py-3 rounded-xl border-2 border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-800 text-light-900 dark:text-white placeholder-light-500 dark:placeholder-dark-500 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all outline-none"
                  placeholder="Full name"
                  value={alumniForm.name}
                  onChange={(e) => setAlumniForm({ ...alumniForm, name: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-light-700 dark:text-dark-200 mb-2">Role / Position</label>
                  <input
                    className="w-full px-4 py-3 rounded-xl border-2 border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-800 text-light-900 dark:text-white placeholder-light-500 dark:placeholder-dark-500 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all outline-none"
                    placeholder="Software Engineer"
                    value={alumniForm.role}
                    onChange={(e) => setAlumniForm({ ...alumniForm, role: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-light-700 dark:text-dark-200 mb-2">Graduation Year</label>
                  <input
                    className="w-full px-4 py-3 rounded-xl border-2 border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-800 text-light-900 dark:text-white placeholder-light-500 dark:placeholder-dark-500 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all outline-none"
                    placeholder="2020"
                    value={alumniForm.graduationYear}
                    onChange={(e) => setAlumniForm({ ...alumniForm, graduationYear: e.target.value })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-light-700 dark:text-dark-200 mb-2">Address / Location</label>
                <input
                  className="w-full px-4 py-3 rounded-xl border-2 border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-800 text-light-900 dark:text-white placeholder-light-500 dark:placeholder-dark-500 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all outline-none"
                  placeholder="City, Country"
                  value={alumniForm.address}
                  onChange={(e) => setAlumniForm({ ...alumniForm, address: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-light-700 dark:text-dark-200 mb-2">Quote / Message</label>
                <textarea
                  className="w-full px-4 py-3 rounded-xl border-2 border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-800 text-light-900 dark:text-white placeholder-light-500 dark:placeholder-dark-500 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all outline-none min-h-[100px] resize-none"
                  placeholder="A short message or quote..."
                  value={alumniForm.quote}
                  onChange={(e) => setAlumniForm({ ...alumniForm, quote: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-light-700 dark:text-dark-200 mb-2">Photo URL *</label>
                <input
                  className="w-full px-4 py-3 rounded-xl border-2 border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-800 text-light-900 dark:text-white placeholder-light-500 dark:placeholder-dark-500 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 transition-all outline-none"
                  placeholder="https://example.com/photo.jpg"
                  value={alumniForm.photoUrl}
                  onChange={(e) => setAlumniForm({ ...alumniForm, photoUrl: e.target.value })}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  className="flex-1 py-3 px-6 rounded-xl font-semibold bg-gradient-to-r from-primary-600 to-primary-500 text-white hover:from-primary-700 hover:to-primary-600 shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={handleSaveAlumni}
                  disabled={saving}
                >
                  {saving ? 'Saving...' : editingAlumniId ? 'Update Alumni' : 'Add Alumni'}
                </button>
                <button
                  className="px-6 py-3 rounded-xl font-semibold border-2 border-light-300 dark:border-dark-600 text-light-700 dark:text-dark-200 hover:bg-light-100 dark:hover:bg-dark-700 transition-all duration-200"
                  onClick={() => setShowAlumniModal(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminHomeContent;
