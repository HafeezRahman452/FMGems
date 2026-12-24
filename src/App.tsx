import React, { useState } from 'react';
import {
  StoreProvider,
  useStore,
  type CartItem,
  type SavedDesignDoc,
  type WishlistDoc,
} from './context/StoreContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar, type ActivePage } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { GemstoneCatalogView } from './components/GemstoneCatalogView';
import { HighJewelryView } from './components/HighJewelryView';
import { BespokeView } from './components/BespokeView';
import { AccountView, type AccountTab } from './components/AccountView';
import { AuthPage, type AuthMode } from './components/AuthPage';
import { CheckoutPage } from './components/CheckoutPage';
import { OrderTrackingPage } from './components/OrderTrackingPage';
import { EmeraldJournalSearchView } from './components/EmeraldJournalSearchView';
import { GemstoneDetailPage } from './components/GemstoneDetailPage';
import { JewelryDetailPage } from './components/JewelryDetailPage';
import { JewelrySettingsPage } from './components/JewelrySettingsPage';
import {
  SettingDetailPage,
  type ConfiguredSettingSelection,
} from './components/SettingDetailPage';
import { JewelryReviewPage } from './components/JewelryReviewPage';
import { ShoppingCartPage } from './components/ShoppingCartPage';
import { AdminDashboardPage } from './components/AdminDashboardPage';
import { VaultSearchView } from './components/VaultSearchView';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { WishlistPage } from './components/WishlistPage';
import { Footer } from './components/Footer';
import type {
  GemstoneItem,
  GemstoneShape,
  GemstoneType,
  JewelryCategory,
  JewelryPiece,
  MetalKey,
} from './data/catalog';
import {
  findSettingById,
  getSettingsByKind,
  SETTING_METAL_MAP,
  type JewelrySettingItem,
  type SettingKind,
  type SettingMetalKey,
} from './data/settingsCatalog';

/**
 * Maps any ready-to-wear High Jewelry or Gift piece to its closest certified GemstoneItem
 * so clicking ANY product in JEWELRY, GIFTS, BESPOKE, DIAMONDS, GEMSTONES, or ENGAGEMENT & BRIDAL
 * opens the exact same unified Product Detail Page -> Ring/Pendant/Bracelet Settings -> Review -> Cart flow.
 */
function resolveGemForJewelryPiece(
  piece: JewelryPiece,
  gemstones: GemstoneItem[],
): GemstoneItem {
  const text = `${piece.title} ${piece.primaryGem} ${piece.description}`.toLowerCase();

  const detectType = (): GemstoneType | null => {
    if (text.includes('padparadscha')) return 'Padparadscha';
    if (text.includes('paraiba')) return 'Paraiba Tourmaline';
    if (text.includes('tanzanite')) return 'Tanzanite';
    if (text.includes('aquamarine')) return 'Aquamarine';
    if (text.includes('alexandrite')) return 'Alexandrite';
    if (text.includes('peridot')) return 'Peridot';
    if (text.includes('yellow sapphire')) return 'Yellow Sapphire';
    if (text.includes('emerald') && !text.includes('emerald-cut') && !text.includes('emerald cut')) {
      return 'Emerald';
    }
    if (text.includes('ruby') || text.includes('rubies')) return 'Ruby';
    if (text.includes('sapphire')) return 'Blue Sapphire';
    if (text.includes('diamond')) return 'Diamond';
    return null;
  };

  const detectShape = (): GemstoneShape | null => {
    if (text.includes('asscher')) return 'Asscher';
    if (text.includes('emerald-cut') || text.includes('emerald cut')) return 'Emerald Cut';
    if (text.includes('cushion')) return 'Cushion';
    if (text.includes('pear')) return 'Pear';
    if (text.includes('oval')) return 'Oval';
    if (text.includes('radiant')) return 'Radiant';
    if (text.includes('marquise')) return 'Marquise';
    if (text.includes('princess')) return 'Princess';
    if (text.includes('heart')) return 'Heart';
    if (text.includes('round')) return 'Round';
    return null;
  };

  const targetType = detectType();
  const targetShape = detectShape();

  if (targetType && targetShape) {
    const exact = gemstones.find((g) => g.type === targetType && g.shape === targetShape);
    if (exact) return exact;
  }
  if (targetType) {
    const byType =
      gemstones.find((g) => g.type === targetType && g.featured) ??
      gemstones.find((g) => g.type === targetType);
    if (byType) return byType;
  }
  return gemstones[0];
}

