import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BadgePercent,
  Boxes,
  CalendarClock,
  ChartColumn,
  Check,
  ChefHat,
  ChevronRight,
  Clock,
  Grid2x2,
  ReceiptText,
  Settings,
  ShoppingBag,
  SquareAsterisk,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import {
  ActiveNav,
  Category,
  MenuItem,
  ModifierGroup,
  Order,
  RestaurantSettings,
  Shift,
} from '../../types';
import { getLandingStats } from '../../lib/landingStats';
import { buildZReport } from '../../lib/reports';
import { formatHourLabel } from '../../lib/time';
import { formatCents } from '../../lib/totals';
import { DishImage } from '../DishImage';
import { BarChart } from '../reports/BarChart';
import { ChartCard } from '../reports/ChartCard';
import { ZReportBody } from '../reports/ZReportBody';
import { LandingDemo } from './LandingDemo';
import {
  ineditDammImg,
  karrotaIpaImg,
  spanishTapasCervezaImg,
  brewhouseTanksImg,
  bottlingLineImg,
  packagingQcImg,
} from '../../assets/beverageImages';

interface LandingProps {
  orderHistory: Order[];
  orders: Order[];
  menuItems: MenuItem[];
  modifierGroups: ModifierGroup[];
  categories: Category[];
  shifts: Shift[];
  settings: RestaurantSettings;
  currentOrderCount: number;
  onAddProductToOrder: (menuItemId: string, optionId?: string) => void;
  onNavigate: (nav: ActiveNav) => void;
}

const INDEX_ITEMS: Array<{
  nav: ActiveNav;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { nav: 'register', label: 'Register', desc: 'Photo tiles, serving formats, holds, split tenders.', icon: SquareAsterisk },
  { nav: 'orders', label: 'Orders', desc: 'Every check, its timeline, refunds and receipts.', icon: ReceiptText },
  { nav: 'kitchen', label: 'Kitchen & bar display', desc: 'Station tickets, timers, bump, recall, all-day.', icon: ChefHat },
  { nav: 'tables', label: 'Tables', desc: 'Floor plan, seating, transfers, bussing.', icon: Grid2x2 },
  { nav: 'reservations', label: 'Reservations', desc: 'Day timeline, waitlist with quoted waits.', icon: CalendarClock },
  { nav: 'menu', label: 'Menu', desc: 'Items, prices, modifiers, photos, 86.', icon: UtensilsCrossed },
  { nav: 'inventory', label: 'Inventory', desc: 'Bottles & portions on hand, par levels, auto-86.', icon: Boxes },
  { nav: 'discounts', label: 'Discounts', desc: 'Happy hour, coupons, comps with manager PIN.', icon: BadgePercent },
  { nav: 'customers', label: 'Customers', desc: 'Guest notes, visits and spend.', icon: Users },
  { nav: 'reports', label: 'Reports', desc: 'Sales by hour, item mix, tenders, Z-report.', icon: ChartColumn },
  { nav: 'shifts', label: 'Shifts', desc: 'Cash drawer float, paid in and out, variance.', icon: Clock },
  { nav: 'settings', label: 'Settings', desc: 'Tax, service charge, receipts, staff, data.', icon: Settings },
];

interface HeroSlide {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  src: string;
  alt: string;
  menuItemId: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'inedit',
    label: 'Inédit Damm',
    title: 'Inédit Damm · Barcelona Witbier',
    subtitle: '4.8% ABV · Wheat & barley malt, coriander, orange peel & licorice',
    src: ineditDammImg,
    alt: 'Chilled stemmed glass of Spanish Inédit Damm wheat beer beside its dark bottle, orange peel, coriander seeds, and green olives on warm limestone.',
    menuItemId: 'item-31',
  },
  {
    id: 'karrota',
    label: 'Karrota IPA',
    title: 'Karrota Eight Flowers IPA',
    subtitle: '6.4% ABV · Botanical Mediterranean IPA brewed with eight wildflowers',
    src: karrotaIpaImg,
    alt: 'Tulip glass of amber Karrota Eight Flowers IPA beside its botanical bottle surrounded by Spanish wildflowers and rosemary on warm stoneware.',
    menuItemId: 'item-32',
  },
  {
    id: 'bodega',
    label: 'Tapas Pairing',
    title: 'Spanish Bodega & Tapas Service',
    subtitle: 'Served chilled alongside Gordal olives, patatas bravas & jamón ibérico',
    src: spanishTapasCervezaImg,
    alt: 'Spanish bar spread with chilled wheat beer and floral amber IPA paired with olives, patatas bravas, jamón ibérico, and crusty bread.',
    menuItemId: 'item-31',
  },
];

