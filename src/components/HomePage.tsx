import React, { useRef, useMemo, useState, useEffect, useCallback } from 'react';
import { Footer } from './Footer';
import { DishCard } from './DishCard';
import { LoadingState } from './LoadingState';
import { motion } from 'framer-motion';
import { ArrowRight, Heart, ChevronLeft, ChevronRight, UtensilsCrossed, QrCode, Pause, Play } from 'lucide-react';
import { MenuItem, Category } from '../types';
import { HERO_IMAGE } from '../lib/initialData';
import { getEffectivePrice, hasActiveOffer } from '../lib/storage';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};
const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};
const staggerFast = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};

const contentVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.6 },
  },
};

const lineVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.14, duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  }),
};

const HERO_VIDEOS: Array<{
  id: string;
  video: string;
  poster: string;
  tag: string;
  titleMain: string;
  titleOrange: string;
  line: string;
}> = [
  {
    id: 'slide-1',
    video: 'https://videos.pexels.com/video-files/3571723/3571723-hd_1920_1080_30fps.mp4',
    poster: '/src/assets/images/bhojan_hero_spread_1792839055418.jpg',
    tag: 'Signature Dum Biryani',
    titleMain: 'Royal Flavors, Served to ',
    titleOrange: 'Your Table',
    line: 'Aged Basmati rice, whole spices, and royal recipes passed down through generations.',
  },
  {
    id: 'slide-2',
    video: 'https://videos.pexels.com/video-files/4169/4169-hd_1920_1080_25fps.mp4',
    poster: '/src/assets/images/bhojan_dum_biryani_1792839056384.jpg',
    tag: 'Dum Biryani',
    titleMain: 'Slow-Cooked Dum Biryani, Layered with ',
    titleOrange: 'Saffron',
    line: 'Slow-cooked dum biryani layered with saffron, ghee, and whole spices.',
  },
  {
    id: 'slide-3',
    video: 'https://videos.pexels.com/video-files/5734282/5734282-hd_1920_1080_30fps.mp4',
    poster: '/src/assets/images/bhojan_paneer_tikka_1792839057209.jpg',
    tag: 'Tandoor Specials',
    titleMain: 'Sizzling Tandoori, Straight from the ',
    titleOrange: 'Fire',
    line: 'Marinated in house-blended spices and cooked in our clay tandoor.',
  },
  {
    id: 'slide-4',
    video: 'https://videos.pexels.com/video-files/3484568/3484568-hd_1920_1080_30fps.mp4',
    poster: '/src/assets/images/bhojan_commons_rasmalai.jpg',
    tag: 'Sweet Endings',
    titleMain: 'Sweet Endings, Chilled ',
    titleOrange: 'Rasmalai',
    line: 'Soft cheese dumplings soaked in chilled, creamy sweetened milk with cardamom.',
  },
];



const MIND_CAROUSEL_IMAGES: Record<string, string> = {
  biryani: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?q=80&w=400&auto=format&fit=crop',
  starters: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?q=80&w=400&auto=format&fit=crop',
  curries: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?q=80&w=400&auto=format&fit=crop',
  breads: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?q=80&w=400&auto=format&fit=crop',
  desserts: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?q=80&w=400&auto=format&fit=crop',
  beverages: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?q=80&w=400&auto=format&fit=crop',
  'south-indian': 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=400&auto=format&fit=crop',
  chinese: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?q=80&w=400&auto=format&fit=crop',
  burgers: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=400&auto=format&fit=crop',
  dosa: 'https://images.unsplash.com/photo-1630383249896-424e482df921?q=80&w=400&auto=format&fit=crop',
  idli: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?q=80&w=400&auto=format&fit=crop',
  salads: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=400&auto=format&fit=crop',
  pasta: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?q=80&w=400&auto=format&fit=crop',
  'ice-cream': 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?q=80&w=400&auto=format&fit=crop',
  pizza: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=400&auto=format&fit=crop',
};

