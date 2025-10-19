import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { LogOut, UserPlus, FileText, Users } from 'lucide-react';
import CreateAccountForm from './CreateAccountForm';
import ConsultationForm from './ConsultationForm';
import UserManagement from './UserManagement';

type View = 'overview' | 'create-account' | 'consultation' | 'manage-users';

interface Stats {
  totalChildren: number;
  totalParents: number;
  recentConsultations: number;
}

export default function AdminDashboard() {
  const [view, setView] = useState<View>('overview');
  const [stats, setStats] = useState<Stats>({
    totalChildren: 0,
    totalParents: 0,
    recentConsultations: 0,
  });
  const { signOut } = useAuth();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const [childrenRes, parentsRes, consultations6Plus, consultations0to5] = await Promise.all([
      supabase.from('children').select('id', { count: 'exact', head: true }),
      supabase.from('user_profiles').select('id', { count: 'exact', head: true }).eq('role', 'parent'),
      supabase.from('health_records_6_plus').select('id', { count: 'exact', head: true }),
      supabase.from('health_records_0_to_5').select('id', { count: 'exact', head: true }),
    ]);

    setStats({
      totalChildren: childrenRes.count || 0,
      totalParents: parentsRes.count || 0,
      recentConsultations: (consultations6Plus.count || 0) + (consultations0to5.count || 0),
    });
  };

  const handleLogout = async () => {
    await signOut();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Users className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-800">Admin Portal</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex space-x-6">
          <aside className="w-64 bg-white rounded-xl shadow-sm p-4 h-fit">
            <nav className="space-y-2">
              <button
                onClick={() => setView('overview')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  view === 'overview'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Users className="w-5 h-5" />
                <span className="font-medium">Overview</span>
              </button>
              <button
                onClick={() => setView('create-account')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  view === 'create-account'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <UserPlus className="w-5 h-5" />
                <span className="font-medium">Create Account</span>
              </button>
              <button
                onClick={() => setView('consultation')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  view === 'consultation'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <FileText className="w-5 h-5" />
                <span className="font-medium">Add Consultation</span>
              </button>
              <button
                onClick={() => setView('manage-users')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                  view === 'manage-users'
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Users className="w-5 h-5" />
                <span className="font-medium">Manage Users</span>
              </button>
            </nav>
          </aside>

          <main className="flex-1">
            {view === 'overview' && (
              <div>
                <h1 className="text-3xl font-bold text-gray-800 mb-8">Dashboard Overview</h1>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Total Children</p>
                        <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalChildren}</p>
                      </div>
                      <div className="bg-blue-100 p-3 rounded-lg">
                        <Users className="w-8 h-8 text-blue-600" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Total Parents</p>
                        <p className="text-3xl font-bold text-gray-800 mt-2">{stats.totalParents}</p>
                      </div>
                      <div className="bg-green-100 p-3 rounded-lg">
                        <UserPlus className="w-8 h-8 text-green-600" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Total Consultations</p>
                        <p className="text-3xl font-bold text-gray-800 mt-2">{stats.recentConsultations}</p>
                      </div>
                      <div className="bg-cyan-100 p-3 rounded-lg">
                        <FileText className="w-8 h-8 text-cyan-600" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {view === 'create-account' && (
              <CreateAccountForm onSuccess={() => {
                fetchStats();
                setView('overview');
              }} />
            )}

            {view === 'consultation' && (
              <ConsultationForm onSuccess={() => {
                fetchStats();
                setView('overview');
              }} />
            )}

            {view === 'manage-users' && (
              <UserManagement onUpdate={fetchStats} />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
