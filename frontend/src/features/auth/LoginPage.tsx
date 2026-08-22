import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { GlobeHemisphereWestIcon, WarningCircleIcon } from '@phosphor-icons/react';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useAuthStore } from '@/stores/authStore';
import { authService } from '@/services/authService';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((state) => state.login);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await authService.login({ email, password });
      login(res);
      const redirectPath = (location.state as any)?.redirect || '/';
      navigate(redirectPath);
    } catch (err: any) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || 'Invalid email or password. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4">
      <Card className="w-full max-w-md" padding="lg">
        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          {/* GlobeTrotter Brand Logo & Title */}
          <div className="flex flex-col items-center gap-2 mb-2 text-center">
            <div className="p-3 bg-primary/10 text-primary rounded-2xl">
              <GlobeHemisphereWestIcon weight="duotone" size={44} />
            </div>
            <h1 className="text-2xl font-bold text-base-content">GlobeTrotter</h1>
          </div>

          {error && (
            <div className="alert alert-error text-xs rounded-xl py-2.5 shadow-xs">
              <WarningCircleIcon size={18} />
              <span>{error}</span>
            </div>
          )}

          <Input
            label="EMAIL ADDRESS"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div>
            <Input
              label="PASSWORD"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <div className="flex justify-end mt-1.5">
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full mt-2"
            isLoading={isLoading}
          >
            Log In
          </Button>

          <div className="text-center text-sm mt-1">
            <span className="text-base-content/60">Don't have an account? </span>
            <Link to="/signup" className="text-primary font-bold hover:underline">
              Sign up
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default LoginPage;