interface BeerShowcaseSpec {
  itemId: string;
  styleTag: string;
  abv: string;
  ibu: string;
  origin: string;
  src: string;
  alt: string;
  tastingNotes: string;
  botanicals: string;
  pairing: string;
}

const FLAGSHIP_BEERS: BeerShowcaseSpec[] = [
  {
    itemId: 'item-31',
    styleTag: 'Gastronomic Wheat Beer · Coupage',
    abv: '4.8% ABV',
    ibu: '11 IBU',
    origin: 'Barcelona, Spain',
    src: ineditDammImg,
    alt: 'Chilled stemmed glass of Spanish Inédit Damm wheat beer beside its dark bottle, orange peel, coriander seeds, and green olives on warm limestone.',
    tastingNotes:
      'Silky, cloudy pale gold with a creamy persistent foam. Bright citrus zest and sweet spice on the nose, opening to toasted wheat, creamy malt, and a crisp, refreshing finish tailored for food.',
    botanicals: 'Barley malt, unmalted wheat, hops, coriander seed, candied orange peel, and Mediterranean licorice.',
    pairing: 'Marinated Gordal olives, burrata with heirloom tomato, crispy calamari, and wood-fired rosemary focaccia.',
  },
  {
    itemId: 'item-32',
    styleTag: 'Botanical Craft IPA · Small Batch',
    abv: '6.4% ABV',
    ibu: '46 IBU',
    origin: 'Catalonia, Spain',
    src: karrotaIpaImg,
    alt: 'Tulip glass of amber Karrota Eight Flowers IPA beside its botanical bottle surrounded by Spanish wildflowers and rosemary on warm stoneware.',
    tastingNotes:
      'Luminous burnished amber topped with velvety ivory foam. Floral meadow aromatics—chamomile, marigold, and wild lavender—balanced by resinous citrus hops and gentle caramel malt warmth.',
    botanicals: 'Eight hand-harvested Spanish wildflowers, late-kettle aromatic hops, orange blossom honey notes, and rosemary.',
    pairing: 'Local charcuterie board, grass-fed ribeye, patatas bravas with smoked paprika aioli, and aged sheep cheese.',
  },
];

function ShowcasePhoto({
  src,
  alt,
  aspectClass,
  sizes,
  width,
  height,
  className = '',
  priority = false,
}: {
  src: string;
  alt: string;
  aspectClass: string;
  sizes: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
}) {
  const [errored, setErrored] = useState(false);
  return (
    <div className={`bg-[#EFE9DF] overflow-hidden ${aspectClass} ${className}`}>
      {!errored ? (
        <img
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes={sizes}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setErrored(true)}
          className="w-full h-full object-cover block"
          style={{ objectPosition: '50% 50%' }}
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="w-full h-full flex items-center justify-center p-6 text-center bg-[#EFE9DF]"
        >
          <span className="font-serif italic text-[16px] text-[#63635D]">{alt}</span>
        </div>
      )}
    </div>
  );
}

