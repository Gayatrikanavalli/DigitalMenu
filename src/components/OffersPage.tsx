import React, { useState, useMemo, useCallback } from 'react';
import { Footer } from './Footer';
import { LoadingState } from './LoadingState';
import { motion, AnimatePresence } from 'framer-motion';
import { MenuItem, Category } from '../types';
import { formatINR, getEffectivePrice } from '../lib/storage';
import { DishCard } from './DishCard';
import { Search as SearchIcon, X, ChevronLeft, Menu as MenuIcon, Tag, Plus } from 'lucide-react';

// Category thumbnail images for the sidebar
const CATEGORY_IMAGES: Record<string, string> = {
  biryani: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=300&auto=format&fit=crop',
  starters: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?q=80&w=300&auto=format&fit=crop',
  curries: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?q=80&w=300&auto=format&fit=crop',
  breads: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?q=80&w=300&auto=format&fit=crop',
  desserts: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?q=80&w=300&auto=format&fit=crop',
  beverages: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=300&auto=format&fit=crop',
  'south-indian': 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?q=80&w=300&auto=format&fit=crop',
  chinese: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?q=80&w=300&auto=format&fit=crop',
  burgers: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=300&auto=format&fit=crop',
  dosa: 'https://images.unsplash.com/photo-1630383249896-424e482df921?q=80&w=300&auto=format&fit=crop',
  idli: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?q=80&w=300&auto=format&fit=crop',
  salads: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=300&auto=format&fit=crop',
  pasta: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?q=80&w=300&auto=format&fit=crop',
  'ice-cream': 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?q=80&w=300&auto=format&fit=crop',
  pizza: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=300&auto=format&fit=crop',
  'thalis-combos': 'https://images.pexels.com/photos/32797056/pexels-photo-32797056.jpeg?auto=compress&cs=tinysrgb&w=300',
  'chaat-street-food': 'https://images.pexels.com/photos/13063302/pexels-photo-13063302.jpeg?auto=compress&cs=tinysrgb&w=300',
  soups: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?q=80&w=300&auto=format&fit=crop',
  'rolls-wraps': 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?q=80&w=300&auto=format&fit=crop',
  momos: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?q=80&w=300&auto=format&fit=crop',
  all: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=300&auto=format&fit=crop',
};

interface OffersPageProps {
  menuItems: MenuItem[];
  cart: { menuItem: MenuItem; quantity: number }[];
  categories: Category[];
  onAddToCart: (item: MenuItem) => void;
  onUpdateQuantity: (itemId: string, newQty: number) => void;
  onToggleWishlist: (id: string) => void;
  wishlist: string[];
  onNavigate: (view: string) => void;
  activeTable: string;
  onOpenTableModal: () => void;
  onOpenCart: () => void;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
}

const isDateActive = (item: MenuItem) => {
  const today = new Date();
  const ymd = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  if (item.offerStartDate && ymd < item.offerStartDate) return false;
  if (item.offerEndDate && ymd > item.offerEndDate) return false;
  return true;
};

const isConfiguredOffer = (item: MenuItem) => {
  if (item.isDeleted || item.isActive === false || item.isAvailable === false) return false;
  const discount = Number(item.discountPercentage || 0);
  const flat = Number((item as any).discountAmount || 0);
  if (discount <= 0 && flat <= 0) return false;
  if (item.offerActive === false) return false;
  if (item.isOfferActive === true) return true;
  if (item.isOfferActive === false) return false;
  return item.offerActive === true ? isDateActive(item) : (discount > 0 || flat > 0);
};



