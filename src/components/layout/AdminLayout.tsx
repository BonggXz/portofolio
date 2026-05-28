import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { auth } from '@/lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { Loader2, LayoutDashboard, Layers, FolderKanban, Award, BookOpenText, MessagesSquare, Settings, LogOut, Menu, X, Rocket } from 'lucide-react';
import { Toaster } from '@/components/ui/sonner';
import { cn } from '@/lib/utils';

export default function AdminLayout() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  if (loading) {
    return <div className="min-h-screen grid place-items-center bg-[#050507] text-white"><Loader2 className="w-8 h-8 animate-spin text-cyan-400" /></div>;
  }

  if (!user) {
    return <Navigate to="/admin/login" />;
  }

  const links = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/tech-stack', label: 'Tech Stack', icon: Layers },
    { href: '/admin/projects', label: 'Projects', icon: FolderKanban },
    { href: '/admin/awards', label: 'Awards', icon: Award },
    { href: '/admin/blog', label: 'Blog', icon: BookOpenText },
    { href: '/admin/comments', label: 'Comments', icon: MessagesSquare },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#050507] text-foreground flex max-md:flex-col">
      {/* Mobile Header */}
      <header className="md:hidden h-16 border-b border-border bg-[#09090b] flex items-center px-4 sticky top-0 z-50">
         <h1 className="font-heading font-extrabold text-cyan-400 text-lg">Admin Panel</h1>
         <button onClick={() => setMenuOpen(!menuOpen)} className="ml-auto w-10 h-10 grid place-items-center bg-white/5 rounded-xl border border-border">
           {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
         </button>
      </header>

      {/* Sidebar */}
      <aside className={cn(
        "w-64 flex flex-col border-r border-border bg-[#09090b] transition-all max-md:fixed max-md:top-16 max-md:bottom-0 max-md:left-0 z-40",
        menuOpen ? "max-md:translate-x-0" : "max-md:-translate-x-full"
      )}>
        <div className="h-16 flex items-center px-6 border-b border-border max-md:hidden">
           <h1 className="font-heading font-extrabold text-cyan-400 text-xl flex items-center gap-2">
              <Rocket className="w-5 h-5 text-emerald-400" /> Admin Panel
           </h1>
        </div>
        <nav className="flex-1 p-4 grid gap-1 overflow-auto">
          {links.map(link => {
            const Icon = link.icon;
            const isActive = location.pathname === link.href;
            return (
              <Link 
                key={link.href} 
                to={link.href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-all",
                  isActive ? "bg-cyan-400/10 text-cyan-400 border border-cyan-400/20" : "text-muted-foreground border border-transparent hover:bg-white/5 hover:text-foreground"
                )}
              >
                <Icon className="w-4 h-4" /> {link.label}
              </Link>
            )
          })}
        </nav>
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 px-3 py-2 text-xs font-bold text-muted-foreground break-all mb-2">
            {user.email}
          </div>
          <button 
             onClick={() => signOut(auth)}
             className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-danger border border-transparent hover:bg-danger/10 hover:border-danger/20 transition-all"
          >
             <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-8 overflow-auto max-h-screen">
        <Outlet />
      </main>
      <Toaster />
    </div>
  );
}
