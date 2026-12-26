// Shared vocabulary for products, filters and the routine.
// Every label is bilingual so data and UI never drift apart.

export const CONCERNS = {
  acne: { label: { en: 'Acne', km: 'មុន' },
    blurb: { en: 'Gentle cleansing and light layers that do not crowd your pores.', km: 'ការលាងសម្អាតថ្នមៗ និងស្រទាប់ស្រាលៗ ដែលមិនធ្វើឲ្យស្ទះរន្ធញើស។' } },
  oily: { label: { en: 'Oily skin', km: 'ស្បែកខ្លាញ់' },
    blurb: { en: 'Comfort through humid afternoons without stripping your skin.', km: 'ស្រួលខ្លួនពេលរសៀលក្ដៅហប់ ដោយមិនធ្វើឲ្យស្បែកស្ងួតរឹង។' } },
  dryness: { label: { en: 'Dryness', km: 'ស្បែកស្ងួត' },
    blurb: { en: 'Water and barrier care for tightness, flaking and air-conditioned days.', km: 'បន្ថែមទឹក និងថែរបាំងស្បែក សម្រាប់ស្បែកតឹង របក និងថ្ងៃដែលនៅក្នុងម៉ាស៊ីនត្រជាក់។' } },
  sensitive: { label: { en: 'Sensitive skin', km: 'ស្បែកងាយប្រតិកម្ម' },
    blurb: { en: 'Fewer ingredients, no added scent, and one change at a time.', km: 'គ្រឿងផ្សំតិច គ្មានក្លិនក្រអូប ហើយប្ដូរម្ដងមួយមុខ។' } },
  darkspots: { label: { en: 'Dark spots', km: 'ស្នាមអុជខ្មៅ' },
    blurb: { en: 'Daily sun protection first, then patient care for uneven marks.', km: 'ការពារកម្ដៅថ្ងៃជារៀងរាល់ថ្ងៃជាមុន បន្ទាប់មកថែស្នាមដោយអត់ធ្មត់។' } },
  sun: { label: { en: 'Sun protection', km: 'ការពារកម្ដៅថ្ងៃ' },
    blurb: { en: 'Textures you will actually wear on the road, every single day.', km: 'វាយនភាពដែលអ្នកចង់លាបពេលចេញដំណើរ រាល់ថ្ងៃ។' } },
};

export const CATEGORIES = {
  cleanser: { label: { en: 'Cleanser', km: 'ផលិតផលលាងមុខ' }, plural: { en: 'Cleansers', km: 'ផលិតផលលាងមុខ' }, order: 1 },
  toner: { label: { en: 'Toner', km: 'ថូនឺ' }, plural: { en: 'Toners', km: 'ថូនឺ' }, order: 2 },
  serum: { label: { en: 'Serum', km: 'សេរ៉ូម' }, plural: { en: 'Serums', km: 'សេរ៉ូម' }, order: 3 },
  eye: { label: { en: 'Eye care', km: 'ថែរក្សាភ្នែក' }, plural: { en: 'Eye care', km: 'ថែរក្សាភ្នែក' }, order: 3.5 },
  moisturizer: { label: { en: 'Moisturizer', km: 'ក្រែមផ្ដល់សំណើម' }, plural: { en: 'Moisturizers', km: 'ក្រែមផ្ដល់សំណើម' }, order: 4 },
  sunscreen: { label: { en: 'Sunscreen', km: 'ឡេការពារកម្ដៅថ្ងៃ' }, plural: { en: 'Sunscreens', km: 'ឡេការពារកម្ដៅថ្ងៃ' }, order: 5 },
  patch: { label: { en: 'Pimple patch', km: 'បន្ទះបិទមុន' }, plural: { en: 'Pimple patches', km: 'បន្ទះបិទមុន' }, order: 6 },
  // routine: false keeps a category out of the morning and evening steps.
  makeup: { label: { en: 'Makeup', km: 'គ្រឿងសម្អាង' }, plural: { en: 'Makeup', km: 'គ្រឿងសម្អាង' }, order: 7, routine: false },
};

