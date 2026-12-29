import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Footer } from './Footer';
import { LoadingState } from './LoadingState';
import { motion, AnimatePresence } from 'framer-motion';
import { MenuItem, Category, FoodType } from '../types';
import { formatINR, getEffectivePrice } from '../lib/storage';
import { DishCard } from './DishCard';
import { ArrowLeft, Heart, ShoppingBag, Search, UtensilsCrossed, Tag, Info, Phone, ChevronLeft, ChevronRight, X, Menu as MenuIcon, Plus } from 'lucide-react';

interface ShopPageProps {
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
  cartCount?: number;
  cartTotal?: number;
  initialDrawerOpen?: boolean;
  initialCategory?: string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

const CATEGORY_IMAGES: Record<string, string> = {
  biryani: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=300&auto=format&fit=crop',
  starters: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?q=80&w=300&auto=format&fit=crop',
  curries: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?q=80&w=300&auto=format&fit=crop',
  breads: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?q=80&w=300&auto=format&fit=crop',
  desserts: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?q=80&w=300&auto=format&fit=crop',
  beverages: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=300&auto=format&fit=crop',
  juices: 'https://th.bing.com/th/id/OIP.iG8k8aWy9RFK4MHe7lsDEwHaFj?w=325&h=195&c=7&r=0&o=7&dpr=1.1&pid=1.7&rm=3',
  'south-indian': 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=300&auto=format&fit=crop',
  chinese: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=300&auto=format&fit=crop',
  burgers: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=300&auto=format&fit=crop',
  dosa: 'https://images.unsplash.com/photo-1630383249896-424e482df921?q=80&w=300&auto=format&fit=crop',
  idli: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?q=80&w=300&auto=format&fit=crop',
  salads: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=300&auto=format&fit=crop',
  pasta: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?q=80&w=300&auto=format&fit=crop',
  'ice-cream': 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?q=80&w=300&auto=format&fit=crop',
  pizza: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=300&auto=format&fit=crop',
  eggs: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?q=80&w=300&auto=format&fit=crop',
  'thalis-combos': 'https://images.pexels.com/photos/32797056/pexels-photo-32797056.jpeg?auto=compress&cs=tinysrgb&w=300',
  'chaat-street-food': 'https://images.pexels.com/photos/13063302/pexels-photo-13063302.jpeg?auto=compress&cs=tinysrgb&w=300',
  soups: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=300&auto=format&fit=crop',
  'rolls-wraps': 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?q=80&w=300&auto=format&fit=crop',
  momos: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?q=80&w=300&auto=format&fit=crop',
  all: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=300&auto=format&fit=crop',
};

const NAV_LINKS = [
  { label: 'Home', path: '/', icon: ArrowLeft },
  { label: 'Menu', path: '/menu', icon: UtensilsCrossed },
  { label: 'Offers', path: '/offers', icon: Tag },
  { label: 'My Orders', path: '/my-orders', icon: ShoppingBag },
  { label: 'About', path: '/about', icon: Info },
  { label: 'Contact', path: '/contact', icon: Phone },
];

const isNavActive = (linkPath: string, currentPath: string) => {
  const path = (currentPath || '/').split('?')[0].split('#')[0] || '/';
  if (linkPath === '/') return path === '/' || path === '/customer';
  if (linkPath === '/my-orders') return path === '/my-orders' || path === '/orders';
  if (linkPath === '/menu') return path === '/menu' || path.startsWith('/menu/');
  return path === linkPath;
};

export const ShopPage: React.FC<ShopPageProps> = ({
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
  cartCount = 0,
  cartTotal = 0,
  initialDrawerOpen,
  initialCategory,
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
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory || 'all');
  const [dietFilter, setDietFilter] = useState<'all' | FoodType>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('relevance');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(initialDrawerOpen ?? false);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const ITEMS_PER_PAGE = 12;

  const filteredDishes = useMemo(() => {
    return menuItems.filter((dish) => {
      if (dish.isActive === false || dish.isAvailable === false) return false;
      if (selectedCategory !== 'all' && String(dish.category) !== selectedCategory) return false;
      if (dietFilter !== 'all' && dish.foodType !== dietFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        if (
          !dish.name.toLowerCase().includes(q) &&
          !dish.description.toLowerCase().includes(q) &&
          !String(dish.category).toLowerCase().includes(q)
        ) return false;
      }
      return true;
    });
  }, [menuItems, selectedCategory, dietFilter, searchQuery]);

  const sortedDishes = useMemo(() => {
    const sorted = [...filteredDishes];
    switch (sortBy) {
      case 'price-low': return sorted.sort((a, b) => a.price - b.price);
      case 'price-high': return sorted.sort((a, b) => b.price - a.price);
      case 'name-asc': return sorted.sort((a, b) => a.name.localeCompare(b.name));
      case 'popularity': return sorted.sort((a, b) => (b.orderCount || 0) - (a.orderCount || 0));
      default: return sorted;
    }
  }, [filteredDishes, sortBy]);

  const totalItems = sortedDishes.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const visiblePages = useMemo(() => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    let start = Math.max(1, Math.min(safePage - 2, totalPages - 4));
    let end = Math.min(totalPages, start + 4);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [totalPages, safePage]);
  const paginatedDishes = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return sortedDishes.slice(start, start + ITEMS_PER_PAGE);
  }, [sortedDishes, safePage]);
  const startItem = totalItems === 0 ? 0 : (safePage - 1) * ITEMS_PER_PAGE + 1;
  const endItem = Math.min(safePage * ITEMS_PER_PAGE, totalItems);

  const getItemCartQty = useCallback((itemId: string) => {
    const found = cart.find((ci) => ci.menuItem.id === itemId);
    return found ? found.quantity : 0;
  }, [cart]);

  const handleCategorySelect = useCallback((slug: string) => {
    setSelectedCategory(slug);
    setCurrentPage(1);
    setMobileDrawerOpen(false);
  }, []);

  useEffect(() => { setCurrentPage(1); }, [selectedCategory, searchQuery, dietFilter]);
  useEffect(() => { if (currentPage > totalPages) setCurrentPage(totalPages); }, [currentPage, totalPages]);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [safePage]);
  useEffect(() => { setMobileDrawerOpen(initialDrawerOpen ?? false); }, [initialDrawerOpen]);
  useEffect(() => { if (initialCategory) { setSelectedCategory(initialCategory); setCurrentPage(1); } }, [initialCategory]);
  useEffect(() => { setMobileDrawerOpen(false); }, [selectedCategory]);
  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileDrawerOpen]);

  const sidebarCategories = useMemo(() => {
    const fromApi = categories.filter((c) => c.slug !== 'all');
    if (fromApi.length > 0) return fromApi;
    return [];
  }, [categories]);

  return (
    <div className="min-h-screen bg-white text-stone-900 flex flex-col" style={{ '--sidebar-w': '220px' } as React.CSSProperties}>
      <main className="flex-1 min-w-0 bg-white pb-8 max-md-px-3 max-md:pb-88">
        {/* LEFT SIDEBAR - Navigation (Desktop: permanent, Mobile: hidden - use drawer button) */}
        <aside data-sidebar="main" className="w-[220px] fixed top-0 left-0 h-screen z-[60] flex-shrink-0 bg-[#FFF4E9] border-r border-[#F2C6A5] max-md:hidden lg:flex lg:flex-col lg:overflow-hidden">
          <div className="p-5 border-b border-[#F2C6A5]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#E8732A] text-white flex items-center justify-center font-bold text-xl shadow-sm shadow-[#E8732A]/30">भ</div>
              <div className="flex flex-col leading-tight">
                <span className="text-base font-bold tracking-tight font-serif text-stone-900">
                  Bhojan<span className="text-[#E5AC42] font-sans font-extrabold">QR</span>
                </span>
                <span className="text-[10px] font-medium text-stone-soft uppercase tracking-wider mt-0.5">Digital Menu</span>
              </div>
            </div>
          </div>
          <nav className="flex-1 min-h-0 overflow-y-auto py-5 px-3 space-y-1.5">
            {NAV_LINKS.map((link, index) => {
              const Icon = link.icon;
              const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
              const isCurrent = isNavActive(link.path, currentPath);
              return (
                <motion.button
                  key={link.label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + index * 0.03 }}
                  type="button"
                  onClick={() => {
                    if (link.path === '/orders') { onOpenCart(); } else { onNavigate(link.path); }
                    setMobileDrawerOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    isCurrent
                      ? 'bg-[#FFE8D5] text-[#E87524] font-bold border border-[#E87524] shadow-sm'
                      : 'text-stone-soft hover:bg-stone-soft/50 hover:text-stone-900'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isCurrent ? 'text-[#E8732A]' : 'text-stone-soft'}`} strokeWidth={1.8} />
                  <span>{link.label}</span>
                </motion.button>
              );
            })}
          </nav>
          <div className="p-4 border-t border-[#F2C6A5]">
            <button onClick={() => onOpenTableModal()} className="w-full text-left px-2 py-2 text-xs text-stone-soft underline underline-offset-2 hover:text-stone-900 transition-colors">Change Table</button>
            <p className="text-[10px] text-stone-soft mt-2">Order from your table</p>
          </div>
        </aside>
        {/* Header bar: starts after sidebar */}
        <div
          className="fixed top-0 right-0 z-50 bg-[#FFF9E8] border-b border-[#F3E4BF] max-md:left-0"
          style={{ left: typeof window !== 'undefined' && window.innerWidth <= 767 ? '0' : 'var(--sidebar-w)' }}
        >
          <div className="h-14 flex items-center justify-between gap-3 px-0 sm:px-0 lg:px-0">
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => setMobileDrawerOpen(true)} className="lg:hidden p-2.5 -ml-2 text-stone-soft hover:text-stone-900 rounded-lg hover:bg-stone-soft/50" aria-label="Open menu">
                <MenuIcon className="w-5 h-5" />
              </button>
              <button type="button" onClick={() => onNavigate('/')} className="text-[16px] font-bold text-stone-900 hover:text-[#E8732A] transition-colors flex items-center gap-1">
                ← Back
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => onOpenWishlist()} className="p-2.5 text-stone-soft hover:text-stone-900 rounded-lg hover:bg-stone-soft/50" aria-label="Wishlist">
                <Heart className="w-5 h-5" />
              </button>
              <button type="button" className="relative flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E8732A] hover:bg-[#E5AC42] active:bg-[#C85A1A] text-white font-medium text-sm shadow-sm shadow-[#E8732A]/20 transition-all whitespace-nowrap" onClick={() => onOpenCart()}>
                <ShoppingBag className="w-4 h-4" />
                <span>My Order</span>
                {cartCount > 0 && <span className="px-1.5 py-0.5 rounded-full bg-white text-[#E8732A] font-bold text-xs tabular-nums">{cartCount}</span>}
                {cartTotal > 0 && <span className="hidden sm:inline border-l border-[#E8732A]/30 pl-2 font-semibold tabular-nums">{formatINR(cartTotal)}</span>}
              </button>
            </div>
          </div>
        </div>
        <div className="h-[14px]"></div>

        {/* Categories + Dishes wrapper: grid on desktop, mobile uses column layout */}
        <div
          className="pt-14 min-h-0 h-full max-md:pt-0 max-md:block max-md:ml-0 max-md:gap-0 max-md:grid-cols-none max-md:grid-rows-1 max-md:ml-0"
          style={{ marginLeft: typeof window !== 'undefined' && window.innerWidth <= 767 ? '0' : 'var(--sidebar-w)', display: 'grid', gridTemplateColumns: '250px minmax(0,1fr)', columnGap: '24px' }}
        >
          {/* CATEGORIES COLUMN */}
          <aside className="hidden lg:flex bg-[#FFFDF8] border-l border-[#EFE7DC] sticky top-14 h-[calc(100vh-56px)] overflow-hidden lg:flex lg:flex-col">
            <div className="px-4 pt-2 pb-3 border-b border-[#EFE7DC] shrink-0 sticky top-0 z-10 bg-[#FFFDF8]">
              <h2 className="text-lg font-bold text-stone-900 font-serif">Categories</h2>
            </div>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="flex-1 py-4 space-y-1 min-h-0 overflow-y-auto overscroll-contain pb-24 bq-cat-scrollbar">
              <motion.button initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} type="button" onClick={() => handleCategorySelect('all')} className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${selectedCategory === 'all' ? 'bg-[#FFE8D5] text-[#E87524] font-bold border border-[#E87524]' : 'text-stone-soft hover:bg-stone-soft/50 hover:text-stone-900'}`}>
                <div className="flex items-center gap-3">
                  <img src={CATEGORY_IMAGES.all} alt="All Dishes" className="w-8 h-8 rounded-lg object-cover" loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = CATEGORY_IMAGES.all; }} />
                  <span>All Dishes</span>
                </div>
              </motion.button>
              {sidebarCategories.map((cat, index) => {
                const isActive = selectedCategory === cat.slug;
                return (
                  <motion.button key={cat.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + index * 0.03 }} type="button" onClick={() => handleCategorySelect(cat.slug)} className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${isActive ? 'bg-[#FFE8D5] text-[#E87524] font-bold border border-[#E87524]' : 'text-stone-soft hover:bg-stone-soft/50 hover:text-stone-900'}`}>
                    <div className="flex items-center gap-3">
                      <img src={CATEGORY_IMAGES[cat.slug] || CATEGORY_IMAGES.all} alt={cat.name} className="w-8 h-8 rounded-lg object-cover" loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = CATEGORY_IMAGES.all; }} />
                      <span className="whitespace-normal leading-snug">{cat.name}</span>
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>
          </aside>

          {/* DISHES COLUMN */}
          <div className="min-w-0">
            {/* Back button */}
            <button type="button" onClick={() => { if (typeof window !== 'undefined' && window.history.length > 1) { window.history.back(); } else { onNavigate('/'); } }} className="px-4 py-2 text-sm font-medium text-stone-900 hover:text-[#E8732A] transition-colors">
              ← Back
            </button>
            {/* Search, filters, sort */}
            <div className="pt-3 pb-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div className="relative flex-1 max-w-md sm:max-w-xs">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-soft" />
                  <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search dishes..." className="w-full bg-white text-stone-900 text-sm pl-10 pr-4 py-2.5 rounded-lg border border-stone-soft focus:outline-none focus:border-[#E8732A] focus:ring-2 focus:ring-[#E8732A]/20 placeholder:text-stone-soft transition-colors" />
                </div>
                <div className="flex items-center gap-2 p-1 bg-stone-soft/30 rounded-lg border border-stone-soft shrink-0 flex-wrap sm:flex-nowrap">
                  <button onClick={() => setDietFilter('all')} className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors ${dietFilter === 'all' ? 'bg-[#FFE8D5] text-[#E87524] font-bold shadow-xs' : 'text-stone-soft hover:text-stone-900'}`}>All</button>
                  <button onClick={() => setDietFilter('veg')} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors ${dietFilter === 'veg' ? 'bg-white text-emerald-700 shadow-xs border border-emerald-100' : 'text-stone-soft hover:text-emerald-700'}`}>
                    <span className="w-3.5 h-3.5 rounded-[3px] border border-emerald-600 flex items-center justify-center bg-white"><span className="w-1.5 h-1.5 rounded-full bg-emerald-600" /></span>
                    Veg
                  </button>
                  <button onClick={() => setDietFilter('non-veg')} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap transition-colors ${dietFilter === 'non-veg' ? 'bg-white text-red-700 shadow-xs border border-red-100' : 'text-stone-soft hover:text-red-700'}`}>
                    <span className="w-3.5 h-3.5 rounded-[3px] border border-red-700 flex items-center justify-center bg-white"><span className="w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-b-[5px] border-b-red-700" /></span>
                    Non-Veg
                  </button>
                  <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="px-3 py-1.5 text-xs font-semibold rounded-md bg-white border border-stone-soft text-stone-900 focus:outline-none focus:border-[#E8732A] cursor-pointer whitespace-nowrap" aria-label="Sort dishes">
                    <option value="relevance">Relevance</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="name-asc">Name: A to Z</option>
                    <option value="popularity">Popularity</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-stone-soft font-semibold mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E8732A]" />
                <span>{totalItems === 0 ? 'Showing 0 dishes' : `Showing ${startItem}–${endItem} of ${totalItems} dishes`}</span>
              </div>

              {sortedDishes.length === 0 ? (
                <div className="text-center py-16 max-md:py-8 bg-stone-soft/30 rounded-2xl border border-stone-soft">
                  <UtensilsCrossed className="w-12 h-12 text-stone-soft mx-auto mb-3" />
                  <h3 className="text-base font-bold text-stone-900">No dishes found</h3>
                  <p className="text-xs text-stone-soft mt-1 max-w-sm mx-auto">Try a different search term or clear your filters.</p>
                  <button onClick={() => { setSelectedCategory('all'); setDietFilter('all'); setSearchQuery(''); setSortBy('relevance'); setCurrentPage(1); }} className="mt-4 px-6 py-3 bg-[#E8732A] text-white rounded-xl text-sm font-bold hover:bg-[#C85A1A] transition-colors">Clear Filters &amp; Show All</button>
                </div>
              ) : (
                <>
                  <div className="bq-dish-grid">
                    {paginatedDishes.map((dish) => (
                      <DishCard
                        key={dish.id}
                        item={dish}
                        cartQuantity={getItemCartQty(dish.id)}
                        onAddToCart={onAddToCart}
                        onUpdateQuantity={onUpdateQuantity}
                        isWishlisted={wishlist.includes(dish.id)}
                        onToggleWishlist={onToggleWishlist}
                        onNavigateToDetail={(item) => onNavigate(`/dish/${item.id}`)}
                      />
                    ))}
                  </div>

                  {/* Mobile dish list view */}
                  <div className="bq-mobile-dish-list max-md:mt-4">
                    {paginatedDishes.map((dish) => (
                      <div key={dish.id} className="bq-mobile-dish-card">
                        <img src={dish.image} alt={dish.name} className="bq-mobile-dish-img" loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/src/assets/images/farmhouse_pizza.jpg'; }} />
                        <div className="bq-mobile-dish-content">
                          <div className="bq-mobile-dish-name">{dish.name}</div>
                          <div className="bq-mobile-dish-meta flex items-center gap-2">
                            <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full border ${dish.foodType === 'veg' ? 'text-emerald-700 bg-emerald-50 border-emerald-200' : 'text-red-700 bg-red-50 border-red-200'}`}>
                              <span className={`w-2 h-2 rounded-full ${dish.foodType === 'veg' ? 'bg-emerald-600' : 'bg-red-600'}`} />
                              {dish.foodType === 'veg' ? 'Veg' : 'Non-Veg'}
                            </span>
                            <span className="bq-mobile-dish-price">{formatINR(getEffectivePrice(dish))}</span>
                          </div>
                          <button type="button" onClick={(e) => { e.stopPropagation(); onAddToCart(dish); }} className="bq-mobile-dish-add">
                            <Plus className="w-4 h-4" /> Add
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {totalPages > 1 && (
                    <div className="mt-8 flex items-center justify-center gap-2">
                      <div className="bq-pagination">
                        <button
                          type="button"
                          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                          disabled={safePage === 1}
                          className="text-stone-900 hover:text-[#E8732A] flex items-center justify-center"
                        >
                          Prev
                        </button>
                        {visiblePages.map((page) => (
                          <button
                            key={page}
                            type="button"
                            onClick={() => setCurrentPage(page)}
                            aria-current={page === safePage ? 'page' : undefined}
                            className={`text-sm font-bold transition-all ${page === safePage ? 'active' : 'hover:bg-[#FAF5EC] hover:text-[#E8732A]'}`}
                          >
                            {page}
                          </button>
                        ))}
                        <button
                          type="button"
                          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                          disabled={safePage === totalPages}
                          className="text-stone-900 hover:text-[#E8732A] flex items-center justify-center"
                        >
                          Next
                        </button>
                      </div>
                      <p className="mt-4 text-center text-xs text-stone-soft">
                        Page {safePage} of {totalPages} · {totalItems} dishes
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer categories={categories} onNavigate={onNavigate} />

      {/* Mobile Navigation + Categories Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 bg-stone-900/30 lg:hidden" onClick={() => setMobileDrawerOpen(false)} aria-hidden="true" />
            <motion.div initial={{ x: -220 }} animate={{ x: 0 }} exit={{ x: -220 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }} className="fixed inset-y-0 left-0 z-50 w-[220px] max-w-[45vw] bg-[#FFF4E9] shadow-xl lg:hidden flex flex-col min-h-0 overflow-hidden border-r border-[#F2C6A5]" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between p-4 border-b border-[#E5AC42]/20">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#E8732A] text-white flex items-center justify-center font-bold text-lg">भ</div>
                  <span className="text-base font-bold text-stone-900 font-serif">BhojanQR</span>
                </div>
                <button type="button" onClick={() => setMobileDrawerOpen(false)} className="text-stone-soft hover:text-stone-900"><X className="w-5 h-5" /></button>
              </div>
              <div className="py-4 px-3 space-y-1.5 overflow-y-auto overflow-x-hidden flex-1">
                {NAV_LINKS.map((link) => {
                  const Icon = link.icon;
                  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
                  const isCurrent = isNavActive(link.path, currentPath);
                  return (
                    <button key={link.label} type="button" onClick={() => { onNavigate(link.path); setMobileDrawerOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isCurrent ? 'bg-[#FFE8D5] text-[#E87524] font-bold border border-[#E87524] shadow-sm' : 'text-stone-soft hover:bg-stone-soft/50 hover:text-stone-900'}`}>
                      <Icon className={`w-5 h-5 ${isCurrent ? 'text-[#E8732A]' : 'text-stone-soft'}`} strokeWidth={1.8} />
                      <span>{link.label}</span>
                    </button>
                  );
                })}
                <div className="mt-4 pt-3 border-t border-[#E5AC42]/20 px-1">
                  <button onClick={() => { onOpenTableModal(); setMobileDrawerOpen(false); }} className="w-full text-left px-2 py-2 text-xs text-stone-soft underline underline-offset-2 hover:text-stone-900">Change Table</button>
                </div>
              </div>
            </motion.div>
            <motion.div initial={{ x: -500 }} animate={{ x: -220 }} exit={{ x: -500 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }} className="fixed inset-y-0 left-[220px] z-50 w-[280px] bg-white border-r border-stone-soft shadow-xl lg:hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center justify-between p-4 border-b border-stone-soft bg-white">
                <h2 className="text-lg font-bold text-stone-900 font-serif">Categories</h2>
                <button type="button" onClick={() => setMobileDrawerOpen(false)} className="text-stone-soft hover:text-stone-900"><X className="w-5 h-5" /></button>
              </div>
              <div className="py-4 space-y-1 overflow-y-auto flex-1">
                <button type="button" onClick={() => handleCategorySelect('all')} className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${selectedCategory === 'all' ? 'bg-[#FFE8D5] text-[#E87524] font-bold border border-[#E87524]' : 'text-stone-soft hover:bg-stone-soft/50 hover:text-stone-900'}`}>
                  <div className="flex items-center gap-3">
                    <img src={CATEGORY_IMAGES.all} alt="All Dishes" className="w-8 h-8 rounded-lg object-cover" loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = CATEGORY_IMAGES.all; }} />
                    <span>All Dishes</span>
                  </div>
                </button>
                {sidebarCategories.map((cat) => (
                  <button key={cat.id} type="button" onClick={() => handleCategorySelect(cat.slug)} className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${selectedCategory === cat.slug ? 'bg-[#FFE8D5] text-[#E87524] font-bold border border-[#E87524]' : 'text-stone-soft hover:bg-stone-soft/50 hover:text-stone-900'}`}>
                    <div className="flex items-center gap-3">
                      <img src={CATEGORY_IMAGES[cat.slug] || CATEGORY_IMAGES.all} alt={cat.name} className="w-8 h-8 rounded-lg object-cover" loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = CATEGORY_IMAGES.all; }} />
                      <span className="whitespace-normal leading-snug">{cat.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