const MIND_DISPLAY_LABELS: Record<string, string> = {
  biryani: 'Biryani',
  starters: 'Samosa',
  curries: 'Curries',
  breads: 'Breads',
  desserts: 'Desserts',
  beverages: 'Juices',
  'south-indian': 'South Indian',
  chinese: 'Chinese',
  burgers: 'Burgers',
  dosa: 'Dosa',
  idli: 'Idli',
  salads: 'Salad',
  pasta: 'Pasta',
  'ice-cream': 'Ice Cream',
  pizza: 'Pizza',
};

interface HomePageProps {
  categories: Category[];
  menuItems: MenuItem[];
  cart: { menuItem: MenuItem; quantity: number }[];
  onAddToCart: (item: MenuItem) => void;
  onUpdateQuantity: (itemId: string, newQty: number) => void;
  onToggleWishlist: (id: string) => void;
  wishlist: string[];
  onNavigate: (view: string, category?: string) => void;
  activeTable: string;
  onOpenTableModal: () => void;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
}

const MindDishImage: React.FC<{ src?: string; alt: string }> = ({ src, alt }) => {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-white text-stone-soft">
        <UtensilsCrossed className="w-8 h-8" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'cover',
        objectPosition: 'center',
        display: 'block',
      }}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
};

const HeroCarousel: React.FC<{ activeTable: string; onOpenTableModal: () => void; onNavigate: (view: string) => void }> = ({
  activeTable,
  onOpenTableModal,
  onNavigate,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef<number | null>(null);
  const videoRefs = useRef<Map<number, HTMLVideoElement>>(new Map());

  // Set slow-motion playback rate and sync pause state across all videos
  useEffect(() => {
    videoRefs.current.forEach((video) => {
      video.playbackRate = 0.65;
      if (isPaused) {
        video.pause();
      } else {
        video.play().catch(() => {});
      }
    });
  }, [isPaused]);

  useEffect(() => {
    if (isPaused) return;
    intervalRef.current = window.setInterval(() => {
      setActiveIndex((p) => (p + 1) % HERO_VIDEOS.length);
    }, 5000);
    return () => {
      if (intervalRef.current) window.clearInterval(intervalRef.current);
    };
  }, [isPaused]);

  useEffect(() => {
    if (isPaused) return;
    let start = Date.now();
    let raf: number;
    const tick = () => {
      const elapsed = Date.now() - start;
      const p = Math.min((elapsed % 5000) / 5000, 1);
      setProgress(p);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPaused]);

  const goTo = (index: number) => {
    setActiveIndex(index);
    setProgress(0);
    if (intervalRef.current) window.clearInterval(intervalRef.current);
    intervalRef.current = window.setInterval(() => {
      setActiveIndex((p) => (p + 1) % HERO_VIDEOS.length);
    }, 5000);
  };

  return (
    <section className="w-full pt-4 sm:pt-6">
      <div className="bq-hero-banner">
        {HERO_VIDEOS.map((slide, i) => (
          <motion.div
            key={slide.id}
            className={`bq-hero-slide ${i === activeIndex ? 'active' : ''} absolute inset-0 w-full h-full`}
            animate={{ opacity: i === activeIndex ? 1 : 0 }}
            transition={{ duration: 0.9 }}
          >
            <video
              ref={(el) => {
                if (el) videoRefs.current.set(i, el);
                else videoRefs.current.delete(i);
              }}
              autoPlay
              muted
              loop
              playsInline
              poster={slide.poster}
              className="w-full h-full object-cover object-position-center"
            >
              <source src={slide.video} type="video/mp4" />
            </video>
            {/* Dark overlay on left half so text stays readable */}
            <div className="absolute inset-0 z-10 bg-gradient-to-r from-black/60 via-black/20 to-transparent" />
            <motion.div
              key={`${slide.id}-${activeIndex}`}
              variants={contentVariants}
              initial="hidden"
              animate={i === activeIndex ? 'visible' : 'hidden'}
              className="bq-hero-content-wrap"
            >
              <div className="bq-hero-text">
                <motion.div variants={lineVariants} custom={0} initial="hidden" animate="visible" className="bq-hero-tag">
                  {slide.tag}
                </motion.div>
                <motion.h1 variants={lineVariants} custom={1} initial="hidden" animate="visible" className="bq-hero-title">
                  {slide.titleMain}<span className="bq-hero-word">{slide.titleOrange}</span>
                </motion.h1>
                <motion.p variants={lineVariants} custom={2} initial="hidden" animate="visible" className="bq-hero-line">
                  {slide.line}
                </motion.p>
                <div className="bq-hero-actions">
                  <motion.button
                    type="button"
                    onClick={() => onNavigate('menu')}
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className="bq-hero-btn-explore"
                  >
                    Explore Menu <ArrowRight className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={() => onNavigate('menu')}
                    whileHover={{ scale: 1.03, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    className="bq-hero-btn-order"
                  >
                    Order Now <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </div>
                <div className="bq-hero-table">
                  <motion.button
                    type="button"
                    onClick={onOpenTableModal}
                    whileHover={{ scale: 1.02 }}
                    className="bq-hero-table-btn"
                  >
                    <QrCode className="w-4 h-4 text-gold" />
                    <span className="font-semibold text-white">Table <span className="text-gold">{activeTable}</span></span>
                    <span className="text-white/70">·</span>
                    <span className="text-gold font-semibold">Scan QR / Change Table</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        ))}
        <div className="bq-hero-nav">
          <button type="button" onClick={() => goTo((activeIndex - 1 + HERO_VIDEOS.length) % HERO_VIDEOS.length)} aria-label="Previous slide">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button type="button" onClick={() => goTo((activeIndex + 1) % HERO_VIDEOS.length)} aria-label="Next slide">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
        <div className="bq-hero-dots">
          {HERO_VIDEOS.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              className={`bq-hero-dot ${i === activeIndex ? 'active' : ''}`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setIsPaused((p) => !p)}
          aria-label={isPaused ? 'Resume autoplay' : 'Pause autoplay'}
          className="bq-hero-pause"
        >
          {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
        </button>
      </div>
    </section>
  );
};

export const HomePage: React.FC<HomePageProps & { loading?: boolean; error?: string | null; onRetry?: () => void }> = ({
  categories,
  menuItems,
  cart,
  onAddToCart,
  onUpdateQuantity,
  onToggleWishlist,
  wishlist,
  onNavigate,
  activeTable,
  onOpenTableModal,
  onOpenCart,
  onOpenWishlist,
  loading = false,
  error = null,
  onRetry,
}) => {
  if (loading) {
    return <LoadingState loading={true} message="Loading menu…" />;
  }
  if (error) {
    return <LoadingState loading={false} error={error} onRetry={onRetry ?? (() => window.location.reload())} />;
  }
  const mindRef = useRef<HTMLDivElement>(null);
  const specialsRef = useRef<HTMLDivElement>(null);
  const filteredRef = useRef<HTMLDivElement>(null);
  const filteredSectionRef = useRef<HTMLDivElement>(null);

  const [mindCanScrollLeft, setMindCanScrollLeft] = useState(false);
  const [mindCanScrollRight, setMindCanScrollRight] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'offers' | 'veg' | 'nonveg' | '199' | 'quick'>('all');
  const [mindPaused, setMindPaused] = useState(false);
  const [filteredPaused, setFilteredPaused] = useState(false);
  const [mindInteracting, setMindInteracting] = useState(false);
  const [mindSelected, setMindSelected] = useState<string | null>(null);
  const mindAutoRef = useRef<number | null>(null);
  const mindResumeTimeout = useRef<number | null>(null);
  const mindLastTs = useRef<number | null>(null);
  const [greeting, setGreeting] = useState({ title: '', pill: '' });

  useEffect(() => {
    const hour = new Date().getHours();
    let title = '';
    let pill = '';
    if (hour >= 6 && hour < 11) {
      title = 'Breakfast Time — Paratha & Chai';
      pill = 'Morning Feast · at your table';
    } else if (hour >= 11 && hour < 16) {
      title = 'Lunch Hour — Dal & Roti';
      pill = 'Peak Flavour · at your table';
    } else if (hour >= 16 && hour < 19) {
      title = 'Chai & Snacks — Samosas & Rolls';
      pill = 'Tea Time · at your table';
    } else {
      title = 'Dinner Feast Ready — Piping Hot Kitchens';
      pill = 'Peak Flavour Hour · at your table';
    }
    setGreeting({ title, pill });
  }, []);

  const updateMindScrollState = useCallback(() => {
    const el = mindRef.current;
    if (!el) return;
    setMindCanScrollLeft(el.scrollLeft > 4);
    setMindCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  const mindCategories = useMemo(() => {
    const activeSlugs = new Set(
      menuItems.filter((m) => m.isAvailable && m.isActive !== false).map((m) => String(m.category))
    );
    const cats = categories
      .filter((c) => c.slug !== 'all' && activeSlugs.has(c.slug))
      .map((cat) => ({
        slug: cat.slug,
        label: MIND_DISPLAY_LABELS[cat.slug] || cat.name,
        image: MIND_CAROUSEL_IMAGES[cat.slug] || menuItems.find((m) => String(m.category) === cat.slug && m.image)?.image || HERO_IMAGE,
      }));
    return [
      { slug: 'all', label: 'All Food', image: HERO_IMAGE },
      ...cats,
    ];
  }, [categories, menuItems]);

  useEffect(() => {
    const el = mindRef.current;
    if (!el) return;
    updateMindScrollState();
    el.addEventListener('scroll', updateMindScrollState, { passive: true });
    const resizeObserver = new ResizeObserver(updateMindScrollState);
    resizeObserver.observe(el);
    return () => {
      el.removeEventListener('scroll', updateMindScrollState);
      resizeObserver.disconnect();
    };
  }, [mindCategories, updateMindScrollState]);

  useEffect(() => {
    const el = mindRef.current;
    if (!el) return;
    const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const step = (ts: number) => {
      if (!mindLastTs.current) mindLastTs.current = ts;
      const dt = Math.min(ts - mindLastTs.current, 48);
      mindLastTs.current = ts;
      const canAuto = !mindPaused && !mindInteracting && !mindSelected;
      if (canAuto) {
        const max = el.scrollWidth - el.clientWidth;
        const half = el.scrollWidth / 2;
        if (max > 2 && half > 0) {
          const next = el.scrollLeft + (dt * 0.04); // ~40px/sec
          if (next >= half) el.scrollLeft = next - half;
          else el.scrollLeft = next;
        }
      }
      mindAutoRef.current = window.requestAnimationFrame(step);
    };
    mindAutoRef.current = window.requestAnimationFrame(step);
    return () => {
      if (mindAutoRef.current) window.cancelAnimationFrame(mindAutoRef.current);
      mindAutoRef.current = null;
      mindLastTs.current = null;
    };
  }, [mindPaused, mindInteracting, mindSelected, mindCategories.length]);

  const pauseMindAuto = useCallback(() => {
    setMindInteracting(true);
    if (mindResumeTimeout.current) window.clearTimeout(mindResumeTimeout.current);
  }, []);

  const resumeMindAutoSoon = useCallback(() => {
    if (mindResumeTimeout.current) window.clearTimeout(mindResumeTimeout.current);
    mindResumeTimeout.current = window.setTimeout(() => setMindInteracting(false), 900);
  }, []);

  const pauseFiltered = useCallback(() => setFilteredPaused(true), []);
  const resumeFiltered = useCallback(() => setFilteredPaused(false), []);

  useEffect(() => () => { if (mindResumeTimeout.current) window.clearTimeout(mindResumeTimeout.current); }, []);

  const filteredAutoRef = useRef<number | null>(null);
  const filteredLastTs = useRef<number | null>(null);

  useEffect(() => {
    const el = filteredRef.current;
    if (!el) return;
    const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const step = (ts: number) => {
      if (!filteredLastTs.current) filteredLastTs.current = ts;
      const dt = Math.min(ts - filteredLastTs.current, 48);
      filteredLastTs.current = ts;
      if (!filteredPaused) {
        const max = el.scrollWidth - el.clientWidth;
        const half = el.scrollWidth / 2;
        if (max > 2 && half > 0) {
          const next = el.scrollLeft + (dt * 0.05);
          if (next >= half) el.scrollLeft = next - half;
          else el.scrollLeft = next;
        }
      }
      filteredAutoRef.current = window.requestAnimationFrame(step);
    };
    filteredAutoRef.current = window.requestAnimationFrame(step);
    return () => {
      if (filteredAutoRef.current) window.cancelAnimationFrame(filteredAutoRef.current);
      filteredAutoRef.current = null;
      filteredLastTs.current = null;
    };
  }, [filteredPaused]);

  useEffect(() => {
    if (activeFilter === 'all') return;
    window.setTimeout(() => {
      filteredSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  }, [activeFilter]);

  const handleMindClick = useCallback((slug: string) => {
    if (mindSelected) return;
    setMindSelected(slug);
    window.setTimeout(() => {
      onNavigate('menu', slug);
    }, 300);
  }, [mindSelected, onNavigate]);

  const specials = useMemo(
    () => menuItems.filter((d) => d.isSpecial && d.isAvailable && d.isActive !== false),
    [menuItems]
  );

  const activeMenuItems = useMemo(
    () => menuItems.filter((d) => d.isAvailable && d.isActive !== false && d.isDeleted !== true),
    [menuItems]
  );

  const filteredDishes = useMemo(() => {
    switch (activeFilter) {
      case 'offers':
        return activeMenuItems.filter((d) => hasActiveOffer(d));
      case 'veg':
        return activeMenuItems.filter((d) => d.foodType === 'veg');
      case 'nonveg':
        return activeMenuItems.filter((d) => d.foodType === 'non-veg');
      case '199':
        return activeMenuItems.filter((d) => getEffectivePrice(d) <= 199);
      case 'quick':
        return activeMenuItems.filter((d) => typeof d.preparationTimeMins === 'number' && d.preparationTimeMins <= 15);
      case 'all':
      default:
        return activeMenuItems;
    }
  }, [activeMenuItems, activeFilter]);

  const offerItems = useMemo(() => {
    return menuItems
      .filter((d) => d.isAvailable && d.isActive !== false)
      .filter((d) => hasActiveOffer(d))
      .map((d) => ({
        item: d,
        discountPercentage: Number((d as any).discountPercentage || 0),
      }))
      .slice(0, 8);
  }, [menuItems]);

  const getItemCartQty = (itemId: string) => {
    const found = cart.find((ci) => ci.menuItem.id === itemId);
    return found ? found.quantity : 0;
  };

  const scrollBy = (ref: React.RefObject<HTMLDivElement>, delta: number) => {
    const el = ref.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('.bq-specials-card');
    const step = card ? card.offsetWidth + 24 : 340;
    el.scrollBy({ left: delta < 0 ? -step : step, behavior: 'smooth' });
  };

  const scrollMind = (delta: number) => {
    const el = mindRef.current;
    if (!el) return;
    pauseMindAuto();
    const half = el.scrollWidth / 2;
    if (half > 0) {
      if (delta > 0 && el.scrollLeft >= half - 2) el.scrollLeft = el.scrollLeft - half;
      if (delta < 0 && el.scrollLeft <= 2) el.scrollLeft = el.scrollLeft + half;
    }
    el.scrollBy({ left: delta, behavior: 'smooth' });
    resumeMindAutoSoon();
  };

  return (
    <div className="min-h-screen bg-[#fff8f2] text-stone-900 flex flex-col">
      <main className="flex-1 pb-8 max-md:pb-88">
        <div className="bq-container">
          <div className="flex items-center justify-between py-3 sm:pt-4 pb-2 bq-mobile-greeting">
            <div className="flex items-center gap-3">
              <span className="text-[20px] font-bold text-stone-900 max-md:max-w-[140px] max-md:whitespace-nowrap max-md:overflow-hidden max-md:text-ellipsis">{greeting.title}</span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-[#E8732A] to-[#C85A1A] text-white text-xs sm:text-sm font-bold whitespace-nowrap max-md:hidden">
                ✨ {greeting.pill}
              </span>
            </div>
            <button type="button" onClick={() => onNavigate('menu')} className="text-xs sm:text-sm font-bold text-[#E8732A] hover:text-[#C85A1A] transition-colors flex items-center gap-1 bq-quick-bites">
              Quick Bites <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
        <section className="bq-container mb-3">
          <HeroCarousel
            activeTable={activeTable}
            onOpenTableModal={onOpenTableModal}
            onNavigate={onNavigate}
          />
        </section>

        {/* Filter tabs */}
        <section className="bq-section bq-container">
          <div className="border-b border-stone-200 mb-4">
            <div className="flex items-end gap-10 overflow-x-auto no-scrollbar whitespace-nowrap bq-mobile-tabs-wrap pb-3">
              {([
                { key: 'all', label: 'All' },
                { key: 'offers', label: 'Offers' },
                { key: 'veg', label: 'Pure Veg' },
                { key: 'nonveg', label: 'Non-Veg' },
                { key: '199', label: '₹199 Store' },
                { key: 'quick', label: 'Quick Bites' },
              ] as const).map((tab) => {
                const active = activeFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveFilter(tab.key)}
                    className={`relative pb-3 text-[15px] sm:text-base font-medium transition-colors shrink-0 ${active ? 'text-stone-900 font-semibold' : 'text-stone-800 hover:text-stone-900'}`}
                    aria-pressed={active}
                  >
                    {tab.label}
                    {active && <span className="absolute left-0 right-0 -bottom-px h-[3px] bg-[#E8732A] rounded-full" />}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <motion.section
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
          className="bq-section bq-container"
          style={{ paddingTop: 0, paddingBottom: 0 }}
        >
          <div className="flex items-center justify-between mb-3">
            <motion.h2 variants={fadeUp} className="text-3xl sm:text-4xl font-bold font-serif text-stone-900">What&apos;s on your mind?</motion.h2>
            <div className="hidden sm:flex items-center gap-2">
              {(mindCanScrollLeft || mindCategories.length > 4) && (
                <motion.button
                  type="button"
                  onClick={() => scrollMind(-320)}
                  aria-label="Scroll left"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  className="w-10 h-10 rounded-full border border-stone-soft bg-white hover:bg-maroon/10 text-stone-900 flex items-center justify-center shadow-sm"
                >
                  <ChevronLeft className="w-5 h-5" />
                </motion.button>
              )}
              {(mindCanScrollRight || mindCategories.length > 4) && (
                <motion.button
                  type="button"
                  onClick={() => scrollMind(320)}
                  aria-label="Scroll right"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.92 }}
                  className="w-10 h-10 rounded-full border border-stone-soft bg-white hover:bg-maroon/10 text-stone-900 flex items-center justify-center shadow-sm"
                >
                  <ChevronRight className="w-5 h-5" />
                </motion.button>
              )}
            </div>
          </div>
          <div className="relative">
            <motion.div
              ref={mindRef}
              variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08, delayChildren: 0.02 } } }}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              className="bq-mobile-circles flex gap-6 sm:gap-8 overflow-x-auto overflow-y-hidden no-scrollbar snap-x snap-mandatory"
              style={{ WebkitOverflowScrolling: 'touch' }}
              onMouseEnter={() => setMindPaused(true)}
              onMouseLeave={() => { setMindPaused(false); setMindInteracting(false); }}
              onTouchStart={pauseMindAuto}
              onTouchEnd={resumeMindAutoSoon}
              onPointerDown={pauseMindAuto}
              onPointerUp={resumeMindAutoSoon}
              onPointerCancel={resumeMindAutoSoon}
              onWheel={pauseMindAuto}
            >
              {[...mindCategories, ...mindCategories].map((cat, idx) => {
                const isDup = idx >= mindCategories.length;
                const selected = mindSelected === cat.slug;
                return (
                  <motion.button
                    key={`${cat.slug}-${idx}`}
                    type="button"
                    variants={{ hidden: { opacity: 0, y: 18 }, visible: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } } }}
                    onClick={() => handleMindClick(cat.slug)}
                    className={`bq-mind-item flex-shrink-0 flex flex-col items-center snap-start focus:outline-none group ${selected ? 'bq-mind-bounce selected' : ''}`}
                    aria-hidden={isDup ? true : undefined}
                    tabIndex={isDup ? -1 : 0}
                  >
                    <div className="bq-mind-float" style={{ animationDelay: `${(idx % mindCategories.length) * 0.18}s` }}>
                    <div
                      className="bq-mind-circle relative flex items-center justify-center bg-white"
                      style={{
                        width: 'clamp(96px, 13vh, 125px)',
                        height: 'clamp(96px, 13vh, 125px)',
                        borderRadius: '50%',
                        overflow: 'visible',
                      }}
                    >
                      <div style={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', border: '2px solid transparent', position: 'relative' }}>
                        <div className="bq-mind-photo" style={{ width: '100%', height: '100%' }}>
                          <MindDishImage src={cat.image} alt={cat.label} />
                          </div>
                        </div>
                        <span className={`bq-mind-ring ${selected ? 'is-active' : ''}`} />
                      </div>
                    </div>
                    <span
                      className={`mt-3 text-xs sm:text-sm font-medium text-center leading-snug line-clamp-2 transition-colors ${selected ? 'text-[#E8732A]' : 'text-stone-soft group-hover:text-maroon'}`}
                      style={{ transition: 'color 180ms ease, opacity 180ms ease' }}
                    >
                      {cat.label}
                    </span>
                  </motion.button>
                );
              })}
              </motion.div>
            </div>
          </motion.section>

          <hr className="bq-divider" />

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={fadeUp}
          className="bq-section bq-container"
        >
          {specials.length > 0 && (
            <motion.section variants={stagger} className="relative">
              <motion.div variants={fadeUp} className="flex items-center justify-between mb-6">
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-maroon font-bold uppercase tracking-[0.25em] mb-3">
                    <Heart className="w-3.5 h-3.5" />
                    <span>Featured</span>
                  </div>
                  <h2 className="text-3xl sm:text-4xl max-md:text-2xl font-bold font-serif text-stone-900 leading-tight">Today&apos;s Chef Specials</h2>
                  <p className="text-sm text-stone-soft mt-2">Handpicked by our culinary team</p>
                </div>
                {specials.length > 1 && (
                  <div className="hidden sm:flex items-center gap-2">
                    <motion.button type="button" whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }} onClick={() => scrollBy(specialsRef, -340)} aria-label="Scroll left" className="w-10 h-10 rounded-full border border-stone-soft bg-white hover:bg-maroon/10 text-stone-900 flex items-center justify-center shadow-sm"><ChevronLeft className="w-5 h-5" /></motion.button>
                    <motion.button type="button" whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }} onClick={() => scrollBy(specialsRef, 340)} aria-label="Scroll right" className="w-10 h-10 rounded-full border border-stone-soft bg-white hover:bg-maroon/10 text-stone-900 flex items-center justify-center shadow-sm"><ChevronRight className="w-5 h-5" /></motion.button>
                  </div>
                )}
              </motion.div>
              <div className="relative">
                <motion.div
                  ref={specialsRef}
                  variants={staggerFast}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.1 }}
                  className="bq-specials-carousel"
                >
                  {specials.map((dish) => (
                    <div key={dish.id} className="bq-specials-card">
                      <DishCard
                        item={dish}
                        cartQuantity={getItemCartQty(dish.id)}
                        onAddToCart={onAddToCart}
                        onUpdateQuantity={onUpdateQuantity}
                        isWishlisted={wishlist.includes(dish.id)}
                        onToggleWishlist={onToggleWishlist}
                        onNavigateToDetail={(item) => onNavigate(`/dish/${item.id}`)}
                      />
                    </div>
                  ))}
                </motion.div>
              </div>
            </motion.section>
          )}
        </motion.div>

      {/* Tab carousel row below Chef Specials */}
      {activeFilter !== 'all' && (
        <motion.section
          ref={filteredSectionRef}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bq-section bq-container"
          style={{ paddingTop: 0, paddingBottom: 0 }}
        >
          <div className="flex items-center justify-between mb-4">
            <motion.h2 variants={fadeUp} className="text-xl sm:text-2xl font-bold font-serif text-stone-900">
              {activeFilter === 'offers' ? 'Offers' : activeFilter === 'veg' ? 'Pure Veg' : activeFilter === 'nonveg' ? 'Non-Veg' : activeFilter === '199' ? '₹199 Store' : 'Quick Bites'}
            </motion.h2>
            <motion.button
              type="button"
              onClick={() => { setActiveFilter('all'); }}
              whileHover={{ scale: 1.05 }}
              className="text-xs sm:text-sm font-bold text-[#E8732A] hover:text-[#C85A1A] transition-colors flex items-center gap-1"
            >
              View all <ArrowRight className="w-3 h-3" />
            </motion.button>
          </div>
          <div className="relative">
            <motion.div
              ref={filteredRef}
              variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.06, delayChildren: 0.02 } } }}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.1 }}
              className="flex gap-4 sm:gap-6 overflow-x-auto overflow-y-hidden no-scrollbar snap-x snap-mandatory pt-2 pb-8"
              style={{ WebkitOverflowScrolling: 'touch' }}
              onMouseEnter={pauseFiltered}
              onMouseLeave={resumeFiltered}
              onTouchStart={pauseFiltered}
              onTouchEnd={resumeFiltered}
              onPointerDown={pauseFiltered}
              onPointerUp={resumeFiltered}
              onPointerCancel={resumeFiltered}
              onWheel={pauseFiltered}
            >
              {filteredDishes.length === 0 ? (
                <div className="snap-start flex-shrink-0 px-4 py-8 text-center text-stone-soft">No dishes found</div>
              ) : (
                filteredDishes.slice(0, 6).map((dish) => (
                  <div key={dish.id} className="bq-specials-card">
                    <DishCard
                      item={dish}
                      cartQuantity={getItemCartQty(dish.id)}
                      onAddToCart={onAddToCart}
                      onUpdateQuantity={onUpdateQuantity}
                      isWishlisted={wishlist.includes(dish.id)}
                      onToggleWishlist={onToggleWishlist}
                      onNavigateToDetail={(item) => onNavigate(`/dish/${item.id}`)}
                    />
                  </div>
                ))
              )}
            </motion.div>
            {filteredDishes.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => { const el = filteredRef.current; if (el) el.scrollBy({ left: -320, behavior: 'smooth' }); }}
                  className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full border border-stone-soft bg-white hover:bg-[#FAF5EC] text-stone-900 flex items-center justify-center shadow-sm transition-colors"
                  aria-label="Scroll left"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => { const el = filteredRef.current; if (el) el.scrollBy({ left: 320, behavior: 'smooth' }); }}
                  className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full border border-stone-soft bg-white hover:bg-[#FAF5EC] text-stone-900 flex items-center justify-center shadow-sm transition-colors"
                  aria-label="Scroll right"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        </motion.section>
      )}

      <hr className="bq-divider" />

    </main>

    <Footer categories={categories} onNavigate={onNavigate} />
  </div>
  );
};
