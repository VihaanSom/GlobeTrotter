import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GlobeHemisphereWestIcon, TrashIcon } from '@phosphor-icons/react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';
import Card from '@/components/ui/Card';
import { useAuthStore } from '@/stores/authStore';
import { Role } from '@/types/models';

import { authService } from '@/services/authService';

const SignUpPage = () => {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveAvatar = () => {
    setAvatarPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!firstName.trim() || !lastName.trim()) {
      setError('First name and last name are required');
      return;
    }
    if (!email.trim()) {
      setError('Email address is required');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      const res = await authService.signup({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim().toLowerCase(),
        password,
        avatarUrl: avatarPreview || undefined,
      });
      login(res);
      navigate('/');
    } catch (err: any) {
      console.error('Signup error:', err);
      setError(err.response?.data?.message || 'Failed to create account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4 py-8">
      <Card className="w-full max-w-xl" padding="lg">
        {/* Brand Header */}
        <div className="flex flex-col items-center gap-2 mb-6 text-center">
          <div className="p-3 bg-primary/10 text-primary rounded-2xl">
            <GlobeHemisphereWestIcon weight="duotone" size={40} />
          </div>
          <h1 className="text-2xl font-bold text-base-content">Create Your Account</h1>
          <p className="text-xs text-base-content/60">
            Sign up to start planning, sharing, and exploring itineraries
          </p>

          {/* Profile Picture Picker */}
          <div className="mt-4 flex flex-col items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            <Avatar
              src={avatarPreview}
              alt="Profile Picture"
              size="xl"
              showUploadOverlay
              onUpload={handleAvatarClick}
            />
            <div className="flex items-center gap-2 mt-1">
              <button
                type="button"
                onClick={handleAvatarClick}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                {avatarPreview ? 'Change Photo' : 'Upload Photo'}
              </button>
              {avatarPreview && (
                <>
                  <span className="text-base-content/30">•</span>
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    className="text-xs font-semibold text-error hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <TrashIcon size={12} /> Remove
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {error && (
          <div className="alert alert-error text-white text-sm mb-4 rounded-xl py-2.5">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSignUp} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="FIRST NAME"
              placeholder="e.g. John"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
            />
            <Input
              label="LAST NAME"
              placeholder="e.g. Doe"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
            />
          </div>

          <Input
            label="EMAIL ADDRESS"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="PASSWORD"
              type="password"
              placeholder="Min. 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Input
              label="CONFIRM PASSWORD"
              type="password"
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <div className="mt-4 flex flex-col items-center gap-4">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={isLoading}
            >
              Sign Up
            </Button>
            <div className="text-sm">
              <span className="text-base-content/60">Already have an account? </span>
              <Link to="/login" className="text-primary font-bold hover:underline">
                Log in
              </Link>
            </div>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default SignUpPage;
