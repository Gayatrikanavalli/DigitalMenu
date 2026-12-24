import React from 'react';
import { MapPin, Clock, Phone, Mail, ChevronRight } from 'lucide-react';
import { Category } from '../types';

interface FooterProps {
  categories?: Category[];
  onNavigate: (view: string, category?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ categories = [], onNavigate }) => {
  const shopCategories = categories.filter((category) => category.slug !== 'all');

  return (
    <footer className="mt-auto border-t border-stone-soft bg-white">
      <div className="w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-maroon text-white flex items-center justify-center font-bold text-xl shadow-sm shadow-maroon/30">
                भ
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-xl font-bold tracking-tight font-serif text-stone-900">
                  Bhojan<span className="text-gold font-sans font-extrabold">QR</span>
                </span>
                <span className="text-[10px] font-medium text-stone-soft uppercase tracking-wider mt-0.5">Digital Menu</span>
              </div>
            </div>
            <p className="text-sm text-stone-soft leading-relaxed">
              Enjoy delicious food, freshly prepared with quality ingredients and served straight to your table.
            </p>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-soft">Quick Links</h4>
            <ul className="space-y-2.5 text-sm text-stone-soft">
              {[
                { label: 'Home', path: '/' },
                { label: 'Menu', path: '/menu' },
                { label: 'Offers', path: '/offers' },
                { label: 'About', path: '/about' },
                { label: 'Contact', path: '/contact' },
              ].map((item) => (
                <li key={item.label}>
                  <button type="button" onClick={() => onNavigate(item.path)} className="w-full text-left hover:text-stone-900 transition-colors">
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-soft">For Customers</h4>
            <ul className="space-y-2.5 text-sm text-stone-soft">
              <li>
                <button type="button" onClick={() => onNavigate('/my-orders')} className="w-full text-left hover:text-stone-900 transition-colors">
                  My Orders
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/my-orders')} className="w-full text-left hover:text-stone-900 transition-colors">
                  Track Order
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/contact')} className="w-full text-left hover:text-stone-900 transition-colors">
                  Help & Support
                </button>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-soft">Get in Touch</h4>
            <p className="text-sm text-stone-soft leading-relaxed">
              Questions about an order or your account? We&apos;re here to help.
            </p>
            <button type="button" onClick={() => onNavigate('/contact')} className="inline-flex items-center gap-1 text-sm font-semibold text-maroon hover:text-maroon/80 transition-colors">
              Contact our team
              <ChevronRight className="w-4 h-4" />
            </button>
            <div className="space-y-3 text-sm text-stone-soft">
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-stone-soft shrink-0 mt-0.5" />
                <div className="leading-tight">
                  <div>+91 98765 43210</div>
                  <div>+91 98765 43211</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-stone-soft shrink-0 mt-0.5" />
                <div className="leading-tight">hello@bhojanqr.example</div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-stone-soft shrink-0 mt-0.5" />
                <div className="leading-tight">
                  42 Heritage Boulevard<br />
                  Indiranagar, Bengaluru, KA 560038
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-stone-soft shrink-0 mt-0.5" />
                <div className="leading-tight">
                  <div>Lunch: 12:00 PM - 4:00 PM</div>
                  <div>Dinner: 7:00 PM - 11:30 PM</div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-soft">Shop by Category</h4>
            <ul className="space-y-2.5 text-sm text-stone-soft">
              {shopCategories.map((category) => (
                <li key={category.id}>
                  <button type="button" onClick={() => onNavigate('/menu', category.slug)} className="w-full text-left hover:text-stone-900 transition-colors">
                    {category.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-stone-soft text-center text-xs text-stone-soft">
          © 2026 BhojanQR. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
