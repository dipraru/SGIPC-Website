import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  User,
  Mail,
  Phone,
  Calendar,
  Award,
  Target,
  TrendingUp,
  Edit2,
  Save,
  X,
  Github,
  Linkedin,
  Code2,
  Trophy,
  BookOpen,
  Users as UsersIcon,
  Star,
  Activity,
  CheckCircle,
  Clock,
  ArrowLeft
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Profile = () => {
  const { user: authUser, token } = useAuth();
  const { id } = useParams(); // Get user ID from URL
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Check if viewing own profile or someone else's
  const isOwnProfile = !id || id === authUser?._id;
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    bio: '',
    codingProfiles: {
      codeforces: '',
      atcoder: '',
      leetcode: '',
      codechef: '',
      hackerrank: '',
      github: '',
      linkedin: ''
    }
  });

  useEffect(() => {
    fetchProfile();
    if (isOwnProfile) {
      fetchStats();
    }
  }, [id]);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      // Fetch specific user profile if ID is provided, otherwise fetch own profile
      const endpoint = id ? `/users/profile/${id}` : '/users/profile';
      const response = await axios.get(`${API_URL}${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setUser(response.data.data);
        setFormData({
          name: response.data.data.name || '',
          phone: response.data.data.phone || '',
          bio: response.data.data.bio || '',
          codingProfiles: response.data.data.codingProfiles || {
            codeforces: '',
            atcoder: '',
            leetcode: '',
            codechef: '',
            hackerrank: '',
            github: '',
            linkedin: ''
          }
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/users/statistics`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const response = await axios.put(
        `${API_URL}/users/profile`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        setUser(response.data.data);
        setEditMode(false);
        alert('Profile updated successfully!');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user.name || '',
      phone: user.phone || '',
      bio: user.bio || '',
      codingProfiles: user.codingProfiles || {}
    });
    setEditMode(false);
  };

  const getRoleDisplay = (role) => {
    return role.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const getProfileColor = (role) => {
    if (role === 'admin' || role === 'president') return 'from-purple-500 to-pink-500';
    if (role.includes('secretary')) return 'from-blue-500 to-cyan-500';
    if (role.includes('manager')) return 'from-green-500 to-emerald-500';
    return 'from-primary-500 to-primary-700';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-light-50 dark:bg-dark-900 pt-20 px-4">
        <div className="max-w-6xl mx-auto py-8">
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-light-50 dark:bg-dark-900 pt-20 px-4">
        <div className="max-w-6xl mx-auto py-8">
          <div className="text-center text-light-600 dark:text-dark-400">
            User not found
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-50 dark:bg-dark-900 pt-20 px-4 pb-12">
      <div className="max-w-6xl mx-auto py-8">
        {/* Back button when viewing someone else's profile */}
        {!isOwnProfile && (
          <button
            onClick={() => navigate(-1)}
            className="mb-4 flex items-center space-x-2 text-light-600 dark:text-dark-400 hover:text-primary-600 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
        )}

        {/* Header Section */}
        <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-xl overflow-hidden mb-6">
          {/* Cover Image */}
          <div className={`h-32 bg-gradient-to-r ${getProfileColor(user.role)}`}></div>
          
          {/* Profile Info */}
          <div className="px-8 pb-8">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between -mt-16 mb-6">
              <div className="flex flex-col md:flex-row md:items-end space-y-4 md:space-y-0 md:space-x-6">
                {/* Avatar */}
                <div className={`h-32 w-32 rounded-2xl bg-gradient-to-br ${getProfileColor(user.role)} flex items-center justify-center text-white text-4xl font-bold border-4 border-white dark:border-dark-800 shadow-xl`}>
                  {user.profilePicture ? (
                    <img src={user.profilePicture} alt={user.name} className="h-full w-full rounded-2xl object-cover" />
                  ) : (
                    user.name.charAt(0).toUpperCase()
                  )}
                </div>
                
                {/* Basic Info */}
                <div className="mb-4">
                  <h1 className="text-3xl font-bold text-light-900 dark:text-dark-50 mb-1">
                    {user.name}
                  </h1>
                  <p className="text-lg text-primary-600 dark:text-primary-400 font-semibold mb-2">
                    {getRoleDisplay(user.role)}
                  </p>
                  <div className="flex flex-wrap gap-3 text-sm text-light-600 dark:text-dark-400">
                    <span className="flex items-center space-x-1">
                      <User className="h-4 w-4" />
                      <span>{user.studentId}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <BookOpen className="h-4 w-4" />
                      <span>{user.department}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>Batch {user.batch}</span>
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Edit Button - Only show on own profile */}
              <div className="flex space-x-3">
                {isOwnProfile && (
                  <>
                    {editMode ? (
                      <>
                        <button
                          onClick={handleCancel}
                          className="btn-secondary flex items-center space-x-2"
                        >
                          <X className="h-4 w-4" />
                          <span>Cancel</span>
                        </button>
                        <button
                          onClick={handleSave}
                          disabled={saving}
                          className="btn-primary flex items-center space-x-2"
                        >
                          <Save className="h-4 w-4" />
                          <span>{saving ? 'Saving...' : 'Save'}</span>
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setEditMode(true)}
                        className="btn-primary flex items-center space-x-2"
                      >
                        <Edit2 className="h-4 w-4" />
                        <span>Edit Profile</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Contact Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="flex items-center space-x-3 text-light-700 dark:text-dark-300">
                <Mail className="h-5 w-5 text-primary-600" />
                <span>{user.email}</span>
              </div>
              {user.phone && (
                <div className="flex items-center space-x-3 text-light-700 dark:text-dark-300">
                  <Phone className="h-5 w-5 text-primary-600" />
                  <span>{user.phone}</span>
                </div>
              )}
            </div>

            {/* Bio Section */}
            <div className="border-t border-light-300 dark:border-dark-700 pt-6">
              <h3 className="text-lg font-semibold text-light-900 dark:text-dark-50 mb-3">About Me</h3>
              {editMode ? (
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Tell us about yourself, your programming interests, goals..."
                  className="w-full px-4 py-3 rounded-lg border border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-900 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
                  rows="4"
                  maxLength="500"
                />
              ) : (
                <p className="text-light-700 dark:text-dark-300">
                  {user.bio || 'No bio added yet. Click edit to add your bio.'}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <div className="bg-white dark:bg-dark-800 rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-2">
                <Trophy className="h-8 w-8 text-yellow-500" />
                <span className="text-3xl font-bold text-light-900 dark:text-dark-50">
                  {stats.contestsParticipated}
                </span>
              </div>
              <p className="text-sm text-light-600 dark:text-dark-400">Contests Participated</p>
            </div>

            <div className="bg-white dark:bg-dark-800 rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-2">
                <Target className="h-8 w-8 text-blue-500" />
                <span className="text-3xl font-bold text-light-900 dark:text-dark-50">
                  {stats.problemsAttempted}
                </span>
              </div>
              <p className="text-sm text-light-600 dark:text-dark-400">Problems Attempted</p>
            </div>

            <div className="bg-white dark:bg-dark-800 rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-2">
                <CheckCircle className="h-8 w-8 text-green-500" />
                <span className="text-3xl font-bold text-light-900 dark:text-dark-50">
                  {stats.problemsSolved}
                </span>
              </div>
              <p className="text-sm text-light-600 dark:text-dark-400">Problems Solved</p>
            </div>

            <div className="bg-white dark:bg-dark-800 rounded-xl shadow-lg p-6">
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="h-8 w-8 text-purple-500" />
                <span className="text-3xl font-bold text-light-900 dark:text-dark-50">
                  {stats.solveRate}%
                </span>
              </div>
              <p className="text-sm text-light-600 dark:text-dark-400">Success Rate</p>
            </div>
          </div>
        )}

        {/* Coding Profiles */}
        <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-light-900 dark:text-dark-50 mb-6 flex items-center space-x-2">
            <Code2 className="h-6 w-6 text-primary-600" />
            <span>Competitive Programming Profiles</span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Codeforces */}
            <div>
              <label className="block text-sm font-medium text-light-700 dark:text-dark-300 mb-2">
                Codeforces Handle
              </label>
              {editMode ? (
                <input
                  type="text"
                  value={formData.codingProfiles.codeforces || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    codingProfiles: { ...formData.codingProfiles, codeforces: e.target.value }
                  })}
                  placeholder="your_handle"
                  className="w-full px-4 py-2 rounded-lg border border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-900 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500"
                />
              ) : (
                <a
                  href={user.codingProfiles?.codeforces ? `https://codeforces.com/profile/${user.codingProfiles.codeforces}` : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`block px-4 py-2 rounded-lg border ${user.codingProfiles?.codeforces ? 'border-primary-500 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20' : 'border-light-300 dark:border-dark-700 text-light-500 dark:text-dark-500 cursor-not-allowed'}`}
                >
                  {user.codingProfiles?.codeforces || 'Not set'}
                </a>
              )}
            </div>

            {/* AtCoder */}
            <div>
              <label className="block text-sm font-medium text-light-700 dark:text-dark-300 mb-2">
                AtCoder Handle
              </label>
              {editMode ? (
                <input
                  type="text"
                  value={formData.codingProfiles.atcoder || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    codingProfiles: { ...formData.codingProfiles, atcoder: e.target.value }
                  })}
                  placeholder="your_handle"
                  className="w-full px-4 py-2 rounded-lg border border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-900 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500"
                />
              ) : (
                <a
                  href={user.codingProfiles?.atcoder ? `https://atcoder.jp/users/${user.codingProfiles.atcoder}` : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`block px-4 py-2 rounded-lg border ${user.codingProfiles?.atcoder ? 'border-primary-500 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20' : 'border-light-300 dark:border-dark-700 text-light-500 dark:text-dark-500 cursor-not-allowed'}`}
                >
                  {user.codingProfiles?.atcoder || 'Not set'}
                </a>
              )}
            </div>

            {/* LeetCode */}
            <div>
              <label className="block text-sm font-medium text-light-700 dark:text-dark-300 mb-2">
                LeetCode Handle
              </label>
              {editMode ? (
                <input
                  type="text"
                  value={formData.codingProfiles.leetcode || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    codingProfiles: { ...formData.codingProfiles, leetcode: e.target.value }
                  })}
                  placeholder="your_handle"
                  className="w-full px-4 py-2 rounded-lg border border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-900 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500"
                />
              ) : (
                <a
                  href={user.codingProfiles?.leetcode ? `https://leetcode.com/${user.codingProfiles.leetcode}` : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`block px-4 py-2 rounded-lg border ${user.codingProfiles?.leetcode ? 'border-primary-500 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20' : 'border-light-300 dark:border-dark-700 text-light-500 dark:text-dark-500 cursor-not-allowed'}`}
                >
                  {user.codingProfiles?.leetcode || 'Not set'}
                </a>
              )}
            </div>

            {/* CodeChef */}
            <div>
              <label className="block text-sm font-medium text-light-700 dark:text-dark-300 mb-2">
                CodeChef Handle
              </label>
              {editMode ? (
                <input
                  type="text"
                  value={formData.codingProfiles.codechef || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    codingProfiles: { ...formData.codingProfiles, codechef: e.target.value }
                  })}
                  placeholder="your_handle"
                  className="w-full px-4 py-2 rounded-lg border border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-900 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500"
                />
              ) : (
                <a
                  href={user.codingProfiles?.codechef ? `https://www.codechef.com/users/${user.codingProfiles.codechef}` : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`block px-4 py-2 rounded-lg border ${user.codingProfiles?.codechef ? 'border-primary-500 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20' : 'border-light-300 dark:border-dark-700 text-light-500 dark:text-dark-500 cursor-not-allowed'}`}
                >
                  {user.codingProfiles?.codechef || 'Not set'}
                </a>
              )}
            </div>

            {/* HackerRank */}
            <div>
              <label className="block text-sm font-medium text-light-700 dark:text-dark-300 mb-2">
                HackerRank Handle
              </label>
              {editMode ? (
                <input
                  type="text"
                  value={formData.codingProfiles.hackerrank || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    codingProfiles: { ...formData.codingProfiles, hackerrank: e.target.value }
                  })}
                  placeholder="your_handle"
                  className="w-full px-4 py-2 rounded-lg border border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-900 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500"
                />
              ) : (
                <a
                  href={user.codingProfiles?.hackerrank ? `https://www.hackerrank.com/${user.codingProfiles.hackerrank}` : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`block px-4 py-2 rounded-lg border ${user.codingProfiles?.hackerrank ? 'border-primary-500 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20' : 'border-light-300 dark:border-dark-700 text-light-500 dark:text-dark-500 cursor-not-allowed'}`}
                >
                  {user.codingProfiles?.hackerrank || 'Not set'}
                </a>
              )}
            </div>

            {/* GitHub */}
            <div>
              <label className="block text-sm font-medium text-light-700 dark:text-dark-300 mb-2 flex items-center space-x-2">
                <Github className="h-4 w-4" />
                <span>GitHub Username</span>
              </label>
              {editMode ? (
                <input
                  type="text"
                  value={formData.codingProfiles.github || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    codingProfiles: { ...formData.codingProfiles, github: e.target.value }
                  })}
                  placeholder="your_username"
                  className="w-full px-4 py-2 rounded-lg border border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-900 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500"
                />
              ) : (
                <a
                  href={user.codingProfiles?.github ? `https://github.com/${user.codingProfiles.github}` : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`block px-4 py-2 rounded-lg border ${user.codingProfiles?.github ? 'border-primary-500 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20' : 'border-light-300 dark:border-dark-700 text-light-500 dark:text-dark-500 cursor-not-allowed'}`}
                >
                  {user.codingProfiles?.github || 'Not set'}
                </a>
              )}
            </div>

            {/* LinkedIn */}
            <div>
              <label className="block text-sm font-medium text-light-700 dark:text-dark-300 mb-2 flex items-center space-x-2">
                <Linkedin className="h-4 w-4" />
                <span>LinkedIn Profile</span>
              </label>
              {editMode ? (
                <input
                  type="text"
                  value={formData.codingProfiles.linkedin || ''}
                  onChange={(e) => setFormData({
                    ...formData,
                    codingProfiles: { ...formData.codingProfiles, linkedin: e.target.value }
                  })}
                  placeholder="your-profile-url"
                  className="w-full px-4 py-2 rounded-lg border border-light-300 dark:border-dark-700 bg-light-50 dark:bg-dark-900 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500"
                />
              ) : (
                <a
                  href={user.codingProfiles?.linkedin ? `https://linkedin.com/in/${user.codingProfiles.linkedin}` : '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`block px-4 py-2 rounded-lg border ${user.codingProfiles?.linkedin ? 'border-primary-500 text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20' : 'border-light-300 dark:border-dark-700 text-light-500 dark:text-dark-500 cursor-not-allowed'}`}
                >
                  {user.codingProfiles?.linkedin || 'Not set'}
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Membership Info */}
        <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-xl p-8 mt-6">
          <h2 className="text-2xl font-bold text-light-900 dark:text-dark-50 mb-6">Membership Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-light-600 dark:text-dark-400 mb-1">Registration Date</p>
              <p className="text-lg font-semibold text-light-900 dark:text-dark-50 flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-primary-600" />
                <span>{new Date(user.registrationDate).toLocaleDateString()}</span>
              </p>
            </div>
            <div>
              <p className="text-sm text-light-600 dark:text-dark-400 mb-1">Status</p>
              <p className="text-lg font-semibold text-light-900 dark:text-dark-50 flex items-center space-x-2">
                <Activity className="h-5 w-5 text-green-600" />
                <span className="capitalize">{user.registrationStatus}</span>
              </p>
            </div>
            <div>
              <p className="text-sm text-light-600 dark:text-dark-400 mb-1">Last Login</p>
              <p className="text-lg font-semibold text-light-900 dark:text-dark-50 flex items-center space-x-2">
                <Clock className="h-5 w-5 text-blue-600" />
                <span>{user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'N/A'}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
