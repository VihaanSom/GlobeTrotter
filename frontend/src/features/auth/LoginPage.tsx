import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { GlobeHemisphereWestIcon, EyeIcon, EyeSlashIcon } from '@phosphor-icons/react';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useAuthStore } from '@/stores/authStore';
import { authService } from '@/services/authService';
import { useToastStore } from '@/stores/toastStore';
import { useLoadingStore } from '@/stores/loadingStore';
import { getErrorMessage } from '@/services/apiClient';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((state) => state.login);
  const { success, error: toastError } = useToastStore();
  const { showLoader, hideLoader } = useLoadingStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const redirectPath = (location.state as { from?: { pathname?: string } })?.from?.pathname || '/';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      toastError('Please provide both email and password');
      return;
    }

    setIsLoading(true);
    showLoader('Signing in to GlobeTrotter...');

    try {
      const authData = await authService.login({ email: cleanEmail, password });
      login(authData);
      success(`Welcome back, ${authData.user.firstName}!`);
      navigate(redirectPath, { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err);
      toastError(msg);
      setIsLoading(false);
      hideLoader();
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4 py-8">
      <Card className="w-full max-w-md shadow-xl border border-base-200/80 bg-base-100/95" padding="lg">
        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          {/* GlobeTrotter Brand Logo & Title */}
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="p-3 bg-primary/10 text-primary rounded-2xl ring-4 ring-primary/5 transition-transform hover:scale-105 duration-200">
              <GlobeHemisphereWestIcon weight="duotone" size={44} />
            </div>
            <h1 className="text-2xl font-black text-base-content tracking-tight">GlobeTrotter</h1>
            <p className="text-xs text-base-content/60 max-w-xs">
              Welcome back! Please enter your credentials to access your trips and personalized itineraries.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <Input
                label="EMAIL ADDRESS"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value.trimStart())}
                required
                autoComplete="email"
              />
            </div>

            <div>
              <div className="relative">
                <Input
                  label="PASSWORD"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value.trimStart())}
                  required
                  autoComplete="current-password"
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-base-content/40 hover:text-base-content transition-colors cursor-pointer"
                      tabIndex={-1}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeSlashIcon size={18} /> : <EyeIcon size={18} />}
                    </button>
                  }
                />
              </div>
              <div className="flex justify-end mt-1.5">
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full mt-2 shadow-md shadow-primary/20"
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
