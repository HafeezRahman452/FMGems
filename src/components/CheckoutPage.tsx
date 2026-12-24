import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  KeyRound,
  Lock,
  PackageCheck,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Truck,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { useStore, type OrderDoc } from '../context/StoreContext';
import { findSettingById, type SettingMetalKey } from '../data/settingsCatalog';
import { MountedJewelryVisual } from './MountedJewelryVisual';
import type { ActivePage } from './Navbar';

interface CheckoutPageProps {
  promoCode?: string;
  discountPct?: number;
  onNavigate: (page: ActivePage) => void;
  onOpenAuthPage: (mode: 'login' | 'signup' | 'verify') => void;
  onTrackOrder: (orderId: string) => void;
  onViewProfileOrders: () => void;
}

type CheckoutStep = 1 | 2 | 3 | 4;
type PaymentTab = 'card' | 'upi' | 'wire' | 'cod';

function generateDemoOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function CheckoutPage({
  promoCode = '',
  discountPct = 0,
  onNavigate,
  onOpenAuthPage,
  onTrackOrder,
  onViewProfileOrders,
}: CheckoutPageProps) {
  const {
    activeAccount,
    cart,
    gemstones,
    formatPrice,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    markAccountVerified,
    placeOrder,
    showToast,
  } = useStore();

  // Start at Step 1 (Account & Mobile Verification), or jump to Step 2 if already signed in & verified
  const [step, setStep] = useState<CheckoutStep>(() =>
    activeAccount && activeAccount.mobileVerified ? 2 : 1
  );

  // Step 1: Inline Account + Mobile OTP state
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [signupPass, setSignupPass] = useState('');
  const [verifyPhone, setVerifyPhone] = useState(activeAccount?.phone || '');
  const [sentOtp, setSentOtp] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [step1Error, setStep1Error] = useState<string | null>(null);

  // Step 2: Shipping & Delivery state
  const [fullName, setFullName] = useState(activeAccount?.displayName || '');
  const [email, setEmail] = useState(activeAccount?.email || '');
  const [phone, setPhone] = useState(activeAccount?.phone || '');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateRegion, setStateRegion] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('United States');
  const [deliveryOption, setDeliveryOption] = useState<'fedex' | 'armored'>('fedex');
  const [giftNote, setGiftNote] = useState('');
  const [step2Error, setStep2Error] = useState<string | null>(null);

  // Step 3: Dummy Payment state
  const [paymentTab, setPaymentTab] = useState<PaymentTab>('card');
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  const [processingPayment, setProcessingPayment] = useState(false);
  const [step3Error, setStep3Error] = useState<string | null>(null);

  // Step 4: Confirmed Order Receipt
  const [confirmedOrder, setConfirmedOrder] = useState<OrderDoc | null>(null);

  useEffect(() => {
    if (activeAccount) {
      if (!fullName) setFullName(activeAccount.displayName || '');
      if (!email) setEmail(activeAccount.email || '');
      if (!phone && activeAccount.phone) setPhone(activeAccount.phone);
      if (!verifyPhone && activeAccount.phone) setVerifyPhone(activeAccount.phone);
      if (!cardHolder && activeAccount.displayName) setCardHolder(activeAccount.displayName);
      if (!street && activeAccount.shippingAddress) {
        setStreet(activeAccount.shippingAddress);
      }
    }
  }, [activeAccount, fullName, email, phone, verifyPhone, cardHolder, street]);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = Math.round((subtotal * discountPct) / 100);
  const finalTotal = Math.max(0, subtotal - discountAmount);
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const estimatedDeliveryText =
    deliveryOption === 'armored'
      ? 'Arrives in 2 Business Days (Armored Express)'
      : 'Arrives in 3–5 Business Days (Insured FedEx Priority)';

  // If cart is empty and no order just completed, show helpful redirect
  if (cart.length === 0 && !confirmedOrder) {
    return (
      <section className="bg-[#FAF9FD] min-h-screen py-16">
        <div className="max-w-xl mx-auto px-4">
          <div className="bg-white border border-[#DEDCE2] p-10 text-center space-y-5">
            <h1 className="font-serif text-3xl text-[#00271E]">Your Checkout Bag is Empty</h1>
            <p className="text-sm text-[#717975]">
              Add a certified diamond, gemstone, or custom ring/pendant before checking out.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('journal')}
                className="px-6 py-3 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.08em] cursor-pointer"
              >
                Explore Gemstones
              </button>
              <button
                type="button"
                onClick={onViewProfileOrders}
                className="px-6 py-3 border border-[#00271E] text-[#00271E] text-xs font-bold uppercase tracking-[0.08em] cursor-pointer"
              >
                View My Orders
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Step 1 Handlers
  const handleQuickFillLogin = () => {
    setStep1Error(null);
    setLoginEmail('test@gemstone.com');
    setLoginPass('test1234');
  };

  const handleQuickFillSignup = () => {
    setStep1Error(null);
    const r = Math.floor(100 + Math.random() * 899);
    setSignupName('Aarav Sharma');
    setSignupEmail(`aarav${r}@gemstone.com`);
    setSignupPhone('+1 (212) 555-0194');
    setSignupPass('test1234');
  };

  const handleInlineLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setStep1Error(null);
    const res = signInWithEmail({ email: loginEmail, password: loginPass });
    if (!res.ok) {
      setStep1Error(res.error || 'Unable to sign in.');
      return;
    }
    if (res.account) {
      setVerifyPhone(res.account.phone || '+1 (212) 555-0198');
      if (res.account.mobileVerified) {
        setStep(2);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setSentOtp(generateDemoOtp());
      }
    }
  };

  const handleInlineSignup = (e: React.FormEvent) => {
    e.preventDefault();
    setStep1Error(null);
    const res = signUpWithEmail({
      fullName: signupName,
      email: signupEmail,
      phone: signupPhone,
      password: signupPass,
    });
    if (!res.ok) {
      setStep1Error(res.error || 'Unable to sign up.');
      return;
    }
    if (res.account) {
      setVerifyPhone(res.account.phone);
      setSentOtp(generateDemoOtp());
    }
  };

  const handleSendStep1Otp = () => {
    setStep1Error(null);
    if (verifyPhone.trim().length < 6) {
      setStep1Error('Please enter your mobile number to receive a verification OTP.');
      return;
    }
    const code = generateDemoOtp();
    setSentOtp(code);
    setOtpCode('');
    showToast(`Test OTP sent to ${verifyPhone}: ${code}`);
  };

  const handleVerifyStep1Otp = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep1Error(null);
    if (!sentOtp) {
      setStep1Error('Click "Send OTP" first.');
      return;
    }
    if (otpCode.trim() !== sentOtp) {
      setStep1Error(`Incorrect OTP. Enter the Test OTP: ${sentOtp}`);
      return;
    }
    await markAccountVerified({ phone: verifyPhone.trim() });
    setPhone(verifyPhone.trim());
    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Step 2 Handlers
  const handleFillTestAddress = () => {
    setStep2Error(null);
    if (!fullName) setFullName(activeAccount?.displayName || 'Aarav Mehta');
    if (!email) setEmail(activeAccount?.email || 'test@gemstone.com');
    if (!phone) setPhone(activeAccount?.phone || '+1 (212) 555-0198');
    setStreet('742 Fifth Avenue, Suite 14B');
    setCity('New York');
    setStateRegion('NY');
    setPostalCode('10019');
    setCountry('United States');
    setGiftNote('Please include GIA dossier & velvet presentation box.');
  };

  const handleShippingNext = (e: React.FormEvent) => {
    e.preventDefault();
    setStep2Error(null);
    if (
      fullName.trim().length < 2 ||
      !email.includes('@') ||
      phone.trim().length < 6 ||
      street.trim().length < 4
    ) {
      setStep2Error('Please complete your name, email, verified phone, and street address.');
      return;
    }
    if (!cardHolder) setCardHolder(fullName);
    setStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Step 3 Handlers (Dummy Test Payment)
  const handleFillDummyCard = () => {
    setStep3Error(null);
    setCardHolder(fullName || activeAccount?.displayName || 'Aarav Mehta');
    setCardNumber('4242 4242 4242 4242');
    setCardExpiry('12 / 29');
    setCardCvv('842');
  };

  const handleFillDummyUpi = () => {
    setStep3Error(null);
    setUpiId('testclient@gempay');
  };

  const handlePlaceVerifiedOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep3Error(null);

    if (paymentTab === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (digits.length < 12 || cardExpiry.trim().length < 4 || cardCvv.trim().length < 3) {
        setStep3Error(
          'Enter test card details or click "Auto-Fill Dummy Test Card" above.'
        );
        return;
      }
    }

    if (paymentTab === 'upi' && !upiId.includes('@')) {
      setStep3Error('Enter a test UPI ID (e.g., testclient@gempay) or click Auto-Fill.');
      return;
    }

    const composedAddress = [street, city, stateRegion, postalCode, country]
      .map((s) => s.trim())
      .filter(Boolean)
      .join(', ');

    const paymentDisplayLabel =
      paymentTab === 'card'
        ? `Dummy Test Card •••• ${cardNumber.replace(/\D/g, '').slice(-4) || '4242'} (Test Paid)`
        : paymentTab === 'upi'
          ? `Dummy Test UPI (${upiId.trim()}) · Paid`
          : paymentTab === 'wire'
            ? 'Insured Bank Wire (Test Confirmed)'
            : 'Cash on Armored Delivery (Verified)';

    setProcessingPayment(true);
    // Smooth realistic payment verification pause for UX clarity
    await new Promise((resolve) => window.setTimeout(resolve, 900));

    try {
      const created = await placeOrder({
        customerName: fullName,
        customerEmail: email,
        customerPhone: phone,
        shippingAddress: composedAddress,
        paymentMethod: paymentTab,
        paymentDisplayLabel,
        deliveryMethod:
          deliveryOption === 'armored'
            ? 'Armored Express Overnight (2 Business Days)'
            : 'Complimentary Insured FedEx Priority (3–5 Days)',
        discountAmount,
        promoCode,
        notes: giftNote,
      });

      if (created) {
        setConfirmedOrder(created);
        setStep(4);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } finally {
      setProcessingPayment(false);
    }
  };

  const stepsMeta = [
    { num: 1 as const, label: 'Account & Verify' },
    { num: 2 as const, label: 'Shipping Address' },
    { num: 3 as const, label: 'Test Payment' },
    { num: 4 as const, label: 'Order Confirmed' },
  ];

  return (
    <div className="bg-[#FAF9FD] min-h-screen pb-24">
      {/* Top Secure Checkout Progress Header */}
      <div className="bg-white border-b border-[#DEDCE2]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-[#00271E] text-white flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#765A2B]">
                  256-Bit Encrypted · Insured Checkout
                </p>
                <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#00271E]">
                  {step === 4 && confirmedOrder
                    ? `Order #${confirmedOrder.orderNumber} Confirmed`
                    : 'Secure Checkout'}
                </h1>
              </div>
            </div>

            {step < 4 && (
              <button
                type="button"
                onClick={() => onNavigate('cart')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#00271E] hover:underline underline-offset-4 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Shopping Cart</span>
              </button>
            )}
          </div>

          {/* 4-Step Visual Progress Stepper */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-[#EFEDF1]">
            {stepsMeta.map((s) => {
              const isCompleted = step > s.num;
              const isActive = step === s.num;
              const canJumpBack = step < 4 && s.num < step;
              return (
                <button
                  key={s.num}
                  type="button"
                  disabled={!canJumpBack}
                  onClick={() => {
                    if (canJumpBack) setStep(s.num);
                  }}
                  className={`flex items-center gap-2.5 px-3 py-2.5 border text-left transition-colors ${
                    isActive
                      ? 'bg-[#00271E] text-white border-[#00271E]'
                      : isCompleted
                        ? 'bg-[#F0FDF4] text-[#15803D] border-[#15803D]/30 cursor-pointer'
                        : 'bg-[#FAF9FD] text-[#717975] border-[#DEDCE2]'
                  }`}
                >
                  <span
                    className={`w-6 h-6 shrink-0 flex items-center justify-center font-mono text-xs font-bold ${
                      isActive
                        ? 'bg-white text-[#00271E]'
                        : isCompleted
                          ? 'bg-[#15803D] text-white'
                          : 'bg-[#EFEDF1] text-[#717975]'
                    }`}
                  >
                    {isCompleted ? <Check className="w-3.5 h-3.5" /> : s.num}
                  </span>
                  <span className="text-xs font-semibold truncate">{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* STEP 4: FULL ORDER CONFIRMED / SUCCESS PAGE */}
        {step === 4 && confirmedOrder ? (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-white border border-[#DEDCE2] p-8 sm:p-10 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-6 border-b border-[#EFEDF1]">
                <div className="w-14 h-14 bg-[#15803D] text-white flex items-center justify-center shrink-0">
                  <PackageCheck className="w-7 h-7" />
                </div>
                <div className="space-y-1">
                  <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#15803D] font-bold">
                    Payment Verified (Test Mode) · Order Placed Successfully
                  </p>
                  <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#00271E]">
                    Thank You, {confirmedOrder.customerName}!
                  </h2>
                  <p className="text-sm text-[#717975]">
                    Your verified order is confirmed and assigned to our Fifth Avenue master
                    gemologists. Live tracking is active now.
                  </p>
                </div>
              </div>

              {/* Key Reference Numbers Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FAF9FD] border border-[#DEDCE2] p-5">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#717975]">
                    Order Number
                  </p>
                  <p className="font-mono text-base font-bold text-[#00271E] mt-1">
                    #{confirmedOrder.orderNumber}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#717975]">
                    Insured Tracking ID
                  </p>
                  <p className="font-mono text-base font-bold text-[#765A2B] mt-1">
                    {confirmedOrder.trackingNumber}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#717975]">
                    Payment Reference
                  </p>
                  <p className="font-mono text-sm font-semibold text-[#15803D] mt-1">
                    {confirmedOrder.paymentRef}
                  </p>
                </div>
              </div>

              {/* Delivery & Customer Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                <div className="space-y-1.5">
                  <p className="font-bold uppercase tracking-[0.08em] text-[#765A2B]">
                    Shipping &amp; Contact
                  </p>
                  <p className="font-semibold text-[#00271E] text-sm">
                    {confirmedOrder.customerName}
                  </p>
                  <p className="text-[#2F3033]">{confirmedOrder.shippingAddress}</p>
                  <p className="text-[#717975]">
                    {confirmedOrder.customerEmail} · {confirmedOrder.customerPhone}
                  </p>
                  <p className="inline-flex items-center gap-1 text-[#15803D] font-semibold pt-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{confirmedOrder.deliveryMethod}</span>
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="font-bold uppercase tracking-[0.08em] text-[#765A2B]">
                    Payment Summary
                  </p>
                  <p className="font-semibold text-[#00271E]">
                    {confirmedOrder.paymentDisplayLabel}
                  </p>
                  <div className="pt-2 space-y-1">
                    <div className="flex justify-between text-[#717975]">
                      <span>Subtotal</span>
                      <span className="font-mono">{formatPrice(confirmedOrder.subtotal)}</span>
                    </div>
                    {confirmedOrder.discountAmount ? (
                      <div className="flex justify-between text-[#15803D]">
                        <span>Promo Discount</span>
                        <span className="font-mono">
                          −{formatPrice(confirmedOrder.discountAmount)}
                        </span>
                      </div>
                    ) : null}
                    <div className="flex justify-between text-[#717975]">
                      <span>Insured Courier</span>
                      <span className="font-semibold text-[#15803D]">FREE</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-[#DEDCE2] text-sm font-bold text-[#00271E]">
                      <span>Total Paid (Test)</span>
                      <span className="font-mono">{formatPrice(confirmedOrder.totalAmount)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ordered Items List */}
              <div className="border-t border-[#EFEDF1] pt-5 space-y-3">
                <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#765A2B]">
                  Ordered Pieces ({confirmedOrder.items.length})
                </p>
                <ul className="divide-y divide-[#EFEDF1]">
                  {confirmedOrder.items.map((item, idx) => (
                    <li
                      key={idx}
                      className="py-2.5 flex items-baseline justify-between gap-4 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#00271E]">
                          {item.title} × {item.quantity}
                        </p>
                        <p className="text-[#717975] mt-0.5">{item.subtitle}</p>
                      </div>
                      <span className="font-mono font-semibold text-[#00271E] shrink-0">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Clear Primary Action Buttons */}
              <div className="pt-4 border-t border-[#DEDCE2] flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onTrackOrder(confirmedOrder.id)}
                  className="flex-1 min-w-[220px] py-4 px-6 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-[#143D33] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Truck className="w-4 h-4" />
                  <span>Track Your Order Live</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onViewProfileOrders}
                  className="flex-1 min-w-[200px] py-4 px-6 border border-[#00271E] text-[#00271E] text-xs font-bold uppercase tracking-[0.1em] hover:bg-[#EFEDF1] transition-colors cursor-pointer"
                >
                  My Profile &amp; Orders
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* STEPS 1–3: 2-COLUMN CHECKOUT LAYOUT */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Active Checkout Step */}
            <div className="lg:col-span-8 space-y-6">
              {/* STEP 1: ACCOUNT LOGIN / SIGN UP & MOBILE OTP VERIFICATION */}
              {step === 1 && (
                <div className="bg-white border border-[#DEDCE2] p-6 sm:p-8 space-y-6">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFEDF1] pb-4">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#765A2B]">
                        Step 1 of 3
                      </p>
                      <h2 className="font-serif text-2xl sm:text-3xl text-[#00271E]">
                        Sign In, Sign Up &amp; Verify Mobile
                      </h2>
                      <p className="text-xs text-[#717975] mt-1">
                        Log in or create your account, then confirm your mobile OTP so you can track
                        your order in your profile.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenAuthPage('login')}
                        className="text-xs font-semibold text-[#00271E] underline underline-offset-4 hover:text-[#765A2B] cursor-pointer"
                      >
                        Full Login Page
                      </button>
                      <span className="text-[#DEDCE2]">|</span>
                      <button
                        type="button"
                        onClick={() => onOpenAuthPage('signup')}
                        className="text-xs font-semibold text-[#00271E] underline underline-offset-4 hover:text-[#765A2B] cursor-pointer"
                      >
                        Full Sign-Up Page
                      </button>
                    </div>
                  </div>

                  {step1Error && (
                    <div className="p-3 bg-[#FFDAD6] border border-[#BA1A1A] text-xs text-[#BA1A1A] font-medium">
                      {step1Error}
                    </div>
                  )}

                  {!activeAccount ? (
                    <div className="space-y-5">
                      <div className="grid grid-cols-2 border border-[#DEDCE2] bg-[#FAF9FD] p-1">
                        <button
                          type="button"
                          onClick={() => {
                            setStep1Error(null);
                            setAuthTab('login');
                          }}
                          className={`py-2.5 text-xs font-bold uppercase tracking-[0.06em] cursor-pointer ${
                            authTab === 'login' ? 'bg-[#00271E] text-white' : 'text-[#2F3033]'
                          }`}
                        >
                          Existing Customer · Sign In
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setStep1Error(null);
                            setAuthTab('signup');
                          }}
                          className={`py-2.5 text-xs font-bold uppercase tracking-[0.06em] cursor-pointer ${
                            authTab === 'signup' ? 'bg-[#00271E] text-white' : 'text-[#2F3033]'
                          }`}
                        >
                          New Customer · Sign Up
                        </button>
                      </div>

                      {authTab === 'login' ? (
                        <form onSubmit={handleInlineLogin} className="space-y-4">
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={handleQuickFillLogin}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F0FDF4] border border-[#15803D]/30 text-[#15803D] text-[11px] font-bold uppercase tracking-[0.05em] cursor-pointer"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Quick Fill Test Account</span>
                            </button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-semibold text-[#00271E] mb-1">
                                Email Address *
                              </label>
                              <input
                                type="email"
                                required
                                value={loginEmail}
                                onChange={(e) => setLoginEmail(e.target.value)}
                                placeholder="test@gemstone.com"
                                className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[#00271E] mb-1">
                                Password *
                              </label>
                              <input
                                type="password"
                                required
                                value={loginPass}
                                onChange={(e) => setLoginPass(e.target.value)}
                                placeholder="••••••••"
                                className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                              />
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-3">
                            <button
                              type="submit"
                              className="flex-1 py-3.5 px-5 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-[#143D33] cursor-pointer"
                            >
                              Sign In &amp; Continue
                            </button>
                            <button
                              type="button"
                              onClick={() => void signInWithGoogle()}
                              className="px-5 py-3.5 border border-[#DEDCE2] text-[#00271E] text-xs font-semibold uppercase tracking-[0.06em] hover:border-[#00271E] cursor-pointer"
                            >
                              Continue with Google
                            </button>
                          </div>
                        </form>
                      ) : (
                        <form onSubmit={handleInlineSignup} className="space-y-4">
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={handleQuickFillSignup}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F0FDF4] border border-[#15803D]/30 text-[#15803D] text-[11px] font-bold uppercase tracking-[0.05em] cursor-pointer"
                            >
                              <Sparkles className="w-3.5 h-3.5" />
                              <span>Quick Fill New Test User</span>
                            </button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-semibold text-[#00271E] mb-1">
                                Full Name *
                              </label>
                              <input
                                type="text"
                                required
                                value={signupName}
                                onChange={(e) => setSignupName(e.target.value)}
                                placeholder="Full Name"
                                className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[#00271E] mb-1">
                                Mobile Number *
                              </label>
                              <input
                                type="tel"
                                required
                                value={signupPhone}
                                onChange={(e) => setSignupPhone(e.target.value)}
                                placeholder="+1 (212) 555-0194"
                                className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[#00271E] mb-1">
                                Email Address *
                              </label>
                              <input
                                type="email"
                                required
                                value={signupEmail}
                                onChange={(e) => setSignupEmail(e.target.value)}
                                placeholder="you@example.com"
                                className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[#00271E] mb-1">
                                Password *
                              </label>
                              <input
                                type="password"
                                required
                                minLength={4}
                                value={signupPass}
                                onChange={(e) => setSignupPass(e.target.value)}
                                placeholder="At least 4 characters"
                                className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                              />
                            </div>
                          </div>

                          <button
                            type="submit"
                            className="w-full py-3.5 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-[#143D33] cursor-pointer"
                          >
                            Create Account &amp; Send Verification OTP
                          </button>
                        </form>
                      )}
                    </div>
                  ) : (
                    /* Signed In -> Mobile OTP Verification Box */
                    <div className="space-y-5">
                      <div className="p-4 bg-[#FAF9FD] border border-[#DEDCE2] flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-[#00271E] text-white flex items-center justify-center">
                            <UserCheck className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-[#00271E]">
                              {activeAccount.displayName}
                            </p>
                            <p className="text-xs text-[#717975]">{activeAccount.email}</p>
                          </div>
                        </div>
                        {activeAccount.mobileVerified ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#F0FDF4] border border-[#15803D]/30 text-xs font-bold text-[#15803D]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Mobile Verified</span>
                          </span>
                        ) : (
                          <span className="text-xs font-semibold text-[#765A2B]">
                            Verification Required
                          </span>
                        )}
                      </div>

                      {activeAccount.mobileVerified ? (
                        <button
                          type="button"
                          onClick={() => {
                            setStep(2);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="w-full py-4 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-[#143D33] flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <span>Continue to Shipping Address</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      ) : (
                        <form onSubmit={handleVerifyStep1Otp} className="space-y-4">
                          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.08em] text-[#00271E]">
                            <Smartphone className="w-4 h-4 text-[#765A2B]" />
                            <span>Verify Mobile Number (OTP)</span>
                          </div>

                          <div className="flex flex-col sm:flex-row gap-2.5">
                            <input
                              type="tel"
                              required
                              value={verifyPhone}
                              onChange={(e) => setVerifyPhone(e.target.value)}
                              placeholder="+1 (212) 555-0198"
                              className="flex-1 px-3.5 py-3 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                            />
                            <button
                              type="button"
                              onClick={handleSendStep1Otp}
                              className="px-5 py-3 border border-[#00271E] text-[#00271E] text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#EFEDF1] cursor-pointer whitespace-nowrap"
                            >
                              {sentOtp ? 'Resend OTP' : 'Send OTP Code'}
                            </button>
                          </div>

                          {sentOtp && (
                            <div className="p-4 bg-[#FAF9FD] border border-[#765A2B]/40 space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2 text-xs text-[#00271E]">
                                  <KeyRound className="w-4 h-4 text-[#765A2B]" />
                                  <span>
                                    Test Mode OTP:{' '}
                                    <strong className="font-mono text-sm tracking-[0.2em] bg-white px-2 py-0.5 border border-[#DEDCE2]">
                                      {sentOtp}
                                    </strong>
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setOtpCode(sentOtp)}
                                  className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#15803D] hover:underline cursor-pointer"
                                >
                                  Auto-Fill OTP
                                </button>
                              </div>
                              <input
                                type="text"
                                inputMode="numeric"
                                maxLength={6}
                                value={otpCode}
                                onChange={(e) =>
                                  setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                                }
                                placeholder="Enter 6-digit OTP"
                                className="w-full px-4 py-3 bg-white border border-[#DEDCE2] font-mono text-lg tracking-[0.35em] text-center focus:outline-none focus:border-[#00271E]"
                              />
                            </div>
                          )}

                          <button
                            type="submit"
                            disabled={!sentOtp}
                            className="w-full py-4 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-[#143D33] cursor-pointer disabled:opacity-45"
                          >
                            Verify OTP &amp; Continue to Shipping
                          </button>
                        </form>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* STEP 2: SHIPPING & INSURED DELIVERY */}
              {step === 2 && (
                <form
                  onSubmit={handleShippingNext}
                  className="bg-white border border-[#DEDCE2] p-6 sm:p-8 space-y-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFEDF1] pb-4">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#765A2B]">
                        Step 2 of 3
                      </p>
                      <h2 className="font-serif text-2xl sm:text-3xl text-[#00271E]">
                        Shipping &amp; Insured Delivery
                      </h2>
                      <p className="text-xs text-[#717975] mt-1">
                        Every parcel is 100% insured door-to-door with signature verification.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleFillTestAddress}
                      className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#F0FDF4] border border-[#15803D]/30 text-[#15803D] text-[11px] font-bold uppercase tracking-[0.05em] hover:bg-[#DCFCE7] cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Auto-Fill Test Address</span>
                    </button>
                  </div>

                  {step2Error && (
                    <div className="p-3 bg-[#FFDAD6] border border-[#BA1A1A] text-xs text-[#BA1A1A]">
                      {step2Error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#00271E] mb-1">
                        Recipient Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Full Name"
                        className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#00271E] mb-1">
                        Email for Receipt &amp; Certificates *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#00271E] mb-1">
                      Verified Mobile Number (Courier SMS Alerts) *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (212) 555-0198"
                      className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#00271E] mb-1">
                      Street Address &amp; Apartment / Suite *
                    </label>
                    <input
                      type="text"
                      required
                      value={street}
                      onChange={(e) => setStreet(e.target.value)}
                      placeholder="742 Fifth Avenue, Suite 14B"
                      className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#00271E] mb-1">
                        City
                      </label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="New York"
                        className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#00271E] mb-1">
                        State / Area
                      </label>
                      <input
                        type="text"
                        value={stateRegion}
                        onChange={(e) => setStateRegion(e.target.value)}
                        placeholder="NY"
                        className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#00271E] mb-1">
                        Postal Code
                      </label>
                      <input
                        type="text"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="10019"
                        className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#00271E] mb-1">
                      Country
                    </label>
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                    />
                  </div>

                  {/* Delivery Speed Options */}
                  <div className="space-y-2.5 pt-2">
                    <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#765A2B]">
                      Select Insured Delivery Method
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setDeliveryOption('fedex')}
                        className={`p-4 border text-left transition-colors cursor-pointer ${
                          deliveryOption === 'fedex'
                            ? 'border-[#00271E] bg-[#FAF9FD]'
                            : 'border-[#DEDCE2] bg-white hover:border-[#00271E]/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#00271E]">
                            Insured FedEx Priority
                          </span>
                          <span className="text-xs font-bold text-[#15803D]">FREE</span>
                        </div>
                        <p className="text-[11px] text-[#717975] mt-1">
                          3–5 business days · Adult signature required · Full Lloyd&apos;s coverage
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeliveryOption('armored')}
                        className={`p-4 border text-left transition-colors cursor-pointer ${
                          deliveryOption === 'armored'
                            ? 'border-[#00271E] bg-[#FAF9FD]'
                            : 'border-[#DEDCE2] bg-white hover:border-[#00271E]/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#00271E]">
                            Armored Express Overnight
                          </span>
                          <span className="text-xs font-bold text-[#15803D]">COMPLIMENTARY</span>
                        </div>
                        <p className="text-[11px] text-[#717975] mt-1">
                          2 business days · Priority armored courier · Live GPS handoff
                        </p>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#00271E] mb-1">
                      Delivery or Gift Instructions (Optional)
                    </label>
                    <input
                      type="text"
                      value={giftNote}
                      onChange={(e) => setGiftNote(e.target.value)}
                      placeholder="Discreet packaging, gift message, preferred time window..."
                      className="w-full px-3.5 py-2.5 bg-[#FAF9FD] border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                    />
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-5 py-3.5 border border-[#DEDCE2] text-xs font-semibold text-[#00271E] hover:border-[#00271E] cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-4 px-6 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-[#143D33] flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Continue to Payment</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 3: DUMMY TEST PAYMENT GATEWAY */}
              {step === 3 && (
                <form
                  onSubmit={handlePlaceVerifiedOrder}
                  className="bg-white border border-[#DEDCE2] p-6 sm:p-8 space-y-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#EFEDF1] pb-4">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#765A2B]">
                        Step 3 of 3 · Test Payment Gateway
                      </p>
                      <h2 className="font-serif text-2xl sm:text-3xl text-[#00271E]">
                        Complete Dummy Payment &amp; Place Order
                      </h2>
                      <p className="text-xs text-[#717975] mt-1">
                        Test Mode is active — no real money will be charged. Complete payment to
                        generate your verified order &amp; live tracking page.
                      </p>
                    </div>
                    <span className="px-3 py-1 bg-[#FEF9C3] border border-[#CA8A04]/40 text-[11px] font-mono font-bold uppercase text-[#854D0E]">
                      Test Mode · Dummy Pay
                    </span>
                  </div>

                  {step3Error && (
                    <div className="p-3 bg-[#FFDAD6] border border-[#BA1A1A] text-xs text-[#BA1A1A] font-medium">
                      {step3Error}
                    </div>
                  )}

                  {/* Payment Method Selector */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(
                      [
                        { id: 'card', label: 'Credit / Debit Card', icon: CreditCard },
                        { id: 'upi', label: 'UPI / Instant', icon: Smartphone },
                        { id: 'wire', label: 'Bank Wire', icon: Building2 },
                        { id: 'cod', label: 'Cash on Delivery', icon: Wallet },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setStep3Error(null);
                          setPaymentTab(m.id);
                        }}
                        className={`p-3 border text-left flex flex-col gap-1.5 transition-colors cursor-pointer ${
                          paymentTab === m.id
                            ? 'bg-[#00271E] text-white border-[#00271E]'
                            : 'bg-white text-[#00271E] border-[#DEDCE2] hover:border-[#00271E]'
                        }`}
                      >
                        <m.icon className="w-4 h-4" />
                        <span className="text-xs font-semibold">{m.label}</span>
                      </button>
                    ))}
                  </div>

                  {/* Card Dummy Form */}
                  {paymentTab === 'card' && (
                    <div className="p-5 bg-[#FAF9FD] border border-[#DEDCE2] space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold uppercase tracking-[0.06em] text-[#00271E]">
                          Dummy Credit / Debit Card Details
                        </p>
                        <button
                          type="button"
                          onClick={handleFillDummyCard}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F0FDF4] border border-[#15803D]/30 text-[#15803D] text-[11px] font-bold uppercase tracking-[0.05em] hover:bg-[#DCFCE7] cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Auto-Fill Dummy Test Card</span>
                        </button>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#00271E] mb-1">
                          Cardholder Name
                        </label>
                        <input
                          type="text"
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value)}
                          placeholder="Name on card"
                          className="w-full px-3.5 py-2.5 bg-white border border-[#DEDCE2] text-sm focus:outline-none focus:border-[#00271E]"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#00271E] mb-1">
                          Test Card Number
                        </label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          placeholder="4242 4242 4242 4242"
                          className="w-full px-3.5 py-2.5 bg-white border border-[#DEDCE2] font-mono text-sm tracking-[0.12em] focus:outline-none focus:border-[#00271E]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-semibold text-[#00271E] mb-1">
                            Expiry (MM / YY)
                          </label>
                          <input
                            type="text"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="12 / 29"
                            className="w-full px-3.5 py-2.5 bg-white border border-[#DEDCE2] font-mono text-sm focus:outline-none focus:border-[#00271E]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#00271E] mb-1">
                            CVV
                          </label>
                          <input
                            type="password"
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="842"
                            className="w-full px-3.5 py-2.5 bg-white border border-[#DEDCE2] font-mono text-sm focus:outline-none focus:border-[#00271E]"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* UPI Dummy Form */}
                  {paymentTab === 'upi' && (
                    <div className="p-5 bg-[#FAF9FD] border border-[#DEDCE2] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold uppercase tracking-[0.06em] text-[#00271E]">
                          Dummy UPI / Instant Payment
                        </p>
                        <button
                          type="button"
                          onClick={handleFillDummyUpi}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#F0FDF4] border border-[#15803D]/30 text-[#15803D] text-[11px] font-bold uppercase tracking-[0.05em] cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Fill Test UPI ID</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="testclient@gempay"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#DEDCE2] font-mono text-sm focus:outline-none focus:border-[#00271E]"
                      />
                      <p className="text-[11px] text-[#717975]">
                        Instant dummy authorization will confirm immediately upon clicking Pay.
                      </p>
                    </div>
                  )}

                  {/* Bank Wire Dummy Info */}
                  {paymentTab === 'wire' && (
                    <div className="p-5 bg-[#FAF9FD] border border-[#DEDCE2] space-y-2 text-xs">
                      <p className="font-bold text-[#00271E]">
                        Private Client Wire Transfer (Test Mode Auto-Confirmed)
                      </p>
                      <p className="text-[#717975] leading-relaxed">
                        In Test Mode, selecting Bank Wire reserves your certified gemstone
                        immediately and generates your confirmed order &amp; live tracking number.
                      </p>
                    </div>
                  )}

                  {/* Cash on Delivery Info */}
                  {paymentTab === 'cod' && (
                    <div className="p-5 bg-[#FAF9FD] border border-[#DEDCE2] space-y-2 text-xs">
                      <p className="font-bold text-[#00271E]">
                        Pay Upon Insured Armored Delivery
                      </p>
                      <p className="text-[#717975] leading-relaxed">
                        Inspect your sealed GIA/AGL certificate dossier upon armored courier
                        arrival. Available immediately in Test Mode.
                      </p>
                    </div>
                  )}

                  {/* Shipping Recap Bar */}
                  <div className="p-4 bg-[#FAF9FD] border border-[#EFEDF1] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="text-[#717975]">Delivering to: </span>
                      <span className="font-semibold text-[#00271E]">
                        {fullName} · {street}
                        {city ? `, ${city}` : ''}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-[#00271E] font-semibold underline underline-offset-4 cursor-pointer"
                    >
                      Edit Shipping
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      disabled={processingPayment}
                      onClick={() => setStep(2)}
                      className="px-5 py-4 border border-[#DEDCE2] text-xs font-semibold text-[#00271E] hover:border-[#00271E] cursor-pointer disabled:opacity-50"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={processingPayment}
                      className="flex-1 py-4 px-6 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.1em] hover:bg-[#143D33] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      <Lock className="w-4 h-4" />
                      <span>
                        {processingPayment
                          ? 'Verifying Test Payment & Placing Order...'
                          : `Pay & Place Verified Order · ${formatPrice(finalTotal)}`}
                      </span>
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Right Column: Sticky Order Summary */}
            <aside className="lg:col-span-4 bg-white border border-[#DEDCE2] p-6 space-y-5 lg:sticky lg:top-28">
              <div className="border-b border-[#EFEDF1] pb-3 flex items-center justify-between">
                <h2 className="font-serif text-2xl font-medium text-[#00271E]">
                  Order Summary ({totalCount})
                </h2>
                <ShieldCheck className="w-4 h-4 text-[#765A2B]" />
              </div>

              <div className="divide-y divide-[#EFEDF1] max-h-[300px] overflow-y-auto pr-1">
                {cart.map((item) => {
                  const linkedGem = item.meta.gemstoneId
                    ? gemstones.find((g) => g.id === item.meta.gemstoneId)
                    : undefined;
                  const linkedSetting = item.meta.settingId
                    ? findSettingById(item.meta.settingId)
                    : undefined;
                  const previewMetal: SettingMetalKey =
                    item.meta.metal === 'platinum'
                      ? 'platinum'
                      : item.meta.metal === '18k-rose'
                        ? '18k-rose'
                        : item.meta.metal === '18k-yellow'
                          ? '18k-yellow'
                          : '14k-white';

                  return (
                    <div key={item.cartKey} className="py-3 first:pt-0 flex items-center gap-3">
                      <div className="w-14 h-14 shrink-0 border border-[#EFEDF1] bg-white flex items-center justify-center overflow-hidden">
                        {linkedGem && linkedSetting ? (
                          <MountedJewelryVisual
                            gem={linkedGem}
                            setting={linkedSetting}
                            metal={previewMetal}
                            size="thumb"
                          />
                        ) : item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="w-full h-full object-contain p-1"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#00271E] line-clamp-2">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[#717975]">Qty: {item.quantity}</p>
                      </div>
                      <span className="font-mono text-xs font-semibold text-[#00271E] shrink-0">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2 text-xs pt-3 border-t border-[#EFEDF1]">
                <div className="flex justify-between text-[#717975]">
                  <span>Subtotal</span>
                  <span className="font-mono text-[#2F3033]">{formatPrice(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#15803D]">
                    <span>Promo ({promoCode || `${discountPct}%`})</span>
                    <span className="font-mono">−{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#717975]">
                  <span>Insured Delivery</span>
                  <span className="font-semibold text-[#15803D]">FREE</span>
                </div>
                <div className="flex justify-between items-baseline pt-3 border-t border-[#DEDCE2]">
                  <span className="text-sm font-bold uppercase tracking-[0.06em] text-[#00271E]">
                    Total Due
                  </span>
                  <span className="font-mono text-2xl font-bold text-[#00271E]">
                    {formatPrice(finalTotal)}
                  </span>
                </div>
              </div>

              <div className="p-3.5 bg-[#FAF9FD] border border-[#EFEDF1] space-y-1.5 text-[11px] text-[#717975]">
                <p className="font-semibold text-[#00271E] flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-[#765A2B]" />
                  <span>{estimatedDeliveryText}</span>
                </p>
                <p>Includes GIA/AGL original certificate &amp; 30-day free insured returns.</p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
