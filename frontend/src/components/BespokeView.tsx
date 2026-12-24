import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar as CalendarIcon,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Gem,
  Globe,
  Minus,
  Play,
  Plus,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react';
import type { GemstoneItem, GemstoneType, JewelryCategory } from '../data/catalog';
import type { SettingKind } from '../data/settingsCatalog';
import { useStore, type ConsultationDoc } from '../context/StoreContext';
import { GemstoneVideoPlayer } from './GemstoneVideoPlayer';
import type { ActivePage } from './Navbar';

// High-clarity bespoke photography generated for the Private Appointments & Bespoke page
import heroVirtualCallImg from '../assets/images/appt_hero_virtual_call_1797421270508.jpg';
import salonDisplayImg from '../assets/images/appt_salon_display_1797421271767.jpg';
import catRingsImg from '../assets/images/bridal_emerald_ring_1797316978184.jpg';
import catNecklaceImg from '../assets/images/jewel_emerald_pendant_dark_1797319259709.jpg';
import catGemstonesImg from '../assets/images/gem_colombian_emerald_1797183667257.jpg';
import videoRingThumbImg from '../assets/images/film_emerald_showcase_1797211182126.jpg';

interface BespokeViewProps {
  onInspectGem: (gem: GemstoneItem) => void;
  onAddToSetting: (gem: GemstoneItem, kind: SettingKind) => void;
  onFilterGemstone: (type: GemstoneType | 'All', shape?: string, search?: string) => void;
  onFilterJewelry: (category: JewelryCategory | 'All', isGifts?: boolean) => void;
  onOpenSettingsKind: (kind: SettingKind) => void;
  onNavigate: (page: ActivePage) => void;
}

const TIME_SLOTS = ['10:00 AM', '11:00 AM', '1:00 PM', '2:00 PM', '4:00 PM', '5:00 PM'];

const CONSULTATION_TYPES: {
  label: string;
  jewelryType: ConsultationDoc['jewelryType'];
}[] = [
  { label: 'Video Consultation', jewelryType: 'Engagement Ring' },
  { label: 'Bespoke Engagement Ring Design', jewelryType: 'Engagement Ring' },
  { label: 'Rare Loose Gemstone Sourcing', jewelryType: 'Loose Stone Sourcing' },
  { label: 'Pendant & Necklace Styling', jewelryType: 'Pendant Necklace' },
  { label: 'Cocktail Ring & High Jewelry', jewelryType: 'Cocktail Ring' },
  { label: 'In-Boutique Private Viewing', jewelryType: 'Engagement Ring' },
];

