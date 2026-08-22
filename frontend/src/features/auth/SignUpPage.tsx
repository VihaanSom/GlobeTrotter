import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GlobeHemisphereWestIcon, TrashIcon, CameraIcon, SparkleIcon } from '@phosphor-icons/react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';
import Card from '@/components/ui/Card';
import { useAuthStore } from '@/stores/authStore';
import { authService } from '@/services/authService';
import { useToastStore } from '@/stores/toastStore';
import { useLoadingStore } from '@/stores/loadingStore';
import { getErrorMessage } from '@/services/apiClient';

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=200&auto=format&fit=crop',
];

const SignUpPage: React.FC = () => {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const { success, error: toastError } = useToastStore();
  const { showLoader, hideLoader } = useLoadingStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toastError('Image size must be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectPreset = (url: string) => {
    setAvatarPreview(url);
  };

  const handleRemoveAvatar = () => {
    setAvatarPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    const fName = firstName.trim();
    const lName = lastName.trim();
    const userEmail = email.trim();

    if (!fName || !lName) {
      toastError('First name and last name are required');
      return;
    }
    if (fName.length > 50 || lName.length > 50) {
      toastError('First and last names must be 50 characters or fewer');
      return;
    }
    if (!userEmail) {
      toastError('Email address is required');
      return;
    }
    if (password.length < 8) {
      toastError('Password must be at least 8 characters long');
      return;
    }
    if (password !== confirmPassword) {
      toastError('Passwords do not match');
      return;
    }

    setIsLoading(true);
    showLoader('Creating your GlobeTrotter account...');

    try {
      const authData = await authService.signup({
        firstName: fName,
        lastName: lName,
        email: userEmail,
        password,
        avatarUrl: avatarPreview || null,
      });

      login(authData);
      success(`Welcome to GlobeTrotter, ${authData.user.firstName}! Your account is ready.`);
      navigate('/', { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err);
      toastError(msg);
      setIsLoading(false);
      hideLoader();
    }
  };

  return (
    <div className="flex-1 flex items-center justify-center p-4 py-8">
      <Card className="w-full max-w-xl shadow-xl border border-base-200/80 bg-base-100/90 backdrop-blur-sm" padding="lg">
        {/* Brand Header */}
        <div className="flex flex-col items-center gap-2 mb-6 text-center">
          <div className="p-3 bg-primary/10 text-primary rounded-2xl ring-4 ring-primary/5 transition-transform hover:scale-105 duration-200">
            <GlobeHemisphereWestIcon weight="duotone" size={40} />
          </div>
          <h1 className="text-2xl font-black text-base-content tracking-tight">Create Your Account</h1>
          <p className="text-xs text-base-content/60 max-w-sm">
            Sign up to plan seamless multi-city trips, estimate budgets, and collaborate with travelers worldwide.
          </p>

          {/* Profile Picture Picker */}
          <div className="mt-4 flex flex-col items-center gap-3">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
              <Avatar
                src={avatarPreview}
                alt="Profile Preview"
                size="xl"
                className="ring-4 ring-primary/20 transition-all group-hover:opacity-90"
              />
              <div className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <CameraIcon size={24} className="text-white" weight="bold" />
              </div>
            </div>

            <div className="flex items-center gap-2">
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

            {/* Quick Preset Selector */}
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[10px] text-base-content/40 font-medium flex items-center gap-1">
                <SparkleIcon size={12} /> Presets:
              </span>
              {PRESET_AVATARS.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectPreset(url)}
                  className={`w-6 h-6 rounded-full overflow-hidden border-2 transition-transform hover:scale-110 ${
                    avatarPreview === url ? 'border-primary ring-2 ring-primary/30 scale-110' : 'border-transparent'
                  }`}
                >
                  <img src={url} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <form onSubmit={handleSignUp} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="FIRST NAME"
              placeholder="e.g. John"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value.trimStart())}
              required
            />
            <Input
              label="LAST NAME"
              placeholder="e.g. Doe"
              value={lastName}
              onChange={(e) => setLastName(e.target.value.trimStart())}
              required
            />
          </div>

          <Input
            label="EMAIL ADDRESS"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value.trimStart())}
            required
            autoComplete="email"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="PASSWORD"
              type="password"
              placeholder="Min. 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value.trimStart())}
              required
              autoComplete="new-password"
            />
            <Input
              label="CONFIRM PASSWORD"
              type="password"
              placeholder="Re-enter password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value.trimStart())}
              required
              autoComplete="new-password"
            />
          </div>

          <div className="mt-2 flex flex-col items-center gap-4">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full shadow-md shadow-primary/20"
              isLoading={isLoading}
            >
              Sign Up & Get Started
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
