import React, { useState, useEffect, useDeferredValue, useRef } from 'react';
import { Navigate } from 'react-router-dom';
import {
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';
import Skeleton from '@/components/ui/Skeleton';
import Modal from '@/components/ui/Modal';
import { adminService, AdminUsersResponse } from '@/services/adminService';
import { userService } from '@/services/userService';
import { authService } from '@/services/authService';
import { AdminAnalytics, AdminUser, Role } from '@/types/models';
import { useToastStore } from '@/stores/toastStore';
import { useAuthStore } from '@/stores/authStore';
import { getErrorMessage } from '@/services/apiClient';
import {
  UsersIcon,
  AirplaneTiltIcon,
  TrendUpIcon,
  MapPinIcon,
  ShieldCheckIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  ChartPieSliceIcon,
  BarbellIcon,
  CalendarCheckIcon,
  WarningCircleIcon,
  CaretLeftIcon,
  CaretRightIcon,
  UserCircleIcon,
  CameraIcon,
  SparkleIcon,
  LockKeyIcon,
  CheckCircleIcon,
} from '@phosphor-icons/react';

const CHART_COLORS = ['#00796C', '#1E3A8A', '#9A3412', '#581C87', '#0F766E', '#C026D3', '#D97706'];

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&auto=format&fit=crop',
];