export const SKIN_TYPES = {
  normal: { en: 'Normal', km: 'ស្បែកធម្មតា' },
  oily: { en: 'Oily', km: 'ស្បែកខ្លាញ់' },
  dry: { en: 'Dry', km: 'ស្បែកស្ងួត' },
  combination: { en: 'Combination', km: 'ស្បែកចម្រុះ' },
  sensitive: { en: 'Sensitive', km: 'ស្បែកងាយប្រតិកម្ម' },
};

export const SENSITIVITIES = {
  unchecked: { en: 'Full ingredient list not checked — read the label before use', km: 'មិនទាន់បានពិនិត្យបញ្ជីគ្រឿងផ្សំពេញលេញ — សូមអានស្លាកមុនប្រើ' },
  fragrance: { en: 'Contains added fragrance', km: 'មានបន្ថែមក្លិនក្រអូប' },
  essentialOil: { en: 'Contains essential oils', km: 'មានប្រេងសំខាន់ៗពីរុក្ខជាតិ' },
  exfoliatingAcid: { en: 'Exfoliating acid — may sting; introduce slowly', km: 'មានអាស៊ីតបកកោសិកា — អាចផ្សា សូមចាប់ផ្ដើមយឺតៗ' },
};

export const COUNTRIES = {
  KR: { en: 'South Korea', km: 'កូរ៉េខាងត្បូង' },
  CA: { en: 'Canada', km: 'កាណាដា' },
  KH: { en: 'Cambodia', km: 'កម្ពុជា' },
};

// Actual companies. Sbek is not affiliated with any of them.
export const BRANDS = {
  boj: { name: 'Beauty of Joseon', country: 'KR', real: true },
  cosrx: { name: 'COSRX', country: 'KR', real: true },
  skin1004: { name: 'SKIN1004', country: 'KR', real: true },
  anua: { name: 'Anua', country: 'KR', real: true },
  roundlab: { name: 'Round Lab', country: 'KR', real: true },
  ordinary: { name: 'The Ordinary', country: 'CA', real: true },
  phka: { name: 'PHKA', country: 'KH', real: true },
  bare: { name: 'BARE', country: 'KH', real: true },
};

