import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  GlobeHemisphereWestIcon, 
  EnvelopeSimpleIcon, 
  KeyIcon, 
  LockIcon, 
  CheckCircleIcon,
  ArrowClockwiseIcon 
} from '@phosphor-icons/react';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

type Step = 'email' | 'otp' | 'reset' | 'completed';

interface ToastInfo {
  type: 'info' | 'success' | 'error';
  message: string;
}

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [countdown, setCountdown] = useState(5);
  const [toast, setToast] = useState<ToastInfo | null>(null);
  const countdownIntervalRef = useRef<number | null>(null);

  const showToast = (message: string, type: 'info' | 'success' | 'error' = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Step 1: Send OTP
  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setStep('otp');
      showToast(`Verification code sent to ${email}`, 'info');
    }, 800);
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.length < 4) {
      showToast('Please enter a valid OTP code', 'error');
      return;
    }
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setStep('reset');
      showToast('OTP verified successfully!', 'success');
    }, 800);
  };

  // Step 3: Reset Password
  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || password.length < 8) {
      showToast('Password must be at least 8 characters long', 'error');
      return;
    }
    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setStep('completed');
      showToast('Password changed successfully! Redirecting to login...', 'success');
    }, 800);
  };

  // Countdown when in 'completed' step
  useEffect(() => {
    if (step === 'completed') {
      setCountdown(5);
      countdownIntervalRef.current = window.setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
            navigate('/login');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (countdownIntervalRef.current) clearInterval(countdownIntervalRef.current);
    };
  }, [step, navigate]);

  return (
    <div className="flex-1 flex items-center justify-center p-4 relative">
      {/* DaisyUI Toast notifications */}
      {toast && (
        <div className="toast toast-top toast-end z-50 animate-in fade-in slide-in-from-top-2 duration-200">
          <div className={`alert ${
            toast.type === 'success' ? 'alert-success' : 
            toast.type === 'error' ? 'alert-error' : 'alert-info'
          } shadow-lg text-white font-medium text-sm flex items-center gap-2`}>
            {toast.type === 'success' ? (
              <CheckCircleIcon weight="fill" size={20} />
            ) : toast.type === 'error' ? (
              <LockIcon weight="fill" size={20} />
            ) : (
              <EnvelopeSimpleIcon weight="fill" size={20} />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <Card className="w-full max-w-md" padding="lg">
        {/* Header */}
        <div className="flex flex-col items-center gap-2 mb-6 text-center">
          <div className="p-3 bg-primary/10 text-primary rounded-2xl">
            <GlobeHemisphereWestIcon weight="duotone" size={44} />
          </div>
          <h1 className="text-2xl font-bold text-base-content">
            {step === 'completed' ? 'Password Reset!' : 'Reset Password'}
          </h1>
          <p className="text-xs text-base-content/60 max-w-xs">
            {step === 'email' && 'Enter your email address and we’ll send you a verification OTP code.'}
            {step === 'otp' && `Enter the OTP verification code sent to ${email}`}
            {step === 'reset' && 'Create a new, strong password for your GlobeTrotter account.'}
            {step === 'completed' && 'Your password has been reset successfully.'}
          </p>
        </div>

        {/* Step Indicator */}
        {step !== 'completed' && (
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className={`h-2 rounded-full transition-all ${
              step === 'email' ? 'w-8 bg-primary' : 'w-2 bg-primary/30'
            }`} />
            <div className={`h-2 rounded-full transition-all ${
              step === 'otp' ? 'w-8 bg-primary' : 'w-2 bg-primary/30'
            }`} />
            <div className={`h-2 rounded-full transition-all ${
              step === 'reset' ? 'w-8 bg-primary' : 'w-2 bg-primary/30'
            }`} />
          </div>
        )}

        {/* Step 1: Request OTP Form */}
        {step === 'email' && (
          <form onSubmit={handleSendOtp} className="flex flex-col gap-4">
            <Input
              label="EMAIL ADDRESS"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2"
              isLoading={isLoading}
            >
              Send OTP
            </Button>
          </form>
        )}

        {/* Step 2: Enter OTP Form */}
        {step === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="flex flex-col gap-4">
            <Input
              label="VERIFICATION OTP CODE"
              type="text"
              placeholder="Enter 6-digit OTP (e.g. 123456)"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              maxLength={6}
              required
            />
            <div className="flex items-center justify-between text-xs px-1">
              <button
                type="button"
                onClick={() => setStep('email')}
                className="text-base-content/60 hover:text-primary underline"
              >
                Change email
              </button>
              <button
                type="button"
                onClick={() => showToast(`New OTP sent to ${email}`, 'info')}
                className="text-primary font-semibold flex items-center gap-1 hover:underline"
              >
                <ArrowClockwiseIcon size={14} /> Resend OTP
              </button>
            </div>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2"
              isLoading={isLoading}
            >
              Verify OTP
            </Button>
          </form>
        )}

        {/* Step 3: New Password Form */}
        {step === 'reset' && (
          <form onSubmit={handleResetPassword} className="flex flex-col gap-4">
            <Input
              label="NEW PASSWORD"
              type="password"
              placeholder="Minimum 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Input
              label="CONFIRM NEW PASSWORD"
              type="password"
              placeholder="Re-enter your new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2"
              isLoading={isLoading}
            >
              Change Password
            </Button>
          </form>
        )}

        {/* Step 4: Completed & Auto-Redirect */}
        {step === 'completed' && (
          <div className="flex flex-col items-center gap-5 text-center py-2">
            <div className="w-16 h-16 rounded-full bg-success/15 text-success flex items-center justify-center">
              <CheckCircleIcon weight="fill" size={40} />
            </div>
            <div>
              <p className="text-sm font-medium text-base-content">
                Redirecting to log in page in{' '}
                <span className="font-bold text-primary text-lg">{countdown}</span> seconds...
              </p>
            </div>
            <Button
              type="button"
              variant="primary"
              size="lg"
              className="w-full"
              onClick={() => navigate('/login')}
            >
              Go to Log In
            </Button>
          </div>
        )}

        {/* Back to Login link */}
        {step !== 'completed' && (
          <div className="text-center text-sm mt-6">
            <Link to="/login" className="text-primary font-bold hover:underline">
              Back to Log In
            </Link>
          </div>
        )}
      </Card>
    </div>
  );
};

export default ForgotPasswordPage;
