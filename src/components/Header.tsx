import React, { useEffect, useRef, useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, Search, QrCode, LogOut, Heart, Menu as MenuIcon, X, Home, UtensilsCrossed, Tag, Info, Phone, ChevronRight } from 'lucide-react';
import { ActiveView, StaffUser, MenuItem, Category } from '../types';
import { formatINR } from '../lib/storage';

interface HeaderProps {
  activeView: ActiveView;
  currentPath: string;
  isAuthenticated: boolean;
  user: StaffUser | null;
  isManager: boolean;
  isKitchenStaff: boolean;
  onNavigate: (view: string) => void;
  onLogin: (username: string, password: string) => void;
  onLogout: () => void;
  activeTable: string;
  cartCount: number;
  cartTotal: number;
  onOpenCart: () => void;
  wishlistCount?: number;
  onOpenWishlist?: () => void;
  searchQuery?: string;
  setSearchQuery?: (q: string) => void;
  menuItems?: MenuItem[];
  categories?: Category[];
  menuLoading?: boolean;
  onOpenLocation?: () => void;
  onOpenCategoryDrawer?: () => void;
}

const STAFF_TITLES: Record<ActiveView, { title: string }> = {
  customer: { title: 'Menu' },
  menu: { title: 'Menu' },
  offers: { title: 'Offers' },
  about: { title: 'About' },
  contact: { title: 'Contact' },
  admin: { title: 'Admin Dashboard' },
  kitchen: { title: 'Kitchen Display' },
};

