import React, { useState } from 'react';
import { PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import ProgressBar from '@/components/ui/ProgressBar';
import { mockAdminAnalytics } from '@/mock/admin';

const COLORS = ['#00796C', '#FF7F50', '#FFD700']; // brand green, coral, gold

const AdminDashboardPage = () => {
  const [activeTab, setActiveTab] = useState<'users' | 'cities' | 'activities' | 'trends'>('users');
  const { users, popularDestinations, monthlyActiveUsers, topActivities } = mockAdminAnalytics;

  return (
    <div className="flex flex-col gap-6 max-w-screen-xl mx-auto px-4 md:px-8 py-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Admin Analytics Dashboard</h1>
        <p className="text-base-content/60">Monitor platform metrics and user engagement.</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <button 
          onClick={() => setActiveTab('users')} 
          className={`btn rounded-full ${activeTab === 'users' ? 'btn-primary' : 'btn-outline border-base-300'}`}
        >Manage Users</button>
        <button 
          onClick={() => setActiveTab('cities')} 
          className={`btn rounded-full ${activeTab === 'cities' ? 'btn-primary' : 'btn-outline border-base-300'}`}
        >Popular Cities</button>
        <button 
          onClick={() => setActiveTab('activities')} 
          className={`btn rounded-full ${activeTab === 'activities' ? 'btn-primary' : 'btn-outline border-base-300'}`}
        >Popular Activities</button>
        <button 
          onClick={() => setActiveTab('trends')} 
          className={`btn rounded-full ${activeTab === 'trends' ? 'btn-primary' : 'btn-outline border-base-300'}`}
        >User Trends & Analytics</button>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[3fr_2fr] gap-6">
        
        {/* LEFT: User Table */}
        <Card padding="none" className="overflow-hidden lg:row-span-2 flex flex-col">
          <div className="p-6 border-b border-base-200">
            <h3 className="font-bold text-lg">Platform Users List</h3>
          </div>
          <div className="overflow-x-auto flex-1">
            <table className="table table-zebra">
              <thead>
                <tr className="bg-base-200/50">
                  <th>NAME</th>
                  <th>EMAIL</th>
                  <th>TRIPS</th>
                  <th>STATUS</th>
                  <th>LAST ACTIVE</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td className="font-semibold">{u.name}</td>
                    <td className="text-base-content/60">{u.email}</td>
                    <td>{u.trips}</td>
                    <td>
                      <Badge variant={u.status === 'Active' ? 'success' : 'warning'} size="sm">
                        {u.status}
                      </Badge>
                    </td>
                    <td className="text-base-content/60 text-sm">{u.lastActive}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* RIGHT TOP: Doughnut Chart */}
        <Card padding="lg">
          <h3 className="font-bold text-lg mb-4">Popular Destinations Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={popularDestinations}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {popularDestinations.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            {popularDestinations.map((dest, i) => (
              <div key={dest.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }}></div>
                <span className="text-sm font-medium">{dest.name} ({dest.value}%)</span>
              </div>
            ))}
          </div>
        </Card>

        {/* BOTTOM LEFT: Area Chart */}
        <Card padding="lg" className="lg:col-start-1">
          <h3 className="font-bold text-lg mb-4">Monthly Active Users Trend (6 mo)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyActiveUsers} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00796C" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00796C" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#00796C" strokeWidth={3} fillOpacity={1} fill="url(#colorUsers)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* BOTTOM RIGHT: Custom Bar List */}
        <Card padding="lg">
          <h3 className="font-bold text-lg mb-6">Top Custom Activities Booked</h3>
          <div className="flex flex-col gap-5">
            {topActivities.map((act, i) => (
              <div key={i} className="flex flex-col gap-2">
                <div className="flex justify-between items-center text-sm font-semibold">
                  <span>{act.name}</span>
                  <span className="text-primary">{act.booked.toLocaleString()} booked</span>
                </div>
                <ProgressBar value={act.booked} max={1500} color="primary" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AdminDashboardPage;
