import { useState, useEffect } from 'react';
import { useAuthStore, useUIStore } from '../store/store';
import api from '../api/client';
import {
  BookOpen, Bot, TrendingUp, Award, Clock, CheckCircle2,
  ChevronRight, Sparkles, Bell
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuthStore();
  const { lowBandwidth } = useUIStore();
  const [progress, setProgress] = useState([]);
  const [resources, setResources] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [progressRes, resourcesRes, announcementsRes] = await Promise.all([
        api.get('/resources/my-progress'),
        api.get('/resources'),
        api.get('/announcements'),
      ]);
      setProgress(progressRes.data);
      setResources(resourcesRes.data);
      setAnnouncements(announcementsRes.data);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const completedCount = progress.filter((p) => p.completed).length;
  const avgProgress = progress.length
    ? Math.round(progress.reduce((a, p) => a + p.progress, 0) / progress.length)
    : 0;

  // Recommendations: resources the user hasn't started yet
  const startedIds = new Set(progress.map((p) => p.resourceId));
  const recommended = resources.filter((r) => !startedIds.has(r.id)).slice(0, 4);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          {greeting()}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-slate-500 text-sm mt-1">Here's your learning overview</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          icon={BookOpen}
          label="Resources"
          value={resources.length}
          color="bg-blue-50 text-blue-600"
        />
        <StatCard
          icon={TrendingUp}
          label="Avg Progress"
          value={`${avgProgress}%`}
          color="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          icon={CheckCircle2}
          label="Completed"
          value={completedCount}
          color="bg-purple-50 text-purple-600"
        />
        <StatCard
          icon={Award}
          label="In Progress"
          value={progress.filter((p) => !p.completed && p.progress > 0).length}
          color="bg-amber-50 text-amber-600"
        />
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Progress Tracker */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary-500" />
              Learning Progress
            </h2>
            <Link to="/resources" className="text-sm text-primary-600 hover:underline flex items-center gap-1">
              View all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {progress.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <BookOpen className="w-10 h-10 mx-auto mb-2 opacity-50" />
              <p>No progress yet. Start learning!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {progress.slice(0, 5).map((p) => (
                <div key={p.id} className="animate-slide-in">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <TypeBadge type={p.resource.type} />
                      <span className="text-sm font-medium text-slate-700 truncate">
                        {p.resource.title}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-slate-500 ml-2 flex-shrink-0">
                      {p.progress}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        p.completed
                          ? 'bg-emerald-500'
                          : p.progress > 60
                          ? 'bg-primary-500'
                          : 'bg-amber-400'
                      }`}
                      style={{ width: `${p.progress}%` }}
                    />
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Clock className="w-3 h-3 text-slate-300" />
                    <span className="text-xs text-slate-400">
                      {new Date(p.lastAccessed).toLocaleDateString()}
                    </span>
                    {p.completed && (
                      <span className="text-xs text-emerald-500 font-medium flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Completed
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Announcements */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2 mb-4">
            <Bell className="w-5 h-5 text-amber-500" />
            Announcements
          </h2>
          {announcements.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">No announcements</p>
          ) : (
            <div className="space-y-3">
              {announcements.slice(0, 4).map((a) => (
                <div key={a.id} className="p-3 bg-slate-50 rounded-xl animate-slide-in">
                  <p className="text-sm font-medium text-slate-700">{a.title}</p>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{a.content}</p>
                  <p className="text-xs text-slate-300 mt-1.5">
                    {a.author?.name} · {new Date(a.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recommended Resources */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2 mb-4">
          <Sparkles className="w-5 h-5 text-amber-500" />
          Recommended for You
        </h2>
        {recommended.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-4">
            You've started all available resources! Great job! 🎉
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recommended.map((r) => (
              <Link
                to="/resources"
                key={r.id}
                className="p-4 bg-slate-50 rounded-xl hover:bg-primary-50 hover:border-primary-200 border border-transparent transition-all group"
              >
                <TypeBadge type={r.type} />
                <h3 className="text-sm font-semibold text-slate-700 mt-2 group-hover:text-primary-700 line-clamp-2">
                  {r.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{r.description}</p>
                <p className="text-xs text-slate-300 mt-2">{r.category}</p>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* AI Assistant Quick Access */}
      <Link
        to="/ai-assistant"
        className="block p-6 bg-gradient-to-r from-primary-600 to-indigo-600 rounded-2xl text-white hover:from-primary-700 hover:to-indigo-700 transition-all group"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
            <Bot className="w-7 h-7" />
          </div>
          <div>
            <h3 className="font-semibold text-lg">AI Study Assistant</h3>
            <p className="text-primary-100 text-sm">
              Ask questions, get explanations, and learn with AI help
            </p>
          </div>
          <ChevronRight className="w-5 h-5 ml-auto group-hover:translate-x-1 transition-transform" />
        </div>
      </Link>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-2xl font-bold text-slate-800">{value}</p>
      <p className="text-xs text-slate-400 mt-0.5">{label}</p>
    </div>
  );
}

function TypeBadge({ type }) {
  const colors = {
    VIDEO: 'bg-red-100 text-red-600',
    NOTES: 'bg-blue-100 text-blue-600',
    QUIZ: 'bg-purple-100 text-purple-600',
    PDF: 'bg-amber-100 text-amber-600',
  };
  return (
    <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-medium ${colors[type] || 'bg-slate-100 text-slate-600'}`}>
      {type}
    </span>
  );
}
