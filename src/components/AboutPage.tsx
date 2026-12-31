import React from 'react';
import { motion } from 'framer-motion';
import { QrCode, ArrowRight, UtensilsCrossed, Sparkles, Heart } from 'lucide-react';

interface AboutPageProps {
  onNavigate: (view: string) => void;
}

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
};

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="min-h-screen bg-amber-50 text-stone-900 flex flex-col">
      {/* Wide hero with food photo and title on it */}
      <section className="relative overflow-hidden h-[500px] sm:h-[600px] md:h-[650px]">
        <div
          className="absolute inset-0 w-full h-full"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1563379928399-35962889664e?auto=format&fit=crop&w=1920&q=80')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundColor: '#f5f5f0',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-stone-900/30 via-stone-900/10 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full z-10 flex items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-600 text-white text-xs font-bold uppercase tracking-wider mb-3 block">
              About BhojanQR
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-serif text-white leading-tight mb-6">
              Our Royal Heritage<br />
              <span className="text-amber-400">of Dum Cooking</span>
            </h1>
            <p className="text-stone-200 text-base sm:text-lg leading-relaxed max-w-lg">
              Authentic Indian dining where aged Basmati rice, freshly ground whole spices, and succulent
              meats are sealed in a handi and simmered over low charcoal embers for hours.
            </p>
            <button
              onClick={() => onNavigate('/')}
              className="mt-8 inline-flex items-center gap-2 px-7 py-3 bg-white text-stone-900 font-bold rounded-xl shadow-lg hover:bg-amber-50 transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              Back to Home
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 3 story/philosophy cards in a row */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-stone-900 mb-3">
            Our Story
          </h2>
          <p className="text-stone-soft text-sm sm:text-base max-w-lg mx-auto">
            BhojanQR celebrates the royal heritage of slow dum cooking — where every dish carries the
            legacy of royal Mughlai kitchens and coastal Indian traditions, brought to your table with care.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              icon: <UtensilsCrossed className="w-6 h-6" />,
              title: 'Traditional Recipes',
              desc: 'Handed down through generations of royal kitchens.',
            },
            {
              icon: <Sparkles className="w-6 h-6" />,
              title: 'Fresh Ingredients',
              desc: 'Locally sourced and prepared daily in our kitchen.',
            },
            {
              icon: <Heart className="w-6 h-6" />,
              title: 'Authentic Flavors',
              desc: 'Slow-dum cooking for rich, deep taste in every bite.',
            },
          ].map((item, idx) => (
            <motion.div
              key={item.title}
              className="group relative p-6 rounded-2xl bg-white border border-stone-200 shadow-sm hover:shadow-lg transition-all"
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              style={{ transitionDelay: `${idx * 0.1}s` }}
            >
              <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 mb-4 group-hover:bg-amber-600 group-hover:text-white transition-colors">
                {item.icon}
              </div>
              <h3 className="text-lg font-bold font-serif text-stone-900 mb-2 group-hover:text-amber-600 transition-colors">
                {item.title}
              </h3>
              <p className="text-stone-soft text-sm leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 3 quality cards with icons */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white border-t border-stone-soft">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-stone-900 mb-3">
              Quality Promise
            </h2>
            <p className="text-stone-soft text-sm sm:text-base max-w-lg mx-auto">
              Every plate at BhojanQR is made with the same care and quality that royal kitchens demanded.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                icon: '🥘',
                title: 'Dedicated Veg Kitchen',
                desc: 'Separate kitchen for vegetarian dishes.',
              },
              {
                icon: '🐑',
                title: '100% Halal Meats',
                desc: 'All meat is halal certified.',
              },
              {
                icon: '🧈',
                title: 'Pure Ghee Cooking',
                desc: 'Authentic flavor with pure ghee.',
              },
            ].map((item, idx) => (
              <motion.div
                key={item.title}
                className="group relative p-6 rounded-2xl bg-stone-50 border border-stone-100 hover:border-amber-200 transition-all"
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                style={{ transitionDelay: `${idx * 0.1}s` }}
              >
                <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center text-stone-900 font-bold text-xl group-hover:bg-amber-600 group-hover:text-white transition-colors">
                  {item.icon}
                </div>
                <h3 className="text-lg font-bold font-serif text-stone-900 mb-2 group-hover:text-amber-600 transition-colors">
                  {item.title}
                </h3>
                <p className="text-stone-soft text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Scan, Order, Enjoy - 3 numbered steps */}
      <section className="py-12 sm:py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold font-serif text-stone-900 mb-3">
              Scan, Order, Enjoy
            </h2>
            <p className="text-stone-soft text-sm sm:text-base max-w-lg mx-auto">
              Use your table QR code to browse our menu, add items to your cart, and place your order
              directly from your seat. No registration required.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-xl mx-auto">
            {[
              { number: '01', title: 'Scan', desc: 'Open your camera and scan the table QR code.' },
              { number: '02', title: 'Order', desc: 'Browse the menu and add items to your cart.' },
              { number: '03', title: 'Enjoy', desc: 'Your food is served right at your table.' },
            ].map((step, idx) => (
              <motion.div
                key={step.number}
                className="flex items-start gap-4 p-6 rounded-2xl bg-white border border-stone-200 shadow-sm hover:shadow-lg transition-all"
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                style={{ transitionDelay: `${idx * 0.1}s` }}
              >
                <div className="w-10 h-10 rounded-full bg-amber-600 text-white flex items-center justify-center font-bold text-lg shrink-0">
                  {step.number}
                </div>
              <div>
                <h3 className="text-lg font-bold font-serif text-stone-900 mb-1">{step.title}</h3>
                <p className="text-stone-soft text-sm leading-relaxed">{step.desc}</p>
              </div>
            </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};