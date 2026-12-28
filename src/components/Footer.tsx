import React from 'react';
import { Phone, ArrowRight } from 'lucide-react';

interface FooterProps {
  categories?: any[];
  onNavigate?: (view: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  categories,
  onNavigate,
}) => {
  return (
    <footer className="bq-footer bg-[#0B0B0C] text-white pt-6 pb-3 max-md:pb-24">
      <div className="bq-container">
        <div className="flex flex-col lg:flex-row gap-16 items-start justify-between">
          {/* Brand */}
          <div className="flex flex-col gap-4 max-w-[240px]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#E8732A] text-white flex items-center justify-center font-bold text-lg">
                भ
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-base font-bold tracking-tight font-serif text-white">
                  Bhojan<span className="text-[#E5AC42] font-sans font-extrabold">QR</span>
                </span>
                <span className="text-[10px] font-medium text-stone-soft/60 uppercase tracking-wider mt-0.5">
                  Digital Menu
                </span>
              </div>
            </div>
            <span className="text-[12px] text-stone-soft/50 leading-relaxed">
              Every table, a royal feast.
            </span>
          </div>

          {/* Discover */}
          <div className="flex flex-col gap-3 min-w-[120px]">
            <h4 className="text-xs font-bold text-[#E8732A] uppercase tracking-wider mb-2">Discover</h4>
            <ul className="list-none space-y-2">
              <li><a href="#" className="text-[13px] text-stone-soft/70 hover:text-white transition-colors block" onClick={(e) => { e.preventDefault(); onNavigate?.('/menu'); }}>Menu</a></li>
              <li><a href="#" className="text-[13px] text-stone-soft/70 hover:text-white transition-colors block" onClick={(e) => { e.preventDefault(); onNavigate?.('/offers'); }}>Offers</a></li>
              <li><a href="#" className="text-[13px] text-stone-soft/70 hover:text-white transition-colors block" onClick={(e) => { e.preventDefault(); onNavigate?.('/menu'); }}>Chef Specials</a></li>
            </ul>
          </div>

          {/* BhojanQR */}
          <div className="flex flex-col gap-3 min-w-[120px]">
            <h4 className="text-xs font-bold text-[#E8732A] uppercase tracking-wider mb-2">BhojanQR</h4>
            <ul className="list-none space-y-2">
              <li><a href="#" className="text-[13px] text-stone-soft/70 hover:text-white transition-colors block" onClick={(e) => { e.preventDefault(); onNavigate?.('/my-orders'); }}>My Orders</a></li>
              <li><a href="#" className="text-[13px] text-stone-soft/70 hover:text-white transition-colors block" onClick={(e) => { e.preventDefault(); onNavigate?.('/about'); }}>About</a></li>
              <li><a href="#" className="text-[13px] text-stone-soft/70 hover:text-white transition-colors block" onClick={(e) => { e.preventDefault(); onNavigate?.('/contact'); }}>Contact</a></li>
            </ul>
          </div>

          {/* Visit */}
          <div className="flex flex-col gap-3 min-w-[140px]">
            <h4 className="text-xs font-bold text-[#E8732A] uppercase tracking-wider mb-2">Visit</h4>
            <ul className="list-none space-y-2">
              <li className="flex items-start gap-2 text-[13px] text-stone-soft/70">
                <Phone className="w-3 h-3 mt-0.5 flex-shrink-0" />
                <span>+91 98765 43210</span>
              </li>
              <li className="flex items-start gap-2 text-[13px] text-stone-soft/70">
                <span className="flex-shrink-0">Lunch</span>
                <span className="ml-1">12:00 &ndash; 4:00 PM</span>
              </li>
              <li className="flex items-start gap-2 text-[13px] text-stone-soft/70">
                <span className="flex-shrink-0">Dinner</span>
                <span className="ml-1">7:00 &ndash; 11:30 PM</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-4">
          <p className="text-[10px] text-stone-soft/40 text-center">
            © 2026 BhojanQR &middot; All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
