import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Users, UserCheck, UserX, Clock, Shield, Ban, Search, Eye, X, Calendar } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const Admin = () => {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState('pending');
  const [stats, setStats] = useState(null);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBatch, setFilterBatch] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('');
  const [sortBy, setSortBy] = useState('studentId'); // 'studentId' or 'registrationDate'
  
  // Ban modal
  const [showBanModal, setShowBanModal] = useState(false);
  const [banUserId, setBanUserId] = useState(null);
  const [banDuration, setBanDuration] = useState('7'); // days
  const [banReason, setBanReason] = useState('');
  const [isPermanentBan, setIsPermanentBan] = useState(false);
  
  // Details modal
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    fetchStats();
    fetchPendingUsers();
    fetchAllUsers();
  }, []);

  useEffect(() => {
    filterAndSortUsers();
  }, [allUsers, searchTerm, filterBatch, filterDepartment, sortBy]);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/stats`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchPendingUsers = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/admin/pending-users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setPendingUsers(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching pending users:', error);
      setError('Failed to load pending users');
    } finally {
      setLoading(false);
    }
  };

  const fetchAllUsers = async () => {
    try {
      const response = await axios.get(`${API_URL}/admin/users`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        // Exclude admin from the list
        const nonAdminUsers = response.data.data.filter(u => !u.isAdmin);
        setAllUsers(nonAdminUsers);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const filterAndSortUsers = () => {
    let filtered = [...allUsers];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(u => 
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.studentId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Batch filter
    if (filterBatch) {
      filtered = filtered.filter(u => u.batch === filterBatch);
    }

    // Department filter
    if (filterDepartment) {
      filtered = filtered.filter(u => u.department === filterDepartment);
    }

    // Sort
    if (sortBy === 'studentId') {
      filtered.sort((a, b) => a.studentId.localeCompare(b.studentId));
    } else if (sortBy === 'registrationDate') {
      filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    setFilteredUsers(filtered);
  };

  const approveUser = async (userId) => {
    try {
      const response = await axios.post(
        `${API_URL}/admin/approve-user/${userId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        fetchPendingUsers();
        fetchAllUsers();
        fetchStats();
        alert('User approved successfully!');
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to approve user');
    }
  };

  const rejectUser = async (userId) => {
    if (!confirm('Are you sure you want to reject this user?')) return;
    
    try {
      const response = await axios.post(
        `${API_URL}/admin/reject-user/${userId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        fetchPendingUsers();
        fetchStats();
        alert('User rejected successfully!');
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to reject user');
    }
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    const action = currentStatus ? 'deactivate' : 'activate';
    if (!confirm(`Are you sure you want to ${action} this user?`)) return;

    try {
      const response = await axios.post(
        `${API_URL}/admin/users/${userId}/${action}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        fetchAllUsers();
        alert(`User ${action}d successfully!`);
      }
    } catch (error) {
      alert(error.response?.data?.message || `Failed to ${action} user`);
    }
  };

  const openBanModal = (userId) => {
    setBanUserId(userId);
    setShowBanModal(true);
  };

  const handleBanUser = async () => {
    if (!banReason.trim()) {
      alert('Ban reason is required');
      return;
    }

    try {
      const bannedUntil = isPermanentBan ? null : new Date(Date.now() + parseInt(banDuration) * 24 * 60 * 60 * 1000);
      
      const response = await axios.post(
        `${API_URL}/admin/ban-user/${banUserId}`,
        {
          banReason,
          bannedUntil,
          isPermanent: isPermanentBan
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setShowBanModal(false);
        setBanUserId(null);
        setBanDuration('7');
        setBanReason('');
        setIsPermanentBan(false);
        fetchAllUsers();
        alert(response.data.message);
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to ban user');
    }
  };

  const unbanUser = async (userId) => {
    if (!confirm('Are you sure you want to unban this user?')) return;
    
    try {
      const response = await axios.post(
        `${API_URL}/admin/unban-user/${userId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        fetchAllUsers();
        alert('User unbanned successfully!');
      }
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to unban user');
    }
  };

  const showUserDetails = (user) => {
    setSelectedUser(user);
    setShowDetailsModal(true);
  };

  // Get unique batches and departments for filters
  const uniqueBatches = [...new Set(allUsers.map(u => u.batch))].sort();
  const uniqueDepartments = [...new Set(allUsers.map(u => u.department))].sort();

  return (
    <div className="min-h-screen bg-light-50 dark:bg-dark-950 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">Admin Dashboard</h1>
          <p className="text-light-600 dark:text-dark-300">
            Manage members and site settings
          </p>
        </div>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-light-600 dark:text-dark-400 mb-1">Total Members</p>
                  <p className="text-3xl font-bold text-light-900 dark:text-dark-50">{stats.total}</p>
                </div>
                <Users className="h-8 w-8 text-primary-500" />
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-light-600 dark:text-dark-400 mb-1">Pending</p>
                  <p className="text-3xl font-bold text-yellow-500">{stats.pending}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-500" />
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-light-600 dark:text-dark-400 mb-1">Approved</p>
                  <p className="text-3xl font-bold text-green-500">{stats.approved}</p>
                </div>
                <UserCheck className="h-8 w-8 text-green-500" />
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-light-600 dark:text-dark-400 mb-1">Active</p>
                  <p className="text-3xl font-bold text-blue-500">{stats.active}</p>
                </div>
                <Shield className="h-8 w-8 text-blue-500" />
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-light-600 dark:text-dark-400 mb-1">Rejected</p>
                  <p className="text-3xl font-bold text-red-500">{stats.rejected}</p>
                </div>
                <UserX className="h-8 w-8 text-red-500" />
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="card mb-6">
          <div className="flex border-b border-light-200 dark:border-dark-700">
            <button
              onClick={() => setActiveTab('pending')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'pending'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-light-600 dark:text-dark-400 hover:text-light-900 dark:hover:text-dark-100'
              }`}
            >
              Pending Approvals ({pendingUsers.length})
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'all'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-light-600 dark:text-dark-400 hover:text-light-900 dark:hover:text-dark-100'
              }`}
            >
              All Members ({filteredUsers.length})
            </button>
            <button
              onClick={() => setActiveTab('teams')}
              className={`px-6 py-3 font-medium transition-colors ${
                activeTab === 'teams'
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-light-600 dark:text-dark-400 hover:text-light-900 dark:hover:text-dark-100'
              }`}
              style={{ display: 'none' }}
            >
              Teams
            </button>
          </div>

          {/* Pending Users Tab */}
          {activeTab === 'pending' && (
            <div className="p-6">
              {loading ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
                  <p className="mt-2 text-light-600 dark:text-dark-400">Loading...</p>
                </div>
              ) : pendingUsers.length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="h-16 w-16 text-light-400 dark:text-dark-600 mx-auto mb-4" />
                  <p className="text-light-600 dark:text-dark-400">No pending approvals</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {pendingUsers.map((u) => (
                    <div 
                      key={u._id}
                      className="flex items-center justify-between p-4 bg-light-100 dark:bg-dark-800 rounded-lg hover:bg-light-200 dark:hover:bg-dark-700 transition-colors"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="h-12 w-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center text-white font-bold text-lg">
                          {u.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-semibold text-light-900 dark:text-dark-50">{u.name}</h3>
                          <p className="text-sm text-light-600 dark:text-dark-400">{u.email}</p>
                          <p className="text-xs text-light-500 dark:text-dark-500">
                            {u.studentId} • {u.department}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => showUserDetails(u)}
                          className="flex items-center space-x-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors text-sm"
                        >
                          <Eye className="h-4 w-4" />
                          <span>Details</span>
                        </button>
                        <button
                          onClick={() => approveUser(u._id)}
                          className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                        >
                          <UserCheck className="h-4 w-4" />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => rejectUser(u._id)}
                          className="flex items-center space-x-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                        >
                          <UserX className="h-4 w-4" />
                          <span>Reject</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* All Users Tab */}
          {activeTab === 'all' && (
            <div className="p-6">
              {/* Filters */}
              <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-light-400 dark:text-dark-500" />
                  <input
                    type="text"
                    placeholder="Search by name, email, or ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  />
                </div>

                <select
                  value={filterBatch}
                  onChange={(e) => setFilterBatch(e.target.value)}
                  className="px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">All Batches</option>
                  {uniqueBatches.map(batch => (
                    <option key={batch} value={batch}>Batch {batch}</option>
                  ))}
                </select>

                <select
                  value={filterDepartment}
                  onChange={(e) => setFilterDepartment(e.target.value)}
                  className="px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="">All Departments</option>
                  {uniqueDepartments.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                >
                  <option value="studentId">Sort by Student ID</option>
                  <option value="registrationDate">Sort by Registration Date</option>
                </select>
              </div>

              {/* Users Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-light-200 dark:border-dark-700">
                      <th className="text-left py-3 px-4 text-sm font-medium text-light-700 dark:text-dark-300">User</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-light-700 dark:text-dark-300">Student ID</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-light-700 dark:text-dark-300">Batch</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-light-700 dark:text-dark-300">Role</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-light-700 dark:text-dark-300">Status</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-light-700 dark:text-dark-300">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr 
                        key={u._id}
                        className="border-b border-light-100 dark:border-dark-800 hover:bg-light-50 dark:hover:bg-dark-800"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-3">
                            <div className="h-8 w-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                              {u.name.charAt(0)}
                            </div>
                            <div>
                              <p className="font-medium text-light-900 dark:text-dark-50">{u.name}</p>
                              <p className="text-xs text-light-600 dark:text-dark-400">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-light-700 dark:text-dark-300">{u.studentId}</td>
                        <td className="py-3 px-4 text-sm text-light-700 dark:text-dark-300">{u.batch}</td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 dark:bg-primary-900/30 text-primary-800 dark:text-primary-200">
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {u.isBanned ? (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-200">
                              Banned
                            </span>
                          ) : (
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              u.registrationStatus === 'approved'
                                ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-200'
                                : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200'
                            }`}>
                              {u.registrationStatus}
                            </span>
                          )}
                          {u.isActive && !u.isBanned && (
                            <span className="ml-2 text-xs text-green-500">● Active</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => showUserDetails(u)}
                              className="text-blue-600 hover:text-blue-700 p-1"
                              title="View Details"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            {u.isBanned ? (
                              <button
                                onClick={() => unbanUser(u._id)}
                                className="text-green-600 hover:text-green-700 text-sm px-2 py-1 rounded"
                                title="Unban User"
                              >
                                Unban
                              </button>
                            ) : (
                              <button
                                onClick={() => openBanModal(u._id)}
                                className="text-red-600 hover:text-red-700 p-1"
                                title="Ban User"
                              >
                                <Ban className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Teams Tab */}
          {activeTab === 'teams' && (
            <div className="p-6">
              <div className="text-center py-12">
                <Users className="h-16 w-16 text-light-400 dark:text-dark-600 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-light-900 dark:text-dark-50 mb-2">
                  Team Management
                </h3>
                <p className="text-light-600 dark:text-dark-400 mb-4">
                  This section will display all current teams and their members.
                </p>
                <p className="text-sm text-light-500 dark:text-dark-500">
                  Feature coming soon...
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Ban Modal */}
      {showBanModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowBanModal(false)}></div>
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white dark:bg-dark-800 rounded-2xl shadow-2xl max-w-md w-full p-6">
              <h3 className="text-xl font-bold text-light-900 dark:text-dark-50 mb-4">Ban User</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                    Ban Reason <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={banReason}
                    onChange={(e) => setBanReason(e.target.value)}
                    className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    rows="3"
                    placeholder="Enter reason for ban..."
                    required
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="permanentBan"
                    checked={isPermanentBan}
                    onChange={(e) => setIsPermanentBan(e.target.checked)}
                    className="rounded border-light-300 dark:border-dark-600"
                  />
                  <label htmlFor="permanentBan" className="text-sm text-light-700 dark:text-dark-200">
                    Permanent Ban
                  </label>
                </div>

                {!isPermanentBan && (
                  <div>
                    <label className="block text-sm font-medium text-light-700 dark:text-dark-200 mb-2">
                      Ban Duration
                    </label>
                    <select
                      value={banDuration}
                      onChange={(e) => setBanDuration(e.target.value)}
                      className="w-full px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg bg-white dark:bg-dark-700 text-light-900 dark:text-dark-50 focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    >
                      <option value="1">1 Day</option>
                      <option value="3">3 Days</option>
                      <option value="7">7 Days</option>
                      <option value="14">14 Days</option>
                      <option value="30">30 Days</option>
                      <option value="90">90 Days</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  onClick={() => setShowBanModal(false)}
                  className="flex-1 px-4 py-2 border border-light-300 dark:border-dark-600 rounded-lg text-light-700 dark:text-dark-200 hover:bg-light-100 dark:hover:bg-dark-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBanUser}
                  disabled={!banReason}
                  className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white rounded-lg transition-colors"
                >
                  Ban User
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* User Details Modal */}
      {showDetailsModal && selectedUser && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowDetailsModal(false)}></div>
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white dark:bg-dark-800 rounded-2xl shadow-2xl max-w-2xl w-full p-6">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="absolute top-4 right-4 text-light-400 hover:text-light-600 dark:text-dark-400 dark:hover:text-dark-200"
              >
                <X className="h-6 w-6" />
              </button>

              <div className="flex items-center space-x-4 mb-6">
                <div className="h-20 w-20 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center text-white font-bold text-3xl">
                  {selectedUser.name.charAt(0)}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-light-900 dark:text-dark-50">{selectedUser.name}</h2>
                  <p className="text-light-600 dark:text-dark-400">{selectedUser.role}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-light-500 dark:text-dark-500">Email</p>
                  <p className="text-light-900 dark:text-dark-50 font-medium">{selectedUser.email}</p>
                </div>
                <div>
                  <p className="text-sm text-light-500 dark:text-dark-500">Student ID</p>
                  <p className="text-light-900 dark:text-dark-50 font-medium">{selectedUser.studentId}</p>
                </div>
                <div>
                  <p className="text-sm text-light-500 dark:text-dark-500">Batch</p>
                  <p className="text-light-900 dark:text-dark-50 font-medium">{selectedUser.batch}</p>
                </div>
                <div>
                  <p className="text-sm text-light-500 dark:text-dark-500">Department</p>
                  <p className="text-light-900 dark:text-dark-50 font-medium">{selectedUser.department}</p>
                </div>
                {selectedUser.phone && (
                  <div>
                    <p className="text-sm text-light-500 dark:text-dark-500">Phone</p>
                    <p className="text-light-900 dark:text-dark-50 font-medium">{selectedUser.phone}</p>
                  </div>
                )}
                <div>
                  <p className="text-sm text-light-500 dark:text-dark-500">Registration Status</p>
                  <p className="text-light-900 dark:text-dark-50 font-medium capitalize">{selectedUser.registrationStatus}</p>
                </div>
                <div>
                  <p className="text-sm text-light-500 dark:text-dark-500">Account Status</p>
                  <p className="text-light-900 dark:text-dark-50 font-medium">
                    {selectedUser.isBanned ? '🚫 Banned' : selectedUser.isActive ? '✅ Active' : '❌ Inactive'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-light-500 dark:text-dark-500">Joined</p>
                  <p className="text-light-900 dark:text-dark-50 font-medium">
                    {new Date(selectedUser.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {selectedUser.isBanned && (
                <div className="mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm font-medium text-red-800 dark:text-red-200 mb-1">Ban Information</p>
                  <p className="text-sm text-red-600 dark:text-red-400">
                    <strong>Reason:</strong> {selectedUser.banReason || 'Not specified'}
                  </p>
                  {selectedUser.bannedUntil && (
                    <p className="text-sm text-red-600 dark:text-red-400">
                      <strong>Until:</strong> {new Date(selectedUser.bannedUntil).toLocaleDateString()}
                    </p>
                  )}
                  {!selectedUser.bannedUntil && (
                    <p className="text-sm text-red-600 dark:text-red-400">
                      <strong>Type:</strong> Permanent Ban
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