export const INGREDIENTS = {
  rice: { label: { en: 'Rice extract', km: 'សារធាតុចម្រាញ់ពីអង្ករ' }, note: { en: 'Used for a soft, conditioned feel.', km: 'ប្រើដើម្បីឲ្យស្បែកទន់រលោង។' } },
  propolis: { label: { en: 'Propolis', km: 'ប្រូប៉ូលីស' }, note: { en: 'A bee product used for a soft, hydrated feel. Avoid it if you react to bee products.', km: 'ផលិតផលពីឃ្មុំ ប្រើដើម្បីឲ្យស្បែកទន់ និងសើម។ សូមជៀសវាង បើអ្នកមានប្រតិកម្មនឹងផលិតផលពីឃ្មុំ។' } },
  ginseng: { label: { en: 'Ginseng', km: 'យិនស៊ិន' }, note: { en: 'A root extract used in conditioning creams.', km: 'សារធាតុចម្រាញ់ពីឫស ប្រើក្នុងក្រែមថែស្បែក។' } },
  heartleaf: { label: { en: 'Heartleaf (Houttuynia cordata)', km: 'ហាតលីហ្វ (Houttuynia cordata)' }, note: { en: 'A plant extract used in calming formulas.', km: 'សារធាតុចម្រាញ់ពីរុក្ខជាតិ ប្រើក្នុងផលិតផលបន្ធូរស្បែក។' } },
  tranexamic: { label: { en: 'Tranexamic acid', km: 'អាស៊ីតត្រានិចសាមិក' }, note: { en: 'Used in serums for uneven-looking tone.', km: 'ប្រើក្នុងសេរ៉ូមសម្រាប់ពណ៌ស្បែកមិនស្មើ។' } },
  plum: { label: { en: 'Green plum water', km: 'ទឹកផ្លែព្រូនបៃតង' }, note: { en: 'A fruit water used in light cleansers and toners.', km: 'ទឹកពីផ្លែព្រូន ប្រើក្នុងផលិតផលលាងមុខ និងថូនឺស្រាលៗ។' } },
  birch: { label: { en: 'Birch sap', km: 'ទឹកដើមបឺច' }, note: { en: 'A watery tree sap used for hydration.', km: 'ទឹកពីដើមឈើ ប្រើដើម្បីផ្ដល់សំណើម។' } },
  seawater: { label: { en: 'Deep sea water', km: 'ទឹកសមុទ្រជ្រៅ' }, note: { en: 'Mineral-containing water used in light formulas.', km: 'ទឹកមានសារធាតុរ៉ែ ប្រើក្នុងផលិតផលស្រាលៗ។' } },
  caffeine: { label: { en: 'Caffeine', km: 'កាហ្វេអ៊ីន' }, note: { en: 'Used in eye serums for a less puffy look.', km: 'ប្រើក្នុងសេរ៉ូមភ្នែក ដើម្បីឲ្យមើលទៅហើមតិច។' } },
  glycolic: { label: { en: 'Glycolic acid (AHA)', km: 'អាស៊ីតគ្លីកូលិក (AHA)' }, note: { en: 'A water-soluble exfoliant. Can sting and makes daily sunscreen more important.', km: 'សារធាតុបកកោសិការលាយក្នុងទឹក អាចផ្សា ហើយត្រូវលាបឡេការពារថ្ងៃជាប្រចាំ។' } },
  hydrocolloid: { label: { en: 'Hydrocolloid', km: 'អ៊ីដ្រូខូឡូអ៊ីត' }, note: { en: 'A dressing material that absorbs fluid and covers a spot.', km: 'សម្ភារៈបិទដែលស្រូបជាតិទឹក និងគ្របលើមុន។' } },
  peptides: { label: { en: 'Peptides', km: 'ប៉ិបទីត' }, note: { en: 'Short protein chains used in conditioning formulas.', km: 'ខ្សែប្រូតេអ៊ីនខ្លីៗ ប្រើក្នុងផលិតផលថែស្បែក។' } },
  snail: { label: { en: 'Snail secretion filtrate', km: 'ទឹករំអិលខ្យង' }, note: { en: 'Animal-derived, used for a hydrated feel. Not vegan.', km: 'មានប្រភពពីសត្វ ប្រើដើម្បីផ្ដល់សំណើម។ មិនមែនជាផលិតផល vegan ទេ។' } },
  teatree: { label: { en: 'Tea tree oil', km: 'ប្រេង tea tree' }, note: { en: 'An essential oil; can irritate some skin.', km: 'ជាប្រេងសំខាន់ពីរុក្ខជាតិ អាចធ្វើឲ្យស្បែកខ្លះរលាក។' } },
  glycerin: { label: { en: 'Glycerin', km: 'គ្លីសេរីន' }, note: { en: 'Draws water into the outer skin.', km: 'ទាញទឹកចូលស្រទាប់ស្បែកខាងក្រៅ។' } },
  hyaluronic: { label: { en: 'Hyaluronic acid', km: 'អាស៊ីតហ៊ីយ៉ាលូរ៉ូនិក' }, note: { en: 'A water-binding ingredient for a hydrated feel.', km: 'ជួយរក្សាទឹក ឲ្យស្បែកមានអារម្មណ៍សើម។' } },
  ceramides: { label: { en: 'Ceramides', km: 'សេរ៉ាមីដ' }, note: { en: 'Lipids that support the skin barrier.', km: 'ខ្លាញ់ធម្មជាតិដែលជួយទ្រទ្រង់របាំងស្បែក។' } },
  niacinamide: { label: { en: 'Niacinamide', km: 'នីអាស៊ីណាមីត' }, note: { en: 'Vitamin B3; may help with oiliness and uneven tone.', km: 'វីតាមីន B3 អាចជួយកាត់បន្ថយខ្លាញ់ និងពណ៌ស្បែកមិនស្មើ។' } },
  salicylic: { label: { en: 'Salicylic acid (BHA)', km: 'អាស៊ីតសាលីស៊ីលិក (BHA)' }, note: { en: 'Oil-soluble exfoliant often used for clogged pores.', km: 'បកកោសិកាដែលរលាយក្នុងខ្លាញ់ ច្រើនប្រើសម្រាប់រន្ធញើសស្ទះ។' } },
  panthenol: { label: { en: 'Panthenol', km: 'ប៉ានធេណុល' }, note: { en: 'Vitamin B5, used to soothe and soften.', km: 'វីតាមីន B5 ជួយឲ្យស្បែកស្ងប់ និងទន់។' } },
  centella: { label: { en: 'Centella asiatica', km: 'ស្លឹកត្រចៀកក្រាញ់' }, note: { en: 'A plant long used in calming formulas.', km: 'រុក្ខជាតិដែលប្រើជាយូរមកហើយក្នុងផលិតផលបន្ធូរស្បែក។' } },
  aloe: { label: { en: 'Aloe vera', km: 'ប្រទាលកន្ទុយក្រពើ' }, note: { en: 'A light, cooling source of hydration.', km: 'ផ្ដល់សំណើមស្រាល និងត្រជាក់។' } },
  greentea: { label: { en: 'Green tea', km: 'តែបៃតង' }, note: { en: 'A plant antioxidant.', km: 'សារធាតុប្រឆាំងអុកស៊ីតកម្មពីរុក្ខជាតិ។' } },
  lotus: { label: { en: 'Lotus extract', km: 'សារធាតុចម្រាញ់ពីផ្កាឈូក' }, note: { en: 'A botanical used for skin conditioning.', km: 'រុក្ខជាតិប្រើសម្រាប់ថែស្បែក។' } },
  squalane: { label: { en: 'Squalane', km: 'ស្គ្វាឡែន' }, note: { en: 'A light emollient that softens dry skin.', km: 'ប្រេងស្រាលជួយឲ្យស្បែកស្ងួតទន់។' } },
  vitaminC: { label: { en: 'Ascorbyl glucoside (vitamin C)', km: 'វីតាមីន C (អាស្កូប៊ីល គ្លូកូស៊ីត)' }, note: { en: 'A vitamin C derivative used for dull, uneven tone.', km: 'ទម្រង់វីតាមីន C ប្រើសម្រាប់ស្បែកស្រអាប់ និងពណ៌មិនស្មើ។' } },
  uvfilters: { label: { en: 'Broad-spectrum UV filters', km: 'សារធាតុត្រងកាំរស្មី UVA និង UVB' }, note: { en: 'Help protect against UVA and UVB.', km: 'ជួយការពារពីកាំរស្មី UVA និង UVB។' } },
  zinc: { label: { en: 'Zinc oxide', km: 'ស័ង្កសីអុកស៊ីត' }, note: { en: 'A mineral UV filter.', km: 'សារធាតុរ៉ែត្រងកាំរស្មី UV។' } },
};

export const COLLECTIONS = {
  humid: { label: { en: 'Hot & humid days', km: 'ថ្ងៃក្ដៅហប់' }, match: (p) => p.tags.includes('lightweight') },
  motorbike: { label: { en: 'Motorbike commute', km: 'ធ្វើដំណើរតាមម៉ូតូ' }, match: (p) => p.category === 'sunscreen' || p.category === 'cleanser' },
  outdoor: { label: { en: 'Time outdoors', km: 'សកម្មភាពក្រៅផ្ទះ' }, match: (p) => p.category === 'sunscreen' },
  student: { label: { en: 'University students', km: 'សម្រាប់និស្សិត' }, match: (p) => p.price <= 10 },
  budget: { label: { en: 'Budget friendly', km: 'សន្សំសំចៃ' }, match: (p) => p.price <= 9 },
  lightweight: { label: { en: 'Lightweight routine', km: 'ទម្លាប់ស្រាលៗ' }, match: (p) => p.tags.includes('lightweight') },
  beginner: { label: { en: 'Just starting', km: 'ទើបចាប់ផ្ដើម' }, match: (p) => p.tags.includes('beginner') },
};
