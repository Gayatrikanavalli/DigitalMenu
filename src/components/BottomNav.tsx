import React from 'react';
import { Home, Search, Tag, UtensilsCrossed, ShoppingBag } from 'lucide-react';

const navItems = [
  { label: 'Home', icon: Home, path: '/customer' },
  { label: 'Search', icon: Search, path: '/search' },
  { label: 'Offers', icon: Tag, path: '/offers' },
  { label: 'Menu', icon: UtensilsCrossed, path: '/menu' },
  { label: 'My Order', icon: ShoppingBag, path: '/my-orders' },
];

export const BottomNav: React.FC<{ currentPath: string; onNavigate: (view: string) => void; cartCount: number }> = ({ currentPath, onNavigate, cartCount }) => {
  const isActive = (label: string, path: string) => {
    if (label === 'Home') return currentPath === '/' || currentPath === '/customer';
    if (label === 'Menu') return currentPath === '/menu' || currentPath.startsWith('/menu/') || currentPath.startsWith('/dish/');
    return currentPath === path;
  };

  return (
    <div className="md:hidden">
      <nav className="bq-bottom-bar max-md:block" style={{display:'flex', flexDirection:'row', flexWrap:'nowrap', alignItems:'center', justifyContent:'space-around', height:64}}>
      {navItems.map((item) => {
        const active = isActive(item.label, item.path);
        const Icon: React.ElementType = item.icon;
        return (
          <button
            key={item.label}
            type="button"
            onClick={() => onNavigate(item.path)}
            className={`bq-bottom-bar-item ${active ? 'active' : ''} ${item.label === 'My Order' && cartCount > 0 ? 'relative' : ''}`}
            style={{flex:'1 1 0', minWidth:0, display:'flex', flexDirection:'column', alignItems:'center'}}
            aria-label={item.label}
          >
            <Icon className="w-22 h-22" />
            <span>{item.label}</span>
            {item.label === 'My Order' && cartCount > 0 && (
              <span className="absolute top-1 right-1 w-3 h-3 bg-[#E8732A] text-white rounded-full text-[10px] font-bold flex items-center justify-center">+</span>
            )}
          </button>
        );
      })}
      </nav>
    </div>
  );
};
