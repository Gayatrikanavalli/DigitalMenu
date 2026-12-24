import React from 'react';
import { motion } from 'framer-motion';
import { MenuItem } from '../types';
import { formatINR } from '../lib/storage';
import { Plus, Minus, Clock, UtensilsCrossed, Heart } from 'lucide-react';

interface MenuCardProps {
  item: MenuItem;
  cartQuantity: number;
  onAddToCart: (item: MenuItem) => void;
  onUpdateQuantity: (itemId: string, newQty: number) => void;
  onQuickView?: (item: MenuItem) => void;
  isWishlisted?: boolean;
  onToggleWishlist?: (itemId: string) => void;
}

export const MenuCard: React.FC<MenuCardProps> = ({
  item,
  cartQuantity,
  onAddToCart,
  onUpdateQuantity,
  onQuickView,
  isWishlisted = false,
  onToggleWishlist,
}) => {
  const isSoldOut = !item.isAvailable || item.isActive === false;

  return (
    <motion.div
      className="group w-full min-w-0"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.4 }}
      whileTap={{ y: 0 }}
    >
      <div
        className="bq-menu-img-wrapper relative aspect-[16/9] overflow-hidden rounded-xl cursor-pointer"
        onClick={() => onQuickView?.(item)}
        role={onQuickView ? 'button' : undefined}
        tabIndex={onQuickView ? 0 : undefined}
        onKeyDown={(e) => { if (onQuickView && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onQuickView(item); } }}
      >
        {item.image ? (
          <motion.img
            src={item.image}
            alt={item.name}
            onError={(e) => {
              const img = e.target as HTMLImageElement;
              if (img.dataset.fallbackApplied) return;
              img.dataset.fallbackApplied = '1';
              img.style.display = 'none';
              img.parentElement?.querySelector('.bq-menu-img-fallback')?.classList.remove('hidden');
            }}
            className="bq-menu-img w-full h-full object-cover"
            loading="eager"
            decoding="async"
            whileHover={{ scale: 1.04 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          />
        ) : null}
        <div className={`bq-menu-img bq-menu-img-fallback flex flex-col items-center justify-center bg-stone-soft text-stone-soft h-full ${item.image ? 'hidden' : ''}`}>
          <UtensilsCrossed className="w-8 h-8 text-stone-soft mb-2" />
          <span className="text-xs font-medium text-stone-soft text-center px-2">{item.name}</span>
        </div>

        {isSoldOut && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-sm rounded-xl">
            <span className="text-xs font-bold text-stone-soft bg-white px-3 py-1 rounded-lg border border-stone-soft">
              Sold Out
            </span>
          </div>
        )}
      </div>

      <div className="mt-2">
        <h3
          className={`text-stone-900 font-bold text-base leading-snug line-clamp-1 ${onQuickView ? 'cursor-pointer hover:text-maroon transition-colors' : ''}`}
          onClick={() => onQuickView?.(item)}
        >
          {item.name}
        </h3>

        <div className="flex items-center gap-2 text-xs text-stone-soft mt-1 flex-wrap">
          {item.foodType === 'veg' ? (
            <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold text-[11px]">
              <span className="w-3 h-3 rounded-[2px] border border-emerald-600 flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
              </span>
              Veg
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-red-600 font-semibold text-[11px]">
              <span className="w-3 h-3 rounded-[2px] border border-red-600 flex items-center justify-center">
                <span className="w-0 h-0 border-l-[3px] border-l-transparent border-r-[3px] border-r-transparent border-b-[5px] border-b-red-600" />
              </span>
              Non-Veg
            </span>
          )}

          {item.preparationTimeMins && (
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-stone-soft" />
              <span className="text-stone-soft">{item.preparationTimeMins} mins</span>
            </span>
          )}

          {item.spiciness && (
            <span className="capitalize text-stone-soft">{item.spiciness} Spice</span>
          )}
        </div>

        <p className="mt-1 text-xs text-stone-soft leading-relaxed line-clamp-2">
          {item.description}
        </p>

        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="text-maroon font-bold text-base tabular-nums">
            {formatINR(item.price)}
          </span>

          <div className="flex items-center gap-2">
            <motion.button
              type="button"
              onClick={(e) => { e.stopPropagation(); onToggleWishlist?.(item.id); }}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.9 }}
              animate={isWishlisted ? { scale: [1, 1.25, 1] } : { scale: 1 }}
              transition={{ duration: 0.25 }}
              className="w-8 h-8 rounded-lg border border-stone-soft bg-white flex items-center justify-center hover:border-gold hover:text-gold transition-colors"
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-gold text-gold' : 'text-stone-soft'}`} />
            </motion.button>

            {isSoldOut ? (
              <span className="text-xs text-stone-soft font-medium">Unavailable</span>
            ) : cartQuantity > 0 ? (
              <div className="flex items-center gap-2 bg-gold/10 border border-gold/20 rounded-lg p-1">
                <motion.button
                  onClick={(e) => { e.stopPropagation(); onUpdateQuantity(item.id, cartQuantity - 1); }}
                  whileTap={{ scale: 0.9 }}
                  className="w-7 h-7 rounded-md bg-white hover:bg-stone-soft text-maroon flex items-center justify-center font-bold text-sm transition-colors border border-gold/20"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </motion.button>
                <span className="w-6 text-center text-xs font-bold text-maroon tabular-nums">
                  {cartQuantity}
                </span>
                <motion.button
                  onClick={(e) => { e.stopPropagation(); onUpdateQuantity(item.id, cartQuantity + 1); }}
                  whileTap={{ scale: 0.9 }}
                  className="w-7 h-7 rounded-md bg-maroon hover:bg-maroon/90 text-white flex items-center justify-center font-bold text-sm transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </motion.button>
              </div>
            ) : (
              <motion.button
                onClick={(e) => { e.stopPropagation(); onAddToCart(item); }}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-maroon hover:bg-maroon/90 active:bg-maroon/80 text-white text-xs font-bold transition-colors shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
