import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';
import { useAuthStore } from '@/stores/authStore';
import { mockCurrentUser } from '@/mock/users';

const LoginPage = () => {
  const navigate = useNavigate();
  const login = useAuthStore(state => state.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Mock login delay
    setTimeout(() => {
      login({
        user: mockCurrentUser,
        accessToken: 'mock-token',
        refreshToken: 'mock-refresh',
      });
      navigate('/');
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200 p-4">
      <Card className="w-full max-w-sm" padding="lg">
        <form onSubmit={handleLogin} className="flex flex-col gap-6">
          <div className="flex justify-center mb-2">
            <Avatar alt="Login" size="xl" />
          </div>
          
          <Input 
            label="EMAIL ADDRESS" 
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required 
          />
          
          <Input 
            label="PASSWORD" 
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required 
          />
          
          <Button 
            type="submit" 
            variant="primary" 
            size="lg" 
            className="w-full mt-2"
            isLoading={isLoading}
          >
            LOG IN →
          </Button>

          <div className="text-center text-sm">
            <span className="text-base-content/60">Don't have an account? </span>
            <Link to="/register" className="text-primary font-bold hover:underline">
              Sign up
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default LoginPage;