export const Header: React.FC<HeaderProps> = ({
  activeView,
  currentPath,
  isAuthenticated,
  user,
  isManager,
  isKitchenStaff,
  onNavigate,
  onLogin,
  onLogout,
  activeTable,
  cartCount,
  cartTotal,
  onOpenCart,
  wishlistCount = 0,
  onOpenWishlist,
  searchQuery = '',
  setSearchQuery,
  menuItems = [],
  categories = [],
  menuLoading = false,
  onOpenLocation,
  onOpenCategoryDrawer,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const isCustomer = activeView === 'customer';
  const isStaff = activeView === 'admin' || activeView === 'kitchen';
  const staffTitle = STAFF_TITLES[activeView];
  const isMenuPage = currentPath === '/menu';

  const trimmedQuery = searchQuery.trim();
  const searchResults = useMemo(() => {
    if (!trimmedQuery) return [];
    const q = trimmedQuery.toLowerCase();
    return menuItems
      .filter((m) => m.isActive !== false && m.isAvailable !== false && m.isDeleted !== true)
      .filter((m) => m.name.toLowerCase().includes(q))
      .slice(0, 8);
  }, [menuItems, trimmedQuery]);

  const categoryBySlug = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => map.set(c.slug, c.name));
    return map;
  }, [categories]);

  const openSearch = () => setIsSearchOpen(true);
  const closeSearch = () => { setIsSearchOpen(false); setHighlightedIndex(-1); };

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeSearch();
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        const target = searchResults[Math.max(0, highlightedIndex)];
        if (target) {
          closeSearch();
          onNavigate(`/menu/${target.id}`);
        }
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIndex((prev) => (prev + 1) % Math.max(1, searchResults.length));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIndex((prev) => (prev - 1 + searchResults.length) % searchResults.length);
        return;
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      const input = inputRef.current;
      const drop = dropdownRef.current;
      if (input && !input.contains(e.target as Node) && drop && !drop.contains(e.target as Node)) {
        closeSearch();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [isSearchOpen, searchResults, highlightedIndex]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    setIsSearchOpen(true);
    setHighlightedIndex(-1);
  };

  const handleResultClick = (item: MenuItem, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    closeSearch();
    setSearchQuery(item.name);
    onNavigate(`/menu/${item.id}`);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSearchQuery('');
    setSearchQuery('');
    closeSearch();
    if (inputRef.current) inputRef.current.focus();
  };

  const [anchor, setAnchor] = useState<{ top: number; left: number; width: number } | null>(null);

  useEffect(() => {
    const el = inputRef.current;
    if (!el || !isSearchOpen) { setAnchor(null); return; }
    const rect = el.getBoundingClientRect();
    setAnchor({ top: rect.bottom, left: rect.left, width: rect.width });
  }, [searchQuery, isSearchOpen]);

  return (
    <header className={`sticky top-0 z-40 border-b bg-white border-stone-200 shadow-sm`}>
      <div className={`mx-auto px-4 sm:px-6 lg:px-8 h-14 ${isMenuPage ? 'max-w-none' : 'max-w-7xl'}`}>
        <div className="flex items-center justify-between h-full">

          {/* Zone 1: Brand */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className={`flex items-center gap-3 shrink-0 ${isMenuPage && isCustomer ? 'hidden lg:hidden' : ''}`}
          >
            <div className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center font-bold text-lg shadow-sm shadow-amber-500/40">
              भ
            </div>
            <div className="flex flex-col leading-tight">
              <span className="text-lg font-bold tracking-tight font-serif text-stone-900">
                Bhojan<span className="text-amber-600 font-sans font-extrabold">QR</span>
              </span>
              {isCustomer ? (
                <span className="text-[10px] font-medium text-stone-500 uppercase tracking-wider mt-0.5">
                  BhojanQR Digital Menu
                </span>
              ) : (
                <span className="text-[11px] font-medium text-stone-500 uppercase tracking-wider mt-0.5">
                  {staffTitle.title}
                </span>
              )}
            </div>
          </motion.div>

          {/* Zone 2: Navigation & Search */}
          <div className="hidden lg:flex items-center gap-4 flex-1 max-w-[560px] shrink-0">
            {!(isMenuPage && isCustomer) && (
              <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-stone-600">
                {isCustomer && (
                  <>
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ y: 0 }}
                      onClick={() => onNavigate('customer')}
                      className={`pb-0.5 font-medium whitespace-nowrap transition-colors ${currentPath === '/' || currentPath === '/customer' ? 'text-amber-600 font-bold border-b-2 border-amber-600' : 'text-stone-600 hover:text-stone-900'}`}
                    >
                      Home
                    </motion.button>
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ y: 0 }}
                      onClick={() => onNavigate('menu')}
                      className={`pb-0.5 font-medium whitespace-nowrap transition-colors ${currentPath === '/menu' || currentPath.startsWith('/menu/') ? 'text-amber-600 font-bold border-b-2 border-amber-600' : 'text-stone-600 hover:text-stone-900'}`}
                    >
                      Menu
                    </motion.button>
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ y: 0 }}
                      onClick={() => onNavigate('offers')}
                      className={`pb-0.5 font-medium whitespace-nowrap transition-colors ${currentPath === '/offers' ? 'text-amber-600 font-bold border-b-2 border-amber-600' : 'text-stone-600 hover:text-stone-900'}`}
                    >
                      Offers
                    </motion.button>
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ y: 0 }}
                      onClick={() => onNavigate('/my-orders')}
                      className={`pb-0.5 font-medium whitespace-nowrap transition-colors ${currentPath === '/my-orders' ? 'text-amber-600 font-bold border-b-2 border-amber-600' : 'text-stone-600 hover:text-stone-900'}`}
                    >
                      My Orders
                    </motion.button>
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ y: 0 }}
                      onClick={() => onNavigate('about')}
                      className={`pb-0.5 font-medium whitespace-nowrap transition-colors ${currentPath === '/about' ? 'text-amber-600 font-bold border-b-2 border-amber-600' : 'text-stone-600 hover:text-stone-900'}`}
                    >
                      About
                    </motion.button>
                    <motion.button
                      whileHover={{ y: -2 }}
                      whileTap={{ y: 0 }}
                      onClick={() => onNavigate('contact')}
                      className={`pb-0.5 font-medium whitespace-nowrap transition-colors ${currentPath === '/contact' ? 'text-amber-600 font-bold border-b-2 border-amber-600' : 'text-stone-600 hover:text-stone-900'}`}
                    >
                      Contact
                    </motion.button>
                  </>
                )}
              </nav>
            )}
            {!(isMenuPage && isCustomer) && (
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  ref={inputRef}
                  type="text"
                  value={searchQuery || ''}
                  onChange={handleInputChange}
                  onFocus={openSearch}
                  placeholder="Search dishes..."
                  className="w-full bg-white text-stone-900 text-xs sm:text-sm pl-10 pr-10 py-2 sm:py-2.5 rounded-lg border border-stone-200 focus:outline-none focus:border-amber-500 placeholder:text-stone-400 transition-colors"
                />
                {trimmedQuery && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                {/* Live search dropdown */}
                {isSearchOpen && trimmedQuery && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    ref={dropdownRef}
                    className="fixed z-50 mt-1 w-full max-w-xs rounded-xl border border-stone-200 bg-white shadow-2xl ring-1 ring-stone-900/5 overflow-hidden"
                    style={{ top: anchor?.top ?? 0, left: anchor?.left ?? 0, width: anchor?.width ?? 0 }}
                  >
                    {menuLoading ? (
                      <div className="px-3 py-2 flex items-center gap-2 text-xs text-stone-500">
                        <div className="w-3 h-3 rounded-full border-2 border-stone-300 border-t-amber-600 animate-spin" />
                        <span>Searching dishes…</span>
                      </div>
                    ) : searchResults.length === 0 ? (
                      <div className="px-3 py-2 text-xs text-stone-500">No dishes found</div>
                    ) : (
                      <>
                        <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                          Matching dishes
                        </div>
                        {searchResults.map((item, idx) => {
                          const catName = categoryBySlug.get(String(item.category)) || String(item.category);
                          return (
                            <motion.button
                              key={item.id}
                              whileHover={{ backgroundColor: 'rgba(234, 179, 8, 0.08)' }}
                              onClick={(e) => handleResultClick(item, e)}
                              onMouseMove={() => setHighlightedIndex(idx)}
                              className={`
                                w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors
                                ${highlightedIndex === idx
                                  ? 'bg-amber-50 text-stone-900'
                                  : 'bg-white text-stone-700 hover:bg-stone-50'}
                              `}
                            >
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-8 h-8 rounded-lg object-cover bg-stone-100"
                                  loading="lazy"
                                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center">
                                  <UtensilsCrossed className="w-4 h-4 text-stone-400" />
                                </div>
                              )}
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-stone-900 truncate">{item.name}</div>
                                <div className="text-[10px] text-stone-500 truncate">
                                  {catName} • {formatINR(item.price)}
                                </div>
                              </div>
                              <ChevronRight className="w-3 h-3 text-stone-400 flex-shrink-0" />
                            </motion.button>
                          );
                        })}
                        <div className="border-t border-stone-100 bg-stone-50 px-3 py-2">
                          <button
                            type="button"
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); closeSearch(); setSearchQuery(''); onNavigate('/menu'); }}
                            className="w-full text-xs font-medium text-amber-600 hover:text-amber-700 py-1.5"
                          >
                            View all results &rarr;
                          </button>
                        </div>
                      </>
                    )}
                  </motion.div>
                )}
              </div>
            )}
            {!(isMenuPage && isCustomer) && (
              <button
                type="button"
                onClick={() => onOpenLocation()}
                className="flex items-center justify-center w-9 h-9 rounded-lg border border-amber-100 bg-white hover:bg-amber-50 text-amber-600 font-medium text-xs shadow-sm transition-all whitespace-nowrap"
                aria-label="Restaurant location"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="w-5 h-5"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
              </button>
            )}
          </div>

          {/* Zone 3: Actions - SINGLE set for all screens */}
          <div className="flex items-center gap-2 shrink-0">
            {isCustomer && (
              <>
                {/* Hamburger - visible on ALL screens */}
                <button
                  type="button"
                  onClick={() => {
                    if (currentPath === '/menu') {
                      onOpenCategoryDrawer?.();
                    } else {
                      setMobileMenuOpen(true);
                    }
                  }}
                  className="p-2.5 text-stone-600 hover:text-stone-900 rounded-md hover:bg-stone-100"
                  aria-label="Open navigation menu"
                >
                  <MenuIcon className="w-5 h-5" />
                </button>

                {/* Wishlist icon */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onOpenWishlist()}
                  className="p-2.5 text-stone-600 hover:text-stone-900 rounded-md hover:bg-stone-100 transition-colors"
                  aria-label="Wishlist"
                >
                  <Heart className="w-5 h-5" />
                </motion.button>

                {/* My Order button - SINGLE instance */}
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  className="relative flex items-center gap-2 px-3.5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white font-medium text-sm shadow-sm transition-colors whitespace-nowrap"
                  onClick={() => onOpenCart()}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>My Order</span>
                  {cartCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-white text-amber-700 font-bold text-xs tabular-nums">
                      {cartCount}
                    </span>
                  )}
                  {cartTotal > 0 && (
                    <span className="hidden lg:inline border-l border-amber-500/40 pl-2 font-semibold tabular-nums">
                      {formatINR(cartTotal)}
                    </span>
                  )}
                </motion.button>
              </>
            )}
            {isStaff && isAuthenticated && (
              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 text-stone-700 hover:bg-stone-50 text-xs font-semibold whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Navigation drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-stone-900/30"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 left-0 z-50 w-[220px] max-w-[85vw] bg-[#FFF1E0] shadow-xl flex flex-col overflow-x-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-amber-200/70">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-lg bg-amber-500/15 text-amber-700 flex items-center justify-center font-bold text-xl shadow-sm">भ</div>
                  <div className="flex flex-col leading-tight">
                    <span className="text-base font-bold tracking-tight font-serif text-stone-900">
                      Bhojan<span className="text-amber-700 font-sans font-extrabold">QR</span>
                    </span>
                    <span className="text-[10px] font-medium text-stone-500 uppercase tracking-wider mt-0.5">Digital Menu</span>
                  </div>
                </div>
                <button type="button" onClick={() => setMobileMenuOpen(false)} className="text-stone-500 hover:text-stone-800 p-1 rounded-md hover:bg-amber-100/70 transition-colors" aria-label="Close menu">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto overflow-x-hidden py-4 px-3 space-y-1.5">
                {[
                  { label: 'Home', path: 'customer', match: currentPath === '/' || currentPath === '/customer', icon: Home },
                  { label: 'Menu', path: 'menu', match: currentPath === '/menu' || currentPath.startsWith('/menu/'), icon: UtensilsCrossed },
                  { label: 'Offers', path: 'offers', match: currentPath === '/offers', icon: Tag },
                  { label: 'My Orders', path: '/my-orders', match: currentPath === '/my-orders' || currentPath === '/orders', icon: ShoppingBag },
                  { label: 'About', path: 'about', match: currentPath === '/about', icon: Info },
                  { label: 'Contact', path: 'contact', match: currentPath === '/contact', icon: Phone },
                ].map((link) => {
                  const Icon = link.icon;
                  return (
                    <button
                      key={link.label}
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        if (link.path === 'orders') {
                          onOpenCart();
                        } else {
                          onNavigate(link.path);
                        }
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                        link.match
                          ? 'bg-amber-500 text-white font-semibold shadow-md'
                          : 'text-stone-700 hover:bg-amber-100/70'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${link.match ? 'text-white' : 'text-stone-600'}`} strokeWidth={1.8} />
                      <span>{link.label}</span>
                    </button>
                  );
                })}
                {isCustomer && (
                  <div className="mt-4 pt-3 border-t border-amber-200/70 space-y-1">
                    <button
                      type="button"
                      onClick={() => { setMobileMenuOpen(false); onOpenWishlist?.(); }}
                      className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-stone-700 hover:bg-amber-100/70 transition-colors"
                    >
                      Wishlist
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-stone-700 hover:bg-amber-100/70 transition-colors"
                    >
                      Table {activeTable}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};
