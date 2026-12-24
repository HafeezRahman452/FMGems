import React, { useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import type { ActivePage } from './Navbar';
import { useStore } from '../context/StoreContext';
import footerEmeraldCrystals from '../assets/images/footer_emerald_crystals_1797433070775.jpg';

type PolicyKey = 'shipping' | 'faqs' | 'privacy' | 'terms' | 'cookies' | null;

const POLICY_CONTENT: Record<
  Exclude<PolicyKey, null>,
  { title: string; subtitle: string; points: { heading: string; body: string }[] }
> = {
  shipping: {
    title: 'Shipping & Returns',
    subtitle: 'Complimentary armored courier delivery & 30-day evaluation guarantee.',
    points: [
      {
        heading: 'Insured Worldwide Delivery',
        body: 'Every loose gemstone and custom jewelry creation ships fully insured via FedEx Priority Vault or Brink’s Armored Courier with signature verification at no extra charge.',
      },
      {
        heading: '30-Day Inspection & Returns',
        body: 'Evaluate your certified stone or jewelry in natural light at home. Unworn pieces in original laboratory-sealed condition qualify for a full refund or exchange within 30 days.',
      },
      {
        heading: 'Complimentary Resizing & Care',
        body: 'Enjoy one complimentary ring resize within 60 days and lifetime ultrasonic inspection at our atelier.',
      },
    ],
  },
  faqs: {
    title: 'Frequently Asked Questions',
    subtitle: 'Direct answers from our graduate gemologists.',
    points: [
      {
        heading: 'Are all Zambian emeralds independently certified?',
        body: 'Yes. Every natural Zambian emerald from Kagem, Kafubu, Kamakanga, and Chantete is accompanied by an original GIA, AGL, IGI, or Gübelin grading dossier confirming Zambian origin and transparent oil-treatment disclosure.',
      },
      {
        heading: 'Can I set any loose stone into a ring or pendant?',
        body: 'Yes. Open any gemstone detail page and select Ring, Pendant, or Bracelet to preview your exact stone mounted in our Essential, Majestic, Halo, or Nature settings.',
      },
      {
        heading: 'How long does custom setting craftsmanship take?',
        body: 'Hand-forged custom mountings are milled to the exact millimeter of your chosen stone and ship within 7–10 business days.',
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'Discretion and protection for every private client.',
    points: [
      {
        heading: 'Client Data Confidentiality',
        body: 'Your account profile, ring measurements, saved designs, and shipping addresses are encrypted and used strictly to fulfill orders and private gemologist consultations.',
      },
      {
        heading: 'Zero Third-Party Sale',
        body: 'We never sell, rent, or trade client personal information or order histories to external marketing networks.',
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    subtitle: 'Transparent provenance, pricing, and bespoke commission terms.',
    points: [
      {
        heading: 'Natural Provenance & Pricing',
        body: 'Because natural fine gemstones are one-of-a-kind, inventory availability is confirmed immediately upon order verification.',
      },
      {
        heading: 'Bespoke Commissions',
        body: 'Custom-engraved and bespoke CAD pieces undergo client blueprint sign-off before goldsmith casting begins.',
      },
    ],
  },
  cookies: {
    title: 'Cookie Settings',
    subtitle: 'Manage essential session preferences.',
    points: [
      {
        heading: 'Essential Storefront Storage',
        body: 'Required to preserve your shopping bag, currency selection, wishlist, and signed-in client session across visits.',
      },
      {
        heading: 'Personalization Preferences',
        body: 'Remembers your preferred viewing currency and recently inspected gemstones for faster comparison.',
      },
    ],
  },
};

function FooterBrandCrest() {
  return (
    <svg
      width="56"
      height="56"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="mx-auto drop-shadow-[0_6px_18px_rgba(16,185,129,0.28)]"
    >
      {/* Crisp faceted white-gold outer octagon */}
      <polygon
        points="20,4 44,4 60,20 60,44 44,60 20,60 4,44 4,20"
        fill="#063B2A"
        stroke="#E6EFEA"
        strokeWidth="2.4"
      />
      {/* Facet corner bevel lines */}
      <line x1="20" y1="4" x2="23" y2="11" stroke="#A7D3C2" strokeWidth="1.2" />
      <line x1="44" y1="4" x2="41" y2="11" stroke="#A7D3C2" strokeWidth="1.2" />
      <line x1="60" y1="20" x2="53" y2="23" stroke="#A7D3C2" strokeWidth="1.2" />
      <line x1="60" y1="44" x2="53" y2="41" stroke="#A7D3C2" strokeWidth="1.2" />
      <line x1="44" y1="60" x2="41" y2="53" stroke="#A7D3C2" strokeWidth="1.2" />
      <line x1="20" y1="60" x2="23" y2="53" stroke="#A7D3C2" strokeWidth="1.2" />
      <line x1="4" y1="44" x2="11" y2="41" stroke="#A7D3C2" strokeWidth="1.2" />
      <line x1="4" y1="20" x2="11" y2="23" stroke="#A7D3C2" strokeWidth="1.2" />
      {/* Inner faceted emerald table */}
      <polygon
        points="23,11 41,11 53,23 53,41 41,53 23,53 11,41 11,23"
        fill="#0A5C41"
        stroke="#B8DFD0"
        strokeWidth="1.4"
      />
      {/* Champagne gold signature center rectangle */}
      <rect
        x="22.5"
        y="19"
        width="19"
        height="26"
        rx="4"
        fill="#074B35"
        stroke="#D8B365"
        strokeWidth="2.2"
      />
    </svg>
  );
}

export function Footer({ onNavigate }: { onNavigate: (page: ActivePage) => void }) {
  const { showToast } = useStore();
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [activePolicy, setActivePolicy] = useState<PolicyKey>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!cleaned || !cleaned.includes('@')) {
      showToast('Please enter a valid email address.');
      return;
    }
    setSubscribed(true);
    setEmail('');
    showToast('Welcome — you are subscribed to our exclusive vault updates.');
  };

  const socialItems: { label: string; icon: React.ReactNode }[] = [
    {
      label: 'Facebook',
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
          <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.7v3h2.5V21h3.3z" />
        </svg>
      ),
    },
    {
      label: 'Instagram',
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="w-3.5 h-3.5" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      ),
    },
    {
      label: 'YouTube',
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
          <path d="M21.6 7.2a2.7 2.7 0 0 0-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5a2.7 2.7 0 0 0-1.9 1.9C2 8.9 2 12 2 12s0 3.1.4 4.8a2.7 2.7 0 0 0 1.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 0 0 1.9-1.9c.4-1.7.4-4.8.4-4.8s0-3.1-.4-4.8zM10 15.1V8.9l5.2 3.1-5.2 3.1z" />
        </svg>
      ),
    },
    {
      label: 'Pinterest',
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
          <path d="M12.2 3C7.3 3 4.5 6.3 4.5 9.9c0 1.7.9 3.8 2.4 4.5.2.1.4 0 .4-.2l.4-1.4c0-.1 0-.3-.1-.4-.5-.6-.9-1.6-.9-2.6 0-2.5 1.9-4.8 5.1-4.8 2.8 0 4.7 1.9 4.7 4.5 0 3-1.5 5.1-3.5 5.1-1.1 0-1.9-.9-1.6-2 .3-1.3.9-2.7.9-3.6 0-.8-.5-1.5-1.4-1.5-1.1 0-2 1.1-2 2.7 0 1 .3 1.7.3 1.7l-1.3 5.5c-.4 1.6-.1 3.5 0 3.7 0 .1.2.1.2 0 .1-.1 1.4-1.8 1.9-3.4l.7-2.6c.4.7 1.4 1.3 2.6 1.3 3.4 0 5.9-3.1 5.9-7C19.2 6 16.4 3 12.2 3z" />
        </svg>
      ),
    },
    {
      label: 'LinkedIn',
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5" aria-hidden="true">
          <path d="M6.9 8.5H3.8V19h3.1V8.5zM5.3 3.7a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6zM20.2 13c0-3.1-1.7-4.8-4.2-4.8-1.9 0-2.8 1-3.3 1.8V8.5H9.6V19h3.1v-5.5c0-1.4.7-2.4 2-2.4 1.2 0 2 .8 2 2.4V19h3.5V13z" />
        </svg>
      ),
    },
  ];

  return (
    <>
      <footer className="relative mt-16 bg-[#021B11] text-[#F4F6F4] overflow-hidden border-t border-[#C8A65E]/30">
        {/* Right-Edge High-Clarity Natural Emerald Crystals Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-[340px] sm:w-[440px] lg:w-[540px] select-none overflow-hidden"
        >
          <img
            src={footerEmeraldCrystals}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-right contrast-[1.06] saturate-[1.08]"
          />
          {/* Seamless left fade into pure #021B11 so all text stays 100% razor sharp */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#021B11] via-[#021B11]/65 via-38% to-transparent" />
          <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-[#021B11]/70 to-transparent" />
        </div>

        {/* Main 4-Column Footer Body */}
        <div className="relative z-10 max-w-[1340px] mx-auto px-6 sm:px-8 lg:px-12 pt-11 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-0 items-center">
            {/* Column 1: Centered Brand Crest + Serif Wordmark */}
            <div className="lg:col-span-3 flex flex-col items-center justify-center text-center lg:pr-8">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFBE72] rounded-md px-2 py-1"
              >
                <FooterBrandCrest />
                <p className="font-serif text-[32px] sm:text-[34px] font-medium tracking-[0.02em] text-[#F9F8F4] leading-none mt-3">
                  Gemstone
                </p>
                <p className="text-[11px] font-semibold tracking-[0.26em] uppercase text-[#D2AE63] mt-2">
                  Haute Joaillerie
                </p>
              </button>
            </div>

            {/* Column 2: Quick Links */}
            <div className="lg:col-span-3 lg:border-l lg:border-[#C8A65E]/35 lg:px-10 py-1">
              <h3 className="text-[15px] font-semibold text-white tracking-[0.01em] mb-4">
                Quick Links
              </h3>
              <ul className="space-y-2.5 text-[13.5px] text-[#E1EAE5]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('jewelry')}
                    className="hover:text-[#DFBE72] transition-colors cursor-pointer"
                  >
                    Shop Jewellery
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('gemstones')}
                    className="hover:text-[#DFBE72] transition-colors cursor-pointer"
                  >
                    Shop Gemstones
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('bespoke')}
                    className="hover:text-[#DFBE72] transition-colors cursor-pointer"
                  >
                    Book an Appointment
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('journal')}
                    className="hover:text-[#DFBE72] transition-colors cursor-pointer"
                  >
                    About Us
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Customer Care */}
            <div className="lg:col-span-2 lg:border-l lg:border-[#C8A65E]/35 lg:px-8 py-1">
              <h3 className="text-[15px] font-semibold text-white tracking-[0.01em] mb-4">
                Customer Care
              </h3>
              <ul className="space-y-2.5 text-[13.5px] text-[#E1EAE5]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('bespoke')}
                    className="hover:text-[#DFBE72] transition-colors cursor-pointer"
                  >
                    Contact Us
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy('shipping')}
                    className="hover:text-[#DFBE72] transition-colors cursor-pointer"
                  >
                    Shipping &amp; Returns
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy('faqs')}
                    className="hover:text-[#DFBE72] transition-colors cursor-pointer"
                  >
                    FAQs
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActivePolicy('privacy')}
                    className="hover:text-[#DFBE72] transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 4: Stay Connected + Newsletter */}
            <div className="lg:col-span-4 lg:border-l lg:border-[#C8A65E]/35 lg:pl-10 lg:pr-16 py-1">
              <h3 className="text-[15px] font-semibold text-white tracking-[0.01em] mb-3.5">
                Stay Connected
              </h3>

              {/* 5 Circular Social Icons */}
              <div className="flex items-center gap-2.5 mb-4">
                {socialItems.map((soc) => (
                  <button
                    key={soc.label}
                    type="button"
                    aria-label={soc.label}
                    onClick={() => showToast(`Follow Gemstone Haute Joaillerie on ${soc.label}.`)}
                    className="w-8 h-8 rounded-full bg-[#09281B]/90 border border-[#C8A65E]/35 text-white hover:border-[#DFBE72] hover:text-[#DFBE72] hover:bg-[#0D3826] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {soc.icon}
                  </button>
                ))}
              </div>

              <p className="text-[12.5px] text-[#DCE6E0] mb-2.5">
                Join our newsletter for exclusive updates.
              </p>

              <form onSubmit={handleSubscribe} className="flex items-stretch max-w-[330px] shadow-md">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (subscribed) setSubscribed(false);
                  }}
                  placeholder="Your email address"
                  aria-label="Your email address"
                  className="flex-1 min-w-0 bg-[#FAF8F4] text-[#052319] placeholder:text-[#66706B] px-3.5 py-2.5 text-[13px] rounded-l-[3px] focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to newsletter"
                  className="px-4 bg-[#C49F58] hover:bg-[#D5B26A] text-[#042016] rounded-r-[3px] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  {subscribed ? (
                    <Check className="w-4 h-4 stroke-[2.4]" />
                  ) : (
                    <ArrowRight className="w-4 h-4 stroke-[2]" />
                  )}
                </button>
              </form>
              {subscribed && (
                <p className="text-[11.5px] text-[#9BE2C3] mt-2">
                  Subscribed to Private Vault Dispatch.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Champagne-Gold Horizontal Rule + Bottom Copyright & Legal Bar */}
        <div className="relative z-10 border-t border-[#C8A65E]/45">
          <div className="max-w-[1340px] mx-auto px-6 sm:px-8 lg:px-12 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#D7E3DC]">
            <p>© {new Date().getFullYear()} Gemstone. All rights reserved.</p>
            <div className="flex flex-wrap items-center justify-center gap-3 lg:pr-24">
              <button
                type="button"
                onClick={() => setActivePolicy('terms')}
                className="hover:text-[#DFBE72] transition-colors cursor-pointer"
              >
                Terms of Service
              </button>
              <span className="text-[#C8A65E]/50" aria-hidden="true">
                |
              </span>
              <button
                type="button"
                onClick={() => setActivePolicy('privacy')}
                className="hover:text-[#DFBE72] transition-colors cursor-pointer"
              >
                Privacy Policy
              </button>
              <span className="text-[#C8A65E]/50" aria-hidden="true">
                |
              </span>
              <button
                type="button"
                onClick={() => setActivePolicy('cookies')}
                className="hover:text-[#DFBE72] transition-colors cursor-pointer"
              >
                Cookie Settings
              </button>
            </div>
          </div>
        </div>

        {/* Subtle Dark Emerald Finish Strip */}
        <div className="relative z-10 h-5 bg-[#01150D]/80 border-t border-white/[0.04]" />
      </footer>

      {/* Policy & Customer Care Clean Info Modal */}
      {activePolicy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
            onClick={() => setActivePolicy(null)}
          />
          <div className="relative z-10 w-full max-w-lg bg-[#FAF9F5] border border-[#DFD5C5] rounded-xl shadow-2xl overflow-hidden">
            <div className="bg-[#021B11] text-white px-6 py-4 flex items-center justify-between border-b border-[#C8A65E]/35">
              <div>
                <h4 className="font-serif text-xl font-medium text-[#F6F2EA]">
                  {POLICY_CONTENT[activePolicy].title}
                </h4>
                <p className="text-xs text-[#BFD0C7] mt-0.5">
                  {POLICY_CONTENT[activePolicy].subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                aria-label="Close dialog"
                className="w-8 h-8 rounded-lg hover:bg-white/10 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
              {POLICY_CONTENT[activePolicy].points.map((pt) => (
                <div key={pt.heading} className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#00271E]">
                    {pt.heading}
                  </p>
                  <p className="text-[13px] leading-relaxed text-[#4C5550]">{pt.body}</p>
                </div>
              ))}
            </div>
            <div className="px-6 py-3.5 bg-[#F2ECE0] border-t border-[#E4DAC8] flex justify-end">
              <button
                type="button"
                onClick={() => setActivePolicy(null)}
                className="px-5 py-2 rounded bg-[#021B11] text-[#F6F2EA] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#0B3A27] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
