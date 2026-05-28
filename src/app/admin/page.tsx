import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, getCountFromServer, query, where, getDocs, limit, orderBy } from 'firebase/firestore';
import { FolderKanban, Award, BookOpenText, MessagesSquare, Pin, BarChart3, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Comment, Project } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    projects: 0,
    awards: 0,
    blogs: 0,
    comments: 0,
    pinnedComments: 0,
  });
  
  const [recentComments, setRecentComments] = useState<Comment[]>([]);
  const [recentProjects, setRecentProjects] = useState<Project[]>([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [projSnap, awSnap, blogSnap, comSnap, pinSnap] = await Promise.all([
          getCountFromServer(collection(db, 'projects')),
          getCountFromServer(collection(db, 'awards')),
          getCountFromServer(collection(db, 'blogs')),
          getCountFromServer(collection(db, 'comments')),
          getCountFromServer(query(collection(db, 'comments'), where('pinned', '==', true)))
        ]);

        setStats({
          projects: projSnap.data().count,
          awards: awSnap.data().count,
          blogs: blogSnap.data().count,
          comments: comSnap.data().count,
          pinnedComments: pinSnap.data().count,
        });

        const cQ = query(collection(db, 'comments'), orderBy('createdAt', 'desc'), limit(5));
        const cSnap = await getDocs(cQ);
        setRecentComments(cSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Comment[]);

        const pQ = query(collection(db, 'projects'), limit(5));
        const pSnap = await getDocs(pQ);
        setRecentProjects(pSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Project[]);
      } catch (err) {
        console.error(err);
      }
    }
    loadData();
  }, []);

  const chartData = [
    { name: 'Projects', value: stats.projects, color: '#22d3ee' },
    { name: 'Awards', value: stats.awards, color: '#f59e0b' },
    { name: 'Blogs', value: stats.blogs, color: '#34d399' },
    { name: 'Comments', value: stats.comments, color: '#a855f7' }
  ];

  return (
    <div className="grid gap-6">
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="p-5 rounded-3xl bg-white/5 border border-white/10 hover:border-cyan-400/30 transition-all">
          <div className="flex items-center gap-3 text-cyan-400 mb-3">
            <div className="w-8 h-8 rounded-full bg-cyan-400/10 flex items-center justify-center">
              <FolderKanban className="w-4 h-4" /> 
            </div>
            <span className="font-bold text-xs uppercase tracking-wider">Projects</span>
          </div>
          <div className="text-3xl font-heading font-black">{stats.projects}</div>
        </div>
        <div className="p-5 rounded-3xl bg-white/5 border border-white/10 hover:border-amber-400/30 transition-all">
          <div className="flex items-center gap-3 text-amber-400 mb-3">
             <div className="w-8 h-8 rounded-full bg-amber-400/10 flex items-center justify-center">
               <Award className="w-4 h-4" /> 
             </div>
            <span className="font-bold text-xs uppercase tracking-wider">Awards</span>
          </div>
          <div className="text-3xl font-heading font-black">{stats.awards}</div>
        </div>
        <div className="p-5 rounded-3xl bg-white/5 border border-white/10 hover:border-emerald-400/30 transition-all">
          <div className="flex items-center gap-3 text-emerald-400 mb-3">
             <div className="w-8 h-8 rounded-full bg-emerald-400/10 flex items-center justify-center">
               <BookOpenText className="w-4 h-4" /> 
             </div>
             <span className="font-bold text-xs uppercase tracking-wider">Posts</span>
          </div>
          <div className="text-3xl font-heading font-black">{stats.blogs}</div>
        </div>
        <div className="p-5 rounded-3xl bg-white/5 border border-white/10 hover:border-purple-400/30 transition-all">
          <div className="flex items-center gap-3 text-purple-400 mb-3">
             <div className="w-8 h-8 rounded-full bg-purple-400/10 flex items-center justify-center">
               <MessagesSquare className="w-4 h-4" /> 
             </div>
             <span className="font-bold text-xs uppercase tracking-wider">Comments</span>
          </div>
          <div className="text-3xl font-heading font-black">{stats.comments}</div>
        </div>
        <div className="p-5 rounded-3xl bg-white/5 border border-white/10 hover:border-orange-400/30 transition-all">
          <div className="flex items-center gap-3 text-orange-400 mb-3">
             <div className="w-8 h-8 rounded-full bg-orange-400/10 flex items-center justify-center">
                <Pin className="w-4 h-4" /> 
             </div>
             <span className="font-bold text-xs uppercase tracking-wider">Pinned</span>
          </div>
          <div className="text-3xl font-heading font-black">{stats.pinnedComments}</div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.5fr_1fr] gap-6 items-start">
        <div className="flex flex-col p-6 border border-white/10 rounded-3xl bg-white/5">
           <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                 <div className="w-10 h-10 rounded-full bg-cyan-400/10 flex items-center justify-center">
                    <BarChart3 className="w-5 h-5 text-cyan-400" />
                 </div>
                 <div>
                    <h2 className="font-heading font-bold text-xl">Content Overview</h2>
                    <p className="text-xs text-muted-foreground">Persentase data portofolio</p>
                 </div>
              </div>
           </div>
           
           <div className="h-[280px] w-full mt-4">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                 <XAxis dataKey="name" stroke="#8b98aa" fontSize={12} tickLine={false} axisLine={false} />
                 <YAxis stroke="#8b98aa" fontSize={12} tickLine={false} axisLine={false} />
                 <Tooltip 
                   cursor={{ fill: 'rgba(255,255,255,0.05)' }} 
                   contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '13px' }}
                 />
                 <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                 </Bar>
               </BarChart>
             </ResponsiveContainer>
           </div>
        </div>

        <div className="grid gap-6">
           <div className="flex flex-col p-6 border border-white/10 rounded-3xl bg-white/5">
             <div className="flex items-center justify-between mb-4">
               <h2 className="font-heading font-bold text-xl">Recent Comments</h2>
               <Link to="/admin/comments" className="text-xs font-bold text-cyan-400 hover:text-cyan-300">View All</Link>
             </div>
             <div className="grid gap-3">
                {recentComments.length === 0 ? <p className="text-sm text-slate-400">No comments yet.</p> : recentComments.map(c => {
                  const date = c.createdAt?.toDate ? c.createdAt.toDate() : new Date();
                  return (
                  <div key={c.id} className="p-3.5 border border-white/10 rounded-2xl bg-black/20 text-sm hover:border-white/20 transition-all">
                    <div className="font-bold text-white mb-1.5 flex items-center gap-2 justify-between">
                      <span className="truncate">{c.name}</span>
                      <div className="flex items-center gap-1.5 text-[#8b98aa] text-[10px] font-bold shrink-0">
                         <Clock className="w-3 h-3" /> {formatDistanceToNow(date, { addSuffix: true })}
                      </div>
                    </div>
                    <p className="text-slate-300 truncate text-[13px]">{c.message}</p>
                  </div>
                )})}
             </div>
           </div>

           <div className="flex flex-col p-6 border border-white/10 rounded-3xl bg-white/5">
             <div className="flex items-center justify-between mb-4">
               <h2 className="font-heading font-bold text-xl">Recent Projects</h2>
               <Link to="/admin/projects" className="text-xs font-bold text-cyan-400 hover:text-cyan-300">View All</Link>
             </div>
             <div className="grid gap-3">
                {recentProjects.length === 0 ? <p className="text-sm text-slate-400">No projects yet.</p> : recentProjects.map(p => (
                  <div key={p.id} className="p-3.5 border border-white/10 rounded-2xl bg-black/20 text-sm hover:border-white/20 transition-all">
                    <div className="font-bold text-white mb-1 truncate">{p.title}</div>
                    <p className="text-slate-400 text-xs truncate max-w-[280px]">{p.shortDescription}</p>
                  </div>
                ))}
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}
