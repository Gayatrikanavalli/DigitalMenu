import { MenuItem } from '../types';

const A = (f: string) => `/src/assets/images/${f}`;

type Rule = { keywords: string[]; image: string; exclude?: string[] };

const RULES: Rule[] = [
  { keywords: ['hyderabadi mutton', 'mutton dum biryani', 'mutton biryani'], image: A('bhojan_commons_keema_biryani.jpg') },
  { keywords: ['keema biryani', 'mutton keema'], image: A('bhojan_commons_keema_biryani.jpg') },
  { keywords: ['prawn biryani', 'malabar prawn'], image: A('bhojan_commons_prawn_biryani.jpg') },
  { keywords: ['egg biryani', 'dum egg'], image: A('bhojan_commons_dum_egg_biryani.jpg') },
  { keywords: ['mushroom biryani', 'dhingri'], image: A('bhojan_commons_mushroom_biryani.jpg') },
  { keywords: ['paneer dum biryani', 'shahi paneer dum biryani'], image: A('bhojan_commons_mushroom_biryani.jpg') },
  { keywords: ['veg biryani', 'vegetable dum biryani', 'tarkari'], image: A('bhojan_veg_biryani.jpg') },
  { keywords: ['chicken tikka biryani', 'murgh chicken tikka biryani'], image: A('bhojan_commons_chicken_tikka.jpg') },
  { keywords: ['chicken dum biryani', 'nizami chicken', 'chicken biryani'], image: A('bhojan_dum_biryani_1792839056384.jpg') },
  { keywords: ['family pack biryani', 'royal bhojan feast', 'family biryani'], image: A('bhojan_hero_spread_1792839055418.jpg') },
  { keywords: ['biryani'], image: A('bhojan_dum_biryani_1792839056384.jpg') },

  { keywords: ['paneer tikka pizza'], image: A('paneer_tikka_pizza.jpg') },
  { keywords: ['paneer tikka'], image: A('bhojan_paneer_tikka_1792839057209.jpg') },
  { keywords: ['chicken tikka', 'murgh tikka'], image: A('bhojan_commons_chicken_tikka.jpg') },
  { keywords: ['tandoori murgh', 'tandoori chicken'], image: A('bhojan_commons_chicken_tikka.jpg') },
  { keywords: ['chicken 65', 'andhra chicken'], image: A('bhojan_commons_chicken_65.jpg') },
  { keywords: ['seekh kebab', 'veg seekh'], image: A('bhojan_commons_veg_seekh_kebab.jpg') },
  { keywords: ['hara bhara'], image: A('bhojan_commons_hara_bhara_kebab.jpg') },
  { keywords: ['fish tikka'], image: A('bhojan_commons_fish_tikka.jpg') },
  { keywords: ['tandoori mushroom'], image: A('bhojan_commons_tandoori_mushroom.jpg') },

  { keywords: ['butter chicken'], image: A('bhojan_butter_chicken.jpg') },
  { keywords: ['dal makhani'], image: A('bhojan_dal_makhani.jpg') },
  { keywords: ['palak paneer', 'lehsooni palak'], image: A('bhojan_commons_palak_paneer.jpg') },
  { keywords: ['pindi chole', 'chole'], image: A('bhojan_commons_pindi_chole.jpg') },
  { keywords: ['goan fish', 'fish curry'], image: A('bhojan_commons_goan_fish_curry.jpg') },
  { keywords: ['mixed vegetable', 'subz diwani', 'vegetable curry'], image: A('bhojan_commons_mixed_vegetable_curry.jpg') },
  { keywords: ['paneer butter masala', 'shahi paneer', 'kadhai paneer'], image: A('bhojan_commons_palak_paneer.jpg') },

  { keywords: ['garlic naan'], image: A('bhojan_garlic_naan.jpg') },
  { keywords: ['tandoori roti', 'roti'], image: A('bhojan_commons_tandoori_roti.jpg') },
  { keywords: ['laccha paratha', 'paratha'], image: A('bhojan_commons_lachha_paratha.jpg') },
  { keywords: ['kulcha', 'amritsari kulcha'], image: A('bhojan_commons_amritsari_kulcha.jpg') },
  { keywords: ['naan basket', 'assorted bread', 'roti basket'], image: A('bhojan_commons_assorted_breads.jpg') },
  { keywords: ['naan'], image: A('bhojan_garlic_naan.jpg') },
  { keywords: ['jeera rice', 'rice'], exclude: ['biryani', 'fried rice'], image: A('bhojan_commons_assorted_breads.jpg') },

  { keywords: ['gulab jamun'], image: A('bhojan_gulab_jamun_1792839057318.jpg') },
  { keywords: ['rasmalai'], image: A('bhojan_commons_rasmalai.jpg') },
  { keywords: ['jalebi'], image: A('bhojan_commons_jalebi.jpg') },
  { keywords: ['gajar halwa', 'gajar ka halwa'], image: A('bhojan_commons_gajar_halwa.jpg') },
  { keywords: ['matka kulfi', 'kulfi'], image: A('bhojan_commons_matka_kulfi.jpg') },
  { keywords: ['shahi tukda'], image: A('bhojan_commons_shahi_tukda.jpg') },
  { keywords: ['rabri'], image: A('bhojan_commons_homemade_rabri.jpg') },

  { keywords: ['mango lassi'], image: A('bhojan_commons_mango_lassi.jpg') },
  { keywords: ['sweet lassi', 'malai lassi', 'lassi'], image: A('bhojan_commons_sweet_lassi.jpg') },
  { keywords: ['masala chai', 'chai'], image: A('bhojan_commons_masala_chai.jpg') },
  { keywords: ['buttermilk', 'chaas'], image: A('bhojan_commons_masala_buttermilk.jpg') },
  { keywords: ['badam milk'], image: A('bhojan_commons_badam_milk.jpg') },
  { keywords: ['lime soda', 'mint lime', 'soda'], image: A('bhojan_commons_sweet_lassi.jpg') },

  { keywords: ['masala dosa'], image: A('masala_dosa.jpg') },
  { keywords: ['ghee roast dosa', 'ghee dosa'], image: A('ghee_roast_dosa.jpg') },
  { keywords: ['onion dosa'], image: A('onion_dosa.jpg') },
  { keywords: ['cheese dosa'], image: A('masala_dosa_dosa.jpg') },
  { keywords: ['dosa'], image: A('masala_dosa.jpg') },
  { keywords: ['rava idli'], image: A('rava_idli.jpg') },
  { keywords: ['thatte idli'], image: A('thatte_idli.jpg') },
  { keywords: ['idli'], image: A('rava_idli.jpg') },
  { keywords: ['uttapam'], image: A('uttapam.jpg') },
  { keywords: ['set dosa'], image: A('set_dosa.jpg') },

  { keywords: ['schezwan fried rice', 'schezwan rice'], image: A('schezwan_fried_rice.jpg') },
  { keywords: ['chicken fried rice'], image: A('chicken_fried_rice.jpg') },
  { keywords: ['fried rice'], image: A('schezwan_fried_rice.jpg') },
  { keywords: ['chilli paneer'], image: A('chilli_paneer.jpg') },

  { keywords: ['cheese burger'], image: A('cheese_burger.jpg') },
  { keywords: ['chicken burger', 'crispy chicken burger'], image: A('crispy_chicken_burger.jpg') },
  { keywords: ['paneer burger'], image: A('paneer_burger.jpg') },
  { keywords: ['veg burger', 'classic veg burger'], image: A('classic_veg_burger.jpg') },
  { keywords: ['burger'], image: A('classic_veg_burger.jpg') },

  { keywords: ['garden fresh salad', 'garden salad'], image: A('garden_fresh_salad.jpg') },
  { keywords: ['vegetable salad', 'fresh vegetable salad'], image: A('fresh_vegetable_salad.jpg') },
  { keywords: ['salad'], image: A('fresh_vegetable_salad.jpg') },

  { keywords: ['alfredo pasta', 'alfredo'], image: A('alfredo_pasta.jpg') },
  { keywords: ['pink sauce pasta', 'pink sauce'], image: A('pink_sauce_pasta.jpg') },
  { keywords: ['white sauce pasta', 'white sauce'], image: A('white_sauce_pasta.jpg') },
  { keywords: ['red sauce pasta', 'red sauce', 'arrabbiata'], image: A('red_sauce_pasta.jpg') },
  { keywords: ['pasta'], image: A('red_sauce_pasta.jpg') },

  { keywords: ['butterscotch ice cream', 'butterscotch'], image: A('butterscotch_ice_cream.jpg') },
  { keywords: ['chocolate ice cream', 'chocolate'], image: A('chocolate_ice_cream.jpg') },
  { keywords: ['mango ice cream', 'mango'], exclude: ['lassi'], image: A('mango_ice_cream.jpg') },
  { keywords: ['vanilla ice cream', 'vanilla'], image: A('vanilla_ice_cream.jpg') },
  { keywords: ['ice cream'], image: A('vanilla_ice_cream.jpg') },

  { keywords: ['paneer tikka pizza'], image: A('paneer_tikka_pizza.jpg') },
  { keywords: ['farmhouse pizza', 'farmhouse'], image: A('farmhouse_pizza.jpg') },
  { keywords: ['veggie delight pizza', 'veggie pizza', 'veggie delight'], image: A('veggie_delight_pizza.jpg') },
  { keywords: ['pizza'], image: A('veggie_delight_pizza.jpg') },
];