const AdminDashboardPage: React.FC = () => {
  const { success, error: toastError } = useToastStore();
  const currentUser = useAuthStore((s) => s.user);
  const updateUser = useAuthStore((s) => s.updateUser);

  const [activeTab, setActiveTab] = useState<'users' | 'cities' | 'activities' | 'trends' | 'profile'>('users');
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(true);

  // Admin Profile Form State
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [adminFirstName, setAdminFirstName] = useState(currentUser?.firstName || '');
  const [adminLastName, setAdminLastName] = useState(currentUser?.lastName || '');
  const [adminAvatarUrl, setAdminAvatarUrl] = useState<string | null>(currentUser?.avatarUrl || null);
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Admin Change Password State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Keep admin profile in sync if currentUser changes
  useEffect(() => {
    if (currentUser) {
      setAdminFirstName(currentUser.firstName);
      setAdminLastName(currentUser.lastName);
      setAdminAvatarUrl(currentUser.avatarUrl);
    }
  }, [currentUser]);

  if (currentUser && currentUser.role !== Role.ADMIN && (currentUser.role as string) !== 'ADMIN') {
    return <Navigate to="/" replace />;
  }

  // Users Table State
  const [usersData, setUsersData] = useState<AdminUsersResponse>({
    users: [],
    meta: { page: 1, limit: 10, total: 0 },
  });
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearch = useDeferredValue(searchQuery);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);

  // Delete User Modal State
  const [userToDelete, setUserToDelete] = useState<AdminUser | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Load analytics once
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const data = await adminService.getAnalytics();
        setAnalytics(data);
      } catch (err) {
        toastError('Failed to load admin analytics: ' + getErrorMessage(err));
      } finally {
        setIsLoadingAnalytics(false);
      }
    };

    fetchAnalytics();
  }, [toastError]);

  // Load users with search and pagination (10 items per page)
  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoadingUsers(true);
      try {
        const res = await adminService.listUsers({
          page: currentPage,
          limit: 10,
          search: deferredSearch.trim() || undefined,
        });
        setUsersData(res);
      } catch (err) {
        toastError('Failed to load users: ' + getErrorMessage(err));
      } finally {
        setIsLoadingUsers(false);
      }
    };

    fetchUsers();
  }, [currentPage, deferredSearch, toastError]);

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    setIsDeleting(true);

    try {
      await adminService.deleteUser(userToDelete.id);
      success(`User ${userToDelete.firstName} ${userToDelete.lastName} has been deleted.`);
      setUserToDelete(null);

      // Refresh list
      const res = await adminService.listUsers({
        page: currentPage,
        limit: 10,
        search: deferredSearch.trim() || undefined,
      });
      setUsersData(res);

      // Refresh analytics
      const data = await adminService.getAnalytics();
      setAnalytics(data);
    } catch (err) {
      toastError('Failed to delete user: ' + getErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toastError('Image size must be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAdminAvatarUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveAdminProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const fName = adminFirstName.trim();
    const lName = adminLastName.trim();

    if (!fName || !lName) {
      toastError('First name and last name cannot be empty');
      return;
    }

    setIsUpdatingProfile(true);
    try {
      const updated = await userService.updateMe({
        firstName: fName,
        lastName: lName,
        avatarUrl: adminAvatarUrl || null,
      });
      updateUser(updated);
      success('Admin profile details updated successfully!');
    } catch (err) {
      toastError(getErrorMessage(err));
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword) {
      toastError('Please enter your current password');
      return;
    }
    if (newPassword.length < 8) {
      toastError('New password must be at least 8 characters long');
      return;
    }
    if (newPassword !== confirmPassword) {
      toastError('New passwords do not match');
      return;
    }

    setIsChangingPassword(true);
    try {
      await authService.changePassword(currentPassword, newPassword);
      success('Password changed successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      toastError(getErrorMessage(err));
    } finally {
      setIsChangingPassword(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(usersData.meta.total / 10));

  return (
    <div className="max-w-screen-xl mx-auto px-4 md:px-8 py-8 flex flex-col gap-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-base-200 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-primary/10 text-primary rounded-xl">
              <ShieldCheckIcon weight="duotone" size={28} />
            </span>
            <h1 className="text-3xl font-black tracking-tight text-base-content">
              Platform Administration
            </h1>
          </div>
          <p className="text-xs text-base-content/60 mt-1">
            Real-time analytics, travel metrics, and platform user management.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="primary" className="text-xs font-bold py-1 px-3">
            System Online
          </Badge>
          <span className="text-xs text-base-content/50 font-mono">
            {new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
          </span>
        </div>
      </div>

      {/* KPI Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoadingAnalytics ? (
          Array(4).fill(0).map((_, i) => (
            <div key={i} className="bg-base-100 border border-base-200 rounded-3xl p-6 shadow-sm flex flex-col gap-4">
              <div className="flex justify-between items-center gap-6">
                <Skeleton variant="text" className="w-24 h-4 max-w-[120px]" />
                <Skeleton variant="circle" className="w-10 h-10 rounded-2xl shrink-0" />
              </div>
              <Skeleton variant="text" className="w-20 h-8" />
              <Skeleton variant="text" className="w-32 h-3" />
            </div>
          ))
        ) : (
          <>
            {/* Total Users - UI Brand Primary Green */}
            <Card className="shadow-sm border border-base-200 hover:border-primary/40 transition-colors" padding="lg">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-primary">
                  Total Users
                </span>
                <div className="p-2.5 bg-primary/10 text-primary rounded-2xl">
                  <UsersIcon size={22} weight="duotone" />
                </div>
              </div>
              <div className="text-3xl font-black mt-2 text-base-content">
                {analytics?.totalUsers?.toLocaleString() ?? 0}
              </div>
              <div className="text-xs text-primary mt-1 flex items-center gap-1 font-bold">
                <TrendUpIcon size={14} weight="bold" />
                <span>+{analytics?.userEngagement?.newUsersLast30Days ?? 0} new in last 30d</span>
              </div>
            </Card>

            {/* Total Trips - Navy Blue Accent with Blue Subtitle */}
            <Card className="shadow-sm border border-base-200 hover:border-blue-500/40 transition-colors" padding="lg">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-900 dark:text-blue-400">
                  Total Trips
                </span>
                <div className="p-2.5 bg-blue-600/10 text-blue-900 dark:text-blue-400 rounded-2xl">
                  <AirplaneTiltIcon size={22} weight="duotone" />
                </div>
              </div>
              <div className="text-3xl font-black mt-2 text-base-content">
                {analytics?.totalTrips?.toLocaleString() ?? 0}
              </div>
              <div className="text-xs text-blue-600 dark:text-blue-400 mt-1 font-bold">
                Avg. {analytics?.avgTripsPerUser ?? 0} trips per explorer
              </div>
            </Card>

            {/* Trips (Last 30 Days) - Burnt Amber Accent */}
            <Card className="shadow-sm border border-base-200 hover:border-amber-500/40 transition-colors" padding="lg">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900 dark:text-amber-400">
                  Trips (30 Days)
                </span>
                <div className="p-2.5 bg-amber-600/10 text-amber-900 dark:text-amber-400 rounded-2xl">
                  <CalendarCheckIcon size={22} weight="duotone" />
                </div>
              </div>
              <div className="text-3xl font-black mt-2 text-base-content">
                {analytics?.tripsLast30Days?.toLocaleString() ?? 0}
              </div>
              <div className="text-xs text-amber-900 dark:text-amber-400 mt-1 font-bold">
                Active monthly travel plans
              </div>
            </Card>

            {/* Active Users - Royal Purple Accent */}
            <Card className="shadow-sm border border-base-200 hover:border-purple-500/40 transition-colors" padding="lg">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-900 dark:text-purple-400">
                  Active Users
                </span>
                <div className="p-2.5 bg-purple-600/10 text-purple-900 dark:text-purple-400 rounded-2xl">
                  <TrendUpIcon size={22} weight="duotone" />
                </div>
              </div>
              <div className="text-3xl font-black mt-2 text-base-content">
                {analytics?.userEngagement?.activeUsersLast30Days?.toLocaleString() ?? 0}
              </div>
              <div className="text-xs text-purple-900 dark:text-purple-400 mt-1 font-bold">
                Active in the past 30 days
              </div>
            </Card>
          </>
        )}
      </div>

      {/* Tabs Navigation (Task 4: "Edit Profile" is separated on the right-hand side) */}
      <div className="flex items-center justify-between border-b border-base-200 pb-2 flex-wrap gap-2">
        {/* Left Side: Analytics & Management Tabs */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'users'
                ? 'bg-primary text-white shadow-sm'
                : 'text-base-content/60 hover:text-base-content hover:bg-base-200'
            }`}
          >
            <UsersIcon size={16} weight="bold" />
            <span>User Management</span>
          </button>

          <button
            onClick={() => setActiveTab('cities')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'cities'
                ? 'bg-primary text-white shadow-sm'
                : 'text-base-content/60 hover:text-base-content hover:bg-base-200'
            }`}
          >
            <MapPinIcon size={16} weight="bold" />
            <span>Popular Destinations</span>
          </button>

          <button
            onClick={() => setActiveTab('activities')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'activities'
                ? 'bg-primary text-white shadow-sm'
                : 'text-base-content/60 hover:text-base-content hover:bg-base-200'
            }`}
          >
            <BarbellIcon size={16} weight="bold" />
            <span>Top Activities</span>
          </button>

          <button
            onClick={() => setActiveTab('trends')}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'trends'
                ? 'bg-primary text-white shadow-sm'
                : 'text-base-content/60 hover:text-base-content hover:bg-base-200'
            }`}
          >
            <ChartPieSliceIcon size={16} weight="bold" />
            <span>Growth Overview</span>
          </button>
        </div>

        {/* Right Side: Edit Profile Tab */}
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'profile'
              ? 'bg-primary text-white shadow-sm'
              : 'text-base-content/60 hover:text-base-content hover:bg-base-200'
          }`}
        >
          <UserCircleIcon size={16} weight="bold" />
          <span>Edit Profile</span>
        </button>
      </div>

      {/* Tab 1: User Management Table */}
      {activeTab === 'users' && (
        <Card className="shadow-sm border border-base-200" padding="none">
          {/* Table Search & Controls */}
          <div className="p-6 border-b border-base-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-base-content">Registered Platform Users</h2>
              <p className="text-xs text-base-content/60">
                Total {usersData.meta.total} registered explorers
              </p>
            </div>

            <div className="w-full sm:w-72">
              <Input
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                leftIcon={<MagnifyingGlassIcon size={18} />}
              />
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead>
                <tr className="bg-base-200/50 text-base-content/60 text-xs uppercase tracking-wider">
                  <th>User</th>
                  <th>Role</th>
                  <th>Trips Created</th>
                  <th>Joined Date</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-base-200">
                {isLoadingUsers ? (
                  Array(10).fill(0).map((_, i) => (
                    <tr key={i}>
                      <td>
                        <div className="flex items-center gap-3">
                          <Skeleton variant="circle" className="w-9 h-9 rounded-full" />
                          <div className="space-y-1">
                            <Skeleton variant="text" className="w-28 h-4" />
                            <Skeleton variant="text" className="w-36 h-3" />
                          </div>
                        </div>
                      </td>
                      <td><Skeleton variant="text" className="w-16 h-5 rounded-full" /></td>
                      <td><Skeleton variant="text" className="w-12 h-4" /></td>
                      <td><Skeleton variant="text" className="w-20 h-3" /></td>
                      <td className="text-right"><Skeleton variant="text" className="w-24 h-8 rounded-full ml-auto" /></td>
                    </tr>
                  ))
                ) : usersData.users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-base-content/50">
                      No users found matching your search.
                    </td>
                  </tr>
                ) : (
                  usersData.users.map((u) => {
                    const isSelf = u.id === currentUser?.id;

                    return (
                      <tr key={u.id} className="hover:bg-base-200/30 transition-colors">
                        <td>
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs">
                              {u.firstName?.[0]?.toUpperCase() || 'U'}
                            </div>
                            <div>
                              <div className="font-bold text-sm text-base-content">
                                {u.firstName} {u.lastName} {isSelf && <span className="text-xs text-primary font-normal">(You)</span>}
                              </div>
                              <div className="text-xs text-base-content/50 font-mono">{u.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span
                            className={`badge badge-sm font-bold ${
                              u.role === Role.ADMIN ? 'badge-warning text-black' : 'badge-ghost text-base-content/70'
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td>
                          <span className="font-semibold text-sm text-base-content">
                            {u.tripCount} {u.tripCount === 1 ? 'trip' : 'trips'}
                          </span>
                        </td>
                        <td>
                          <span className="text-xs text-base-content/60">
                            {new Date(u.createdAt).toLocaleDateString(undefined, {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                        </td>
                        <td className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isSelf}
                            className="text-error border-error/30 hover:bg-error hover:text-white rounded-full text-xs font-semibold"
                            onClick={() => setUserToDelete(u)}
                            leftIcon={<TrashIcon size={14} />}
                          >
                            Delete Account
                          </Button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="p-6 border-t border-base-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-base-content/60 font-medium">
              Showing page <strong className="text-base-content">{currentPage}</strong> of{' '}
              <strong className="text-base-content">{totalPages}</strong> ({usersData.meta.total} total)
            </span>

            <div className="flex items-center gap-6">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage <= 1 || isLoadingUsers}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                leftIcon={<CaretLeftIcon size={14} />}
                className="rounded-full px-4"
              >
                Previous
              </Button>

              <span className="text-xs font-bold text-base-content px-2">
                Page {currentPage} / {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                disabled={currentPage >= totalPages || isLoadingUsers}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                rightIcon={<CaretRightIcon size={14} />}
                className="rounded-full px-4"
              >
                Next
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Tab 2: Popular Destinations Chart */}
      {activeTab === 'cities' && (
        <Card className="shadow-sm border border-base-200" padding="lg">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="text-lg font-bold text-base-content">Top Booked Destinations</h2>
              <p className="text-xs text-base-content/60">Most frequently scheduled destinations in itineraries</p>
            </div>
          </div>

          {isLoadingAnalytics ? (
            <div className="h-80 w-full flex items-center justify-center">
              <Skeleton variant="rect" className="w-full h-full rounded-2xl" />
            </div>
          ) : !analytics?.topCities || analytics.topCities.length === 0 ? (
            <div className="text-center py-16 text-base-content/50">
              No destination data recorded yet.
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              <div className="h-96 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.topCities}
                      dataKey="usageCount"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={120}
                      innerRadius={50}
                      paddingAngle={4}
                      label={((props: any) => `${props.name || 'City'} (${props.value || 0} trips)`) as any}
                      labelLine={{ stroke: '#00796C', strokeWidth: 1 }}
                    >
                      {analytics.topCities.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val, name) => [`${val} trips planned`, name]}
                      contentStyle={{ backgroundColor: '#1E293B', borderRadius: '1rem', border: 'none', color: '#ffffff' }}
                      itemStyle={{ color: '#ffffff' }}
                      labelStyle={{ color: '#ffffff', fontWeight: 'bold' }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* City Breakdown List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-4 border-t border-base-200">
                {analytics.topCities.map((city, idx) => (
                  <div key={city.placeId || idx} className="p-3 bg-base-200/40 rounded-2xl flex items-center gap-3 border border-base-200">
                    <div
                      className="w-4 h-4 rounded-full shrink-0"
                      style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
                    />
                    <div className="flex-1 truncate">
                      <div className="font-bold text-sm text-base-content truncate">{city.name}</div>
                      <div className="text-xs text-base-content/50">{city.country || 'International'}</div>
                    </div>
                    <span className="badge badge-primary badge-sm font-bold text-white">
                      {city.usageCount} {city.usageCount === 1 ? 'trip' : 'trips'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Tab 3: Top Activities Bar Chart */}
      {activeTab === 'activities' && (
        <Card className="shadow-sm border border-base-200" padding="lg">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-base-content">Most Popular Activities</h2>
            <p className="text-xs text-base-content/60">Top experiences planned across user trips</p>
          </div>

          {isLoadingAnalytics ? (
            <div className="h-80 w-full flex items-center justify-center">
              <Skeleton variant="rect" className="w-full h-full rounded-2xl" />
            </div>
          ) : !analytics?.topActivities || analytics.topActivities.length === 0 ? (
            <div className="text-center py-16 text-base-content/50">
              No activity data recorded yet.
            </div>
          ) : (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.topActivities} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                  <XAxis dataKey="name" stroke="#6B7280" fontSize={12} tickLine={false} />
                  <YAxis stroke="#6B7280" fontSize={12} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1E293B', borderRadius: '1rem', border: 'none', color: '#ffffff' }}
                    itemStyle={{ color: '#ffffff' }}
                    labelStyle={{ color: '#ffffff', fontWeight: 'bold' }}
                  />
                  <Bar dataKey="usageCount" name="Times Added" fill="#00796C" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      )}

      {/* Tab 4: Platform Growth Overview */}
      {activeTab === 'trends' && (
        <Card className="shadow-sm border border-base-200" padding="lg">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-base-content">Platform Engagement & Growth</h2>
            <p className="text-xs text-base-content/60">Monthly active users versus new registrations</p>
          </div>

          {isLoadingAnalytics ? (
            <div className="h-80 w-full flex items-center justify-center">
              <Skeleton variant="rect" className="w-full h-full rounded-2xl" />
            </div>
          ) : (
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={[
                    { name: 'Prev Period', active: Math.max(1, (analytics?.userEngagement?.activeUsersLast30Days ?? 0) - 2), new: Math.max(1, (analytics?.userEngagement?.newUsersLast30Days ?? 0) - 1) },
                    { name: 'Current Month', active: analytics?.userEngagement?.activeUsersLast30Days ?? 0, new: analytics?.userEngagement?.newUsersLast30Days ?? 0 },
                  ]}
                  margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
                >
                  <defs>
                    <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00796C" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#00796C" stopOpacity={0.05} />
                    </linearGradient>
                    <linearGradient id="colorNew" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.05} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#6B7280" fontSize={12} />
                  <YAxis stroke="#6B7280" fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#1E293B', borderRadius: '1rem', border: 'none', color: '#ffffff' }}
                    itemStyle={{ color: '#ffffff' }}
                    labelStyle={{ color: '#ffffff', fontWeight: 'bold' }}
                  />
                  <Legend />
                  <Area type="monotone" dataKey="active" name="Active Users" stroke="#00796C" strokeWidth={2.5} fillOpacity={1} fill="url(#colorActive)" />
                  <Area type="monotone" dataKey="new" name="New Signups" stroke="#3B82F6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorNew)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      )}

      {/* Tab 5: Admin Edit Profile Section (Task 3: Stacked horizontal full-width cards, Task 1 & 2: Circular avatar & grayed email) */}
      {activeTab === 'profile' && (
        <div className="flex flex-col gap-8 w-full">
          {/* Card 1: Profile Details */}
          <Card className="shadow-sm border border-base-200" padding="lg">
            <div className="mb-6 flex items-center justify-between border-b border-base-200 pb-4">
              <div>
                <h2 className="text-lg font-bold text-base-content">Administrator Profile</h2>
                <p className="text-xs text-base-content/60">Update your name, avatar, and personal details</p>
              </div>
              <span className="badge badge-warning font-bold text-xs text-black">
                ADMIN
              </span>
            </div>

            <form onSubmit={handleSaveAdminProfile} className="flex flex-col md:flex-row gap-8 items-stretch">
              {/* Left Column: Circular Avatar Uploader & Presets */}
              <div className="w-full md:w-72 shrink-0 flex flex-col items-center justify-center gap-3 py-6 bg-base-200/30 rounded-3xl p-6 border border-base-200">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleAvatarFileChange}
                  accept="image/*"
                  className="hidden"
                />
                
                {/* Circular Avatar Container */}
                <div
                  className="relative group cursor-pointer rounded-full overflow-hidden p-1 bg-base-100 shadow-sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Avatar
                    src={adminAvatarUrl}
                    alt={adminFirstName}
                    size="xl"
                    className="ring-4 ring-primary/20 transition-all group-hover:opacity-90 rounded-full"
                  />
                  <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <CameraIcon size={24} className="text-white" weight="bold" />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-xs font-bold text-primary hover:underline cursor-pointer"
                  >
                    {adminAvatarUrl ? 'Change Avatar' : 'Upload Avatar'}
                  </button>
                  {adminAvatarUrl && (
                    <>
                      <span className="text-base-content/30">•</span>
                      <button
                        type="button"
                        onClick={() => setAdminAvatarUrl(null)}
                        className="text-xs font-semibold text-error hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <TrashIcon size={12} /> Remove
                      </button>
                    </>
                  )}
                </div>

                {/* Preset Avatars */}
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[11px] text-base-content/40 font-medium flex items-center gap-1">
                    <SparkleIcon size={12} /> Presets:
                  </span>
                  {PRESET_AVATARS.map((url, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setAdminAvatarUrl(url)}
                      className={`w-7 h-7 rounded-full overflow-hidden border-2 transition-transform hover:scale-110 cursor-pointer ${
                        adminAvatarUrl === url ? 'border-primary ring-2 ring-primary/30 scale-110' : 'border-transparent'
                      }`}
                    >
                      <img src={url} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover rounded-full" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Right Column: First Name, Last Name, Email, and Save Button */}
              <div className="flex-1 flex flex-col justify-between gap-5">
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Input
                      label="FIRST NAME"
                      value={adminFirstName}
                      onChange={(e) => setAdminFirstName(e.target.value)}
                      required
                      maxLength={50}
                    />
                    <Input
                      label="LAST NAME"
                      value={adminLastName}
                      onChange={(e) => setAdminLastName(e.target.value)}
                      required
                      maxLength={50}
                    />
                  </div>

                  <div>
                    {/* Grayed-out Locked Email Field */}
                    <Input
                      label="EMAIL ADDRESS"
                      value={currentUser?.email || ''}
                      disabled={true}
                      className="bg-base-200/90 text-base-content/50 opacity-60 cursor-not-allowed border-base-300 select-none"
                      helperText="Administrator email is locked and cannot be changed."
                    />
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    type="submit"
                    variant="primary"
                    size="md"
                    isLoading={isUpdatingProfile}
                    className="rounded-2xl shadow-sm px-8"
                  >
                    Save Profile Changes
                  </Button>
                </div>
              </div>
            </form>
          </Card>

          {/* Card 2: Security & Password */}
          <Card className="shadow-sm border border-base-200" padding="lg">
            <div className="mb-6 flex items-center gap-2 border-b border-base-200 pb-4">
              <div className="p-2 bg-primary/10 text-primary rounded-xl">
                <LockKeyIcon size={20} weight="duotone" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-base-content">Security & Password</h2>
                <p className="text-xs text-base-content/60">Update your administrator account password</p>
              </div>
            </div>

            <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label="CURRENT PASSWORD"
                  type="password"
                  placeholder="••••••••"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />

                <Input
                  label="NEW PASSWORD"
                  type="password"
                  placeholder="Min. 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />

                <Input
                  label="CONFIRM NEW PASSWORD"
                  type="password"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
                <div className="p-2.5 bg-base-200/50 rounded-xl text-xs text-base-content/60 flex items-center gap-2">
                  <CheckCircleIcon size={16} className="text-primary shrink-0" />
                  <span>Password must contain at least 8 characters.</span>
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  isLoading={isChangingPassword}
                  className="rounded-2xl shadow-sm px-8"
                >
                  Update Password
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      <Modal
        isOpen={!!userToDelete}
        onClose={() => setUserToDelete(null)}
        title="Delete User Account"
        size="sm"
      >
        <div className="flex flex-col gap-4">
          <div className="p-3 bg-error/10 text-error rounded-2xl flex items-center gap-3">
            <WarningCircleIcon size={28} weight="fill" className="shrink-0" />
            <div className="text-xs leading-relaxed font-semibold">
              Warning: This action will permanently remove this user, all their planned itineraries, and associated records.
            </div>
          </div>

          <p className="text-sm text-base-content/80">
            Are you sure you want to delete <strong className="text-base-content">{userToDelete?.firstName} {userToDelete?.lastName}</strong> ({userToDelete?.email})?
          </p>

          <div className="flex justify-end gap-3 mt-4">
            <Button
              variant="outline"
              onClick={() => setUserToDelete(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleDeleteUser}
              isLoading={isDeleting}
              className="bg-error hover:bg-error/80 text-white border-none"
            >
              Yes, Delete Account
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminDashboardPage;