const FAQ_ITEMS = [
  {
    q: 'How does a virtual appointment work?',
    a: 'Once you pick your preferred date and time, we email you a private HD video consultation link. During your 30-minute one-to-one session, our GIA-trained gemologist showcases curated gemstones and bespoke settings live under calibrated daylight lighting.',
  },
  {
    q: 'Is there a fee for the consultation?',
    a: 'No — every private virtual consultation and bespoke design session is 100% complimentary with zero obligation to purchase.',
  },
  {
    q: 'Can I view multiple Zambian emeralds?',
    a: 'Yes. We can compare side-by-side Kagem, Kafubu, Kamakanga, and Chantete Zambian emeralds across Emerald, Oval, Cushion, and Pear cuts so you can inspect true bluish-green hue, clarity, and oil grade live on camera.',
  },
  {
    q: 'Do you offer international shipping?',
    a: 'Yes, we provide complimentary 100% insured worldwide delivery via armored priority courier, accompanied by original GIA, AGL, or Gübelin laboratory certificates.',
  },
];

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function BespokeView({
  onInspectGem,
  onFilterGemstone,
  onFilterJewelry,
  onOpenSettingsKind,
  onNavigate,
}: BespokeViewProps) {
  const { activeAccount, gemstones, bookConsultation } = useStore();

  // Calendar state (interactive month switcher + selected day)
  const [calYear, setCalYear] = useState<number>(2026);
  const [calMonth, setCalMonth] = useState<number>(11); // December 2026 (0-indexed)
  const [selectedDay, setSelectedDay] = useState<number>(24);
  const [selectedTime, setSelectedTime] = useState<string>('10:00 AM');

  // Form fields
  const [consultationLabel, setConsultationLabel] = useState<string>('Video Consultation');
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<{
    refCode: string;
    dateLabel: string;
    timeSlot: string;
    consultationType: string;
    name: string;
    email: string;
    phone: string;
  } | null>(null);

  // FAQ accordion & virtual consultation video modal
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [videoModalOpen, setVideoModalOpen] = useState<boolean>(false);

  useEffect(() => {
    if (activeAccount) {
      if (!fullName && activeAccount.displayName) setFullName(activeAccount.displayName);
      if (!email && activeAccount.email) setEmail(activeAccount.email);
      if (!phone && activeAccount.phone) setPhone(activeAccount.phone);
    }
  }, [activeAccount, fullName, email, phone]);

  // Showcase Zambian emeralds for clicking Featured Collection pieces or Virtual Video player
  const featuredGems = useMemo(() => {
    const emerald =
      gemstones.find((g) => g.shape === 'Emerald Cut') ?? gemstones[0];
    const cushion =
      gemstones.find((g) => g.shape === 'Cushion') ?? gemstones[1] ?? gemstones[0];
    const pear =
      gemstones.find((g) => g.shape === 'Pear') ?? gemstones[2] ?? gemstones[0];
    return { emerald, cushion, pear };
  }, [gemstones]);

  // Build calendar cells for current displayed month
  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [calYear, calMonth]);

  const handlePrevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
    setSelectedDay(15);
  };

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
    setSelectedDay(15);
  };

  const scrollToBooking = () => {
    const el = document.getElementById('book-appointment-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSubmitAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (fullName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!email.trim().includes('@') || !email.trim().includes('.')) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (phone.trim().length < 6) {
      setFormError('Please enter a valid phone number.');
      return;
    }

    const mapped =
      CONSULTATION_TYPES.find((c) => c.label === consultationLabel) ?? CONSULTATION_TYPES[0];
    const isoDate = `${calYear}-${pad2(calMonth + 1)}-${pad2(selectedDay)}`;
    const friendlyDate = `${MONTH_NAMES[calMonth]} ${selectedDay}, ${calYear}`;

    setSubmitting(true);
    try {
      const created = await bookConsultation({
        clientName: fullName.trim(),
        clientEmail: email.trim(),
        clientPhone: phone.trim(),
        jewelryType: mapped.jewelryType,
        gemstonePreference: consultationLabel,
        budgetRange: '$5,000 - $15,000',
        preferredDate: isoDate,
        notes: `${consultationLabel} scheduled for ${friendlyDate} at ${selectedTime}.`,
      });

      if (created) {
        const refNum = `APT-${calYear}-${String(Math.floor(1000 + Math.random() * 9000))}`;
        setConfirmedBooking({
          refCode: refNum,
          dateLabel: friendlyDate,
          timeSlot: selectedTime,
          consultationType: consultationLabel,
          name: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const categoryCards = [
    {
      label: 'Rings',
      image: catRingsImg,
      bgClass: 'bg-[#0C1720]',
      imgClass: 'object-cover',
      onClick: () => onOpenSettingsKind('ring'),
    },
    {
      label: 'Necklaces',
      image: catNecklaceImg,
      bgClass: 'bg-[#EDE6DA]',
      imgClass: 'object-cover',
      onClick: () => onFilterJewelry('Necklaces', false),
    },
    {
      label: 'Bracelets',
      image: '/images/zambian_emerald_bracelet.jpg',
      bgClass: 'bg-[#081914]',
      imgClass: 'object-cover',
      onClick: () => onFilterJewelry('Bracelets', false),
    },
    {
      label: 'Earrings',
      image: '/images/zambian_emerald_earrings.jpg',
      bgClass: 'bg-[#081914]',
      imgClass: 'object-cover',
      onClick: () => onFilterJewelry('Earrings', false),
    },
    {
      label: 'Loose Emeralds',
      image: catGemstonesImg,
      bgClass: 'bg-white',
      imgClass: 'object-contain p-3',
      onClick: () => onFilterGemstone('Emerald'),
    },
    {
      label: 'No-Oil Vault',
      image: '/images/hero_zambian_emerald_vault.jpg',
      bgClass: 'bg-[#081914]',
      imgClass: 'object-cover',
      onClick: () => onFilterGemstone('Emerald', 'All', 'No Oil'),
    },
  ];

  return (
    <div className="bg-white text-[#2F3033]">
      {/* SECTION 1: FULL-BLEED VIRTUAL CONSULTATION HERO */}
      <section className="relative bg-[#02241B] text-white overflow-hidden">
        {/* Crisp Editorial Background Photography */}
        <div className="absolute inset-0">
          <img
            src={heroVirtualCallImg}
            alt="Client in a private one-to-one video consultation with a senior gemologist inspecting a vivid green emerald"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center -scale-x-100"
          />
          {/* Rich deep emerald left scrim for crystal-clear serif contrast */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#02241B] via-[#02241B]/88 md:via-[#02241B]/72 to-[#02241B]/20" />
        </div>

        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="max-w-lg space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-7 h-px bg-[#C7A66B]" aria-hidden="true" />
              <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E5C890]">
                Virtual Consultation
              </span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-normal leading-[1.08] tracking-[-0.01em] text-white text-balance">
              Book Your Private Appointment
            </h1>

            <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-md">
              Experience our fine jewellery and rare gemstones through a personalised one-to-one
              video consultation.
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={scrollToBooking}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 border border-[#C7A66B]/85 bg-[#02241B]/70 hover:bg-[#C7A66B] text-[#F2DCAD] hover:text-[#02241B] text-[11px] font-bold tracking-[0.14em] uppercase transition-colors cursor-pointer"
              >
                <span>Book a Virtual Appointment</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: 4-COLUMN LUXURY TRUST BAR */}
      <section className="bg-[#FAF8F5] border-b border-[#EAE4DA]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-9">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 lg:divide-x divide-[#E3DDD2]">
            {[
              {
                icon: Gem,
                title: 'Personal Attention',
                desc: 'Get one-to-one guidance from our gemstone experts.',
              },
              {
                icon: Video,
                title: 'Expert Guidance',
                desc: 'Learn about quality, origin and find the perfect piece.',
              },
              {
                icon: ShieldCheck,
                title: 'Trusted & Certified',
                desc: 'Shop with confidence, always.',
              },
              {
                icon: Globe,
                title: 'Global Service',
                desc: 'Worldwide shipping available.',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex flex-col items-center text-center px-6 py-4 lg:py-1 space-y-2"
              >
                <item.icon className="w-5 h-5 text-[#8A6D3B]" strokeWidth={1.6} />
                <h2 className="text-sm font-semibold text-[#00271E] tracking-[0.01em]">
                  {item.title}
                </h2>
                <p className="text-xs text-[#616764] leading-relaxed max-w-[230px]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: SHOP BY CATEGORY — EXPLORE OUR EXQUISITE COLLECTION (DEEP EMERALD BAND) */}
      <section className="bg-[#02241B] text-white py-14 sm:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-9">
          <div className="text-center space-y-2">
            <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#E5C890]">
              <span className="w-5 h-px bg-[#C7A66B]" aria-hidden="true" />
              <span>Shop by Category</span>
              <span className="w-5 h-px bg-[#C7A66B]" aria-hidden="true" />
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-white">
              Explore Our Exquisite Collection
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categoryCards.map((cat) => (
              <button
                key={cat.label}
                type="button"
                onClick={cat.onClick}
                className="group text-left bg-[#0C352A] border border-white/15 hover:border-[#C7A66B] transition-all duration-200 hover:-translate-y-0.5 overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C890]"
              >
                <div className={`aspect-square w-full overflow-hidden ${cat.bgClass}`}>
                  <img
                    src={cat.image}
                    alt={`${cat.label} fine jewelry collection`}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full ${cat.imgClass} transition-transform duration-300 group-hover:scale-105`}
                  />
                </div>
                <div className="px-3 py-3 bg-[#093227] flex items-center justify-center gap-1.5 text-xs font-medium text-white group-hover:text-[#F2DCAD] transition-colors">
                  <span className="font-serif text-sm tracking-[0.02em]">{cat.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#C7A66B] transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: HOW VIRTUAL CONSULTATION WORKS */}
      <section className="bg-white py-14 sm:py-20 border-b border-[#EFECE6]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: 4-Step Luxury Process */}
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-2">
                <p className="inline-flex items-center gap-2.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#8A6D3B]">
                  <span className="w-5 h-px bg-[#C7A66B]" aria-hidden="true" />
                  <span>How Virtual Consultation Works</span>
                  <span className="w-5 h-px bg-[#C7A66B]" aria-hidden="true" />
                </p>
                <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#00271E]">
                  A Simple &amp; Luxurious Experience
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-2">
                {[
                  {
                    num: '1',
                    icon: CalendarIcon,
                    title: 'Choose a Time',
                    desc: 'Select a convenient date and time.',
                  },
                  {
                    num: '2',
                    icon: Video,
                    title: 'Meet Our Expert',
                    desc: 'Join a secure video call.',
                  },
                  {
                    num: '3',
                    icon: Gem,
                    title: 'Explore Collections',
                    desc: 'View and discuss our collection.',
                  },
                  {
                    num: '4',
                    icon: Check,
                    title: 'Find Your Perfect Piece',
                    desc: 'Make your selection with confidence.',
                  },
                ].map((step) => (
                  <div key={step.num} className="flex flex-col items-center text-center space-y-2.5">
                    <span className="w-7 h-7 rounded-full bg-[#00271E] text-white font-mono text-xs font-semibold flex items-center justify-center">
                      {step.num}
                    </span>
                    <step.icon className="w-5 h-5 text-[#00271E]" strokeWidth={1.6} />
                    <h3 className="text-xs sm:text-sm font-semibold text-[#00271E]">
                      {step.title}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-[#616764] leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Crisp Sunlit Salon Consultation Display */}
            <div className="lg:col-span-5">
              <div className="overflow-hidden border border-[#E5DFD5] bg-[#FAF8F5] shadow-[0_14px_34px_rgba(0,39,30,0.08)]">
                <img
                  src={salonDisplayImg}
                  alt="Private salon display featuring an emerald and diamond necklace, tablet preview of an emerald halo ring, and presentation box"
                  referrerPolicy="no-referrer"
                  className="w-full aspect-[16/10] object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5: BOOK YOUR APPOINTMENT — INTERACTIVE 4-COLUMN LUXURY BOOKING MODULE */}
      <section
        id="book-appointment-section"
        className="bg-[#F9F3EA] py-16 sm:py-20 border-b border-[#EAE0D0]"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center space-y-2">
            <p className="inline-flex items-center gap-3 text-[11px] font-semibold tracking-[0.2em] uppercase text-[#8A6D3B]">
              <span className="w-8 h-px bg-[#C7A66B]" aria-hidden="true" />
              <span>Book Your Appointment</span>
              <span className="w-8 h-px bg-[#C7A66B]" aria-hidden="true" />
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#00271E]">
              A Simple &amp; Luxurious Experience
            </h2>
            <p className="text-xs sm:text-sm text-[#5C6360]">
              Choose a time, meet our expert, and discover the perfect gemstone or jewellery.
            </p>
          </div>

          {/* Main Elevated White Booking Card */}
          <div className="bg-white border border-[#E6DCCB] shadow-[0_12px_36px_rgba(0,39,30,0.06)] p-6 sm:p-8 lg:p-9">
            {confirmedBooking ? (
              /* CRYSTAL-CLEAR APPOINTMENT CONFIRMATION SUCCESS STATE */
              <div className="max-w-2xl mx-auto py-6 text-center space-y-6">
                <div className="w-14 h-14 mx-auto rounded-full bg-[#15803D] text-white flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7" />
                </div>

                <div className="space-y-2">
                  <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#15803D] font-bold">
                    Appointment Confirmed · Ref #{confirmedBooking.refCode}
                  </p>
                  <h3 className="font-serif text-3xl sm:text-4xl text-[#00271E]">
                    Thank You, {confirmedBooking.name}!
                  </h3>
                  <p className="text-sm text-[#5C6360] leading-relaxed">
                    Your private{' '}
                    <strong className="text-[#00271E]">{confirmedBooking.consultationType}</strong>{' '}
                    has been successfully scheduled. We have sent your private video consultation
                    link and calendar invite to{' '}
                    <strong className="text-[#00271E]">{confirmedBooking.email}</strong>.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FAF8F5] border border-[#E6DCCB] p-5 text-left text-xs">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#8A6D3B]">
                      Date &amp; Time
                    </p>
                    <p className="font-semibold text-[#00271E] mt-1">
                      {confirmedBooking.dateLabel}
                    </p>
                    <p className="font-mono text-[#00271E]">{confirmedBooking.timeSlot}</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#8A6D3B]">
                      Consultation
                    </p>
                    <p className="font-semibold text-[#00271E] mt-1">
                      {confirmedBooking.consultationType}
                    </p>
                    <p className="text-[#15803D] font-medium">Complimentary 1-on-1</p>
                  </div>
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#8A6D3B]">
                      Contact
                    </p>
                    <p className="font-semibold text-[#00271E] mt-1">{confirmedBooking.phone}</p>
                    <p className="text-[#616764] truncate">{confirmedBooking.email}</p>
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setConfirmedBooking(null)}
                    className="px-6 py-3 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#143D33] transition-colors cursor-pointer"
                  >
                    Book Another Appointment
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('account')}
                    className="px-6 py-3 border border-[#00271E] text-[#00271E] text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                  >
                    View in My Profile
                  </button>
                </div>
              </div>
            ) : (
              /* 4-COLUMN INTERACTIVE BOOKING GRID MATCHING REFERENCE SCREENSHOT 3 */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 lg:divide-x divide-[#ECE6DC]">
                {/* Column 1: Virtual Consultation Video Preview */}
                <div className="lg:col-span-3 lg:pr-7 flex flex-col justify-between space-y-4">
                  <button
                    type="button"
                    onClick={() => setVideoModalOpen(true)}
                    aria-label="Watch our virtual consultation preview"
                    className="group relative w-full aspect-square overflow-hidden bg-[#061A15] border border-[#DEDCE2] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00271E]"
                  >
                    <img
                      src={videoRingThumbImg}
                      alt="Emerald three-stone diamond ring preview for virtual consultation"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                      <span className="w-12 h-12 rounded-full bg-[#00271E]/90 border-2 border-[#E5C890] text-[#F2DCAD] flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setVideoModalOpen(true)}
                    className="inline-flex items-center justify-center gap-2 py-2.5 border-b border-[#E6DCCB] text-xs font-semibold text-[#00271E] hover:text-[#8A6D3B] transition-colors cursor-pointer"
                  >
                    <span className="w-4 h-4 rounded-full bg-[#00271E] text-white inline-flex items-center justify-center">
                      <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                    </span>
                    <span>Watch Our Virtual Consultation</span>
                  </button>
                </div>

                {/* Column 2: Step 1 — Interactive Monthly Calendar */}
                <div className="lg:col-span-3 lg:px-7 space-y-5">
                  <div className="flex flex-col items-center text-center space-y-1.5">
                    <span className="w-6 h-6 rounded-full bg-[#00271E] text-white font-mono text-[11px] font-semibold flex items-center justify-center">
                      1
                    </span>
                    <CalendarIcon className="w-4 h-4 text-[#00271E]" strokeWidth={1.7} />
                    <h3 className="font-serif text-lg font-medium text-[#00271E]">Choose a Time</h3>
                    <p className="text-[11px] text-[#616764]">
                      Select a convenient date and time.
                    </p>
                  </div>

                  <div className="pt-1 space-y-3">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={handlePrevMonth}
                        aria-label="Previous month"
                        className="w-7 h-7 flex items-center justify-center text-[#00271E] hover:bg-[#F5F0E6] cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <span className="text-xs font-semibold text-[#00271E]">
                        {MONTH_NAMES[calMonth]} {calYear}
                      </span>
                      <button
                        type="button"
                        onClick={handleNextMonth}
                        aria-label="Next month"
                        className="w-7 h-7 flex items-center justify-center text-[#00271E] hover:bg-[#F5F0E6] cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-7 gap-1 text-center">
                      {WEEKDAYS.map((day) => (
                        <span
                          key={day}
                          className="text-[10px] font-semibold text-[#717975] py-1"
                        >
                          {day}
                        </span>
                      ))}
                      {calendarCells.map((dayNum, idx) =>
                        dayNum === null ? (
                          <span key={`empty-${idx}`} className="h-7" />
                        ) : (
                          <button
                            key={dayNum}
                            type="button"
                            onClick={() => setSelectedDay(dayNum)}
                            className={`h-7 text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                              selectedDay === dayNum
                                ? 'bg-[#00271E] text-white font-bold'
                                : 'text-[#2F3033] hover:bg-[#F5F0E6]'
                            }`}
                          >
                            {dayNum}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>

                {/* Column 3: Step 2 — Meet Our Expert & Time Slot Grid */}
                <div className="lg:col-span-3 lg:px-7 space-y-5">
                  <div className="flex flex-col items-center text-center space-y-1.5">
                    <span className="w-6 h-6 rounded-full bg-[#00271E] text-white font-mono text-[11px] font-semibold flex items-center justify-center">
                      2
                    </span>
                    <Video className="w-4 h-4 text-[#00271E]" strokeWidth={1.7} />
                    <h3 className="font-serif text-lg font-medium text-[#00271E]">
                      Meet Our Expert
                    </h3>
                    <p className="text-[11px] text-[#616764]">Join a secure video call.</p>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <p className="text-xs font-semibold text-[#00271E]">Select Time</p>
                    <div className="grid grid-cols-2 gap-2.5">
                      {TIME_SLOTS.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedTime(slot)}
                          className={`py-2.5 px-2 text-xs font-mono tabular-nums border transition-colors cursor-pointer ${
                            selectedTime === slot
                              ? 'bg-[#00271E] text-white border-[#00271E] font-semibold'
                              : 'bg-white text-[#2F3033] border-[#DEDCE2] hover:border-[#00271E]'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                    <p className="text-[11px] text-[#717975] pt-1">
                      Selected:{' '}
                      <span className="font-semibold text-[#00271E]">
                        {MONTH_NAMES[calMonth]} {selectedDay}, {calYear} · {selectedTime}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Column 4: Step 3 — Explore Collections & Request Form */}
                <form
                  onSubmit={handleSubmitAppointment}
                  className="lg:col-span-3 lg:pl-7 space-y-3.5"
                >
                  <div className="flex flex-col items-center text-center space-y-1.5 pb-1">
                    <span className="w-6 h-6 rounded-full bg-[#00271E] text-white font-mono text-[11px] font-semibold flex items-center justify-center">
                      3
                    </span>
                    <Gem className="w-4 h-4 text-[#00271E]" strokeWidth={1.7} />
                    <h3 className="font-serif text-lg font-medium text-[#00271E]">
                      Explore Collections
                    </h3>
                    <p className="text-[11px] text-[#616764]">
                      View and discuss our collection.
                    </p>
                  </div>

                  {formError && (
                    <div className="p-2.5 bg-[#FFDAD6] border border-[#BA1A1A] text-[11px] text-[#BA1A1A] font-medium">
                      {formError}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="appt-type"
                      className="block text-[11px] font-semibold text-[#00271E] mb-1"
                    >
                      Consultation Type *
                    </label>
                    <select
                      id="appt-type"
                      value={consultationLabel}
                      onChange={(e) => setConsultationLabel(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-[#D8D3C9] text-xs text-[#2F3033] focus:outline-none focus:border-[#00271E]"
                    >
                      {CONSULTATION_TYPES.map((ct) => (
                        <option key={ct.label} value={ct.label}>
                          {ct.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="appt-name"
                      className="block text-[11px] font-semibold text-[#00271E] mb-1"
                    >
                      Full Name *
                    </label>
                    <input
                      id="appt-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your Name"
                      className="w-full px-3 py-2 bg-white border border-[#D8D3C9] text-xs text-[#2F3033] focus:outline-none focus:border-[#00271E]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="appt-email"
                      className="block text-[11px] font-semibold text-[#00271E] mb-1"
                    >
                      Email Address *
                    </label>
                    <input
                      id="appt-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-3 py-2 bg-white border border-[#D8D3C9] text-xs text-[#2F3033] focus:outline-none focus:border-[#00271E]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="appt-phone"
                      className="block text-[11px] font-semibold text-[#00271E] mb-1"
                    >
                      Phone Number *
                    </label>
                    <input
                      id="appt-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 (555) 123-4567"
                      className="w-full px-3 py-2 bg-white border border-[#D8D3C9] text-xs text-[#2F3033] focus:outline-none focus:border-[#00271E]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-4 bg-[#00271E] text-white text-xs font-semibold tracking-[0.04em] hover:bg-[#143D33] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <span>
                      {submitting ? 'Confirming Appointment...' : 'Request My Appointment'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 6: FEATURED COLLECTION ("TIMELESS ELEGANCE") + FREQUENTLY ASKED QUESTIONS */}
      <section className="bg-[#F9F9FB] py-16 sm:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Intro */}
            <div className="lg:col-span-3 space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-4 h-px bg-[#8A6D3B]" aria-hidden="true" />
                <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#8A6D3B]">
                  Featured Collection
                </span>
              </div>
              <h2 className="font-serif text-3xl font-normal text-[#00271E] leading-tight">
                Timeless Elegance
              </h2>
              <p className="text-xs text-[#5C6360] leading-relaxed">
                Discover our curated selection of rare gemstones and exquisite jewellery.
              </p>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onFilterJewelry('All', false)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#00271E] text-white text-xs font-semibold hover:bg-[#143D33] transition-colors cursor-pointer"
                >
                  <span>Explore Collection</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Center: 3 High-Clarity Zambian Emerald Showcase Pieces */}
            <div className="lg:col-span-5 grid grid-cols-3 gap-3.5">
              {[
                {
                  img: videoRingThumbImg,
                  gem: featuredGems.emerald,
                  label: 'Kagem Step-Cut Emerald Ring',
                },
                {
                  img: '/images/hero_zambian_emerald_suite.jpg',
                  gem: featuredGems.cushion,
                  label: 'Zambian Emerald Baguette Ring',
                },
                {
                  img: '/images/zambian_emerald_earrings.jpg',
                  gem: featuredGems.pear,
                  label: 'Kamakanga Pear Emerald Drops',
                },
              ].map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onInspectGem(item.gem)}
                  aria-label={`Inspect ${item.label}`}
                  className="group aspect-square overflow-hidden border border-[#E2DDD4] bg-white hover:border-[#00271E] transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                >
                  <img
                    src={item.img}
                    alt={item.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>

            {/* Right: Frequently Asked Questions Accordion */}
            <div className="lg:col-span-4 space-y-3">
              <h3 className="font-serif text-2xl font-normal text-[#00271E]">
                Frequently Asked Questions
              </h3>
              <div className="divide-y divide-[#DDD8CE] border-t border-b border-[#DDD8CE]">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqIndex === idx;
                  return (
                    <div key={item.q} className="py-3">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="w-full flex items-center justify-between gap-3 text-left text-xs sm:text-[13px] font-medium text-[#00271E] hover:text-[#8A6D3B] transition-colors cursor-pointer"
                      >
                        <span>{item.q}</span>
                        {isOpen ? (
                          <Minus className="w-3.5 h-3.5 shrink-0 text-[#8A6D3B]" />
                        ) : (
                          <Plus className="w-3.5 h-3.5 shrink-0 text-[#00271E]" />
                        )}
                      </button>
                      {isOpen && (
                        <p className="mt-2.5 text-xs text-[#5C6360] leading-relaxed pr-5">
                          {item.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VIRTUAL CONSULTATION PREVIEW LIGHTBOX (When clicking Play Video) */}
      {videoModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#00271E]/75 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Virtual consultation preview"
          onClick={() => setVideoModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl bg-white border border-[#DEDCE2] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#EFEDF1] flex items-center justify-between">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#8A6D3B]">
                  Live Gemologist Session Preview
                </p>
                <h3 className="font-serif text-2xl text-[#00271E]">
                  Inside Your 1-on-1 Virtual Consultation
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVideoModalOpen(false)}
                aria-label="Close preview"
                className="w-9 h-9 border border-[#DEDCE2] flex items-center justify-center text-[#00271E] hover:bg-[#EFEDF1] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <GemstoneVideoPlayer gem={featuredGems.emerald} className="w-full" />
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-xs text-[#5C6360] max-w-md">
                  Inspect vivid emeralds, diamonds, sapphires, and rubies under calibrated daylight
                  loupes live with our graduate gemologists.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setVideoModalOpen(false);
                    scrollToBooking();
                  }}
                  className="px-5 py-2.5 bg-[#00271E] text-white text-xs font-bold uppercase tracking-[0.08em] hover:bg-[#143D33] cursor-pointer"
                >
                  Reserve Your Time Slot
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
