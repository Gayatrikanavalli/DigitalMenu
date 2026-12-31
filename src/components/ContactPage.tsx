import React from 'react';
import { MapPin, Phone, Mail, Clock, ArrowRight } from 'lucide-react';

interface ContactPageProps {
  activeTable: string;
  onOpenTableModal: () => void;
  onOpenLocation: () => void;
}

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

export const ContactPage: React.FC<ContactPageProps> = ({
  activeTable,
  onOpenTableModal,
  onOpenLocation,
}) => {
  const address = '42 Heritage Boulevard, Indiranagar, Bengaluru, KA 560038';
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col">
      {/* Header */}
      <header className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
        <div className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold font-serif text-stone-900 leading-tight">
              Contact Us
            </h1>
            <p className="text-stone-soft text-sm mt-1">
              Visit us or place a catering order
            </p>
          </div>
          <button
            onClick={() => onOpenLocation()}
            className="px-4 py-2 rounded-lg bg-maroon hover:bg-maroon/90 text-white font-medium text-sm transition-colors flex items-center gap-2"
          >
            Get Directions <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16 lg:pb-20">
        <div className="lg:grid lg:grid-cols-2 lg:gap-12">
          {/* Left: Contact details as 2x2 cards */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Address */}
              <div className="p-6 rounded-2xl bg-white border border-stone-soft shadow-sm">
                <div className="flex items-start gap-3 mb-3">
                  <MapPin className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-stone-900 uppercase tracking-wider">Restaurant Address</div>
                    <a
                      href={mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-stone-soft text-sm leading-relaxed hover:text-amber-600 transition-colors"
                    >
                      42 Heritage Boulevard<br />
                      Indiranagar, Bengaluru, KA 560038
                    </a>
                  </div>
                </div>
              </div>
              {/* Hours */}
              <div className="p-6 rounded-2xl bg-white border border-stone-soft shadow-sm">
                <div className="flex items-start gap-3 mb-3">
                  <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-stone-900 uppercase tracking-wider">Opening Hours</div>
                    <div className="text-stone-soft text-sm space-y-1">
                      <div>Lunch: 12:00 PM – 4:00 PM</div>
                      <div>Dinner: 7:00 PM – 11:30 PM</div>
                    </div>
                  </div>
                </div>
              </div>
              {/* Phone */}
              <div className="p-6 rounded-2xl bg-white border border-stone-soft shadow-sm">
                <div className="flex items-start gap-3 mb-3">
                  <Phone className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-stone-900 uppercase tracking-wider">Reservations</div>
                    <a href="tel:+919876543210" className="text-amber-600 text-sm font-medium hover:underline">
                      +91 98765 43210
                    </a>
                    <div className="text-stone-soft text-sm">
                      <a href="tel:+919876543211" className="text-amber-600 text-sm font-medium hover:underline">
                        +91 98765 43211
                      </a>
                    </div>
                  </div>
                </div>
              </div>
              {/* Email */}
              <div className="p-6 rounded-2xl bg-white border border-stone-soft shadow-sm">
                <div className="flex items-start gap-3 mb-3">
                  <Mail className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-semibold text-stone-900 uppercase tracking-wider">Email</div>
                    <a href="mailto:hello@bhojanqr.example" className="text-amber-600 text-sm font-medium hover:underline">
                      hello@bhojanqr.example
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Current Table card (same height as left side) */}
          <div className="flex flex-col h-full">
            <div className="p-8 rounded-2xl bg-maroon text-white shadow-lg shadow-maroon/40 flex-1 flex flex-col justify-between">
              <div>
                <div className="text-gold/200 text-xs font-bold uppercase tracking-wider mb-2">
                  Current Table
                </div>
                <div className="text-3xl sm:text-4xl font-serif font-bold text-white mb-3">
                  Table {activeTable}
                </div>
                <p className="text-gold/200 text-sm leading-relaxed">
                  Scan your table QR code to browse the menu and place your order directly from your seat.
                </p>
              </div>
              <button
                onClick={() => onOpenTableModal()}
                className="mt-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 text-maroon/100 font-semibold text-sm hover:bg-stone-800 transition-colors"
              >
                Change Table
              </button>
            </div>
          </div>
        </div>

          {/* Below: Google Map link */}
        <section className="mt-12 sm:mt-16 lg:mt-20 border-t border-stone-soft pt-12 sm:pt-16 lg:pt-20">
          <div className="text-center mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-stone-900 mb-3">
              Find Us
            </h2>
            <p className="text-stone-soft text-sm sm:text-base">
              Visit us at 42 Heritage Boulevard, Indiranagar, Bengaluru.
            </p>
          </div>
          <div className="rounded-2xl border border-stone-soft overflow-hidden shadow-lg aspect-[16/9] bg-stone-100 flex items-center justify-center">
            <a
              href={mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center h-full text-stone-soft hover:text-amber-600 transition-colors"
            >
              <MapPin className="w-8 h-8 text-amber-600 mb-2" />
              <span className="text-sm font-medium">Open in Google Maps</span>
              <span className="text-xs text-stone-400 mt-1">
                42 Heritage Boulevard, Indiranagar, Bengaluru
              </span>
            </a>
          </div>
        </section>
      </div>

      {/* Black footer */}
      <footer className="bg-stone-900 text-stone-200 py-8 sm:py-12 border-t border-stone-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-600 text-white flex items-center justify-center font-bold">
              भ
            </div>
            <span className="font-bold font-serif text-lg text-white">Bhojan<span className="text-amber-400 font-sans font-extrabold">QR</span></span>
          </div>
          <p className="text-sm text-stone-400">
            Authentic Indian dining · Table QR ordering · Bengaluru, India
          </p>
        </div>
      </footer>
    </div>
  );
};