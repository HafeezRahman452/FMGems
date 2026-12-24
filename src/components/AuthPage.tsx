import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';

export type AuthMode = 'login' | 'signup' | 'verify';

interface AuthPageProps {
  initialMode?: AuthMode;
  returnLabel?: string;
  onComplete: () => void;
  onBack?: () => void;
}

function generateSixDigitOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function AuthPage({
  initialMode = 'login',
  returnLabel = 'Continue',
  onComplete,
  onBack,
}: AuthPageProps) {
  const {
    activeAccount,
    signInWithGoogle,
    signUpWithEmail,
    signInWithEmail,
    markAccountVerified,
    showToast,
  } = useStore();

  const [mode, setMode] = useState<AuthMode>(() => {
    if (initialMode === 'verify' && activeAccount) return 'verify';
    if (activeAccount && !activeAccount.mobileVerified) return 'verify';
    return initialMode;
  });

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Sign-Up form state
  const [fullName, setFullName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupPassword, setSignupPassword] = useState('');

  // Mobile / Account Verification OTP state
  const [verifyPhone, setVerifyPhone] = useState(activeAccount?.phone || '');
  const [verifyChannel, setVerifyChannel] = useState<'mobile' | 'email'>('mobile');
  const [sentOtp, setSentOtp] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [verifying, setVerifying] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (activeAccount?.phone && !verifyPhone) {
      setVerifyPhone(activeAccount.phone);
    }
  }, [activeAccount, verifyPhone]);

  const handleQuickFillLogin = () => {
    setErrorMsg(null);
    setLoginEmail('test@gemstone.com');
    setLoginPassword('test1234');
  };

  const handleQuickFillSignup = () => {
    setErrorMsg(null);
    const suffix = Math.floor(100 + Math.random() * 899);
    setFullName('Zara Khan');
    setSignupEmail(`zara.client${suffix}@gemstone.com`);
    setSignupPhone('+1 (212) 555-0184');
    setSignupPassword('test1234');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = signInWithEmail({ email: loginEmail, password: loginPassword });
    if (!res.ok) {
      setErrorMsg(res.error || 'Could not sign in.');
      return;
    }
    if (res.account) {
      setVerifyPhone(res.account.phone || '');
      if (res.account.mobileVerified) {
        onComplete();
      } else {
        setMode('verify');
      }
    }
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const res = signUpWithEmail({
      fullName,
      email: signupEmail,
      phone: signupPhone,
      password: signupPassword,
    });
    if (!res.ok) {
      setErrorMsg(res.error || 'Could not create account.');
      return;
    }
    if (res.account) {
      setVerifyPhone(res.account.phone);
      const freshCode = generateSixDigitOtp();
      setSentOtp(freshCode);
      setMode('verify');
    }
  };

  const handleGoogleContinue = async () => {
    setErrorMsg(null);
    const gUser = await signInWithGoogle();
    if (gUser) {
      setMode('verify');
    }
  };

  const handleSendOtp = () => {
    setErrorMsg(null);
    if (verifyChannel === 'mobile' && verifyPhone.trim().length < 6) {
      setErrorMsg('Please enter a valid mobile number first.');
      return;
    }
    const freshCode = generateSixDigitOtp();
    setSentOtp(freshCode);
    setOtpInput('');
    showToast(`Test OTP sent: ${freshCode}`);
  };

  const handleVerifyOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!sentOtp) {
      setErrorMsg('Click "Send Verification Code" first.');
      return;
    }
    if (otpInput.trim() !== sentOtp) {
      setErrorMsg(`Invalid OTP code. Please enter the test code ${sentOtp}.`);
      return;
    }
    setVerifying(true);
    try {
      await markAccountVerified({
        phone: verifyPhone.trim() || activeAccount?.phone || '+1 (212) 555-0198',
        email: activeAccount?.email,
      });
      onComplete();
    } finally {
      setVerifying(false);
    }
  };

  return (
    <section className="bg-[#FAF9FD] min-h-screen py-10 lg:py-16">
      <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00271E] hover:underline underline-offset-4 mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#DEDCE2]">
          {/* Left Editorial Trust Panel */}
          <div className="lg:col-span-5 bg-[#00271E] text-white p-8 sm:p-10 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#FFD799]">
                Gemstone Client Vault
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-normal leading-tight">
                {mode === 'login'
                  ? 'Welcome Back to Your Vault'
                  : mode === 'signup'
                    ? 'Create Your Private Account'
                    : 'Verify Your Account & Mobile'}
              </h1>
              <p className="text-xs text-white/80 leading-relaxed">
                {mode === 'verify'
                  ? 'Quick one-time OTP verification protects high-value gemstone orders and activates insured courier SMS alerts.'
                  : 'Sign in or create an account to place verified insured orders, download GIA/AGL certificates, and track deliveries live.'}
              </p>
            </div>

            <div className="space-y-3.5 border-t border-white/15 pt-6 text-xs">
              {[
                'Instant Order & Insured FedEx Live Tracking',
                'Verified Mobile SMS Updates for Armored Delivery',
                'Saved Custom Ring & Pendant Blueprints',
                'Test Mode Enabled — Quick Fill & Demo OTP Ready',
              ].map((item) => (
                <div key={item} className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#FFD799] shrink-0 mt-0.5" />
                  <span className="text-white/90">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-8 sm:p-10">
            {/* Step Tabs */}
            <div className="grid grid-cols-3 border border-[#DEDCE2] bg-[#FAF9FD] p-1 mb-7">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setMode('login');
                }}
                className={`py-2.5 text-xs font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#00271E] text-white'
                    : 'text-[#2F3033] hover:text-[#00271E]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setMode('signup');
                }}
                className={`py-2.5 text-xs font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-[#00271E] text-white'
                    : 'text-[#2F3033] hover:text-[#00271E]'
                }`}
              >
                Sign Up
              </button>
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setMode('verify');
                }}
                className={`py-2.5 text-xs font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer ${
                  mode === 'verify'
                    ? 'bg-[#00271E] text-white'
                    : 'text-[#2F3033] hover:text-[#00271E]'
                }`}
              >
                Verify OTP
              </button>
            </div>

            {errorMsg && (
              <div className="mb-5 p-3 bg-[#FFDAD6] border border-[#BA1A1A] text-xs text-[#BA1A1A] font-medium">
                {errorMsg}
              </div>
            )}

            {/* MODE 1: SIGN IN */}
            {mode === 'login' && (
              <form onSubmit={handleLoginSubmit} className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl text-[#00271E]">Sign In to Your Account</h2>
                    <p className="text-xs text-[#717975] mt-0.5">
                      Enter your email and password or use Quick Fill to test right away.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleQuickFillLogin}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#F0FDF4] border border-[#15803D]/30 text-[#15803D] text-[11px] font-bold uppercase tracking-[0.05em] hover:bg-[#DCFCE7] cursor-pointer shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Quick Fill Test</span>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#00271E] mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#717975] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="you@example.com (or test@gemstone.com)"
                      className="w-full pl-10 pr-3.5 py-3 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#00271E] mb-1.5">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#717975] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full pl-10 pr-3.5 py-3 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-[#143D33] transition-colors cursor-pointer"
                >
                  Sign In &amp; {returnLabel}
                </button>

                <div className="relative flex items-center py-1">
                  <div className="flex-1 border-t border-[#DEDCE2]" />
                  <span className="px-3 text-[11px] uppercase tracking-[0.1em] text-[#717975]">
                    Or
                  </span>
                  <div className="flex-1 border-t border-[#DEDCE2]" />
                </div>

                <button
                  type="button"
                  onClick={() => void handleGoogleContinue()}
                  className="w-full py-3 border border-[#DEDCE2] bg-white text-[#00271E] text-xs font-semibold uppercase tracking-[0.08em] hover:border-[#00271E] hover:bg-[#FAF9FD] transition-colors cursor-pointer"
                >
                  Continue with Google Account
                </button>

                <p className="text-xs text-center text-[#717975] pt-1">
                  New to Gemstone?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setMode('signup');
                    }}
                    className="text-[#00271E] font-semibold underline underline-offset-4 cursor-pointer"
                  >
                    Create a Free Account (Sign Up)
                  </button>
                </p>
              </form>
            )}

            {/* MODE 2: CREATE ACCOUNT / SIGN UP */}
            {mode === 'signup' && (
              <form onSubmit={handleSignupSubmit} className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl text-[#00271E]">Create Your Account</h2>
                    <p className="text-xs text-[#717975] mt-0.5">
                      Register in 10 seconds, then verify your mobile OTP.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleQuickFillSignup}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#F0FDF4] border border-[#15803D]/30 text-[#15803D] text-[11px] font-bold uppercase tracking-[0.05em] hover:bg-[#DCFCE7] cursor-pointer shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Quick Fill</span>
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#00271E] mb-1">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#717975] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Zara Khan"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-[#00271E] mb-1">
                      Email Address *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-[#717975] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#00271E] mb-1">
                      Mobile Number (For OTP) *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#717975] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        value={signupPhone}
                        onChange={(e) => setSignupPhone(e.target.value)}
                        placeholder="+1 (212) 555-0184"
                        className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#00271E] mb-1">
                    Create Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#717975] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="password"
                      required
                      minLength={4}
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      placeholder="At least 4 characters"
                      className="w-full pl-10 pr-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-[#143D33] transition-colors cursor-pointer"
                >
                  Create Account &amp; Verify Mobile
                </button>

                <p className="text-xs text-center text-[#717975]">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setMode('login');
                    }}
                    className="text-[#00271E] font-semibold underline underline-offset-4 cursor-pointer"
                  >
                    Sign In Here
                  </button>
                </p>
              </form>
            )}

            {/* MODE 3: VERIFY ACCOUNT / MOBILE OTP */}
            {mode === 'verify' && (
              <form onSubmit={handleVerifyOtpSubmit} className="space-y-5">
                <div>
                  <h2 className="font-serif text-2xl text-[#00271E]">
                    Verify Your Mobile &amp; Account
                  </h2>
                  <p className="text-xs text-[#717975] mt-1">
                    {activeAccount
                      ? `Signed in as ${activeAccount.displayName} (${activeAccount.email}). Verify your mobile number to activate secure checkout & live SMS tracking.`
                      : 'Sign in first or verify your mobile number below.'}
                  </p>
                </div>

                {activeAccount?.mobileVerified && (
                  <div className="p-4 bg-[#F0FDF4] border border-[#15803D]/30 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 text-xs text-[#15803D] font-semibold">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Mobile Verified ({activeAccount.phone})</span>
                    </div>
                    <button
                      type="button"
                      onClick={onComplete}
                      className="px-4 py-2 bg-[#00271E] text-white text-[11px] font-bold uppercase tracking-[0.08em] cursor-pointer"
                    >
                      {returnLabel}
                    </button>
                  </div>
                )}

                {/* Channel Choice: Mobile SMS or Email OTP */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setVerifyChannel('mobile')}
                    className={`py-2.5 px-3 border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                      verifyChannel === 'mobile'
                        ? 'bg-[#00271E] text-white border-[#00271E]'
                        : 'bg-white text-[#00271E] border-[#DEDCE2]'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Mobile SMS OTP</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVerifyChannel('email')}
                    className={`py-2.5 px-3 border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                      verifyChannel === 'email'
                        ? 'bg-[#00271E] text-white border-[#00271E]'
                        : 'bg-white text-[#00271E] border-[#DEDCE2]'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email OTP</span>
                  </button>
                </div>

                {/* Phone / Email input + Send Code */}
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type={verifyChannel === 'mobile' ? 'tel' : 'email'}
                    value={verifyChannel === 'mobile' ? verifyPhone : activeAccount?.email || ''}
                    onChange={(e) => {
                      if (verifyChannel === 'mobile') setVerifyPhone(e.target.value);
                    }}
                    readOnly={verifyChannel === 'email' && Boolean(activeAccount?.email)}
                    placeholder={
                      verifyChannel === 'mobile' ? '+1 (212) 555-0198' : 'you@example.com'
                    }
                    className="flex-1 px-3.5 py-3 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                  />
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="px-5 py-3 border border-[#00271E] text-[#00271E] text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#EFEDF1] cursor-pointer whitespace-nowrap"
                  >
                    {sentOtp ? 'Resend Code' : 'Send Code'}
                  </button>
                </div>

                {/* Visible Test Mode OTP Box for easy testing */}
                {sentOtp && (
                  <div className="p-4 bg-[#FAF9FD] border border-[#765A2B]/40 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs text-[#00271E]">
                        <KeyRound className="w-4 h-4 text-[#765A2B]" />
                        <span>
                          Test Mode OTP Sent:{' '}
                          <strong className="font-mono text-sm tracking-[0.18em] bg-white px-2 py-0.5 border border-[#DEDCE2]">
                            {sentOtp}
                          </strong>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOtpInput(sentOtp)}
                        className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#15803D] hover:underline cursor-pointer"
                      >
                        Auto-Fill Code
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#00271E] mb-1">
                        Enter 6-Digit Verification Code
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        placeholder="000000"
                        className="w-full px-4 py-3 bg-white border border-[#DEDCE2] font-mono text-lg tracking-[0.35em] text-center focus:outline-none focus:border-[#00271E]"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!sentOtp || verifying}
                  className="w-full py-3.5 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-[#143D33] transition-colors cursor-pointer disabled:opacity-45"
                >
                  {verifying ? 'Verifying...' : `Verify & ${returnLabel}`}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
