// Two kinds of entry, both placeholders until supplier data replaces them:
//  · real() — actual products. Names, sizes and headline ingredients come from web
//    listings; prices are approximate (from online shops or the owner’s LurnLurn sample
//    project), not Cambodian shelf prices, except makeup (see makeup() below). Verify everything with the brand or a distributor before selling.
//  · product() alone — fictional samples (none at the moment).
//  Every product must have a photo in src/assets/products/ named after its id.

import { withShelf } from './shelves.js';

export const USAGE = {
  cleanser: { en: 'Massage a small amount onto damp skin for about 30 seconds, then rinse with lukewarm water and pat dry.', km: 'ម៉ាស្សាបរិមាណតិចលើស្បែកសើមប្រហែល ៣០ វិនាទី រួចលាងជាមួយទឹកក្ដៅឧណ្ហៗ ហើយជូតថ្នមៗ។' },
  toner: { en: 'After cleansing, press a few drops into the skin with your hands.', km: 'ក្រោយលាងមុខ យកពីរបីដំណក់ទះថ្នមៗលើស្បែកដោយដៃ។' },
  serum: { en: 'Apply 2–3 drops to clean skin before moisturizer. Start every other day if it is new to you.', km: 'លាប ២–៣ ដំណក់លើស្បែកស្អាត មុនក្រែមផ្ដល់សំណើម។ បើទើបប្រើ សូមចាប់ផ្ដើមរៀងរាល់ពីរថ្ងៃម្ដង។' },
  moisturizer: { en: 'Smooth a thin, even layer over face and neck after cleansing.', km: 'លាបស្រទាប់ស្ដើងស្មើៗលើមុខ និងក ក្រោយពេលលាងមុខ។' },
  eye: { en: 'Place one patch under each eye on clean skin, leave for the time stated on the pack, then remove.', km: 'បិទមួយសន្លឹកក្រោមភ្នែកនីមួយៗលើស្បែកស្អាត ទុកតាមពេលដែលសរសេរលើកញ្ចប់ រួចដកចេញ។' },
  patch: { en: 'Stick one patch on a clean, dry spot and replace it when it turns white or as the pack directs.', km: 'បិទមួយសន្លឹកលើមុនដែលស្អាត និងស្ងួត ហើយប្ដូរនៅពេលវាប្រែពណ៌ស ឬតាមការណែនាំលើកញ្ចប់។' },
  makeup: { en: 'Apply a small amount and blend. Follow the instructions on the packaging.', km: 'លាបបរិមាណតិច រួចលាបសាចឲ្យស្មើ។ សូមធ្វើតាមការណែនាំលើកញ្ចប់។' },
  sunscreen: { en: 'Last step every morning. Use about two finger-lengths for face and neck, and reapply every two hours outdoors.', km: 'ជាជំហានចុងក្រោយរាល់ព្រឹក។ ប្រើប្រហែលពីរប្រវែងម្រាមដៃសម្រាប់មុខ និងក ហើយលាបម្ដងទៀតរៀងរាល់ពីរម៉ោងពេលនៅក្រៅ។' },
};

const OIL_CLEANSER = {
  en: 'Evening, as the first cleanse. Massage onto dry skin, add a little water until it turns milky, then rinse. Follow with a gentle cleanser if you like.',
  km: 'ប្រើពេលល្ងាច ជាជំហានលាងដំបូង។ ម៉ាស្សាលើស្បែកស្ងួត បន្ថែមទឹកបន្តិចរហូតប្រែជាពណ៌ទឹកដោះគោ រួចលាងចេញ។ អាចលាងបន្តដោយផលិតផលលាងមុខថ្នម។',
};

export const SLOTS = {
  cleanser: ['am', 'pm'],
  toner: ['am', 'pm'],
  serum: ['am', 'pm'],
  moisturizer: ['am', 'pm'],
  sunscreen: ['am'],
  eye: ['am', 'pm'],
  patch: ['pm'],
  makeup: [], // not a skincare step
};

function product(p) {
  return {
    sensitivities: [],
    tags: [],
    slots: SLOTS[p.category],
    usage: USAGE[p.category],
    verified: false, // set true only after authenticity is checked with the supplier
    reviews: [], // only real, purchase-linked reviews belong here
    ...p,
  };
}

/** An actual product. Unchecked unless we have a reason to say otherwise. */
function real({ name, nameKm = name, ...p }) {
  return product({ sensitivities: ['unchecked'], ...p, real: true, name: { en: name, km: nameKm } });
}

/** The empty product behind one added in the dashboard. Everything it shows is typed there (see applyChange). */
export const addedProduct = (id) => ({
  ...real({
    id, brand: '', category: 'serum', price: 0, name: '', description: { en: '', km: '' }, size: null,
    concerns: [], skinTypes: [], ingredients: [], art: { shape: 'tube', tone: 'cream' }, added: true,
  }),
  shelves: [],
});

