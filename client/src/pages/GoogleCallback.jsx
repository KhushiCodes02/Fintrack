import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function GoogleCallback() {
  const { googleLogin } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    const handleCallback = async () => {
      const hash = window.location.hash.substring(1);
      const params = new URLSearchParams(hash);
      const accessToken = params.get('access_token');
      if (!accessToken) {
        setError('Google authentication failed');
        return;
      }
      try {
        const res = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        const profile = await res.json();
        await googleLogin({
          email: profile.email,
          name: profile.name,
          googleId: profile.id,
          avatar: profile.picture,
        });
        navigate('/dashboard');
      } catch {
        setError('Failed to authenticate with Google');
      }
    };
    handleCallback();
  }, [googleLogin, navigate]);

  if (error) return <div className="min-h-screen flex items-center justify-center text-red-500">{error}</div>;
  return <LoadingSpinner size="lg" message="Authenticating with Google..." />;
}
