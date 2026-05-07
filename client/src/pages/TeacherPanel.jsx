import { useState, useEffect } from 'react';
import api from '../api/client';
import { Users, BookOpen, PlusCircle, Send, TrendingUp, CheckCircle2, BarChart3, Upload } from 'lucide-react';

export default function TeacherPanel() {
  const [students, setStudents] = useState([]);
  const [resources, setResources] = useState([]);
  const [showUpload, setShowUpload] = useState(false);
  const [showAnnouncement, setShowAnnouncement] = useState(false);
  
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState('NOTES');
  const [category, setCategory] = useState('Mathematics');
  const [file, setFile] = useState(null);
  
  const [announcementForm, setAnnouncementForm] = useState({ title: '', content: '' });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [studentsRes, resourcesRes] = await Promise.all([
        api.get('/analytics/students'),
        api.get('/resources'),
      ]);
      setStudents(studentsRes.data);
      setResources(resourcesRes.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const uploadResource = async (e) => {
    e.preventDefault();
    setUploading(true);
    
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('type', type);
    formData.append('category', category);
    
    if (file && type !== 'VIDEO') {
      formData.append('file', file);
    }

    try {
      await api.post('/resources', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setShowUpload(false);
      setTitle(''); setDescription(''); setType('NOTES'); setCategory('Mathematics'); setFile(null);
      loadData();
    } catch (err) { 
      console.error(err); 
      alert('Failed to upload resource');
    } finally {
      setUploading(false);
    }
  };

  const sendAnnouncement = async (e) => {
    e.preventDefault();
    try {
      await api.post('/announcements', announcementForm);
      setShowAnnouncement(false);
      setAnnouncementForm({ title: '', content: '' });
    } catch (err) { console.error(err); }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-3 border-primary-200 border-t-primary-600 rounded-full animate-spin" /></div>;
  }

  const totalCompletions = students.reduce((a, s) => a + s.resourceProgress.filter(p => p.completed).length, 0);

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Teacher Panel</h1>
          <p className="text-slate-500 text-sm mt-1">Manage resources and track students</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowUpload(true)} className="px-4 py-2.5 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 transition flex items-center gap-2">
            <PlusCircle className="w-4 h-4" /> Add Resource
          </button>
          <button onClick={() => setShowAnnouncement(true)} className="px-4 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-xl hover:bg-emerald-700 transition flex items-center gap-2">
            <Send className="w-4 h-4" /> Announce
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard icon={Users} label="Students" value={students.length} color="bg-blue-50 text-blue-600" />
        <StatCard icon={BookOpen} label="Resources" value={resources.length} color="bg-purple-50 text-purple-600" />
        <StatCard icon={BarChart3} label="Completions" value={totalCompletions} color="bg-emerald-50 text-emerald-600" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary-500" /> Student Performance
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50">
                <th className="text-left px-4 py-3 text-slate-500 font-medium">Student</th>
                <th className="text-left px-4 py-3 text-slate-500 font-medium">Email</th>
                <th className="text-center px-4 py-3 text-slate-500 font-medium">Started</th>
                <th className="text-center px-4 py-3 text-slate-500 font-medium">Completed</th>
                <th className="text-center px-4 py-3 text-slate-500 font-medium">AI Chats</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-700">{s.name}</td>
                  <td className="px-4 py-3 text-slate-400">{s.email}</td>
                  <td className="px-4 py-3 text-center">{s.resourceProgress.length}</td>
                  <td className="px-4 py-3 text-center">
                    <span className="inline-flex items-center gap-1 text-emerald-600">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {s.resourceProgress.filter((p) => p.completed).length}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-slate-500">{s._count.conversations}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showUpload && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4" onClick={() => setShowUpload(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Add Resource</h3>
            <form onSubmit={uploadResource} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1.5">Title</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1.5">Description</label>
                <input type="text" value={description} onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1.5">Type</label>
                  <select value={type} onChange={(e) => setType(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm">
                    <option value="NOTES">Notes</option>
                    <option value="VIDEO">Video</option>
                    <option value="QUIZ">Quiz</option>
                    <option value="PDF">PDF</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1.5">Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm">
                    <option>Mathematics</option><option>Science</option><option>English</option>
                    <option>Social Studies</option><option>General Knowledge</option>
                  </select>
                </div>
              </div>
              
              {type !== 'VIDEO' && (
                <div>
                  <label className="block text-sm font-medium text-slate-600 mb-1.5">Upload File</label>
                  <div className="relative border-2 border-dashed border-slate-200 rounded-xl p-4 text-center hover:bg-slate-50 transition">
                    <input 
                      type="file" 
                      onChange={(e) => setFile(e.target.files[0])}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      required
                    />
                    <div className="flex flex-col items-center gap-1 text-slate-500">
                      <Upload className="w-5 h-5 mb-1" />
                      <span className="text-sm font-medium">{file ? file.name : 'Click to select a file'}</span>
                    </div>
                  </div>
                </div>
              )}

              <button type="submit" disabled={uploading} className="w-full py-2.5 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 transition disabled:opacity-50">
                {uploading ? 'Uploading...' : 'Upload Resource'}
              </button>
            </form>
          </div>
        </div>
      )}

      {showAnnouncement && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4" onClick={() => setShowAnnouncement(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md p-6 animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Send Announcement</h3>
            <form onSubmit={sendAnnouncement} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1.5">Title</label>
                <input type="text" value={announcementForm.title} onChange={(e) => setAnnouncementForm({ ...announcementForm, title: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-primary-500 outline-none" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-600 mb-1.5">Content</label>
                <textarea value={announcementForm.content} onChange={(e) => setAnnouncementForm({ ...announcementForm, content: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-200 rounded-xl text-sm h-24 resize-none" required />
              </div>
              <button type="submit" className="w-full py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-xl hover:bg-emerald-700 transition">Send Announcement</button>
            </form>
          </div>
        </div>
      )}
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
