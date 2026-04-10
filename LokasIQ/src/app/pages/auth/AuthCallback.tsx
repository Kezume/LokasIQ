import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { MapPin, Loader2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'sonner';

/**
 * AuthCallback handles the redirect from Google OAuth.
 * Backend redirects to /auth/callback?token=xxx after successful Google login.
 */
const AuthCallback: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { loginWithToken } = useAuth();

  useEffect(() => {
    const token = searchParams.get('token');
    const error = searchParams.get('error');

    if (error) {
      toast.error('Login dengan Google gagal. Silakan coba lagi.');
      navigate('/login');
      return;
    }

    if (token) {
      loginWithToken(token).then(() => {
        toast.success('Login dengan Google berhasil! 🎉');
        navigate('/app');
      }).catch(() => {
        toast.error('Gagal memproses token. Silakan coba lagi.');
        navigate('/login');
      });
    } else {
      navigate('/login');
    }
  }, [searchParams, navigate, loginWithToken]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
        <MapPin className="w-6 h-6 text-white" />
      </div>
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span>Memproses login Google Anda...</span>
      </div>
    </div>
  );
};

export default AuthCallback;
