import { useState } from 'react';
import { auth } from '@/lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigate, Navigate } from 'react-router-dom';
import { toast } from 'sonner';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  if (auth.currentUser) {
    return <Navigate to="/admin" />;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      // Wait a moment for auth state to propagate just in case
      setTimeout(() => navigate('/admin'), 500);
    } catch (err: any) {
      toast.error(err.message || 'Login failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid flex-col items-center justify-center bg-[#050507]">
       <div className="glass p-8 rounded-3xl w-full max-w-sm">
         <h1 className="font-heading text-2xl font-bold mb-6 text-center text-cyan-400">Admin Login</h1>
         <form onSubmit={handleLogin} className="flex flex-col gap-4">
           <div>
             <label className="text-xs font-bold text-slate-300">Email</label>
             <input type="email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full h-11 px-3 mt-1 rounded-xl bg-white/5 border border-white/10 outline-none focus:border-cyan-400/50" required />
           </div>
           <div>
             <label className="text-xs font-bold text-slate-300">Password</label>
             <input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full h-11 px-3 mt-1 rounded-xl bg-white/5 border border-white/10 outline-none focus:border-cyan-400/50" required />
           </div>
           <button disabled={loading} className="w-full h-11 mt-4 rounded-full accent-gradient-bg text-[#02130d] font-bold shadow-[0_16px_40px_rgba(45,212,191,0.22)]">
             {loading ? 'Authenticating...' : 'Login'}
           </button>
         </form>
       </div>
    </div>
  )
}
