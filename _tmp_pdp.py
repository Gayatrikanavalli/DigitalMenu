path='src/components/ProductDetailsPage.tsx'
content = r'''import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight, Clock, Flame, Heart, Minus, Plus, ShoppingBag, Star, UtensilsCrossed } from 'lucide-react';
import { Category, MenuItem } from '../types';
import { formatINR, getEffectivePrice } from '../lib/storage';
import { api } from '../lib/api';
import { DishCard } from './DishCard';
import { Footer } from './Footer';

interface ProductDetailsPageProps {
  productId: string;
  menuItems: MenuItem[];
  categories: Category[];
  cart: { menuItem: MenuItem; quantity: number }[];
  wishlist: string[];
  onAddToCart: (item: MenuItem) => void;
  onUpdateQuantity: (itemId: string, newQty: number) => void;
  onToggleWishlist: (id: string) => void;
  onNavigate: (view: string, category?: string) => void;
  onOpenCart?: () => void;
}

export const ProductDetailsPage: React.FC<ProductDetailsPageProps> = ({
  productId,
  menuItems,
  categories,
  cart,
  wishlist,
  onAddToCart,
  onUpdateQuantity,
  onToggleWishlist,
  onNavigate,
  onOpenCart,
}) => {
  const cached = useMemo(
    () => menuItems.find((m) => String(m.id) === String(productId)) || null,
    [menuItems, productId]
  );
  const [item, setItem] = useState<MenuItem | null>(cached);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); }, [productId]);

  useEffect(() => {
    let mounted = true;
    setError(null);
    if (cached) {
      setItem(cached);
      setLoading(false);
    } else {
      setLoading(true);
    }
    (async () => {
      try {
        const fetched = await api.menu.get(productId);
        if (!mounted) return;
        if (fetched) setItem(fetched);
        else if (!cached) setItem(null);
      } catch (e: any) {
        if (!mounted) return;
        if (!cached) setError(e?.message || 'Failed to load dish details.');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [productId, cached]);

  useEffect(() => { setQty(1); setActiveImg(0); }, [productId]);

  const categoryName = useMemo(() => {
    if (!item) return '';
    const cat = categories.find((c) => c.slug === item.category || c.id === item.category);
    return cat?.name || String(item.category || 'Menu');
  }, [categories, item]);

  const cartQty = item ? (cart.find((c) => c.menuItem.id === item.id)?.quantity || 0) : 0;
  const isWishlisted = item ? wishlist.includes(item.id) : false;
  const isSoldOut = !!item && (!item.isAvailable || item.isActive === false);

  const originalPrice = item ? Number(item.price || 0) : 0;
  const effectivePrice = item ? getEffectivePrice(item) : 0;
  const hasOffer = !!item && effectivePrice < originalPrice;
  const pct = Math.min(99, Math.max(0, Number(item?.discountPercentage || 0)));
  const flat = Math.max(0, Number((item as any)?.discountAmount || 0));
  const offerLabel = hasOffer ? (pct > 0 ? `${pct}% OFF` : flat > 0 ? `₹${flat} OFF` : 'OFFER') : null;

  const images = useMemo(() => {
    const arr = (item as any)?.images;
    const list = Array.isArray(arr) ? arr.filter((x: any) => typeof x === 'string' && x.trim()) : [];
    if (list.length > 0) return list;
    return item?.image ? [item.image] : [];
  }, [item]);

  const related = useMemo(() => {
    if (!item) return [];
    return menuItems
      .filter((m) => m.id !== item.id && String(m.category) === String(item.category) && m.isAvailable && m.isActive !== false && m.isDeleted !== true)
      .slice(0, 4);
  }, [menuItems, item]);

  const getItemCartQty = (id: string) => cart.find((c) => c.menuItem.id === id)?.quantity || 0;

  const goBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) window.history.back();
    else onNavigate('/menu');
  };

  const addToOrder = () => {
    if (!item || isSoldOut) return;
    for (let i = 0; i < qty; i++) onAddToCart(item);
  };

  const rating = typeof item?.rating === 'number' ? item.rating : null;
  const reviewCount = typeof item?.reviewCount === 'number' ? item.reviewCount : 0;
  const hasRealRating = rating !== null && reviewCount > 0;
  const reviews = Array.isArray((item as any)?.reviews) ? (item as any).reviews : [];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
          <button onClick={goBack} className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-[#E8732A] mb-6"><ArrowLeft className="w-4 h-4" /> Back</button>
          <div className="bg-white rounded-[22px] border border-[#f0e6de] p-6 animate-pulse grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="aspect-[4/3] rounded-2xl bg-stone-100" />
            <div className="space-y-4"><div className="h-4 w-24 bg-stone-100 rounded" /><div className="h-8 w-3/4 bg-stone-100 rounded" /><div className="h-8 w-32 bg-stone-100 rounded" /><div className="h-24 w-full bg-stone-100 rounded" /></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
          <button onClick={goBack} className="inline-flex items-center gap-2 text-sm font-medium text-stone-500 hover:text-[#E8732A] mb-6"><ArrowLeft className="w-4 h-4" /> Back</button>
          <div className="bg-white border border-[#f0e6de] rounded-[22px] p-10 text-center shadow-sm">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#FFF3EA] text-[#E8732A] flex items-center justify-center"><UtensilsCrossed className="w-8 h-8" /></div>
            <h1 className="text-2xl font-bold text-stone-900 mb-2" style={{ fontFamily: 'var(--font-body, Outfit, sans-serif)' }}>Dish not found</h1>
            <p className="text-sm text-stone-500 mb-6">{error || 'This dish could not be found or is no longer available.'}</p>
            <button onClick={() => onNavigate('/menu')} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#E8732A] hover:bg-[#d9651f] text-white font-semibold text-sm transition-colors">Browse Menu</button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 flex flex-col" style={{ fontFamily: '"Outfit", sans-serif' }}>
      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <button onClick={goBack} className="inline-flex items-center gap-2 text-sm font-semibold text-stone-500 hover:text-[#E8732A] transition-colors mb-6">
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <div className="bg-white border border-[#f0e6de] rounded-[24px] shadow-[0_6px_24px_rgba(60,30,10,0.06)] overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
              {/* LEFT: image */}
              <div className="p-4 sm:p-6 lg:p-8 bg-white border-b lg:border-b-0 lg:border-r border-[#f0e6de]">
                <div className="relative aspect-[4/3] w-full rounded-[20px] overflow-hidden bg-[#f7f3ef]">
                  {images[activeImg] ? (
                    <img
                      src={images[activeImg]}
                      alt={item.name}
                      className="w-full h-full object-contain object-center bg-[#f7f3ef]"
                      onError={(e) => { const t = e.target as HTMLImageElement; t.onerror = null; t.src = '/src/assets/images/farmhouse_pizza.jpg'; }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-300"><UtensilsCrossed className="w-16 h-16" /></div>
                  )}
                  {images.length > 1 && (
                    <>
                      <button type="button" aria-label="Previous image" onClick={() => setActiveImg((i) => (i - 1 + images.length) % images.length)} className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 border border-[#f0e6de] shadow flex items-center justify-center text-stone-700 hover:text-[#E8732A]"><ChevronLeft className="w-5 h-5" /></button>
                      <button type="button" aria-label="Next image" onClick={() => setActiveImg((i) => (i + 1) % images.length)} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 border border-[#f0e6de] shadow flex items-center justify-center text-stone-700 hover:text-[#E8732A]"><ChevronRight className="w-5 h-5" /></button>
                    </>
                  )}
                  {hasOffer && offerLabel && (
                    <div className="absolute top-4 left-4 bg-[#E8732A] text-white text-xs font-extrabold px-3 py-1.5 rounded-full uppercase tracking-wide">{offerLabel}</div>
                  )}
                </div>
                {images.length > 1 && (
                  <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                    {images.map((img, idx) => (
                      <button key={idx} type="button" onClick={() => setActiveImg(idx)} className={`w-20 h-20 rounded-xl overflow-hidden border-2 shrink-0 ${idx === activeImg ? 'border-[#E8732A]' : 'border-[#f0e6de] hover:border-[#E8732A]/50'}`}>
                        <img src={img} alt={`${item.name} ${idx + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* RIGHT: details */}
              <div className="p-5 sm:p-7 lg:p-8 flex flex-col min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#E8732A] mb-2">{categoryName}</p>
                <div className="flex items-start justify-between gap-4">
                  <h1 className="text-2xl sm:text-3xl font-bold text-stone-900 leading-tight" style={{ fontFamily: '"Outfit", sans-serif' }}>{item.name}</h1>
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(item.id)}
                    aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    className="w-11 h-11 rounded-full border border-[#f0e6de] bg-white flex items-center justify-center hover:border-[#E8732A] hover:text-[#E8732A] transition-colors shrink-0"
                  >
                    <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-[#E8732A] text-[#E8732A]' : 'text-stone-400'}`} />
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap items-end gap-x-3 gap-y-2">
                  <span className="text-3xl font-bold text-[#E8732A] tabular-nums">{formatINR(effectivePrice)}</span>
                  {hasOffer && <span className="text-lg text-stone-400 line-through tabular-nums">{formatINR(originalPrice)}</span>}
                  {hasOffer && offerLabel && <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-red-50 text-red-600 text-xs font-bold">{offerLabel}</span>}
                </div>

                {hasRealRating && (
                  <div className="mt-3 flex items-center gap-2 text-sm">
                    <span className="inline-flex items-center gap-1 text-stone-900 font-semibold"><Star className="w-4 h-4 fill-amber-400 text-amber-400" /> {rating!.toFixed(1)}</span>
                    <span className="text-stone-400">({reviewCount} reviews)</span>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap gap-2.5">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${item.foodType === 'veg' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                    <span className={`w-2 h-2 rounded-full ${item.foodType === 'veg' ? 'bg-emerald-600' : 'bg-red-600'}`} />
                    {item.foodType === 'veg' ? 'Veg' : 'Non-Veg'}
                  </span>
                  {item.spiciness && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#FFF3EA] text-[#C85A1A] border border-[#f0dccb] capitalize">
                      <Flame className="w-3.5 h-3.5" /> {item.spiciness} spice
                    </span>
                  )}
                  {item.preparationTimeMins ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-stone-50 text-stone-600 border border-stone-200">
                      <Clock className="w-3.5 h-3.5" /> {item.preparationTimeMins} mins
                    </span>
                  ) : null}
                </div>

                <div className="mt-6">
                  <h2 className="text-sm font-bold text-stone-900 uppercase tracking-wide mb-2">Description</h2>
                  <p className="text-[15px] text-stone-600 leading-7 whitespace-pre-line">{item.description || 'No description available for this dish.'}</p>
                </div>

                <div className="mt-8 pt-6 border-t border-[#f0e6de]">
                  {isSoldOut ? (
                    <div className="inline-flex items-center px-4 py-2 rounded-lg bg-stone-100 text-stone-500 font-semibold">Currently unavailable</div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="inline-flex items-center self-start rounded-xl border border-[#f0dccb] bg-[#FFF9F5] overflow-hidden">
                        <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="w-11 h-11 flex items-center justify-center text-[#E8732A] hover:bg-[#FFF3EA] font-bold"><Minus className="w-4 h-4" /></button>
                        <span className="w-12 text-center font-bold text-stone-900 tabular-nums">{qty}</span>
                        <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => q + 1)} className="w-11 h-11 flex items-center justify-center text-[#E8732A] hover:bg-[#FFF3EA] font-bold"><Plus className="w-4 h-4" /></button>
                      </div>
                      <button type="button" onClick={addToOrder} className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#E8732A] hover:bg-[#d9651f] text-white font-bold shadow-sm transition-colors">
                        <ShoppingBag className="w-5 h-5" /> Add to Order
                      </button>
                      <button type="button" onClick={() => { onOpenCart?.(); }} className="inline-flex items-center justify-center gap-1 text-sm font-semibold text-stone-600 hover:text-[#E8732A] transition-colors sm:ml-auto">
                        View Order <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                  {!isSoldOut && cartQty > 0 && <p className="mt-3 text-sm text-stone-500">{cartQty} already in your order.</p>}
                </div>
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <section className="mt-12">
              <div className="mb-6">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E8732A] mb-2">More to try</p>
                <h2 className="text-2xl sm:text-3xl font-bold text-stone-900">You may also like</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {related.map((r) => (
                  <DishCard
                    key={r.id}
                    item={r}
                    cartQuantity={getItemCartQty(r.id)}
                    onAddToCart={onAddToCart}
                    onUpdateQuantity={onUpdateQuantity}
                    onToggleWishlist={onToggleWishlist}
                    isWishlisted={wishlist.includes(r.id)}
                    onNavigateToDetail={(it) => onNavigate(`/dish/${it.id}`)}
                    discountPercentage={Number(r.discountPercentage || 0)}
                    discountAmount={Number((r as any).discountAmount || 0)}
                  />
                ))}
              </div>
            </section>
          )}

          {reviews.length > 0 && (
            <section className="mt-12 bg-white border border-[#f0e6de] rounded-[22px] p-6 sm:p-8">
              <h2 className="text-2xl font-bold text-stone-900 mb-4">Customer Reviews</h2>
              <div className="space-y-4">
                {reviews.map((rv: any, i: number) => (
                  <div key={i} className="border-b border-[#f0e6de] last:border-0 pb-4 last:pb-0">
                    <div className="flex items-center gap-2 text-sm font-semibold text-stone-900">{rv.name || 'Customer'} {rv.rating ? <span className="text-amber-500">★ {rv.rating}</span> : null}</div>
                    {rv.comment && <p className="text-sm text-stone-600 mt-1">{rv.comment}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};
'''
open(path,'w',encoding='utf-8',newline='\n').write(content)
print('ok')