const CATEGORY_FALLBACKS: Record<string, string> = {
  biryani: A('bhojan_dum_biryani_1792839056384.jpg'),
  starters: A('bhojan_paneer_tikka_1792839057209.jpg'),
  curries: A('bhojan_butter_chicken.jpg'),
  breads: A('bhojan_garlic_naan.jpg'),
  desserts: A('bhojan_gulab_jamun_1792839057318.jpg'),
  beverages: A('bhojan_commons_sweet_lassi.jpg'),
  'south-indian': A('masala_dosa.jpg'),
  chinese: A('schezwan_fried_rice.jpg'),
  burgers: A('classic_veg_burger.jpg'),
  dosa: A('masala_dosa.jpg'),
  idli: A('rava_idli.jpg'),
  salads: A('fresh_vegetable_salad.jpg'),
  pasta: A('red_sauce_pasta.jpg'),
  'ice-cream': A('vanilla_ice_cream.jpg'),
  pizza: A('veggie_delight_pizza.jpg'),
  eggs: A('bhojan_dum_biryani_1792839056384.jpg'),
};

function normalize(s?: string): string {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function isBrokenOrLocalhost(url?: string): boolean {
  if (!url) return true;
  const u = url.trim();
  if (!u) return true;
  return /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//i.test(u);
}

export function resolveDishImage(item: Pick<MenuItem, 'name' | 'category' | 'slug' | 'image'> & { image_url?: string }): string {
  const raw = String(item.image || item.image_url || '').trim();
  if (raw && !isBrokenOrLocalhost(raw)) {
    if (/^https?:\/\//i.test(raw) || raw.startsWith('/') || raw.startsWith('data:') || raw.startsWith('blob:')) {
      return raw;
    }
  }

  const hay = `${normalize(item.name)} ${normalize(item.slug)}`;
  for (const rule of RULES) {
    if (rule.exclude && rule.exclude.some((ex) => hay.includes(normalize(ex)))) continue;
    if (rule.keywords.some((kw) => hay.includes(normalize(kw)))) return rule.image;
  }

  const cat = String(item.category || '').toLowerCase();
  return CATEGORY_FALLBACKS[cat] || A('bhojan_hero_spread_1792839055418.jpg');
}
