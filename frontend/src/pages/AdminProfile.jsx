import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import {
  Shield,
  Users,
  Trophy,
  BookOpen,
  FileText,
  Activity,
  TrendingUp,
  Calendar,
  Crown,
  Settings,
  Bell,
  Megaphone,
  UserCheck,
  UserX,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const AdminProfile = () => {
  const { user, token } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    pendingRegistrations: 0,
    activeMembers: 0,
    totalContests: 0,
    totalBlogs: 0,
    totalResources: 0,
    totalNotices: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      // Fetch various admin statistics
      const usersResponse = await axios.get(`${API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (usersResponse.data.success) {
        const users = usersResponse.data.data;
        setStats(prev => ({
          ...prev,
          totalUsers: users.length,
          pendingRegistrations: users.filter(u => u.registrationStatus === 'pending').length,
          activeMembers: users.filter(u => u.registrationStatus === 'approved' && u.isActive).length
        }));
      }

      // TODO: Fetch other stats when those routes are implemented
      setLoading(false);
    } catch (error) {
      console.error('Error fetching stats:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-light-50 dark:bg-dark-900 pt-20 px-4">
        <div className="max-w-7xl mx-auto py-8">
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-light-50 dark:bg-dark-900 pt-20 px-4 pb-12">
      <div className="max-w-7xl mx-auto py-8">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 rounded-2xl shadow-xl overflow-hidden mb-6">
          <div className="px-8 py-12">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="flex items-center space-x-6 mb-6 md:mb-0">
                {/* Admin Badge */}
                <div className="h-24 w-24 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border-4 border-white/30 shadow-xl">
                  <Crown className="h-12 w-12 text-white" />
                </div>
                
                {/* Admin Info */}
                <div>
                  <h1 className="text-4xl font-bold text-white mb-2">
                    Admin Panel
                  </h1>
                  <p className="text-white/90 text-lg mb-1">
                    {user?.name}
                  </p>
                  <p className="text-white/70 text-sm">
                    System Administrator · Full Access
                  </p>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-col space-y-2">
                <div className="flex items-center space-x-2 text-white/90 text-sm">
                  <Activity className="h-4 w-4" />
                  <span>System Status: Active</span>
                </div>
                <div className="flex items-center space-x-2 text-white/90 text-sm">
                  <Calendar className="h-4 w-4" />
                  <span>Last Login: {user?.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Authority Description */}
        <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-xl p-8 mb-6">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
              <Shield className="h-8 w-8 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-light-900 dark:text-dark-50 mb-3">
                Authority Overview
              </h2>
              <p className="text-light-700 dark:text-dark-300 leading-relaxed">
                As an administrator, you have full authority over the SGIPC Programming Club platform. 
                This includes managing users, moderating content, organizing contests, publishing resources, 
                and maintaining the overall health of the community. Your role is crucial in fostering 
                a competitive and collaborative environment for all members.
              </p>
            </div>
          </div>
        </div>

        {/* Quick Access Links */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
          {/* Go to Dashboard */}
          <a
            href="/admin"
            className="bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 rounded-xl shadow-lg p-6 transition-all hover:shadow-xl text-white"
          >
            <div className="flex items-center space-x-4 mb-4">
              <div className="p-3 bg-white/20 rounded-lg">
                <Activity className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-bold">Admin Dashboard</h3>
            </div>
            <p className="text-sm text-white/90 mb-3">
              Access the full admin dashboard to manage all platform operations
            </p>
            <div className="flex items-center justify-end text-sm font-semibold">
              Open Dashboard →
            </div>
          </a>

          {/* System Status */}
          <div className="bg-white dark:bg-dark-800 rounded-xl shadow-lg p-6 border-l-4 border-green-500">
            <div className="flex items-center space-x-4 mb-4">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <CheckCircle className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-lg font-bold text-light-900 dark:text-dark-50">System Status</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-light-600 dark:text-dark-400">Server</span>
                <span className="text-green-600 dark:text-green-400 font-semibold">Online</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-600 dark:text-dark-400">Database</span>
                <span className="text-green-600 dark:text-green-400 font-semibold">Connected</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-600 dark:text-dark-400">API</span>
                <span className="text-green-600 dark:text-green-400 font-semibold">Active</span>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white dark:bg-dark-800 rounded-xl shadow-lg p-6 border-l-4 border-purple-500">
            <div className="flex items-center space-x-4 mb-4">
              <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                <TrendingUp className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="text-lg font-bold text-light-900 dark:text-dark-50">At a Glance</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-light-600 dark:text-dark-400">Total Users</span>
                <span className="text-light-900 dark:text-dark-50 font-semibold">{stats.totalUsers}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-600 dark:text-dark-400">Pending Approvals</span>
                <span className="text-yellow-600 dark:text-yellow-400 font-semibold">{stats.pendingRegistrations}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-600 dark:text-dark-400">Active Members</span>
                <span className="text-green-600 dark:text-green-400 font-semibold">{stats.activeMembers}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Admin Responsibilities */}
        <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-light-900 dark:text-dark-50 mb-6">
            Administrative Responsibilities
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start space-x-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg mt-1">
                <UserCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="font-semibold text-light-900 dark:text-dark-50 mb-1">User Moderation</h3>
                <p className="text-sm text-light-600 dark:text-dark-400">
                  Review and approve member registrations, manage user roles, handle ban requests
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg mt-1">
                <Trophy className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <h3 className="font-semibold text-light-900 dark:text-dark-50 mb-1">Contest Organization</h3>
                <p className="text-sm text-light-600 dark:text-dark-400">
                  Create contests, add problems, monitor participation, and manage results
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg mt-1">
                <BookOpen className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h3 className="font-semibold text-light-900 dark:text-dark-50 mb-1">Content Management</h3>
                <p className="text-sm text-light-600 dark:text-dark-400">
                  Review and moderate blogs, maintain resource library, ensure quality content
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg mt-1">
                <Megaphone className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              </div>
              <div>
                <h3 className="font-semibold text-light-900 dark:text-dark-50 mb-1">Communication</h3>
                <p className="text-sm text-light-600 dark:text-dark-400">
                  Publish notices, send notifications, keep members informed about club activities
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;