export const OffersPage: React.FC<OffersPageProps> = ({
  menuItems,
  cart,
  categories,
  onAddToCart,
  onUpdateQuantity,
  onToggleWishlist,
  wishlist,
  onNavigate,
  activeTable,
  onOpenTableModal,
  onOpenCart,
  loading = false,
  error = null,
  onRetry,
}) => {
  if (loading) {
    return <LoadingState loading={true} message="Loading offers…" />;
  }
  if (error) {
    return <LoadingState loading={false} error={error} onRetry={onRetry ?? (() => window.location.reload())} />;
  }
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('newest');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false);

  const categoryNameBySlug = useMemo(() => {
    const map: Record<string, string> = {};
    categories.forEach((c) => { map[c.slug] = c.name; map[c.id] = c.name; });
    return map;
  }, [categories]);

  const activeOffers = useMemo(() => menuItems.filter((d) => isConfiguredOffer(d)), [menuItems]);

  const offerItems = useMemo(() => {
    let list = activeOffers;
    if (selectedCategory !== 'all') {
      const selectedCat = categories.find((c) => c.slug === selectedCategory);
      list = list.filter((d) => {
        const cat = String(d.category ?? '');
        return (
          cat === selectedCategory ||
          (selectedCat && (cat === String(selectedCat.id) || cat === selectedCat.slug))
        );
      });
    }
    return list;
  }, [activeOffers, selectedCategory, categories]);

  const searchedItems = useMemo(() => {
    if (!searchQuery.trim()) return offerItems;
    const q = searchQuery.toLowerCase().trim();
    return offerItems.filter((d) => {
      const cat = (categoryNameBySlug[d.category] || d.category || '').toLowerCase();
      return d.name.toLowerCase().includes(q) || (d.description || '').toLowerCase().includes(q) || cat.includes(q);
    });
  }, [offerItems, searchQuery, categoryNameBySlug]);

  const sortedItems = useMemo(() => {
    const sorted = [...searchedItems];
    const discounted = (item: MenuItem) => Math.round(item.price * (100 - Number(item.discountPercentage || 0))) / 100;
    switch (sortBy) {
      case 'price-low': return sorted.sort((a, b) => discounted(a) - discounted(b));
      case 'price-high': return sorted.sort((a, b) => discounted(b) - discounted(a));
      case 'newest':
      default: return sorted;
    }
  }, [searchedItems, sortBy]);

  const getItemCartQty = useCallback((itemId: string) => {
    const found = cart.find((ci) => ci.menuItem.id === itemId);
    return found ? found.quantity : 0;
  }, [cart]);

  const sidebarCategories = useMemo(() => categories.filter((c) => c.slug !== 'all'), [categories]);

  const categoryButton = (slug: string, label: string, index: number, onSelect: () => void) => {
    const isActive = selectedCategory === slug;
    return (
      <motion.button
        key={slug}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.05 + index * 0.03 }}
        type="button"
        onClick={onSelect}
        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'bg-[#FFE8D5] text-[#E87524] font-bold border border-[#E87524] shadow-sm' : 'text-stone-soft hover:bg-[#FFE8D5] hover:text-[#E87524]'}`}
      >
        <img src={CATEGORY_IMAGES[slug] || CATEGORY_IMAGES.all} alt={label} className="w-7 h-7 rounded-md object-cover flex-shrink-0 ring-1 ring-maroon/20/70" loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = CATEGORY_IMAGES.all; }} />
        <span className="whitespace-normal leading-snug">{label}</span>
      </motion.button>
    );
  };

  const sidebarContent = (onSelectDone?: () => void) => (
    <>
      <div className="px-5 border-b-[#F2C6A5] shrink-0 sticky top-0 z-10 bg-[#FFF4E9]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-[#E8732A] text-white flex items-center justify-center font-bold text-xl shadow-sm shadow-[#E8732A]/30">भ</div>
          <div className="flex flex-col leading-tight">
            <span className="text-base font-bold tracking-tight font-serif text-stone-900">Bhojan<span className="text-[#E5AC42] font-sans font-extrabold">QR</span></span>
            <span className="text-[10px] font-medium text-stone-soft uppercase tracking-wider mt-0.5">Digital Menu</span>
          </div>
        </div>
      </div>
      <nav className="flex-1 overflow-y-auto overscroll-contain py-5 px-3 space-y-1.5 bq-cat-scrollbar pb-24">
        {categoryButton('all', 'All Offers', 0, () => { setSelectedCategory('all'); onSelectDone?.(); })}
        {sidebarCategories.map((cat, index) => categoryButton(cat.slug, cat.name, index + 1, () => { setSelectedCategory(cat.slug); onSelectDone?.(); }))}
      </nav>
      <div className="p-4 border-t-[#F2C6A5]">
        <button onClick={() => { onOpenTableModal(); onSelectDone?.(); }} className="w-full text-left px-2 py-2 text-xs text-stone-soft underline underline-offset-2 hover:text-stone-900 transition-colors">Change Table</button>
        <p className="text-[10px] text-stone-soft mt-2">Order from your table</p>
      </div>
    </>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45 }}
      className="min-h-screen bg-white text-stone-900 flex flex-col overflow-x-hidden"
    >
      <div className="bg-[#FFF9E8] border-t-[#F3E4BF] border-b-[#F3E4BF] px-4 sm:px-6 lg:px-8 py-3 text-xs">
        <div className="w-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            <span className="font-medium text-stone-800">Ordering directly for <strong className="text-stone-900">Table {activeTable}</strong></span>
          </div>
          <button onClick={() => onOpenTableModal()} className="text-maroon underline hover:text-maroon/80 font-bold">Change Table</button>
        </div>
      </div>

      <div className="flex-1 flex min-h-0 items-start lg:items-stretch lg:h-[calc(100dvh-108px)]">
        <aside className="w-[220px] flex-shrink-0 bg-[#FFF4E9] hidden lg:flex lg:flex-col h-full overflow-hidden border-r-[1px] border-[#F2C6A5] max-md:hidden">{sidebarContent()}</aside>

        <AnimatePresence>
          {mobileSidebarOpen && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="fixed inset-0 z-40 bg-stone-900/40 lg:hidden" onClick={() => setMobileSidebarOpen(false)} aria-hidden="true" />
              <motion.aside initial={{ x: -220 }} animate={{ x: 0 }} exit={{ x: -220 }} transition={{ type: 'spring', stiffness: 300, damping: 30 }} className="fixed inset-y-0 left-0 z-50 w-[220px] bg-[#FFF4E9] shadow-xl lg:hidden flex flex-col min-h-0 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                <div className="absolute top-3 right-3">
                  <button type="button" onClick={() => setMobileSidebarOpen(false)} className="text-stone-soft hover:text-stone-900 p-1 rounded-md hover:bg-gold/50" aria-label="Close"><X className="w-5 h-5" /></button>
                </div>
                {sidebarContent(() => setMobileSidebarOpen(false))}
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Mobile categories chips row */}
        <div className="max-md:block max-md:px-4 max-md:py-3 max-md:bg-white">
          <div className="bq-mobile-cat-chips">
            <button type="button" onClick={() => setSelectedCategory('all')} className={`bq-mobile-cat-chip ${selectedCategory === 'all' ? 'active' : ''}`}>
              <img src={CATEGORY_IMAGES.all} alt="All Dishes" className="w-8 h-8 rounded-lg object-cover" loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = CATEGORY_IMAGES.all; }} />
              <span>All Dishes</span>
            </button>
            {sidebarCategories.map((cat, index) => (
              <button key={cat.id} type="button" onClick={() => setSelectedCategory(cat.slug)} className={`bq-mobile-cat-chip ${selectedCategory === cat.slug ? 'active' : ''}`}>
                <img src={CATEGORY_IMAGES[cat.slug] || CATEGORY_IMAGES.all} alt={cat.name} className="w-8 h-8 rounded-lg object-cover" loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = CATEGORY_IMAGES.all; }} />
                <span className="whitespace-normal leading-snug">{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        <main className="flex-1 min-w-0 bg-white pb-24 lg:min-h-0 lg:overflow-y-auto max-md:pb-88">
          <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <div className="w-full">
              <div className="flex items-center gap-3 mb-6 lg:hidden">
                <button type="button" onClick={() => setMobileSidebarOpen(true)} className="p-2 -ml-2 text-stone-soft hover:text-stone-900 rounded-md hover:bg-stone-soft/50" aria-label="Open categories"><MenuIcon className="w-5 h-5" /></button>
                <span className="text-sm font-semibold text-stone-soft">Categories</span>
              </div>

              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between mb-6">
                <div>
                  <button type="button" onClick={() => onNavigate('/')} className="flex items-center gap-2 text-maroon font-bold text-sm hover:text-maroon/80 transition-colors"><ChevronLeft className="w-4 h-4" />Back to Home</button>
                  <h1 className="mt-2 text-2xl sm:text-3xl font-bold font-serif text-stone-900">Special Offers</h1>
                  <p className="text-sm text-stone-soft mt-0.5">Discounted dishes from across our menu</p>
                </div>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 flex-wrap">
                  <div className="relative flex-1 sm:max-w-[320px] min-w-[200px]">
                    <SearchIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-soft" />
                    <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search offers..." className="w-full bg-white text-stone-900 text-sm pl-10 pr-4 py-2 rounded-lg border border-stone-soft focus:outline-none focus:border-maroon focus:ring-2 focus:ring-maroon/20 placeholder:text-stone-soft" />
                  </div>
                  <div className="flex items-center gap-2 p-1 bg-[#FFF1D6] rounded-full border border-[#F2C6A5] shrink-0">
                    <button onClick={() => setSortBy('newest')} className={`px-3 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap transition-colors duration-200 ${sortBy === 'newest' ? 'bg-[#FFE0BD] text-[#E87524] font-bold shadow-xs' : 'text-stone-soft hover:text-[#E87524] hover:bg-[#FFE0BD]/30'}`}>Newest</button>
                    <button onClick={() => setSortBy('price-low')} className={`px-3 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap transition-colors duration-200 ${sortBy === 'price-low' ? 'bg-[#FFE0BD] text-[#E87524] font-bold shadow-xs' : 'text-stone-soft hover:text-[#E87524] hover:bg-[#FFE0BD]/30'}`}>Price: Low → High</button>
                    <button onClick={() => setSortBy('price-high')} className={`px-3 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap transition-colors duration-200 ${sortBy === 'price-high' ? 'bg-[#FFE0BD] text-[#E87524] font-bold shadow-xs' : 'text-stone-soft hover:text-[#E87524] hover:bg-[#FFE0BD]/30'}`}>Price: High → Low</button>
                  </div>
                  <span className="text-xs font-medium text-stone-soft bg-stone-soft px-3 py-1.5 rounded-full self-start sm:self-auto">{sortedItems.length} offer{sortedItems.length !== 1 ? 's' : ''}</span>
                </div>
              </div>

              {sortedItems.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-2xl border border-stone-soft shadow-sm">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-maroon/10 text-maroon flex items-center justify-center"><Tag className="w-8 h-8" /></div>
                  <h3 className="text-base font-bold text-stone-900 mb-2">No active offers</h3>
                  <p className="text-sm text-stone-soft max-w-sm mx-auto">
                    {activeOffers.length === 0
                      ? 'No offers are currently configured. Add a discount and activate an offer for any dish in the admin dashboard.'
                      : 'No offers match the selected category or search. Try a different filter.'}
                  </p>
                </div>
              ) : (
                <>
                  <div className="bq-dish-grid max-md:hidden">
                    {sortedItems.map((item) => (
                      <div key={item.id} className="w-full min-w-0">
                        <DishCard
                          item={item}
                          cartQuantity={getItemCartQty(item.id)}
                          onAddToCart={onAddToCart}
                          onUpdateQuantity={onUpdateQuantity}
                          isWishlisted={wishlist.includes(item.id)}
                          onToggleWishlist={onToggleWishlist}
                          onNavigateToDetail={(it) => onNavigate(`/dish/${it.id}`)}
                          discountPercentage={Number(item.discountPercentage || 0)}
                          discountAmount={Number((item as any).discountAmount || 0)}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Mobile dish list view */}
                  <div className="max-md:bq-mobile-dish-list max-md:mt-4">
                    {sortedItems.map((item) => (
                      <div key={item.id} className="max-md:bq-mobile-dish-card">
                        <img src={item.image} alt={item.name} className="max-md:bq-mobile-dish-img" loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/src/assets/images/farmhouse_pizza.jpg'; }} />
                        <div className="max-md:bq-mobile-dish-content">
                          <div className="max-md:bq-mobile-dish-name">{item.name}</div>
                          <div className="max-md:bq-mobile-dish-meta flex items-center gap-2">
                            <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-full border ${item.foodType === 'veg' ? 'text-emerald-700 bg-emerald-50 border-emerald-200' : 'text-red-700 bg-red-50 border-red-200'}`}>
                              <span className={`w-2 h-2 rounded-full ${item.foodType === 'veg' ? 'bg-emerald-600' : 'bg-red-600'}`} />
                              {item.foodType === 'veg' ? 'Veg' : 'Non-Veg'}
                            </span>
                            <span className="max-md:bq-mobile-dish-price">{formatINR(getEffectivePrice(item))}</span>
                          </div>
                          <button type="button" onClick={(e) => { e.stopPropagation(); onAddToCart(item); }} className="max-md:bq-mobile-dish-add">
                            <Plus className="w-4 h-4" /> Add
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </main>
      </div>

      <Footer categories={categories} onNavigate={onNavigate} />
    </motion.div>
  );
};