/** Makeup makes no skin claims: no concerns, skin types or ingredients. Price is from the brand's own site. */
function makeup({ name, nameKm = name, shade, ...p }) {
  const withShade = (s) => (shade ? `${s}\u00a0· ${shade}` : s); // the dot stays with the name when the line wraps
  return real({ category: 'makeup', concerns: [], skinTypes: [], ingredients: [], brandPrice: true, ...p, name: withShade(name), nameKm: withShade(nameKm) });
}

const LIST = [
  // ── South Korea ─────────────────────────────────────────
  real({
    id: 'boj-relief-sun', brand: 'boj', category: 'sunscreen', price: 18, size: 50,
    name: 'Relief Sun: Rice + Probiotics SPF50+', short: 'Relief Sun SPF 50+',
    description: { en: 'A light, creamy SPF50+ PA++++ sunscreen with rice extract. Retailers sell it as fragrance-free.', km: 'ឡេការពារកម្ដៅថ្ងៃ SPF50+ PA++++ ស្រាល មានសារធាតុចម្រាញ់ពីអង្ករ។ ហាងលក់បញ្ជាក់ថាគ្មានក្លិនក្រអូប។' },
    concerns: ['sun', 'dryness', 'sensitive'], skinTypes: ['oily', 'dry', 'combination', 'normal', 'sensitive'], ingredients: ['rice', 'uvfilters'],
    sensitivities: [], tags: ['fragranceFree', 'lightweight', 'beginner'],
    art: { shape: 'tube', tone: 'cream' },
  }),
  real({
    id: 'boj-green-plum', brand: 'boj', category: 'cleanser', price: 13, size: 100,
    name: 'Green Plum Refreshing Cleanser', short: 'Green Plum Cleanser',
    description: { en: 'A gentle daily cleanser with plum water and mung bean. The brand’s ingredient list shows no added fragrance.', km: 'ផលិតផលលាងមុខថ្នមប្រចាំថ្ងៃ មានទឹកផ្លែព្រូន និងសណ្ដែកបាយ។ បញ្ជីគ្រឿងផ្សំរបស់ម៉ាកមិនបង្ហាញក្លិនក្រអូបបន្ថែមទេ។' },
    concerns: ['oily', 'sensitive', 'acne'], skinTypes: ['oily', 'dry', 'combination', 'normal', 'sensitive'], ingredients: ['plum', 'glycerin'],
    sensitivities: [], tags: ['fragranceFree', 'lightweight', 'beginner'],
    art: { shape: 'tube', tone: 'sage' },
  }),
  real({
    id: 'boj-glow-serum', brand: 'boj', category: 'serum', price: 15.3, size: 30,
    name: 'Glow Serum: Propolis + Niacinamide', short: 'Glow Serum',
    description: { en: 'A propolis and niacinamide serum. It also has a small amount of betaine salicylate, a mild BHA relative.', km: 'សេរ៉ូមមានប្រូប៉ូលីស និង niacinamide។ វាក៏មាន betaine salicylate បន្តិច ដែលជាសារធាតុស្រដៀង BHA កម្រិតស្រាល។' },
    concerns: ['dryness', 'oily', 'darkspots'], skinTypes: ['oily', 'dry', 'combination', 'normal'], ingredients: ['propolis', 'niacinamide'],
    tags: ['fragranceFree'],
    art: { shape: 'dropper', tone: 'amber' },
  }),
  real({
    id: 'boj-dynasty-cream', brand: 'boj', category: 'moisturizer', price: 24, size: 50,
    name: 'Dynasty Cream', short: 'Dynasty Cream',
    description: { en: 'A rich cream with rice bran water, ginseng, squalane and niacinamide. Older versions may contain fragrance, so check the pack.', km: 'ក្រែមសម្បូរសំណើម មានទឹកកន្ទក់អង្ករ យិនស៊ិន ស្គ្វាឡែន និង niacinamide។ ប្រភេទចាស់អាចមានក្លិនក្រអូប សូមពិនិត្យលើកញ្ចប់។' },
    concerns: ['dryness'], skinTypes: ['dry', 'normal', 'combination'], ingredients: ['rice', 'ginseng', 'squalane', 'niacinamide'],
    tags: ['fragranceFree'],
    art: { shape: 'jar', tone: 'sand' },
  }),
  real({
    id: 'skin1004-ampoule', brand: 'skin1004', category: 'serum', price: 19, size: 55,
    name: 'Madagascar Centella Ampoule', short: 'Centella Ampoule',
    description: { en: 'A simple, watery ampoule built around centella from Madagascar.', km: 'សេរ៉ូមសាមញ្ញ រាវស្រាល មានស្លឹកត្រចៀកក្រាញ់ពីម៉ាដាហ្គាស្ការ។' },
    concerns: ['sensitive', 'dryness', 'acne'], skinTypes: ['oily', 'dry', 'combination', 'normal', 'sensitive'], ingredients: ['centella'],
    tags: ['lightweight'],
    art: { shape: 'dropper', tone: 'amber' },
  }),
  real({
    id: 'skin1004-sun-serum', brand: 'skin1004', category: 'sunscreen', price: 17.1, size: 50,
    name: 'Hyalu-Cica Water-Fit Sun Serum UV SPF50', short: 'Water-Fit Sun Serum SPF 50',
    description: { en: 'A light sunscreen with a serum feel, hyaluronic acid and centella. Listings describe it as fragrance-free.', km: 'ឡេការពារកម្ដៅថ្ងៃស្រាលដូចសេរ៉ូម មានអាស៊ីតហ៊ីយ៉ាលូរ៉ូនិក និងស្លឹកត្រចៀកក្រាញ់។ បញ្ជីលក់បញ្ជាក់ថាគ្មានក្លិនក្រអូប។' },
    concerns: ['sun', 'dryness', 'oily'], skinTypes: ['oily', 'dry', 'combination', 'normal', 'sensitive'], ingredients: ['centella', 'hyaluronic', 'uvfilters'],
    sensitivities: [], tags: ['fragranceFree', 'lightweight', 'beginner'],
    art: { shape: 'tube', tone: 'mist' },
  }),
  real({
    id: 'skin1004-cleansing-oil', brand: 'skin1004', category: 'cleanser', price: 18.9, size: 200, slots: ['pm'],
    name: 'Madagascar Centella Light Cleansing Oil', short: 'Light Cleansing Oil',
    description: { en: 'A light oil that removes sunscreen and makeup. Listings show scented plant oils, such as bergamot or rose.', km: 'ប្រេងលាងមុខស្រាល ជួយលាងឡេការពារថ្ងៃ និងគ្រឿងសម្អាង។ បញ្ជីគ្រឿងផ្សំមានប្រេងរុក្ខជាតិក្រអូប ដូចជា bergamot ឬកុលាប។' },
    concerns: ['dryness', 'oily'], skinTypes: ['oily', 'dry', 'combination', 'normal'], ingredients: ['centella'],
    sensitivities: ['essentialOil', 'unchecked'],
    usage: OIL_CLEANSER,
    art: { shape: 'pump', tone: 'amber' },
  }),
  real({
    id: 'skin1004-ampoule-foam', brand: 'skin1004', category: 'cleanser', price: 14, size: 125,
    name: 'Madagascar Centella Ampoule Foam', short: 'Centella Ampoule Foam',
    description: { en: 'A creamy foam cleanser with centella.', km: 'ហ្វូមលាងមុខម៉ត់ មានស្លឹកត្រចៀកក្រាញ់។' },
    concerns: ['oily', 'acne'], skinTypes: ['oily', 'combination', 'normal'], ingredients: ['centella'],
    art: { shape: 'tube', tone: 'amber' },
  }),
  real({
    id: 'anua-heartleaf-toner', brand: 'anua', category: 'toner', price: 21, size: 250,
    name: 'Heartleaf 77 Soothing Toner', short: 'Heartleaf 77 Toner',
    description: { en: 'A watery toner made mostly from heartleaf extract, with glycerin and panthenol.', km: 'ថូនឺរាវស្រាល ភាគច្រើនជាសារធាតុចម្រាញ់ពីហាតលីហ្វ មានគ្លីសេរីន និងប៉ានធេណុល។' },
    concerns: ['sensitive', 'oily', 'acne'], skinTypes: ['oily', 'dry', 'combination', 'normal', 'sensitive'], ingredients: ['heartleaf', 'glycerin', 'panthenol'],
    tags: ['lightweight', 'beginner'],
    art: { shape: 'bottle', tone: 'mist' },
  }),
  real({
    id: 'anua-niacinamide-txa', brand: 'anua', category: 'serum', price: 28, size: 30,
    name: 'Niacinamide 10 + TXA 4 Serum', short: 'Niacinamide 10 + TXA 4',
    description: { en: 'A serum with 10% niacinamide and 4% tranexamic acid for uneven-looking tone. Start slowly.', km: 'សេរ៉ូមមាន niacinamide ១០% និងអាស៊ីតត្រានិចសាមិក ៤% សម្រាប់ពណ៌ស្បែកមិនស្មើ។ សូមចាប់ផ្ដើមយឺតៗ។' },
    concerns: ['darkspots', 'oily'], skinTypes: ['oily', 'combination', 'normal', 'dry'], ingredients: ['niacinamide', 'tranexamic'],
    art: { shape: 'dropper', tone: 'clay' },
  }),
  real({
    id: 'anua-cleansing-oil', brand: 'anua', category: 'cleanser', price: 22, size: 200, slots: ['pm'],
    name: 'Heartleaf Pore Control Cleansing Oil', short: 'Heartleaf Cleansing Oil',
    description: { en: 'An oil cleanser for sunscreen, makeup and excess oil. The ingredient list includes fragrance.', km: 'ប្រេងលាងមុខ សម្រាប់លាងឡេការពារថ្ងៃ គ្រឿងសម្អាង និងខ្លាញ់លើស។ បញ្ជីគ្រឿងផ្សំមានក្លិនក្រអូប។' },
    concerns: ['oily'], skinTypes: ['oily', 'dry', 'combination', 'normal'], ingredients: ['heartleaf'],
    sensitivities: ['fragrance', 'unchecked'],
    usage: OIL_CLEANSER,
    art: { shape: 'pump', tone: 'sage' },
  }),
  real({
    id: 'anua-pore-foam', brand: 'anua', category: 'cleanser', price: 20, size: 150,
    name: 'Heartleaf Quercetinol Pore Deep Cleansing Foam', short: 'Heartleaf Pore Foam',
    description: { en: 'A foam cleanser with heartleaf and BHA. Listings show added fragrance.', km: 'ហ្វូមលាងមុខ មានហាតលីហ្វ និង BHA។ បញ្ជីគ្រឿងផ្សំមានក្លិនក្រអូប។' },
    concerns: ['oily', 'acne'], skinTypes: ['oily', 'combination', 'normal'], ingredients: ['heartleaf', 'salicylic'],
    sensitivities: ['exfoliatingAcid', 'fragrance', 'unchecked'],
    art: { shape: 'tube', tone: 'sage' },
  }),
  real({
    id: 'roundlab-dokdo-cleanser', brand: 'roundlab', category: 'cleanser', price: 13.6, size: 150,
    name: '1025 Dokdo Cleanser', short: '1025 Dokdo Cleanser',
    description: { en: 'A mildly acidic, creamy foam cleanser for every day.', km: 'ហ្វូមលាងមុខម៉ត់ មានអាស៊ីតស្រាល សម្រាប់ប្រើរាល់ថ្ងៃ។' },
    concerns: ['dryness', 'oily'], skinTypes: ['oily', 'dry', 'combination', 'normal'], ingredients: ['seawater'],
    tags: ['beginner'],
    art: { shape: 'tube', tone: 'mist' },
  }),
  real({
    id: 'roundlab-dokdo-lotion', brand: 'roundlab', category: 'moisturizer', price: 17.6, size: 200,
    name: '1025 Dokdo Lotion', short: '1025 Dokdo Lotion',
    description: { en: 'A light, non-sticky lotion with hyaluronic acid and squalane. One retailer lists it as fragrance-free.', km: 'ឡេស្រាល មិនស្អិត មានអាស៊ីតហ៊ីយ៉ាលូរ៉ូនិក និងស្គ្វាឡែន។ ហាងលក់មួយបញ្ជាក់ថាគ្មានក្លិនក្រអូប។' },
    concerns: ['dryness', 'oily'], skinTypes: ['oily', 'dry', 'combination', 'normal'], ingredients: ['seawater', 'hyaluronic', 'squalane'],
    tags: ['fragranceFree', 'lightweight', 'beginner'],
    art: { shape: 'bottle', tone: 'mist' },
  }),
  real({
    id: 'roundlab-birch-cream', brand: 'roundlab', category: 'moisturizer', price: 26, size: 80,
    name: 'Birch Juice Moisturizing Cream', short: 'Birch Juice Cream',
    description: { en: 'A silky cream with birch sap and hyaluronic acid. One ingredient site flags fragrance, so check the pack.', km: 'ក្រែមម៉ត់រលោង មានទឹកដើមបឺច និងអាស៊ីតហ៊ីយ៉ាលូរ៉ូនិក។ គេហទំព័រគ្រឿងផ្សំមួយបង្ហាញថាមានក្លិនក្រអូប សូមពិនិត្យលើកញ្ចប់។' },
    concerns: ['dryness'], skinTypes: ['dry', 'normal', 'combination'], ingredients: ['birch', 'hyaluronic', 'panthenol'],
    sensitivities: ['fragrance', 'unchecked'],
    art: { shape: 'jar', tone: 'mist' },
  }),
  real({
    id: 'cosrx-lowph-cleanser', brand: 'cosrx', category: 'cleanser', price: 14, size: 150,
    name: 'Low pH Good Morning Gel Cleanser', short: 'Good Morning Gel',
    description: { en: 'A mildly acidic gel cleanser, listed by retailers with BHA and tea tree oil.', km: 'ជែលលាងមុខមានអាស៊ីតស្រាល ហាងលក់បញ្ជាក់ថាមាន BHA និងប្រេង tea tree។' },
    concerns: ['oily', 'acne'], skinTypes: ['oily', 'combination', 'normal'], ingredients: ['salicylic', 'teatree'],
    sensitivities: ['exfoliatingAcid', 'essentialOil', 'unchecked'], tags: ['lightweight'],
    art: { shape: 'tube', tone: 'cream' },
  }),
  real({
    id: 'cosrx-snail-gel-cleanser', brand: 'cosrx', category: 'cleanser', price: 15, size: 150,
    name: 'Advanced Snail Mucin Gel Cleanser', short: 'Snail Gel Cleanser',
    description: { en: 'A gel cleanser with snail secretion filtrate. At least one retailer lists added fragrance, so check the pack.', km: 'ជែលលាងមុខមានទឹករំអិលខ្យង។ ហាងលក់ខ្លះបញ្ជាក់ថាមានក្លិនក្រអូប សូមពិនិត្យលើកញ្ចប់។' },
    concerns: ['dryness'], skinTypes: ['dry', 'normal', 'combination', 'oily'], ingredients: ['snail', 'glycerin'],
    sensitivities: ['fragrance', 'unchecked'],
    art: { shape: 'tube', tone: 'cream' },
  }),
  real({
    id: 'cosrx-snail-essence', brand: 'cosrx', category: 'serum', price: 25, size: 100,
    name: 'Advanced Snail 96 Mucin Power Essence', short: 'Snail 96 Essence',
    description: { en: 'A hydrating essence that is mostly snail secretion filtrate.', km: 'អេសសិនផ្ដល់សំណើម ដែលភាគច្រើនជាទឹករំអិលខ្យង។' },
    concerns: ['dryness'], skinTypes: ['dry', 'normal', 'combination', 'oily'], ingredients: ['snail', 'hyaluronic', 'panthenol'], tags: ['lightweight'],
    art: { shape: 'pump', tone: 'mist' },
  }),
  real({
    id: 'cosrx-aha-bha-toner', brand: 'cosrx', category: 'toner', price: 20, size: 150,
    name: 'AHA/BHA Clarifying Treatment Toner', short: 'Clarifying Toner',
    description: { en: 'An exfoliating toner with AHA and BHA.', km: 'ថូនឺជួយផ្លាស់ប្ដូរកោសិកាស្បែក មាន AHA និង BHA។' },
    concerns: ['oily', 'acne'], skinTypes: ['oily', 'combination', 'normal'], ingredients: ['salicylic'],
    sensitivities: ['exfoliatingAcid', 'unchecked'], tags: ['lightweight'],
    art: { shape: 'bottle', tone: 'mist' },
  }),
  real({
    id: 'cosrx-centella-toner', brand: 'cosrx', category: 'toner', price: 18, size: 150,
    name: 'Centella Water Alcohol-Free Toner', short: 'Centella Toner',
    description: { en: 'An alcohol-free toner built around centella water.', km: 'ថូនឺគ្មានជាតិអាល់កុល មានទឹក centella។' },
    concerns: ['sensitive'], skinTypes: ['oily', 'dry', 'combination', 'normal', 'sensitive'], ingredients: ['centella'], tags: ['lightweight'],
    art: { shape: 'bottle', tone: 'sage' },
  }),
  real({
    id: 'cosrx-niacinamide-15', brand: 'cosrx', category: 'serum', price: 25, size: 20,
    name: 'The Niacinamide 15 Serum', short: 'Niacinamide 15',
    description: { en: 'A serum with a high level of niacinamide. Start slowly.', km: 'សេរ៉ូមមាន niacinamide កម្រិតខ្ពស់ សូមចាប់ផ្ដើមប្រើយឺតៗ។' },
    concerns: ['oily', 'acne'], skinTypes: ['oily', 'combination', 'normal'], ingredients: ['niacinamide', 'zinc'],
    art: { shape: 'dropper', tone: 'cream' },
  }),
  real({
    id: 'cosrx-ceramide-cream', brand: 'cosrx', category: 'moisturizer', price: 23, size: 80,
    name: 'The Ceramide Skin Barrier Moisturizer', short: 'Ceramide Cream',
    description: { en: 'A ceramide moisturizer that COSRX says has no added fragrance.', km: 'ក្រែមផ្ដល់សំណើមមានសេរ៉ាមីដ ដែល COSRX បញ្ជាក់ថាមិនបន្ថែមក្លិនក្រអូប។' },
    concerns: ['dryness', 'sensitive'], skinTypes: ['oily', 'dry', 'combination', 'normal', 'sensitive'], ingredients: ['ceramides', 'panthenol', 'hyaluronic'],
    sensitivities: [], tags: ['fragranceFree'],
    art: { shape: 'tube', tone: 'cream' },
  }),
  real({
    id: 'cosrx-aloe-sun', brand: 'cosrx', category: 'sunscreen', price: 18, size: 50,
    name: 'Aloe Soothing Sun Cream SPF50+', short: 'Aloe Sun Cream SPF 50+',
    description: { en: 'An SPF50+ PA+++ sun cream with aloe.', km: 'ក្រែមការពារកម្ដៅថ្ងៃ SPF50+ PA+++ មានប្រទាលកន្ទុយក្រពើ។' },
    concerns: ['sun'], skinTypes: ['oily', 'dry', 'combination', 'normal', 'sensitive'], ingredients: ['aloe', 'uvfilters'],
    art: { shape: 'tube', tone: 'sage' },
  }),
  real({
    id: 'cosrx-pimple-patch', brand: 'cosrx', category: 'patch', price: 6, size: 24, unit: 'pcs',
    name: 'Master Patch Original Fit', short: 'Master Patch',
    description: { en: 'Small hydrocolloid patches that cover single spots.', km: 'បន្ទះអ៊ីដ្រូខូឡូអ៊ីតតូចៗ សម្រាប់បិទលើមុនម្ដងមួយ។' },
    concerns: ['acne'], skinTypes: ['oily', 'dry', 'combination', 'normal', 'sensitive'], ingredients: ['hydrocolloid'],
    art: { shape: 'pouch', tone: 'mist' },
  }),
  real({
    id: 'cosrx-eye-patch', brand: 'cosrx', category: 'eye', price: 23, size: 60, unit: 'pcs',
    name: 'Peptide Collagen Hydrogel Eye Patch', short: 'Peptide Eye Patch',
    description: { en: 'Hydrogel patches worn under the eyes.', km: 'បន្ទះជែលសម្រាប់បិទក្រោមភ្នែក។' },
    concerns: ['dryness'], skinTypes: ['oily', 'dry', 'combination', 'normal', 'sensitive'], ingredients: ['peptides', 'niacinamide'],
    art: { shape: 'jar', tone: 'sand' },
  }),
  real({
    id: 'cosrx-snail-92-cream', brand: 'cosrx', category: 'moisturizer', price: 26, size: 100, unit: 'g',
    name: 'Advanced Snail 92 All in One Cream', short: 'Snail 92 Cream',
    description: { en: 'A bouncy gel-cream that is mostly snail secretion filtrate. Retailers sell it as fragrance-free.', km: 'ក្រែមជែលទន់ ភាគច្រើនជាទឹករំអិលខ្យង។ ហាងលក់បញ្ជាក់ថាគ្មានក្លិនក្រអូប។' },
    concerns: ['dryness'], skinTypes: ['oily', 'dry', 'combination', 'normal'], ingredients: ['snail', 'panthenol', 'hyaluronic'],
    tags: ['fragranceFree'],
    art: { shape: 'jar', tone: 'cream' },
  }),
  real({
    id: 'cosrx-propolis-toner', brand: 'cosrx', category: 'toner', price: 22, size: 150,
    name: 'Full Fit Propolis Synergy Toner', short: 'Propolis Toner',
    description: { en: 'A hydrating toner with propolis and honey extracts.', km: 'ថូនឺផ្ដល់សំណើម មានសារធាតុចម្រាញ់ពីប្រូប៉ូលីស និងទឹកឃ្មុំ។' },
    concerns: ['dryness'], skinTypes: ['oily', 'dry', 'combination', 'normal'], ingredients: ['propolis', 'panthenol', 'hyaluronic'],
    art: { shape: 'bottle', tone: 'amber' },
  }),

  // ── Canada ──────────────────────────────────────────────
  real({
    id: 'ordinary-hyaluronic', brand: 'ordinary', category: 'serum', price: 9, size: 30,
    name: 'Hyaluronic Acid 2% + B5', short: 'Hyaluronic Acid 2% + B5',
    description: { en: 'A water-based hydrating serum with hyaluronic acid and vitamin B5.', km: 'សេរ៉ូមផ្ដល់សំណើម មានអាស៊ីតហ៊ីយ៉ាលូរ៉ូនិក និងវីតាមីន B5។' },
    concerns: ['dryness', 'sensitive'], skinTypes: ['oily', 'dry', 'combination', 'normal', 'sensitive'], ingredients: ['hyaluronic', 'panthenol'],
    sensitivities: [], tags: ['fragranceFree', 'lightweight', 'beginner'],
    art: { shape: 'dropper', tone: 'mist' },
  }),
  real({
    id: 'ordinary-salicylic', brand: 'ordinary', category: 'serum', price: 7, size: 30, slots: ['pm'],
    name: 'Salicylic Acid 2% Solution', short: 'Salicylic Acid 2%',
    description: { en: 'A BHA serum for blemish-prone skin. Start slowly and wear sunscreen in the daytime.', km: 'សេរ៉ូម BHA សម្រាប់ស្បែកងាយកើតមុន។ សូមចាប់ផ្ដើមយឺតៗ ហើយលាបឡេការពារថ្ងៃពេលថ្ងៃ។' },
    concerns: ['acne', 'oily'], skinTypes: ['oily', 'combination', 'normal'], ingredients: ['salicylic'],
    sensitivities: ['exfoliatingAcid'], tags: ['fragranceFree', 'lightweight'],
    art: { shape: 'dropper', tone: 'cream' },
  }),
  real({
    id: 'ordinary-peeling', brand: 'ordinary', category: 'serum', price: 11, size: 30, slots: ['pm'], occasional: true,
    name: 'AHA 30% + BHA 2% Peeling Solution', short: 'AHA 30% + BHA 2% Peel',
    description: { en: 'A strong 10-minute rinse-off exfoliant for people already used to acids. Not a daily serum, and not for broken or sensitive skin.', km: 'ផលិតផលបកកោសិកាខ្លាំង ទុក ១០ នាទីរួចលាងចេញ សម្រាប់អ្នកធ្លាប់ប្រើអាស៊ីត។ មិនមែនសម្រាប់ប្រើរាល់ថ្ងៃ ឬលើស្បែកមានរបួស និងស្បែកងាយប្រតិកម្មទេ។' },
    concerns: ['darkspots', 'oily'], skinTypes: ['oily', 'combination', 'normal'], ingredients: ['glycolic', 'salicylic'],
    sensitivities: ['exfoliatingAcid', 'unchecked'],
    usage: { en: 'Evening only, once or twice a week at most. Patch test first. Apply to clean, fully dry skin, leave for no more than 10 minutes, then rinse well. Rinse sooner if it is uncomfortable, and wear sunscreen the next day.', km: 'ប្រើតែពេលល្ងាច យ៉ាងច្រើន ១–២ ដងក្នុងមួយសប្ដាហ៍។ សាកលើស្បែកតិចតួចជាមុន។ លាបលើស្បែកស្អាត និងស្ងួតទាំងស្រុង ទុកមិនឲ្យលើស ១០ នាទី រួចលាងឲ្យស្អាត។ បើមិនស្រួល សូមលាងចេញភ្លាម ហើយលាបឡេការពារថ្ងៃនៅថ្ងៃបន្ទាប់។' },
    art: { shape: 'dropper', tone: 'clay' },
  }),
  real({
    id: 'ordinary-caffeine-eye', brand: 'ordinary', category: 'eye', price: 9, size: 30,
    name: 'Caffeine Solution 5% + EGCG', short: 'Caffeine 5% Eye Serum',
    description: { en: 'A light eye serum with caffeine and a green tea compound.', km: 'សេរ៉ូមភ្នែកស្រាល មានកាហ្វេអ៊ីន និងសារធាតុពីតែបៃតង។' },
    concerns: ['darkspots'], skinTypes: ['oily', 'dry', 'combination', 'normal', 'sensitive'], ingredients: ['caffeine', 'greentea'],
    sensitivities: [], tags: ['fragranceFree', 'lightweight'],
    usage: { en: 'Pat a small drop around the eye area on clean skin, morning and evening. Keep it out of the eyes.', km: 'ទះថ្នមៗមួយដំណក់តូចជុំវិញភ្នែកលើស្បែកស្អាត ព្រឹក និងល្ងាច។ កុំឲ្យចូលភ្នែក។' },
    art: { shape: 'dropper', tone: 'amber' },
  }),
  real({
    id: 'ordinary-nmf-ha', brand: 'ordinary', category: 'moisturizer', price: 7, size: 30, photoLargerSize: true,
    name: 'Natural Moisturizing Factors + HA', short: 'Natural Moisturizing Factors',
    description: { en: 'A plain, non-greasy daily moisturizer with hyaluronic acid.', km: 'ក្រែមផ្ដល់សំណើមសាមញ្ញប្រចាំថ្ងៃ មិនស្អិត មានអាស៊ីតហ៊ីយ៉ាលូរ៉ូនិក។' },
    concerns: ['dryness', 'sensitive'], skinTypes: ['oily', 'dry', 'combination', 'normal', 'sensitive'], ingredients: ['hyaluronic', 'glycerin'],
    sensitivities: [], tags: ['fragranceFree', 'lightweight', 'beginner'],
    art: { shape: 'tube', tone: 'sand' },
  }),

  // ── Cambodia: makeup ────────────────────────────────────
  // Names, shades and prices were read on phka.com and bare-official.com in December 2026.
  // PHKA's pages give no ingredient list and BARE's was not read, so none is shown here.
  makeup({
    id: 'phka-lip-matte', brand: 'phka', price: 12,
    name: 'Lip Matte', shade: 'Dorkhoem', short: 'Lip Matte',
    description: { en: 'A creamy matte lipstick in Dorkhoem, from a range named after five Khmer flowers. The brand says it wears for 3 to 4 hours.', km: 'ក្រែមលាបបបូរមាត់បែបម៉ាត់ ពណ៌ Dorkhoem ពីម៉ាកខ្មែរ PHKA។ ម៉ាកបញ្ជាក់ថានៅជាប់បាន ៣ ទៅ ៤ ម៉ោង។' },
    usage: { en: 'Apply lip balm first. Twist up only 3 to 5 mm so the bullet does not break, then apply.', km: 'លាបបាមបបូរមាត់ជាមុន។ មូលឡើងត្រឹម ៣ ទៅ ៥ មម ដើម្បីកុំឲ្យបាក់ រួចលាប។' },
    art: { shape: 'tube', tone: 'cream' },
  }),
  makeup({
    id: 'phka-lip-tint', brand: 'phka', price: 9, size: 3.8,
    name: 'Lip Tint', shade: 'Broteal Tevda 8Tis', short: 'Lip Tint',
    description: { en: 'A glossy liquid tint that leaves a soft stain once the shine fades. The brand says the color lasts 4 to 5 hours.', km: 'ទឹកលាបបបូរមាត់រលោង ពណ៌ Broteal Tevda 8Tis ពីម៉ាកខ្មែរ PHKA។ ម៉ាកបញ្ជាក់ថាពណ៌នៅជាប់បាន ៤ ទៅ ៥ ម៉ោង។' },
    usage: { en: 'Mix well before use. Apply to the center of the lips and blend outward. Stop if irritation occurs.', km: 'ក្រឡុកឲ្យសព្វមុនប្រើ។ លាបចំកណ្ដាលបបូរមាត់ រួចលាបសាចទៅក្រៅ។ ឈប់ប្រើ ប្រសិនបើរមាស់ ឬក្រហម។' },
    art: { shape: 'tube', tone: 'cream' },
  }),
  makeup({
    id: 'phka-lip-oil', brand: 'phka', price: 10,
    name: 'Lip Oil', nameKm: 'ប្រេងលាបបបូរមាត់', shade: 'Trabekprei', short: 'Lip Oil',
    description: { en: 'A glossy lip oil in Trabekprei, the blue shade of PHKA’s three.', km: 'ប្រេងលាបបបូរមាត់ពណ៌ Trabekprei ផ្ដល់ភាពរលោង ពីម៉ាកខ្មែរ PHKA។' },
    art: { shape: 'tube', tone: 'mist' },
  }),
  makeup({
    id: 'phka-sla-powder', brand: 'phka', price: 14,
    name: 'Phka Sla Loose Powder', nameKm: 'ម្សៅផាត់មុខ ផ្កាស្លា', short: 'Phka Sla Loose Powder',
    description: { en: 'A loose face powder in a white compact. The box describes it as oil and sweat control.', km: 'ម្សៅផាត់មុខ ផ្កាស្លា ពីម៉ាកខ្មែរ PHKA ក្នុងប្រអប់ពណ៌ស។ លើប្រអប់សរសេរថាជួយគ្រប់គ្រងខ្លាញ់ និងញើស។' },
    art: { shape: 'jar', tone: 'cream' },
  }),
  makeup({
    id: 'bare-creamy-blush', brand: 'bare', price: 12,
    name: 'Creamy Blush', nameKm: 'ក្រែមផាត់ថ្ពាល់', shade: 'Amore', short: 'Creamy Blush',
    description: { en: 'A cream blush stick in Amore, in a mirror-finish silver case.', km: 'ក្រែមផាត់ថ្ពាល់ពណ៌ Amore ពីម៉ាកខ្មែរ BARE ក្នុងសំបកពណ៌ប្រាក់រលោង។' },
    art: { shape: 'tube', tone: 'cream' },
  }),
  makeup({
    id: 'bare-blush-powder', brand: 'bare', price: 12,
    name: 'Shimmer Blush Powder', shade: 'P. Amore', short: 'Shimmer Blush Powder',
    description: { en: 'A shimmer blush powder in P. Amore, in a silver heart-shaped compact.', km: 'ម្សៅផាត់ថ្ពាល់ពណ៌ P. Amore ក្នុងប្រអប់រាងបេះដូងពណ៌ប្រាក់ ពីម៉ាកខ្មែរ BARE។' },
    art: { shape: 'jar', tone: 'cream' },
  }),
  makeup({
    id: 'bare-shimmer-balm', brand: 'bare', price: 12, size: 7.5, unit: 'g',
    name: 'Shimmer Balm', shade: 'Ember', short: 'Shimmer Balm',
    description: { en: 'A shimmer balm stick in Ember, a warm gold, for a luminous finish.', km: 'បាមពន្លឺស៊ីមមើ ពណ៌ Ember ពីម៉ាកខ្មែរ BARE សម្រាប់ភាពភ្លឺរលោង។' },
    art: { shape: 'tube', tone: 'amber' },
  }),
];

export const PRODUCTS = LIST.map(withShelf);
