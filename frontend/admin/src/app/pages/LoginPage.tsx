import { useState } from 'react';
import { Navigate } from 'react-router';
import { Droplets } from 'lucide-react';
import { toast } from 'sonner';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { loginAdmin } from '../../store/slices/authSlice';

export function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useAppDispatch();
  const { isAuthenticated, loading, user } = useAppSelector((s) => s.auth);

  if (isAuthenticated && user?.role === 'admin') return <Navigate to="/" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await dispatch(loginAdmin({ username, password }));
    if (loginAdmin.fulfilled.match(result)) toast.success('Welcome back!');
    else toast.error(result.payload as string);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FFF5EC] p-4">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FF6B35] text-white shadow-lg shadow-[#FF6B35]/25">
            <Droplets className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-bold text-[#1C0A00]">Rinse & Rise Admin</h1>
          <p className="mt-1 text-sm text-[#1C0A00]/55">Sign in to manage your laundry operations</p>
        </div>

        <form onSubmit={handleSubmit} className="admin-card space-y-4 p-6">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Username</label>
            <input className="input-field" value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium">Password</label>
            <input type="password" className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </div>
  );
}
