import { useState, useEffect } from 'react';
import api from '../api/client';
import { useAuthStore } from '../store/store';
import {
  BookOpen, Filter, Search, CheckCircle2, Download,
  FileText, Video, HelpCircle, File, ExternalLink, PlayCircle
} from 'lucide-react';

export default function Resources() {
  const { user } = useAuthStore();
  const [resources, setResources] = useState([]);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadResources();
  }, [filter]);

  const loadResources = async () => {
    try {
      const params = {};
      if (filter) params.type = filter;
      const { data } = await api.get('/resources', { params });
      setResources(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateProgress = async (resourceId, progressVal, completed = false) => {
    try {
      await api.put(`/resources/${resourceId}/progress`, {
        progress: progressVal,
        completed,
        downloaded: true,
      });
      loadResources();
    } catch (err) {
      console.error(err);
    }
  };

  const handleResourceClick = (resource) => {
    // Mark as started/progressed when clicked
    const currentProgress = resource.progress?.[0]?.progress || 0;
    if (currentProgress < 100) {
      updateProgress(resource.id, Math.min(currentProgress + 25, 100), currentProgress + 25 >= 100);
    }

    if (resource.type === 'VIDEO') {
      const concept = window.prompt("What specific concept in this video do you want to search for? (e.g. 'Photosynthesis', 'Fractions')", resource.category);
      if (concept) {
        window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(concept + ' educational video')}`, '_blank');
      }
    } else {
      // For PDF, NOTES, etc., try to open the file URL
      if (resource.fileUrl && resource.fileUrl !== '/placeholder') {
        // Build absolute URL if it's a local upload
        const url = resource.fileUrl.startsWith('/uploads') 
          ? `http://localhost:3001${resource.fileUrl}` 
          : resource.fileUrl;
        window.open(url, '_blank');
      } else {
        alert("This resource doesn't have an attached file yet.");
      }
    }
  };

  const filtered = resources.filter((r) =>
    r.title.toLowerCase().includes(search.toLowerCase())
  );

  const typeIcons = {
    VIDEO: Video,
    NOTES: FileText,
    QUIZ: HelpCircle,
    PDF: File,
  };

  const typeColors = {
    VIDEO: 'from-red-500 to-rose-600',
    NOTES: 'from-blue-500 to-indigo-600',
    QUIZ: 'from-purple-500 to-violet-600',
    PDF: 'from-amber-500 to-orange-600',
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Resources</h1>
          <p className="text-slate-500 text-sm mt-1">
            Browse and track your learning materials
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search resources..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
          />
        </div>
        <div className="flex gap-2">
          {['', 'VIDEO', 'NOTES', 'QUIZ', 'PDF'].map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-3 py-2 rounded-xl text-xs font-medium transition ${
                filter === t
                  ? 'bg-primary-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t || 'All'}
            </button>
          ))}
        </div>
      </div>

      {/* Resource Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-slate-400">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No resources found</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((resource) => {
            const Icon = typeIcons[resource.type] || File;
            const gradient = typeColors[resource.type] || 'from-slate-500 to-slate-600';
            const userProgress = resource.progress?.[0];

            return (
              <div
                key={resource.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition-shadow animate-fade-in flex flex-col"
              >
                {/* Color header */}
                <div className={`h-24 bg-gradient-to-br ${gradient} p-4 flex items-end relative`}>
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col">
                  <span className="text-xs font-medium text-slate-400">{resource.category}</span>
                  <h3 className="text-sm font-semibold text-slate-800 mt-1 line-clamp-2">
                    {resource.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2 flex-1">
                    {resource.description}
                  </p>

                  {/* Progress bar */}
                  {userProgress && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-500">Progress</span>
                        <span className="font-medium text-slate-600">{userProgress.progress}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5">
                        <div
                          className={`h-1.5 rounded-full transition-all ${
                            userProgress.completed ? 'bg-emerald-500' : 'bg-primary-500'
                          }`}
                          style={{ width: `${userProgress.progress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center gap-2 mt-4">
                    <button
                      onClick={() => handleResourceClick(resource)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-primary-50 text-primary-600 text-xs font-medium rounded-xl hover:bg-primary-100 transition"
                    >
                      {resource.type === 'VIDEO' ? <PlayCircle className="w-4 h-4"/> : <ExternalLink className="w-4 h-4"/>}
                      {resource.type === 'VIDEO' ? 'Watch Video' : 'Open Resource'}
                    </button>
                    {!userProgress?.completed && (
                      <button
                        onClick={() => updateProgress(resource.id, 100, true)}
                        className="p-2 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition"
                        title="Mark complete"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <p className="text-xs text-slate-300 mt-3">
                    By {resource.uploader?.name}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