export function Landing({
  orderHistory,
  orders,
  menuItems,
  modifierGroups,
  categories,
  shifts,
  settings,
  currentOrderCount,
  onAddProductToOrder,
  onNavigate,
}: LandingProps) {
  const shouldReduceMotion = useReducedMotion();
  const [scrolled, setScrolled] = useState(false);
  const [activeHeroSlide, setActiveHeroSlide] = useState<string>('inedit');
  const [selectedFormatByItem, setSelectedFormatByItem] = useState<Record<string, string>>({
    'item-31': 'opt-bottle-330',
    'item-32': 'opt-bottle-330',
  });
  const salesCardRef = useRef<HTMLDivElement>(null);
  const [salesCardHeight, setSalesCardHeight] = useState<number>(0);

  useEffect(() => {
    const el = salesCardRef.current;
    if (!el) return;

    const update = () => {
      const h = Math.round(el.getBoundingClientRect().height);
      if (h > 0) setSalesCardHeight(h);
    };

    update();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }

    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [orderHistory.length]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const stats = useMemo(
    () =>
      getLandingStats(
        orderHistory,
        orders,
        menuItems,
        categories,
        shifts,
        settings
      ),
    [orderHistory, orders, menuItems, categories, shifts, settings]
  );

  const yesterdayZReport = useMemo(
    () =>
      buildZReport(
        stats.yesterdayZ.dateKey,
        [...orderHistory, ...orders],
        shifts,
        menuItems,
        categories,
        settings
      ),
    [stats.yesterdayZ.dateKey, orderHistory, orders, shifts, menuItems, categories, settings]
  );

  const menuMap = useMemo(
    () => new Map(menuItems.map((m) => [m.id, m])),
    [menuItems]
  );

  const formatGroup = useMemo(
    () => modifierGroups.find((g) => g.id === 'mod-beer-format'),
    [modifierGroups]
  );

  const pairingTiles = useMemo(
    () =>
      ['item-1', 'item-2', 'item-6', 'item-3']
        .map((id) => menuMap.get(id))
        .filter((m): m is MenuItem => Boolean(m)),
    [menuMap]
  );

  const currentHeroSlide =
    HERO_SLIDES.find((s) => s.id === activeHeroSlide) || HERO_SLIDES[0];

  const scrollToSection = (sectionId: string, headingId?: string) => {
    const sec = document.getElementById(sectionId);
    if (sec) {
      sec.scrollIntoView({ behavior: shouldReduceMotion ? 'auto' : 'smooth' });
      if (headingId) {
        window.setTimeout(() => {
          document.getElementById(headingId)?.focus({ preventScroll: true });
        }, 300);
      }
    }
  };

  const sectionPad = 'py-12 md:py-16 lg:py-20 px-5 md:px-6 lg:px-8 xl:px-10';
  const containerCls = 'max-w-[1200px] mx-auto';
  const h2Cls =
    'font-serif font-semibold text-[28px] leading-[33px] md:text-[34px] md:leading-[40px] lg:text-[40px] lg:leading-[44px] tracking-[-0.015em] text-[#282824] text-balance';

  const nextOrdStr = `${settings.receiptPrefix}${settings.nextReceiptNumber}`;

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#282824]">
      <a
        href="#landing-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#3D580B] focus:text-white focus:font-semibold"
      >
        Skip to content
      </a>

      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header
        className={`sticky top-0 z-30 h-16 px-5 md:px-6 lg:px-8 xl:px-10 transition-colors ${
          scrolled ? 'border-b border-[#DEDFD8]' : 'border-b border-transparent'
        }`}
        style={{
          backgroundColor: 'rgba(255, 255, 255, 0.94)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <div className="max-w-[1200px] mx-auto h-full flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#/"
            className="font-serif font-bold text-[21px] text-[#282824] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D580B] focus-visible:ring-offset-2 rounded"
          >
            Damm &amp; Karrota
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav className="hidden lg:flex items-center gap-7" aria-label="Showcase sections">
            {[
              { label: 'Beers', sec: 'featured-beers', h: 'beers-h2' },
              { label: 'Production', sec: 'production-line', h: 'production-h2' },
              { label: 'Taproom POS', sec: 'taproom-pos', h: 'pos-h2' },
              { label: 'Reports', sec: 'reports-preview', h: 'reports-h2' },
            ].map((link) => (
              <button
                key={link.sec}
                type="button"
                onClick={() => scrollToSection(link.sec, link.h)}
                className="h-10 font-sans font-medium text-[14px] text-[#282824] hover:underline decoration-[#3D580B] decoration-2 underline-offset-[6px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D580B] rounded"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={() => onNavigate('register')}
            className="h-11 px-5 rounded-lg bg-[#3D580B] text-white font-sans font-semibold text-[14px] hover:bg-[#314609] active:bg-[#263707] inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D580B] focus-visible:ring-offset-2"
          >
            <span>
              {currentOrderCount > 0 ? `Open Register (${currentOrderCount})` : 'Open Taproom POS'}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </header>

      <main id="landing-main">
        {/* 1. Hero Product Showcase */}
        <section className={sectionPad}>
          <div className={`${containerCls} grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch`}>
            <div className="lg:col-span-5 flex flex-col justify-between py-1">
              <div>
                <p className="font-sans text-[13px] font-medium text-[#63635D]">
                  Barcelona Craft Brewery · Witbier &amp; Botanical IPA
                </p>

                <h1
                  id="view-title"
                  tabIndex={-1}
                  className="mt-4 font-serif font-semibold text-[36px] leading-[40px] md:text-[46px] md:leading-[50px] xl:text-[54px] xl:leading-[58px] tracking-[-0.02em] text-[#282824] text-balance focus:outline-none"
                >
                  Spanish craft pours, brewed for the table.
                </h1>

                <p className="mt-5 text-[17px] leading-[27px] text-[#63635D] max-w-[44ch]">
                  Explore two signature Spanish brews—Inédit Damm, Barcelona’s spiced wheat-and-malt coupage, and Karrota Eight Flowers IPA, conditioned with eight Mediterranean wildflowers—straight from our brewhouse line to the taproom register.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => scrollToSection('featured-beers', 'beers-h2')}
                    className="h-12 px-6 rounded-lg bg-[#3D580B] text-white font-sans font-semibold text-[15px] hover:bg-[#314609] active:bg-[#263707] inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D580B] focus-visible:ring-offset-2"
                  >
                    <span>Explore the two beers</span>
                    <ArrowRight className="w-[18px] h-[18px]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('production-line', 'production-h2')}
                    className="h-12 px-3 rounded-lg text-[#282824] font-sans font-semibold text-[15px] hover:bg-[#F7F6F3] inline-flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D580B]"
                  >
                    <span>See production line</span>
                  </button>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-[#DEDFD8] grid grid-cols-3 gap-4 tabular-nums">
                <div>
                  <div className="font-serif font-semibold text-[22px] text-[#282824]">4.8%</div>
                  <div className="text-[12px] text-[#63635D] mt-0.5">Inédit Damm ABV</div>
                </div>
                <div>
                  <div className="font-serif font-semibold text-[22px] text-[#282824]">6.4%</div>
                  <div className="text-[12px] text-[#63635D] mt-0.5">Karrota IPA ABV</div>
                </div>
                <div>
                  <div className="font-serif font-semibold text-[22px] text-[#282824]">8</div>
                  <div className="text-[12px] text-[#63635D] mt-0.5">Spanish wildflowers</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col">
              <div className="relative rounded-[12px] overflow-hidden border border-[#DEDFD8] bg-[#EFE9DF] flex-1 min-h-[320px]">
                <ShowcasePhoto
                  src={currentHeroSlide.src}
                  alt={currentHeroSlide.alt}
                  aspectClass="aspect-[3/2] lg:h-full"
                  sizes="(min-width: 1024px) 680px, 100vw"
                  width={1200}
                  height={800}
                  priority
                  className="w-full h-full"
                />

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="text-white">
                    <div className="font-serif font-semibold text-[20px] leading-[25px]">
                      {currentHeroSlide.title}
                    </div>
                    <p className="mt-1 text-[13px] text-white/90">
                      {currentHeroSlide.subtitle}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onAddProductToOrder(currentHeroSlide.menuItemId, 'opt-bottle-330')}
                    className="h-10 px-4 rounded-lg bg-white text-[#282824] font-sans font-semibold text-[13px] hover:bg-[#F7F6F3] inline-flex items-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-auto"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#3D580B]" />
                    <span>Add to order</span>
                  </button>
                </div>
              </div>

              {/* Slide switcher (segmented interactive control) */}
              <div className="mt-3 flex items-center justify-between gap-3 flex-wrap">
                <div
                  role="tablist"
                  aria-label="Featured Spanish beverage photography"
                  className="inline-flex items-center gap-1 p-1 bg-[#F7F6F3] border border-[#DEDFD8] rounded-lg"
                >
                  {HERO_SLIDES.map((slide) => {
                    const active = slide.id === activeHeroSlide;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveHeroSlide(slide.id)}
                        className={`h-9 px-3.5 rounded-md text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-white text-[#282824] shadow-sm font-semibold'
                            : 'text-[#63635D] hover:text-[#282824]'
                        }`}
                      >
                        {slide.label}
                      </button>
                    );
                  })}
                </div>

                <span className="text-[13px] text-[#63635D]">
                  Carrer del Roselló 515 · Barcelona
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Flagship Products: Inédit Damm & Karrota Eight Flowers IPA */}
        <section id="featured-beers" className={`${sectionPad} bg-[#F7F6F3] border-y border-[#DEDFD8]`}>
          <div className={containerCls}>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <p className="font-sans text-[13px] font-medium text-[#3D580B]">
                  Flagship Releases
                </p>
                <h2 id="beers-h2" tabIndex={-1} className={`mt-2 ${h2Cls} focus:outline-none`}>
                  Inédit Damm &amp; Karrota Eight Flowers IPA
                </h2>
              </div>
              <p className="text-[15px] leading-[23px] text-[#63635D] max-w-[46ch]">
                Select a serving format below to ring either release directly into your live taproom check, tracked against real cellar inventory.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
              {FLAGSHIP_BEERS.map((spec) => {
                const item = menuMap.get(spec.itemId);
                if (!item) return null;

                const selectedOptId = selectedFormatByItem[spec.itemId] || 'opt-bottle-330';
                const selectedOpt = formatGroup?.options.find((o) => o.id === selectedOptId);
                const unitPriceCents = item.priceCents + (selectedOpt?.priceDeltaCents || 0);
                const inStock = item.available && (!item.trackStock || item.stockOnHand > 0);

                return (
                  <article
                    key={spec.itemId}
                    className="bg-white border border-[#DEDFD8] rounded-[12px] overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div>
                      <ShowcasePhoto
                        src={spec.src}
                        alt={spec.alt}
                        aspectClass="aspect-[3/2]"
                        sizes="(min-width: 1024px) 560px, 100vw"
                        width={1200}
                        height={800}
                      />

                      <div className="p-6">
                        <div className="flex items-center gap-2 text-[12px] text-[#63635D] tabular-nums">
                          <span>{item.code}</span>
                          <span aria-hidden="true">·</span>
                          <span>{spec.styleTag}</span>
                          <span aria-hidden="true">·</span>
                          <span>{spec.abv}</span>
                          <span aria-hidden="true">·</span>
                          <span>{spec.ibu}</span>
                        </div>

                        <div className="mt-2 flex items-baseline justify-between gap-4">
                          <h3 className="font-serif font-semibold text-[24px] leading-[29px] text-[#282824]">
                            {item.name}
                          </h3>
                          <span className="font-sans font-bold text-[22px] text-[#282824] tabular-nums shrink-0">
                            {formatCents(unitPriceCents)}
                          </span>
                        </div>

                        <p className="mt-3 text-[15px] leading-[23px] text-[#63635D]">
                          {spec.tastingNotes}
                        </p>

                        <dl className="mt-5 pt-5 border-t border-[#DEDFD8] space-y-2.5 text-[13px]">
                          <div className="flex flex-col sm:flex-row sm:gap-3">
                            <dt className="font-semibold text-[#282824] sm:w-28 shrink-0">
                              Botanicals
                            </dt>
                            <dd className="text-[#63635D]">{spec.botanicals}</dd>
                          </div>
                          <div className="flex flex-col sm:flex-row sm:gap-3">
                            <dt className="font-semibold text-[#282824] sm:w-28 shrink-0">
                              Pairing
                            </dt>
                            <dd className="text-[#63635D]">{spec.pairing}</dd>
                          </div>
                          <div className="flex flex-col sm:flex-row sm:gap-3">
                            <dt className="font-semibold text-[#282824] sm:w-28 shrink-0">
                              Cellar stock
                            </dt>
                            <dd className="text-[#256044] font-medium tabular-nums">
                              {inStock
                                ? `${item.stockOnHand} units available (${spec.origin})`
                                : 'Currently 86’d'}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    </div>

                    <div className="px-6 pb-6 pt-4 border-t border-[#DEDFD8] bg-[#FFFFFF] space-y-4">
                      {formatGroup && (
                        <div>
                          <div className="text-[12px] font-medium text-[#63635D] mb-2">
                            Serving format
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            {formatGroup.options.map((opt) => {
                              const active = opt.id === selectedOptId;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() =>
                                    setSelectedFormatByItem((prev) => ({
                                      ...prev,
                                      [spec.itemId]: opt.id,
                                    }))
                                  }
                                  className={`h-10 px-3 rounded-lg border text-left text-[12px] flex items-center justify-between gap-2 transition-colors ${
                                    active
                                      ? 'border-[#3D580B] bg-[#EDF3E4] text-[#282824] font-semibold'
                                      : 'border-[#DEDFD8] bg-white text-[#63635D] hover:border-[#282824] hover:text-[#282824]'
                                  }`}
                                >
                                  <span className="truncate">{opt.name}</span>
                                  <span className="tabular-nums shrink-0">
                                    {formatCents(item.priceCents + opt.priceDeltaCents)}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          disabled={!inStock}
                          onClick={() => onAddProductToOrder(spec.itemId, selectedOptId)}
                          className="flex-1 h-11 px-4 rounded-lg bg-[#3D580B] text-white font-sans font-semibold text-[14px] hover:bg-[#314609] active:bg-[#263707] disabled:opacity-40 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                        >
                          <ShoppingBag className="w-4 h-4" />
                          <span>Add to taproom order</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('register')}
                          className="h-11 px-4 rounded-lg border border-[#DEDFD8] bg-white text-[14px] font-semibold text-[#282824] hover:bg-[#F7F6F3] whitespace-nowrap shrink-0"
                        >
                          View check
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Complementary Spanish Tapas Pairings (uniform 4-column grid) */}
            <div className="mt-12 pt-10 border-t border-[#DEDFD8]">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
                <div>
                  <h3 className="font-serif font-semibold text-[22px] text-[#282824]">
                    Bodega table pairings
                  </h3>
                  <p className="text-[14px] text-[#63635D] mt-1">
                    Starters and shared plates from the Counter Taproom menu paired with both pours.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('menu')}
                  className="text-[14px] font-semibold text-[#3D580B] hover:underline whitespace-nowrap shrink-0 self-start sm:self-auto"
                >
                  Open full menu &rarr;
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {pairingTiles.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-[#DEDFD8] rounded-[10px] overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <DishImage
                        item={item}
                        variant="tile"
                        sizes="280px"
                        className="w-full aspect-[3/2]"
                      />
                      <div className="p-3.5">
                        <div className="text-[12px] text-[#63635D] uppercase tracking-wider">
                          {item.category} · {item.code}
                        </div>
                        <div className="mt-1 font-serif font-semibold text-[16px] leading-[21px] text-[#282824] line-clamp-2">
                          {item.name}
                        </div>
                      </div>
                    </div>
                    <div className="px-3.5 pb-3.5 pt-2 flex items-center justify-between gap-2 border-t border-[#DEDFD8]/60">
                      <span className="font-sans font-bold text-[15px] tabular-nums text-[#282824]">
                        {formatCents(item.priceCents)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onAddProductToOrder(item.id)}
                        className="text-[12px] font-semibold text-[#3D580B] hover:underline whitespace-nowrap shrink-0"
                      >
                        + Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 3. Beverage Production Line */}
        <section id="production-line" className={sectionPad}>
          <div className={containerCls}>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <p className="font-sans text-[13px] font-medium text-[#3D580B]">
                  Barcelona Brewhouse &amp; Bottling
                </p>
                <h2 id="production-h2" tabIndex={-1} className={`mt-2 ${h2Cls} focus:outline-none`}>
                  From copper mash tuns to optical bottle inspection
                </h2>
              </div>
              <p className="text-[15px] leading-[23px] text-[#63635D] max-w-[46ch]">
                Every batch of Inédit Damm and Karrota Eight Flowers IPA moves through a three-stage Spanish production line before reaching our cellar inventory.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-8 flex flex-col gap-6">
                <article className="bg-white border border-[#DEDFD8] rounded-[12px] overflow-hidden">
                  <ShowcasePhoto
                    src={brewhouseTanksImg}
                    alt="Sunlit Spanish craft brewery brewhouse with copper mash tuns and stainless steel fermentation tanks."
                    aspectClass="aspect-[16/9]"
                    sizes="(min-width: 1024px) 760px, 100vw"
                    width={1376}
                    height={768}
                  />
                  <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="font-serif font-semibold text-[18px] text-[#282824]">
                        01. Brewhouse &amp; Fermentation Vessels
                      </h3>
                      <p className="mt-1 text-[14px] text-[#63635D]">
                        Copper mash tuns infuse whole coriander, orange zest, and eight Spanish wildflowers prior to cold conditioning.
                      </p>
                    </div>
                  </div>
                </article>

                <article className="bg-white border border-[#DEDFD8] rounded-[12px] overflow-hidden">
                  <ShowcasePhoto
                    src={bottlingLineImg}
                    alt="Automated Spanish beverage bottling and crown capping conveyor line with amber and green glass bottles."
                    aspectClass="aspect-[16/9]"
                    sizes="(min-width: 1024px) 760px, 100vw"
                    width={1376}
                    height={768}
                  />
                  <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h3 className="font-serif font-semibold text-[18px] text-[#282824]">
                        02. Rotary Filling &amp; Crown Capping Line
                      </h3>
                      <p className="mt-1 text-[14px] text-[#63635D]">
                        Low-oxygen rotary fillers purge amber and dark glass bottles before sealing freshness on stainless conveyor rails.
                      </p>
                    </div>
                  </div>
                </article>
              </div>

              <article className="lg:col-span-4 bg-white border border-[#DEDFD8] rounded-[12px] overflow-hidden flex flex-col">
                <ShowcasePhoto
                  src={packagingQcImg}
                  alt="Spanish craft beverage quality control and botanical labeling station inspecting amber glass bottles."
                  aspectClass="aspect-[3/4]"
                  sizes="(min-width: 1024px) 380px, 100vw"
                  width={900}
                  height={1200}
                  className="flex-1"
                />
                <div className="p-5 border-t border-[#DEDFD8]">
                  <h3 className="font-serif font-semibold text-[18px] text-[#282824]">
                    03. Quality Control &amp; Botanical Labeling
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-[21px] text-[#63635D]">
                    Each bottle passes optical fill-height verification and batch-stamped botanical labeling before entering taproom cellar stock.
                  </p>
                </div>
              </article>
            </div>

            {/* Adjacent Production Metrics (4-column grid below split) */}
            <div className="mt-8 pt-8 border-t border-[#DEDFD8] grid grid-cols-2 lg:grid-cols-4 gap-6 tabular-nums">
              {[
                { val: '24 hl', label: 'Brewhouse batch capacity per steep' },
                { val: '18 days', label: 'Cold cellar conditioning at 2 °C' },
                { val: '8 blooms', label: 'Spanish botanicals in Karrota IPA' },
                { val: '100%', label: 'Optical fill & crown seal inspection' },
              ].map((m) => (
                <div key={m.label}>
                  <div className="font-serif font-semibold text-[28px] text-[#282824]">
                    {m.val}
                  </div>
                  <div className="mt-1 text-[13px] text-[#63635D]">{m.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Taproom POS & Service Integration */}
        <section id="taproom-pos" className={`${sectionPad} bg-[#F7F6F3] border-y border-[#DEDFD8]`}>
          <div className={`${containerCls} grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center`}>
            <div className="lg:col-span-5">
              <p className="font-sans text-[13px] font-medium text-[#3D580B]">
                Live Taproom Point of Sale
              </p>
              <h2 id="pos-h2" tabIndex={-1} className={`mt-2 ${h2Cls} focus:outline-none`}>
                Ring in pours, fire the bar display, track every bottle
              </h2>
              <p className="mt-4 text-[16px] leading-[25px] text-[#63635D]">
                This showcase runs on a complete browser-based restaurant and taproom POS. Ring in Inédit Damm or Karrota Eight Flowers IPA by the bottle, draft pour, or 6-pack—happy-hour discounts apply automatically, tickets route to the bar station, and cellar stock updates in real time.
              </p>

              <ul className="mt-6 space-y-2.5 text-[14px] text-[#282824]">
                {[
                  'Automatic 25% weekday happy-hour pricing on Spanish pours',
                  'Real-time bottle inventory deduction with automatic 86 alerts',
                  'Station-routed kitchen and bar display with bump and recall',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#3D580B] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('register')}
                  className="h-11 px-5 rounded-lg bg-[#3D580B] text-white font-sans font-semibold text-[14px] hover:bg-[#314609] inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <span>Open the register</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('inventory')}
                  className="h-11 px-4 rounded-lg border border-[#DEDFD8] bg-white text-[14px] font-semibold text-[#282824] hover:bg-[#F7F6F3] whitespace-nowrap shrink-0"
                >
                  Check cellar stock
                </button>
              </div>
            </div>

            <div className="lg:col-span-7">
              <LandingDemo
                menuItems={menuItems}
                settings={settings}
                nextOrderNumber={nextOrdStr}
              />
            </div>
          </div>
        </section>

        {/* 5. Nightly Reports & 12 Taproom Modules */}
        <section id="reports-preview" className={sectionPad}>
          <div className={containerCls}>
            <h2 id="reports-h2" tabIndex={-1} className={`${h2Cls} focus:outline-none`}>
              Close the taproom with reconciled numbers
            </h2>
            <p className="mt-3 text-[16px] leading-[24px] text-[#63635D] max-w-[60ch]">
              Fourteen days of taproom and cellar sales are pre-loaded so hourly charts, product mix, and printable Z-reports are ready on day one.
            </p>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div ref={salesCardRef} className="lg:col-span-7">
                {orderHistory.length > 0 && (
                  <ChartCard
                    title="Sales by hour, last 7 days"
                    summary="Average net sales by hour, last 7 days."
                    tableContent={
                      <table className="w-full text-left border-collapse text-[13px] tabular-nums">
                        <caption className="sr-only">Average net sales by hour, last 7 days</caption>
                        <thead className="bg-[#F7F6F3] border-b border-[#DEDFD8] text-[12px] text-[#63635D]">
                          <tr>
                            <th scope="col" className="py-2 px-3">Hour</th>
                            <th scope="col" className="py-2 px-3 text-right">Avg net / day</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DEDFD8]">
                          {stats.hourly7.slice(0, 12).map((h) => (
                            <tr key={h.hour}>
                              <td className="py-2 px-3 font-medium">{formatHourLabel(h.hour)}</td>
                              <td className="py-2 px-3 text-right font-semibold">{formatCents(h.avgNetCents)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    }
                  >
                    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 pb-4 mb-4 border-b border-[#DEDFD8]">
                      <div>
                        <div className="text-[12px] text-[#63635D]">Net sales, 7 days</div>
                        <div className="font-bold text-[18px] tabular-nums">{formatCents(stats.last7NetCents)}</div>
                      </div>
                      <div>
                        <div className="text-[12px] text-[#63635D]">Covers</div>
                        <div className="font-bold text-[18px] tabular-nums">{stats.last7Covers}</div>
                      </div>
                      <div>
                        <div className="text-[12px] text-[#63635D]">Average check</div>
                        <div className="font-bold text-[18px] tabular-nums">{formatCents(stats.last7AvgCheckCents)}</div>
                      </div>
                      <div>
                        <div className="text-[12px] text-[#63635D]">Busiest hour</div>
                        <div className="font-bold text-[18px] tabular-nums">{stats.busiestHourLabel}</div>
                      </div>
                    </div>

                    <BarChart
                      height={220}
                      title="Average net sales by hour"
                      desc="Average net sales by hour, last 7 days."
                      data={stats.hourly7.slice(0, 12).map((h) => ({
                        label: formatHourLabel(h.hour),
                        valueCents: h.avgNetCents,
                        tooltipTitle: formatHourLabel(h.hour),
                        checks: h.checks,
                      }))}
                    />
                  </ChartCard>
                )}
              </div>

              <div className="lg:col-span-5 flex flex-col items-center lg:items-start">
                <div
                  className="w-full max-w-[360px] border border-[#DEDFD8] rounded-[8px] overflow-hidden bg-white [&>.print-root]:min-h-full"
                  style={{
                    ...(salesCardHeight > 0 ? { height: `${salesCardHeight}px` } : {}),
                    maskImage: 'linear-gradient(to bottom, black 70%, transparent)',
                    WebkitMaskImage: 'linear-gradient(to bottom, black 70%, transparent)',
                  }}
                >
                  <ZReportBody data={yesterdayZReport} settings={settings} compact />
                </div>
                <a
                  href="#/reports?z=today"
                  className="mt-3 h-11 inline-flex items-center text-[14px] font-semibold text-[#3D580B] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3D580B] rounded"
                >
                  Open today&apos;s Z-report
                </a>
              </div>
            </div>

            {/* 12 Integrated Screens Directory */}
            <div className="mt-14 pt-10 border-t border-[#DEDFD8]">
              <h3 className="font-serif font-semibold text-[22px] text-[#282824]">
                Twelve taproom &amp; cellar screens
              </h3>
              <div className="mt-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-t border-[#DEDFD8]">
                {INDEX_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.nav}
                      href={`#/${item.nav}`}
                      className="min-h-[64px] py-3 px-3 border-b border-[#DEDFD8] flex items-center gap-3 hover:bg-[#F7F6F3] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3D580B]"
                    >
                      <span className="w-9 h-9 rounded-[8px] bg-[#EDF3E4] flex items-center justify-center shrink-0">
                        <Icon className="w-[18px] h-[18px] text-[#3D580B]" />
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="font-sans font-semibold text-[15px] text-[#282824]">
                          {item.label}
                        </div>
                        <div className="text-[13px] text-[#63635D] truncate">
                          {item.desc}
                        </div>
                      </div>
                      <ChevronRight className="w-[18px] h-[18px] text-[#63635D] shrink-0" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="bg-[#F7F6F3] border-t border-[#DEDFD8] py-10 px-5 md:px-6 lg:px-8 xl:px-10">
        <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="font-serif font-bold text-[18px] text-[#282824]">
              Damm &amp; Karrota Taproom
            </div>
            <p className="mt-1 text-[13px] text-[#63635D]">
              {settings.address} · Spanish Inédit Damm &amp; Karrota Eight Flowers IPA
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-[13px] font-medium text-[#282824]">
            <a href="#/register" className="hover:underline">Register</a>
            <a href="#/menu" className="hover:underline">Menu</a>
            <a href="#/inventory" className="hover:underline">Inventory</a>
            <a href="#/reports" className="hover:underline">Reports</a>
          </div>
        </div>
        <div className="max-w-[1200px] mx-auto mt-6 pt-6 border-t border-[#DEDFD8] text-[12px] text-[#63635D]">
          Orders, cellar inventory, and taproom settings are saved locally in this browser.
        </div>
      </footer>
    </div>
  );
}
