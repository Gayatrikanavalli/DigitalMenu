import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Plus, Minus, Star, UtensilsCrossed } from 'lucide-react';
import { MenuItem } from '../types';
import { formatINR, getEffectivePrice } from '../lib/storage';

interface DishCardProps {
  item: MenuItem;
  cartQuantity?: number;
  onAddToCart: (item: MenuItem) => void;
  onUpdateQuantity?: (itemId: string, newQty: number) => void;
  onToggleWishlist?: (id: string) => void;
  isWishlisted?: boolean;
  onNavigateToDetail?: (item: MenuItem) => void;
  discountPercentage?: number;
  discountAmount?: number;
}

export const DishCard: React.FC<DishCardProps> = ({
  item,
  cartQuantity = 0,
  onAddToCart,
  onUpdateQuantity,
  onToggleWishlist,
  isWishlisted = false,
  onNavigateToDetail,
  discountPercentage,
  discountAmount,
}) => {
  const isSoldOut = !item.isAvailable || item.isActive === false;
  const originalPrice = Number(item.price || 0);
  const effectivePrice = getEffectivePrice(item);
  const hasOffer = effectivePrice < originalPrice;
  const savings = hasOffer ? Math.max(0, originalPrice - effectivePrice) : 0;
  const pct = Math.min(99, Math.max(0, Number(discountPercentage ?? item.discountPercentage ?? 0)));
  const flat = Math.max(0, Number(discountAmount ?? (item as any).discountAmount ?? 0));

  const label = hasOffer
    ? (pct > 0 ? `${pct}% OFF` : flat > 0 ? `₹${flat} OFF` : 'OFFER')
    : item.isSpecial
      ? 'CHEF SPECIAL'
      : (item.tags && item.tags.length > 0 ? String(item.tags[0]).toUpperCase() : null);
  const showLabel = Boolean(label);

  const showRating = typeof item.rating === 'number' && typeof item.reviewCount === 'number' && item.reviewCount > 0 && (item as any).reviews && (item as any).reviews.length > 0;
  const showPrep = typeof item.preparationTimeMins === 'number' && item.preparationTimeMins > 0;
  const metaParts = [item.category, item.spiciness ? `${item.spiciness} spice` : null].filter(Boolean);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="group relative w-full min-w-0 h-full cursor-pointer"
      style={{ fontFamily: '"Outfit", sans-serif' }}
      role="link"
      tabIndex={0}
      onClick={() => onNavigateToDetail?.(item)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onNavigateToDetail?.(item); } }}
    >
      <div className="bg-white rounded-[22px] p-[10px] border border-[#f0e6de] shadow-[0_6px_20px_rgba(60,30,10,0.07)] transition-all duration-300 hover:shadow-[0_10px_28px_rgba(60,30,10,0.12)] overflow-hidden h-full flex flex-col">

        {/* Image */}
        <div className="relative w-full bq-dish-img-wrap overflow-hidden bg-[#f7f3ef] bq-mobile-dish-img-wrap">
          {item.image ? (
            <img
              src={item.image}
              alt={item.name}
              className="w-full h-full object-cover object-center block"
              loading="lazy"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.onerror = null;
                const fallbackMap: Record<string, string> = {
                  biryani: '/src/assets/images/biryani.jpg',
                  curry: '/src/assets/images/curry.jpg',
                  paneer: '/src/assets/images/paneer.jpg',
                  dosa: '/src/assets/images/dosa.jpg',
                  ice: '/src/assets/images/ice-cream.jpg',
                  rasmalai: '/src/assets/images/rasmalai.jpg',
                  tandoori: '/src/assets/images/tandoori.jpg',
                };
                const key = Object.keys(fallbackMap).find(k => item.name.toLowerCase().includes(k));
                target.src = key ? fallbackMap[key] : '/src/assets/images/farmhouse_pizza.jpg';
              }}
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-stone-300">
              <UtensilsCrossed className="w-10 h-10" />
            </div>
          )}

          <div className="absolute inset-0 pointer-events-none" style={{ background: 'linear-gradient(transparent 55%, rgba(0,0,0,0.75))' }} />

          {/* Time pill */}
          {showPrep && (
            <div className="absolute top-3 left-3 bg-white px-3 py-1.5 rounded-full text-[14px] font-bold text-stone-900 leading-none shadow-sm z-10">
              {item.preparationTimeMins} mins
            </div>
          )}

          {/* Heart */}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onToggleWishlist?.(item.id); }}
            aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white flex items-center justify-center text-stone-500 hover:text-[#E8732A] transition-colors shadow-sm z-10"
          >
            <Heart className={`w-[18px] h-[18px] ${isWishlisted ? 'fill-[#E8732A] text-[#E8732A]' : ''}`} />
          </button>

          {/* Offer / tag label */}
          {showLabel && (
            <div className="absolute bottom-3 left-3 text-white uppercase font-bold text-[13px] leading-none tracking-tight z-10 drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]">
              {label}
            </div>
          )}

          {isSoldOut && (
            <div className="absolute inset-0 bg-white/75 flex items-center justify-center z-20">
              <span className="text-xs font-bold text-stone-500 bg-white px-3 py-1.5 rounded-lg border border-[#f0e6de]">Sold Out</span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="mt-3 flex flex-col flex-1 min-w-0">
          {/* Name + veg/non-veg */}
          <div className="flex items-start justify-between gap-2">
            <h3
              className="text-[16px] font-bold leading-[1.3] text-stone-900 line-clamp-2 min-w-0 flex-1 group-hover:text-[#E8732A] transition-colors"
              style={{ fontFamily: '"Outfit", sans-serif' }}
              onClick={() => onNavigateToDetail?.(item)}
              title={item.name}
            >
              {item.name}
            </h3>
            <span className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2 py-1 rounded-full border ${item.foodType === 'veg'
              ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
              : 'text-red-700 bg-red-50 border-red-200'
            }`}>
              <span className={`w-2 h-2 rounded-full ${item.foodType === 'veg' ? 'bg-emerald-600' : 'bg-red-600'}`} />
              {item.foodType === 'veg' ? 'Veg' : 'Non-Veg'}
            </span>
          </div>

          {/* Rating / prep time */}
          {(showRating || showPrep) && (
            <div className="mt-1.5 flex items-center gap-2 text-[14px] text-stone-500 min-w-0">
              {showRating && (
                <span className="inline-flex items-center gap-1 shrink-0">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 inline-flex items-center justify-center">
                    <Star className="w-3 h-3 text-white fill-white" />
                  </span>
                  <span className="font-semibold text-stone-800">{item.rating!.toFixed(1)}</span>
                  {typeof item.reviewCount === 'number' && item.reviewCount > 0 && <span className="text-stone-400">({item.reviewCount})</span>}
                </span>
              )}
              {showRating && showPrep && <span className="text-stone-300">•</span>}
              {showPrep && <span className="truncate">{item.preparationTimeMins} mins</span>}
            </div>
          )}

          {/* Category / spice */}
          {metaParts.length > 0 && (
            <div className="mt-1 text-[14px] text-stone-400 truncate">
              {metaParts.join(' · ')}
            </div>
          )}

          {/* Description */}
          <p className="mt-1 text-[14px] text-stone-500 leading-snug truncate">
            {item.description || '\u00A0'}
          </p>

          {/* Bottom strip */}
          <div className="mt-auto pt-3">
            <div className="flex items-center justify-between gap-3 bg-[#fff3ea] rounded-[12px] px-3 py-2">
              <div className="min-w-0">
                {hasOffer ? (
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="line-through text-stone-400 text-[13px] tabular-nums">{formatINR(originalPrice)}</span>
                    <span className="text-[#E8732A] font-bold text-[16px] tabular-nums leading-none">{formatINR(effectivePrice)}</span>
                    <span className="text-[11px] font-semibold text-red-500">Save {formatINR(savings)}</span>
                  </div>
                ) : (
                  <span className="text-[#E8732A] font-bold text-[16px] tabular-nums leading-none">
                    {formatINR(item.price)}
                  </span>
                )}
              </div>

              {isSoldOut ? (
                <span className="text-[12px] font-bold text-stone-400 shrink-0">Unavailable</span>
              ) : cartQuantity > 0 && onUpdateQuantity ? (
                <div className="flex items-center gap-1 bg-white border border-[#f0e0d2] rounded-lg px-1 py-0.5 shrink-0">
                  <button
                    onClick={(e) => { e.stopPropagation(); onUpdateQuantity(item.id, cartQuantity - 1); }}
                    className="w-7 h-7 rounded-md bg-white text-[#E8732A] flex items-center justify-center font-bold"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-5 text-center text-[13px] font-bold text-[#E8732A] tabular-nums">{cartQuantity}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); onUpdateQuantity(item.id, cartQuantity + 1); }}
                    className="w-7 h-7 rounded-md bg-[#E8732A] text-white flex items-center justify-center font-bold"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onAddToCart(item); }}
                  className="inline-flex items-center gap-1 bg-[#E8732A] text-white px-3 py-2 rounded-[10px] text-[13px] font-bold transition-colors hover:bg-[#d9651f] shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default DishCard;
