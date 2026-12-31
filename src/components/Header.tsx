import React, { useEffect, useRef, useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShoppingBag, Search, QrCode, LogOut, Heart, Menu as MenuIcon, X, Home, UtensilsCrossed, Tag, Info, Phone } from 'lucide-react';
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

  const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();
  const trimmedQuery = searchQuery.trim();
  const normalizedQuery = normalize(trimmedQuery);

  const searchResults = useMemo(() => {
    if (!normalizedQuery) return [];
    return menuItems
      .filter((m) => m.isActive !== false && m.isAvailable !== false && m.isDeleted !== true)
      .filter((m) => normalize(m.name).includes(normalizedQuery))
      .slice(0, 6);
  }, [menuItems, normalizedQuery]);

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
        if (!normalizedQuery) return;
        e.preventDefault();
        const target = searchResults[highlightedIndex >= 0 ? highlightedIndex : 0];
        if (target) {
          closeSearch();
          onNavigate(`/dish/${target.id}`);
        }
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setHighlightedIndex((prev) => (searchResults.length ? (prev + 1) % searchResults.length : -1));
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setHighlightedIndex((prev) => (searchResults.length ? (prev - 1 + searchResults.length) % searchResults.length : -1));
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
  }, [isSearchOpen, searchResults, highlightedIndex, normalizedQuery, onNavigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery?.(val);
    setIsSearchOpen(true);
    setHighlightedIndex(-1);
  };

  const handleResultClick = (item: MenuItem, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    closeSearch();
    setSearchQuery?.(item.name);
    onNavigate(`/dish/${item.id}`);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSearchQuery?.('');
    closeSearch();
    if (inputRef.current) inputRef.current.focus();
  };

  const navBtn = (label: string, path: string, active: boolean) => (
    <motion.button
      key={label}
      whileHover={{ y: -2 }}
      whileTap={{ y: 0 }}
      onClick={() => onNavigate(path)}
      className={`pb-0.5 font-medium whitespace-nowrap transition-colors ${active ? 'text-[#E8732A] font-bold border-b-2 border-[#E8732A]' : 'text-stone-900 hover:text-[#E8732A]'}`}
    >
      {label}
    </motion.button>
  );

  return (
    <>
    <header className="sticky top-0 z-50 border-b border-stone-soft bg-white shadow-sm">
      <div className="bq-container max-md:py-0 max-md:px-4">
        <div className="flex items-center justify-between min-h-14 gap-2 lg:gap-3 flex-wrap lg:flex-nowrap py-2 lg:py-0 max-md:min-h-10 max-md:py-1 max-md:flex-nowrap">

          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className={`flex items-center gap-3 shrink-0 ${isMenuPage && isCustomer ? 'hidden lg:hidden' : ''} max-md:flex items-center max-md:gap-2 max-md:py-0.5`}
          >
            <div className="w-9 h-9 rounded-xl bg-maroon text-white flex items-center justify-center font-bold text-xl shadow-sm shadow-maroon/30">
              भ
            </div>
            <div className="flex flex-col leading-tight max-md:flex-row max-md:items-center max-md:gap-1 max-md:mt-0">
              <span className="text-lg font-bold tracking-tight font-serif text-stone-900 max-md:text-base max-md:leading-none">
                Bhojan<span className="text-gold font-sans font-extrabold">QR</span>
              </span>
              {isCustomer ? (
                <span className="text-[10px] font-medium text-stone-soft uppercase tracking-wider mt-0.5 bq-mobile-hide-subtitle">
                  BhojanQR Digital Menu
                </span>
              ) : (
                <span className="text-[11px] font-medium text-stone-soft uppercase tracking-wider mt-0.5">
                  {staffTitle.title}
                </span>
              )}
            </div>
          </motion.div>

          {/* Nav links */}
          {!(isMenuPage && isCustomer) && isCustomer && (
            <nav className="hidden lg:flex items-center gap-4 text-sm font-medium text-stone-soft shrink-0">
              {navBtn('Home', 'customer', currentPath === '/' || currentPath === '/customer')}
              {navBtn('Menu', 'menu', currentPath === '/menu' || currentPath.startsWith('/menu/'))}
              {navBtn('Offers', 'offers', currentPath === '/offers')}
              {navBtn('My Orders', '/my-orders', currentPath === '/my-orders')}
              {navBtn('About', 'about', currentPath === '/about')}
              {navBtn('Contact', 'contact', currentPath === '/contact')}
            </nav>
          )}

          {/* Search: desktop inline, mobile full-width row */}
          {!(isMenuPage && isCustomer) && isCustomer && (
            <div className="relative order-3 w-full lg:order-none lg:flex-1 lg:min-w-[220px] lg:max-w-[420px] max-md:hidden">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-soft pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery || ''}
                onChange={handleInputChange}
                onFocus={openSearch}
                placeholder="Search dishes..."
                className="w-full bg-white text-stone-900 text-sm pl-10 pr-10 py-2.5 rounded-lg border border-stone-soft focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 placeholder:text-stone-soft transition-colors"
              />
              {trimmedQuery && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-soft hover:text-stone-900"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              {isSearchOpen && trimmedQuery && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  ref={dropdownRef}
                  className="absolute z-50 mt-1 left-0 right-0 rounded-xl border border-stone-soft bg-white shadow-2xl ring-1 ring-stone-900/5 overflow-hidden"
                >
                  {menuLoading ? (
                    <div className="px-3 py-3 flex items-center gap-2 text-xs text-stone-soft">
                      <div className="w-3 h-3 rounded-full border-2 border-stone-soft border-t-maroon animate-spin" />
                      <span>Searching dishes...</span>
                    </div>
                  ) : searchResults.length === 0 ? (
                    <div className="px-3 py-3 text-sm text-stone-soft">No dishes found</div>
                  ) : (
                    <>
                      <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-soft">
                        Matching dishes
                      </div>
                      {searchResults.map((item, idx) => {
                        const catName = categoryBySlug.get(String(item.category)) || String(item.category);
                        return (
                          <motion.button
                            key={item.id}
                            type="button"
                            whileHover={{ backgroundColor: 'rgba(234, 179, 8, 0.08)' }}
                            onClick={(e) => handleResultClick(item, e)}
                            onMouseMove={() => setHighlightedIndex(idx)}
                            className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${highlightedIndex === idx ? 'bg-gold/10 text-stone-900' : 'bg-white text-stone-soft hover:bg-stone-soft/50'}`}
                          >
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-10 h-10 rounded-lg object-cover bg-stone-soft/50 shrink-0"
                                loading="lazy"
                                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-stone-soft/50 flex items-center justify-center shrink-0">
                                <UtensilsCrossed className="w-4 h-4 text-stone-soft" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="text-sm font-medium text-stone-900 truncate">{item.name}</div>
                              <div className="text-[11px] text-stone-soft truncate">{catName}</div>
                            </div>
                            <div className="text-sm font-semibold text-maroon tabular-nums shrink-0">{formatINR(item.price)}</div>
                          </motion.button>
                        );
                      })}
                    </>
                  )}
                </motion.div>
              )}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto lg:ml-0">
            {isCustomer && !(isMenuPage && isCustomer) && (
              <button
                type="button"
                onClick={() => onOpenLocation?.()}
                className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-lg border border-gold/20 bg-white hover:bg-gold/50 text-maroon shadow-sm transition-all"
                aria-label="Restaurant location"
                title="Location"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="#7B2026" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                  <circle cx="12" cy="10" r="2.5" />
                </svg>
              </button>
            )}
            {isCustomer && (
              <>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onOpenWishlist?.()}
                  className="p-2.5 text-stone-soft hover:text-stone-900 rounded-md hover:bg-stone-soft/50 transition-colors"
                  aria-label="Wishlist"
                >
                  <Heart className="w-5 h-5" />
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  className="relative flex items-center gap-2 px-3 sm:px-3.5 py-2 rounded-lg bg-maroon hover:bg-maroon/90 active:bg-maroon/80 text-white font-medium text-sm shadow-sm shadow-maroon/20 transition-colors whitespace-nowrap"
                  onClick={() => onOpenCart()}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span className="hidden sm:inline">My Order</span>
                  {cartCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-white text-maroon font-bold text-xs tabular-nums">
                      {cartCount}
                    </span>
                  )}
                  {cartTotal > 0 && (
                    <span className="hidden xl:inline border-l border-maroon/30 pl-2 font-semibold tabular-nums">
                      {formatINR(cartTotal)}
                    </span>
                  )}
                </motion.button>
              </>
            )}
            {isStaff && isAuthenticated && (
              <button
                onClick={onLogout}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-soft text-stone-soft hover:bg-stone-soft/50 text-xs font-semibold whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isCustomer && currentPath === '/menu') {
                  onOpenCategoryDrawer?.();
                } else {
                  setMobileMenuOpen((v) => !v);
                }
              }}
              className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-maroon hover:bg-maroon/90 active:bg-maroon/80 text-white shadow-sm shadow-maroon/20 transition-colors shrink-0"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="bq-nav-drawer"
            >
              <MenuIcon className="w-5 h-5" />
            </button>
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
              id="bq-nav-drawer"
              className="fixed inset-y-0 left-0 z-50 w-[220px] max-w-[85vw] bg-white shadow-xl flex flex-col overflow-x-hidden border-r border-stone-soft"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-4 border-b border-gold/20">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-maroon text-white flex items-center justify-center font-bold text-xl shadow-sm shadow-maroon/30">भ</div>
                  <div className="flex flex-col leading-tight">
                    <span className="text-base font-bold tracking-tight font-serif text-stone-900">
                      Bhojan<span className="text-gold font-sans font-extrabold">QR</span>
                    </span>
                    <span className="text-[10px] font-medium text-stone-soft uppercase tracking-wider mt-0.5">Digital Menu</span>
                  </div>
                </div>
                <button type="button" onClick={() => setMobileMenuOpen(false)} className="text-stone-soft hover:text-stone-900 p-1 rounded-md hover:bg-stone-soft/50 transition-colors" aria-label="Close menu">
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
                        onNavigate(link.path);
                      }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                        link.match
                          ? 'bg-maroon/10 text-maroon font-bold border border-maroon/20 shadow-sm'
                          : 'text-stone-soft hover:bg-stone-soft/50 hover:text-stone-900'
                      }`}
                    >
                      <Icon className={`w-5 h-5 ${link.match ? 'text-maroon' : 'text-stone-soft'}`} strokeWidth={1.8} />
                      <span>{link.label}</span>
                    </button>
                  );
                })}
                {isCustomer && (
                  <div className="mt-4 pt-3 border-t border-gold/20 space-y-1">
                    <button
                      type="button"
                      onClick={() => { setMobileMenuOpen(false); onOpenLocation?.(); }}
                      className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-stone-soft hover:bg-stone-soft/50 transition-colors"
                    >
                      Location
                    </button>
                    <button
                      type="button"
                      onClick={() => { setMobileMenuOpen(false); onOpenWishlist?.(); }}
                      className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-stone-soft hover:bg-stone-soft/50 transition-colors"
                    >
                      Wishlist
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-medium text-stone-soft hover:bg-stone-soft/50 transition-colors"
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

      {/* Mobile search bar below header (phone-only) */}
      <div className={`max-md:block md:hidden ${!isCustomer ? 'hidden' : ''}`}>
        <div className="bq-mobile-search-wrap max-md:px-4 max-md:py-2 max-md:bg-white">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-soft" />
            <input
              ref={inputRef}
              type="text"
              value={searchQuery || ''}
              onChange={handleInputChange}
              onFocus={openSearch}
              placeholder="Search dishes..."
              className="w-full bg-white text-stone-900 text-sm pl-10 pr-10 py-2.5 rounded-lg border border-stone-soft focus:outline-none focus:border-gold focus:ring-2 focus:ring-gold/20 placeholder:text-stone-soft"
            />
            {trimmedQuery && (
              <button
                type="button"
                onClick={handleClear}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-soft hover:text-stone-900"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            {isSearchOpen && trimmedQuery && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                ref={dropdownRef}
                className="absolute z-50 mt-1 left-0 right-0 rounded-xl border border-stone-soft bg-white shadow-2xl ring-1 ring-stone-900/5 overflow-hidden"
              >
                {menuLoading && (
                  <div className="px-3 py-3 flex items-center gap-2 text-xs text-stone-soft">
                    <div className="w-3 h-3 rounded-full border-2 border-stone-soft border-t-maroon animate-spin" />
                    <span>Searching dishes...</span>
                  </div>
                )}
                {!menuLoading && searchResults.length === 0 && (
                  <div className="px-3 py-3 text-sm text-stone-soft">No dishes found</div>
                )}
                {!menuLoading && searchResults.length > 0 && (
                  <>
                    <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-soft">
                      Matching dishes
                    </div>
                    {searchResults.map((item, idx) => {
                      const catName = categoryBySlug.get(String(item.category)) || String(item.category);
                      return (
                        <motion.button
                          key={item.id}
                          type="button"
                          whileHover={{ backgroundColor: 'rgba(234, 179, 8, 0.08)' }}
                          onClick={(e) => handleResultClick(item, e)}
                          onMouseMove={() => setHighlightedIndex(idx)}
                          className={`w-full flex items-center gap-3 px-3 py-2.5 text-left transition-colors ${highlightedIndex === idx ? 'bg-gold/10 text-stone-900' : 'bg-white text-stone-soft hover:bg-stone-soft/50'}`}
                        >
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-10 h-10 rounded-lg object-cover bg-stone-soft/50 shrink-0"
                              loading="lazy"
                              onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-stone-soft/50 flex items-center justify-center shrink-0">
                              <UtensilsCrossed className="w-4 h-4 text-stone-soft" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-stone-900 truncate">{item.name}</div>
                            <div className="text-[11px] text-stone-soft truncate">{catName}</div>
                          </div>
                          <div className="text-sm font-semibold text-maroon tabular-nums shrink-0">{formatINR(item.price)}</div>
                        </motion.button>
                      );
                    })}
                  </>
                )}
              </motion.div>
              )}
            </div>
          </div>
        </div>
      </>
  );
};
