import React from 'react';
import { Phone, QrCode, UtensilsCrossed, ShoppingBag, Clock, ArrowRight } from 'lucide-react';
import { Category } from '../types';

interface FooterProps {
  categories: Category[];
  onNavigate: (view: string) => void;
}

const quickLinks = [
  { label: 'Menu', path: '/menu' },
  { label: 'Offers', path: '/offers' },
  { label: 'Chef Specials', path: '/menu' },
];

const customerLinks = [
  { label: 'My Orders', path: '/my-orders' },
  { label: 'About', path: '/about' },
  { label: 'Contact', path: '/contact' },
];

const serviceCards = [
  {
    icon: QrCode,
    title: 'Scan QR',
    desc: 'Scan your table QR code to open the menu.',
    action: 'menu',
  },
  {
    icon: UtensilsCrossed,
    title: 'Pick Food',
    desc: 'Browse dishes and add to your order.',
    action: 'menu',
  },
  {
    icon: ShoppingBag,
    title: 'Place Order',
    desc: 'Confirm your table and place your order.',
    action: 'cart',
  },
  {
    icon: Clock,
    title: 'Track Order',
    desc: 'Track your order status in real time.',
    action: 'orders',
  },
];

export const Footer: React.FC<FooterProps> = ({
  categories,
  onNavigate,
}) => {
  const categoryChips = categories.filter((c) => c.slug !== 'all');

  return (
    <footer className="bq-footer bg-[#0B0B0C] text-white mt-auto">
      <div className="bq-container">
        {/* Order banner: hours + Explore Menu button */}
        <div className="bq-footer-order-banner">
          <div>
            <h3>Open for Lunch &amp; Dinner</h3>
            <p>
              Lunch 12:00 &ndash; 4:00 PM&nbsp;·&nbsp;Dinner 7:00 &ndash; 11:30 PM
              <br />
              42 Heritage Boulevard, Indiranagar, Bengaluru
            </p>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => onNavigate('/menu')}
          >
            Explore Menu <ArrowRight className="w-4 h-4 ml-1" />
          </button>
        </div>

        {/* Four service cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-24">
          {serviceCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bq-lift bg-[#141415] border border-white/10 rounded-xl p-5 hover:border-maroon/50 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-maroon/20 flex items-center justify-center text-gold mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-white text-lg mb-1">{card.title}</h4>
                <p className="text-sm text-stone-soft/80 leading-snug">{card.desc}</p>
                <button
                  type="button"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-maroon hover:text-gold transition-colors"
                  onClick={() => onNavigate(card.action === 'cart' ? '/menu' : card.action)}
                >
                  Go &rarr;
                </button>
              </div>
            );
          })}
        </div>

        {/* Columns: brand, quick links, customer links, contact */}
        <div className="bq-footer-cols">
          {/* Brand column */}
          <div className="bq-footer-col">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-maroon text-white flex items-center justify-center font-bold text-lg">
                भ
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-base font-bold tracking-tight font-serif text-white">
                  Bhojan<span className="text-[#E8732A] font-sans font-extrabold">QR</span>
                </span>
                <span className="text-[11px] font-medium text-stone-soft/70 uppercase tracking-wider mt-0.5">
                  Digital Menu
                </span>
              </div>
            </div>
            <span className="text-[13px] text-stone-soft/60 leading-relaxed">
              Every table, a royal feast. Authentic flavors served with care.
            </span>
          </div>

          {/* Quick links */}
          <div className="bq-footer-col">
            <h4>Quick Links</h4>
            <ul>
              {quickLinks.map((item) => (
                <li key={item.label}>
                  <a
                    href="#"
                    onClick={(e) => { e.preventDefault(); onNavigate(item.path); }}
                    className="block"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer links */}
          <div className="bq-footer-col">
            <h4>Customer</h4>
            <ul>
              {customerLinks.map((item) => (
                <li key={item.label}>
                  <a
                    href="#"
                    onClick={(e) => { e.preventDefault(); onNavigate(item.path); }}
                    className="block"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="bq-footer-col">
            <h4>Contact</h4>
            <ul>
              <li>
                <a href="tel:+919876543210" className="flex items-center gap-2 block">
                  <Phone className="w-4 h-4 text-gold" />
                  <span>+91 98765 43210</span>
                </a>
              </li>
              <li>
                <a href="mailto:hello@bhojanqr.example" className="flex items-center gap-2 block">
                  <span className="w-4 h-4 text-gold">@</span>
                  <span>hello@bhojanqr.example</span>
                </a>
              </li>
              <li>
                <a href="#" className="block">
                  42 Heritage Boulevard,<br />
                  Indiranagar, Bengaluru
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Category chips */}
        {categoryChips.length > 0 && (
          <div className="bq-footer-chips mt-8 mb-4">
            {categoryChips.map((cat) => (
              <span
                key={cat.slug}
                className="bq-footer-chip"
                onClick={() => onNavigate('/menu')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter') onNavigate('/menu'); }}
              >
                {cat.name}
              </span>
            ))}
          </div>
        )}

        {/* Footer bottom */}
        <div className="bq-footer-bottom">
          <p>© 2026 BhojanQR &middot; All rights reserved.</p>
          <p className="text-[10px] text-stone-soft/40">
            Images for illustration only. Menu subject to availability.
          </p>
        </div>
      </div>
    </footer>
  );
};