function GemstoneShell() {
  const { gemstones, jewelryCollections, toast, addToCart, setCartOpen } = useStore();

  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [searchOriginPage, setSearchOriginPage] = useState<ActivePage>('home');
  const [vaultSearchQuery, setVaultSearchQuery] = useState<string>('');
  const [returnSearchPage, setReturnSearchPage] = useState<ActivePage>('journal');
  const [gemTypeFilter, setGemTypeFilter] = useState<GemstoneType | 'All'>('All');
  const [gemShapeFilter, setGemShapeFilter] = useState<string>('All');
  const [gemSearchFilter, setGemSearchFilter] = useState<string>('');
  const [jewelryCategory, setJewelryCategory] = useState<JewelryCategory | 'All'>('All');

  // Complete Unified Custom Jewelry Flow State (shared by Engagement & Bridal, Gemstones, Jewelry, Diamonds, Bespoke & Gifts):
  // Product Detail Page -> Settings List (Ring / Pendant / Bracelet) -> Setting Detail Page -> Review Page -> Shopping Cart Page
  const [flowGem, setFlowGem] = useState<GemstoneItem>(
    () => gemstones[0],
  );
  const [flowJewelry, setFlowJewelry] = useState<JewelryPiece>(
    () => jewelryCollections[0],
  );
  const [flowSettingKind, setFlowSettingKind] = useState<SettingKind>('ring');
  const [flowSetting, setFlowSetting] = useState<JewelrySettingItem>(() => getSettingsByKind('ring')[0]);
  const [flowMetal, setFlowMetal] = useState<SettingMetalKey>('14k-white');
  const [flowConfig, setFlowConfig] = useState<ConfiguredSettingSelection | null>(null);
  const [showOnboardingGuide, setShowOnboardingGuide] = useState<boolean>(false);
  const [seenGuideKinds, setSeenGuideKinds] = useState<Record<SettingKind, boolean>>({
    ring: false,
    pendant: false,
    bracelet: false,
  });

  // Dedicated Auth, Checkout & Live Order Tracking state
  const [checkoutPromo, setCheckoutPromo] = useState<{ promoCode: string; discountPct: number }>({
    promoCode: '',
    discountPct: 0,
  });
  const [authInitialMode, setAuthInitialMode] = useState<AuthMode>('login');
  const [authReturnPage, setAuthReturnPage] = useState<ActivePage>('account');
  const [accountInitialTab, setAccountInitialTab] = useState<AccountTab>('orders');
  const [activeTrackOrderId, setActiveTrackOrderId] = useState<string | null>(null);

  const navigate = (page: ActivePage) => {
    // Route any legacy 'builder' navigation straight into the unified 3-step Ring Settings flow
    if (page === 'builder') {
      handleOpenSettingsKind('ring');
      return;
    }
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFilterGemstone = (type: GemstoneType | 'All', shape?: string, search?: string) => {
    setGemTypeFilter(type);
    setGemShapeFilter(shape || 'All');
    setGemSearchFilter(search ?? '');
    navigate('gemstones');
  };

  const handleFilterJewelry = (category: JewelryCategory | 'All', isGifts = false) => {
    setJewelryCategory(category);
    navigate(isGifts ? 'gifts' : 'jewelry');
  };

  const handleToggleSearch = () => {
    if (activePage === 'search') {
      navigate(searchOriginPage === 'search' ? 'home' : searchOriginPage);
      return;
    }
    setVaultSearchQuery('');
    setSearchOriginPage(activePage);
    setActivePage('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSearchWithQuery = (query?: string) => {
    setVaultSearchQuery(query ?? '');
    if (activePage !== 'search') {
      setSearchOriginPage(activePage);
    }
    setActivePage('search');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /** Clicking ANY gemstone or diamond opens the full dedicated Product Detail Page (never a popup) */
  const handleOpenGemDetailPage = (gem: GemstoneItem) => {
    if (
      activePage === 'journal' ||
      activePage === 'gemstones' ||
      activePage === 'home' ||
      activePage === 'jewelry' ||
      activePage === 'gifts' ||
      activePage === 'bespoke' ||
      activePage === 'search'
    ) {
      setReturnSearchPage(activePage);
    }
    setFlowGem(gem);
    setActivePage('gem-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /** Clicking ANY Zambian Emerald Ring opens its exact dedicated Ring Detail Page */
  const handleOpenJewelryDetailPage = (piece: JewelryPiece) => {
    if (
      activePage === 'jewelry' ||
      activePage === 'gifts' ||
      activePage === 'home' ||
      activePage === 'search' ||
      activePage === 'wishlist' ||
      activePage === 'cart'
    ) {
      setReturnSearchPage(activePage);
    }
    setFlowJewelry(piece);
    setActivePage('jewelry-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /** Entering Ring, Pendant, or Bracelet Settings gallery with the selected stone mounted in every setting */
  const handleAddGemToSettingKind = (gem: GemstoneItem, kind: SettingKind) => {
    setFlowGem(gem);
    setFlowSettingKind(kind);
    const defaultForKind = getSettingsByKind(kind)[0];
    setFlowSetting(defaultForKind);
    if (!seenGuideKinds[kind]) {
      setShowOnboardingGuide(true);
    } else {
      setShowOnboardingGuide(false);
    }
    setActivePage('settings-list');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenSettingsKind = (kind: SettingKind) => {
    handleAddGemToSettingKind(flowGem, kind);
  };

  const handleCustomizeJewelryPiece = (piece: JewelryPiece, kind: SettingKind) => {
    const matchedGem = resolveGemForJewelryPiece(piece, gemstones);
    handleAddGemToSettingKind(matchedGem, kind);
  };

  const handleStartRingWithGem = (gem: GemstoneItem) => {
    handleAddGemToSettingKind(gem, 'ring');
  };

  const handleSelectSettingFromList = (setting: JewelrySettingItem, metal: SettingMetalKey) => {
    setFlowSetting(setting);
    setFlowMetal(metal);
    setActivePage('setting-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmSettingToReview = (config: ConfiguredSettingSelection) => {
    setFlowSetting(config.setting);
    setFlowMetal(config.metal);
    setFlowConfig(config);
    setActivePage('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddLooseGemAndGoToCart = (gem: GemstoneItem) => {
    addToCart(
      {
        cartKey: `loose-${gem.id}`,
        itemType: 'gemstone',
        title: gem.title,
        subtitle: `${gem.carat.toFixed(2)} ct ${gem.shape} · ${gem.origin} · ${gem.certification} ${gem.certificateNumber}`,
        price: gem.price,
        quantity: 1,
        swatchColor: gem.swatchColor,
        imageUrl: gem.imageUrl,
        meta: { gemstoneId: gem.id },
      },
      false,
    );
    setCartOpen(false);
    setActivePage('cart');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddCompletePieceToCart = () => {
    if (!flowConfig) return;
    const {
      setting,
      metal,
      prong,
      chainLength,
      chainWidth,
      ringSize,
      engraving,
      braceletLength,
      settingTotalPrice,
    } = flowConfig;
    const metalInfo = SETTING_METAL_MAP[metal] ?? SETTING_METAL_MAP['14k-white'];
    const kindLabel =
      setting.kind === 'pendant' ? 'Pendant' : setting.kind === 'bracelet' ? 'Bracelet' : 'Ring';

    const mappedMetal: MetalKey =
      metal === 'platinum'
        ? 'platinum'
        : metal.includes('rose')
          ? '18k-rose'
          : metal.includes('white')
            ? '18k-white'
            : '18k-yellow';

    const specDetail =
      setting.kind === 'pendant'
        ? `${chainLength} · ${chainWidth} chain · ${prong} prong`
        : setting.kind === 'bracelet'
          ? `${braceletLength} · ${prong} prong`
          : `US Size ${ringSize} · ${prong} prong${engraving ? ` · Engraved "${engraving}"` : ''}`;

    addToCart(
      {
        cartKey: `custom-${setting.kind}-${flowGem.id}-${setting.id}-${metal}-${prong}-${ringSize}-${chainLength}-${chainWidth}`,
        itemType: 'custom-ring',
        title: `Custom ${kindLabel}: ${flowGem.carat.toFixed(2)} ct ${flowGem.shape} ${flowGem.type} in ${setting.title}`,
        subtitle: `Gem #${flowGem.sku} (${flowGem.certification}) + Setting ${setting.sku} (${metalInfo.label}) · ${specDetail}`,
        price: flowGem.price + settingTotalPrice,
        quantity: 1,
        swatchColor: flowGem.swatchColor,
        imageUrl: flowGem.imageUrl,
        meta: {
          gemstoneId: flowGem.id,
          settingId: setting.id,
          metal: mappedMetal,
          ringSize:
            setting.kind === 'ring'
              ? ringSize
              : setting.kind === 'pendant'
                ? `${chainLength} / ${chainWidth}`
                : braceletLength,
          engraving,
        },
      },
      false,
    );
    setCartOpen(false);
    setActivePage('cart');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInspectCartItem = (item: CartItem) => {
    const matchedGem = item.meta.gemstoneId
      ? gemstones.find((g) => g.id === item.meta.gemstoneId)
      : gemstones.find((g) => item.title.includes(g.title) || item.subtitle.includes(g.sku));

    const matchedSetting = item.meta.settingId ? findSettingById(item.meta.settingId) : undefined;

    if (item.itemType === 'custom-ring' && matchedGem && matchedSetting) {
      const mappedMetal: SettingMetalKey =
        item.meta.metal === 'platinum'
          ? 'platinum'
          : item.meta.metal === '18k-rose'
            ? '18k-rose'
            : item.meta.metal === '18k-yellow'
              ? '18k-yellow'
              : '14k-white';
      setFlowGem(matchedGem);
      setFlowSettingKind(matchedSetting.kind);
      setFlowSetting(matchedSetting);
      setFlowMetal(mappedMetal);
      setActivePage('setting-detail');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (matchedGem) {
      setReturnSearchPage('cart');
      setFlowGem(matchedGem);
      setActivePage('gem-detail');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (item.meta.jewelryId) {
      const matchedPiece = jewelryCollections.find((j) => j.id === item.meta.jewelryId);
      if (matchedPiece) {
        setReturnSearchPage('cart');
        handleOpenJewelryDetailPage(matchedPiece);
        return;
      }
    }

    navigate('journal');
  };

  const handleLoadSavedDesign = (design: SavedDesignDoc) => {
    const matchedGem = gemstones.find((g) => g.id === design.gemstoneId) ?? gemstones[0];
    handleAddGemToSettingKind(matchedGem, 'ring');
  };

  const handleInspectWishlistItem = (item: WishlistDoc) => {
    if (item.itemType === 'gemstone') {
      const matchedGem = gemstones.find((g) => g.id === item.itemId);
      if (matchedGem) {
        setReturnSearchPage('wishlist');
        handleOpenGemDetailPage(matchedGem);
        return;
      }
    }
    if (item.itemType === 'setting') {
      const matchedSetting = findSettingById(item.itemId);
      if (matchedSetting) {
        setFlowSettingKind(matchedSetting.kind);
        setFlowSetting(matchedSetting);
        setActivePage('setting-detail');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }
    const matchedPiece = jewelryCollections.find((j) => j.id === item.itemId);
    if (matchedPiece) {
      setReturnSearchPage('wishlist');
      handleOpenJewelryDetailPage(matchedPiece);
      return;
    }
    const fallbackGem = resolveGemForJewelryPiece(
      {
        id: item.itemId,
        sku: item.itemId.toUpperCase(),
        title: item.title,
        category: 'Engagement Rings',
        collection: 'High Jewelry',
        metalLabel: '18K Gold',
        primaryGem: item.title,
        caratTotal: 2.0,
        price: item.price,
        readyToShip: true,
        accentHex: '#00271E',
        imageUrl: item.imageUrl,
        description: item.subtitle,
        details: [],
      },
      gemstones,
    );
    setReturnSearchPage('wishlist');
    handleOpenGemDetailPage(fallbackGem);
  };

  if (activePage === 'admin') {
    return (
      <>
        <AdminDashboardPage onExitToStorefront={() => navigate('home')} />
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-[#06291E] text-[#FBF9F4] border border-[#DFBE72]/40 px-5 py-3 text-xs font-medium tracking-[0.04em] shadow-xl rounded-lg"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9FD] text-[#2F3033]">
      <Navbar
        activePage={activePage}
        activeGemType={gemTypeFilter}
        onNavigate={navigate}
        onToggleSearch={handleToggleSearch}
        onOpenSearchWithQuery={handleOpenSearchWithQuery}
        onFilterGemstone={handleFilterGemstone}
        onFilterJewelry={handleFilterJewelry}
        onOpenSettingsKind={handleOpenSettingsKind}
      />

      <main className="flex-1">
        {activePage === 'search' && (
          <VaultSearchView
            key={vaultSearchQuery || 'vault-search'}
            initialQuery={vaultSearchQuery}
            onClose={() => navigate(searchOriginPage === 'search' ? 'home' : searchOriginPage)}
            onInspectGem={handleOpenGemDetailPage}
            onInspectJewelry={handleOpenJewelryDetailPage}
            onNavigate={navigate}
          />
        )}

        {activePage === 'home' && (
          <HomeView
            onNavigate={navigate}
            onFilterGemstone={handleFilterGemstone}
            onFilterJewelry={handleFilterJewelry}
            onInspectGem={handleOpenGemDetailPage}
            onInspectJewelry={handleOpenJewelryDetailPage}
            onStartRingWithGem={handleStartRingWithGem}
          />
        )}

        {activePage === 'gemstones' && (
          <GemstoneCatalogView
            initialType={gemTypeFilter}
            initialShape={gemShapeFilter}
            initialSearch={gemSearchFilter}
            onInspectGem={handleOpenGemDetailPage}
            onStartRingWithGem={handleStartRingWithGem}
            onNavigate={navigate}
          />
        )}

        {activePage === 'journal' && (
          <EmeraldJournalSearchView
            onInspectGem={handleOpenGemDetailPage}
            onStartRingWithGem={handleStartRingWithGem}
            onNavigate={navigate}
          />
        )}

        {activePage === 'gem-detail' && (
          <GemstoneDetailPage
            key={flowGem.id}
            gem={flowGem}
            onAddToSetting={handleAddGemToSettingKind}
            onAddLooseToCartAndGo={handleAddLooseGemAndGoToCart}
            onSelectAnotherGem={handleOpenGemDetailPage}
            onBackToSearch={() => navigate(returnSearchPage)}
            onNavigate={navigate}
          />
        )}

        {activePage === 'jewelry-detail' && flowJewelry && (
          <JewelryDetailPage
            key={flowJewelry.id}
            piece={flowJewelry}
            onSelectAnotherPiece={handleOpenJewelryDetailPage}
            onCustomizeJewelry={handleCustomizeJewelryPiece}
            onBackToCatalog={() =>
              navigate(returnSearchPage === 'home' || returnSearchPage === 'search' || returnSearchPage === 'wishlist' ? returnSearchPage : 'jewelry')
            }
            onNavigate={navigate}
          />
        )}

        {activePage === 'settings-list' && (
          <JewelrySettingsPage
            gem={flowGem}
            settingKind={flowSettingKind}
            showGuideOnMount={showOnboardingGuide}
            onGuideDismissed={() => {
              setShowOnboardingGuide(false);
              setSeenGuideKinds((prev) => ({ ...prev, [flowSettingKind]: true }));
            }}
            onChangeKind={(nextKind) => handleAddGemToSettingKind(flowGem, nextKind)}
            onSelectSetting={handleSelectSettingFromList}
            onChangeGem={() => navigate('gem-detail')}
            onNavigate={navigate}
          />
        )}

        {activePage === 'setting-detail' && (
          <SettingDetailPage
            key={`${flowSetting.id}-${flowGem.id}`}
            gem={flowGem}
            setting={flowSetting}
            initialMetal={flowMetal}
            initialProng={flowConfig?.setting.id === flowSetting.id ? flowConfig.prong : flowSetting.defaultProng}
            initialChainLength={flowConfig?.chainLength ?? '16 inches'}
            initialChainWidth={flowConfig?.chainWidth ?? '1.0 mm'}
            initialRingSize={flowConfig?.ringSize ?? '6'}
            initialEngraving={flowConfig?.engraving ?? ''}
            initialBraceletLength={flowConfig?.braceletLength ?? '7.0 inches'}
            onConfirmSetting={handleConfirmSettingToReview}
            onSwitchSetting={(nextSetting, metal) => {
              setFlowSetting(nextSetting);
              setFlowMetal(metal);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBackToSettingsList={() => navigate('settings-list')}
            onChangeGem={() => navigate('gem-detail')}
            onNavigate={navigate}
          />
        )}

        {activePage === 'review' && flowConfig && (
          <JewelryReviewPage
            gem={flowGem}
            config={flowConfig}
            onAddCompleteToCart={handleAddCompletePieceToCart}
            onChangeGem={() => navigate('gem-detail')}
            onChangeSetting={() => navigate('settings-list')}
            onEditSettingOptions={() => navigate('setting-detail')}
            onNavigate={navigate}
          />
        )}

        {activePage === 'cart' && (
          <ShoppingCartPage
            onNavigate={navigate}
            onProceedToCheckout={(promo) => {
              setCheckoutPromo(promo);
              navigate('checkout');
            }}
            onInspectCartItem={handleInspectCartItem}
          />
        )}

        {activePage === 'checkout' && (
          <CheckoutPage
            promoCode={checkoutPromo.promoCode}
            discountPct={checkoutPromo.discountPct}
            onNavigate={navigate}
            onOpenAuthPage={(mode) => {
              setAuthInitialMode(mode);
              setAuthReturnPage('checkout');
              navigate('auth');
            }}
            onTrackOrder={(orderId) => {
              setActiveTrackOrderId(orderId);
              navigate('track-order');
            }}
            onViewProfileOrders={() => {
              setAccountInitialTab('orders');
              navigate('account');
            }}
          />
        )}

        {activePage === 'auth' && (
          <AuthPage
            initialMode={authInitialMode}
            returnLabel={authReturnPage === 'checkout' ? 'Return to Checkout' : 'Open My Profile'}
            onComplete={() => navigate(authReturnPage)}
            onBack={() => navigate(authReturnPage)}
          />
        )}

        {activePage === 'track-order' && (
          <OrderTrackingPage
            initialOrderId={activeTrackOrderId}
            onNavigate={navigate}
            onBackToOrders={() => {
              setAccountInitialTab('orders');
              navigate('account');
            }}
          />
        )}

        {(activePage === 'jewelry' || activePage === 'gifts') && (
          <HighJewelryView
            mode={activePage === 'gifts' ? 'gifts' : 'jewelry'}
            initialCategory={jewelryCategory}
            onInspectJewelry={handleOpenJewelryDetailPage}
            onCustomizeJewelry={handleCustomizeJewelryPiece}
            onNavigate={navigate}
          />
        )}

        {activePage === 'bespoke' && (
          <BespokeView
            onInspectGem={handleOpenGemDetailPage}
            onAddToSetting={handleAddGemToSettingKind}
            onFilterGemstone={handleFilterGemstone}
            onFilterJewelry={handleFilterJewelry}
            onOpenSettingsKind={handleOpenSettingsKind}
            onNavigate={navigate}
          />
        )}

        {activePage === 'wishlist' && (
          <WishlistPage
            onNavigate={navigate}
            onInspectWishlistItem={handleInspectWishlistItem}
          />
        )}

        {activePage === 'account' && (
          <AccountView
            initialTab={accountInitialTab}
            onLoadSavedDesign={handleLoadSavedDesign}
            onInspectGem={handleOpenGemDetailPage}
            onInspectJewelry={handleOpenJewelryDetailPage}
            onTrackOrder={(orderId) => {
              setActiveTrackOrderId(orderId);
              navigate('track-order');
            }}
            onOpenVerifyOtp={() => {
              setAuthInitialMode('verify');
              setAuthReturnPage('account');
              navigate('auth');
            }}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />

      <CartDrawer
        onProceedToCheckout={() => navigate('checkout')}
        onOpenCartPage={() => navigate('cart')}
      />

      <WishlistDrawer
        onOpenWishlistPage={() => navigate('wishlist')}
        onInspectWishlistItem={handleInspectWishlistItem}
        onOpenCartPage={() => navigate('cart')}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#00271E] text-white px-5 py-3 text-xs font-medium tracking-[0.04em] shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <GemstoneShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
