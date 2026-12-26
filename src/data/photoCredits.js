// Photos under an open licence are credited here, keyed by product id.
// Do not crop or edit CC BY-ND photos.
const unsplash = (user, photo) => ({
  author: `@${user}`,
  source: `https://unsplash.com/photos/${photo}`,
  license: 'Unsplash License',
  licenseUrl: 'https://unsplash.com/license',
});

// Product shots from the owner's LurnLurn sample project, credited to the page they came from.
// These are NOT openly licensed: get the brand's or distributor's permission before launch.
const brandPhoto = (source) => ({ author: new URL(source).hostname.replace(/^www\./, ''), source, needsPermission: true });

// Backgrounds were replaced or recolored on these, except Beauty of Joseon, which is only cropped.
// Some packs were straightened, white-balanced and cleaned of dust and grain. Nothing on them was redrawn,
// except where petals covered plain areas in the original photo: the lower-left of the cap on The Ordinary NMF
// and the bottom edge of the glass on Hyaluronic Acid. The mirror reflections under The Ordinary bottles were added.
// The other ten COSRX photos were supplied by the shop owner.
export const PHOTO_CREDITS = {
  'boj-relief-sun': brandPhoto('https://skinlovers.com.mx/products/beauty-of-joseon-relief-sun-rice-probiotics-spf50-pa-50ml'),
  'boj-green-plum': brandPhoto('https://beautyofjoseon.com/products/green-plum-refreshing-cleanser'),
  'boj-glow-serum': brandPhoto('https://beautyofjoseon.com/products/glow-serum-propolis-niacinamide'),
  'boj-dynasty-cream': brandPhoto('https://beautyofjoseon.com/products/dynasty-cream'),
  'skin1004-ampoule': brandPhoto('https://www.skin1004.com/products/skin1004-madagascar-centella-ampoule'),
  'skin1004-sun-serum': brandPhoto('https://www.skin1004.com/products/hyalu-cica-water-fit-sun-serum-uv'),
  'skin1004-cleansing-oil': brandPhoto('https://www.skin1004.com/products/skin1004-madagascar-centella-light-cleansing-oil'),
  'skin1004-ampoule-foam': brandPhoto('https://www.skin1004.com/products/skin1004-madagascar-centella-ampoule-foam'),
  'anua-heartleaf-toner': brandPhoto('https://anua.com/products/heartleaf-77-soothing-toner'),
  'anua-niacinamide-txa': brandPhoto('https://anua.com/products/niacinamide-10-txa-4-serum-2'),
  'anua-cleansing-oil': brandPhoto('https://anua.com/products/heartleaf-pore-control-cleansing-oil-200ml'),
  'anua-pore-foam': brandPhoto('https://anua.com/products/heartleaf-quercetinol-pore-deep-cleansing-foam'),
  'roundlab-dokdo-cleanser': brandPhoto('https://roundlab.com/products/1025-dokdo-cleanser'),
  'roundlab-dokdo-lotion': brandPhoto('https://roundlab.com/products/1025-dokdo-lotion'),
  'roundlab-birch-cream': brandPhoto('https://roundlab.com/products/birch-moisturizing-cream'),
  'cosrx-snail-92-cream': brandPhoto('https://www.cosrx.com/products/advanced-snail-92-all-in-one-cream'),
  'cosrx-propolis-toner': brandPhoto('https://www.cosrx.com/products/full-fit-propolis-synergy-toner'),
  'ordinary-nmf-ha': unsplash('valeriiamiller', '_42NKYROG7g'),
  'ordinary-peeling': unsplash('spxclicks', 'dfocKTrQQ9Y'),
  'ordinary-caffeine-eye': unsplash('redredorange', 'erBO-SkpbjI'),
  'ordinary-salicylic': unsplash('soroushchr', '07Xw2oG5I1I'),
  'ordinary-hyaluronic': unsplash('valeriiamiller', '_42NKYROG7g'),
  'phka-lip-matte': brandPhoto('https://www.phka.com/en/product/lip-matte'),
  'phka-lip-tint': brandPhoto('https://www.phka.com/en/product/lip-tint'),
  'phka-lip-oil': brandPhoto('https://www.phka.com/en/product/lip-oil'),
  'phka-sla-powder': brandPhoto('https://www.phka.com/en/product/phka-sla'),
  'bare-creamy-blush': brandPhoto('https://bare-official.com/'),
  'bare-blush-powder': brandPhoto('https://bare-official.com/'),
  'bare-shimmer-balm': brandPhoto('https://bare-official.com/'),
};
