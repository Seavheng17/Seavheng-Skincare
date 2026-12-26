export default {
  meta: { tagline: 'Care starts with understanding.', homeTitle: 'Care starts with understanding' },

  nav: {
    home: 'Home', shop: 'Shop', ritual: 'My Ritual', ritualShort: 'Ritual',
    saved: 'Saved', profile: 'Profile', about: 'About Us', contact: 'Support', account: 'Account',
    search: 'Search', bag: 'Shopping bag', bagCount: 'Shopping bag, {n} items', menu: 'Menu', close: 'Close',
    language: 'Language', currency: 'Currency', skip: 'Skip to content', main: 'Main', tabs: 'Quick access',
    logo: 'Sbek home',
  },

  common: {
    addToBag: 'Add to bag', added: 'Added', addedToBag: '{name} added to your bag', view: 'View', remove: 'Remove',
    save: 'Save', unsave: 'Remove from saved', saveProduct: 'Save {name}', unsaveProduct: 'Remove {name} from saved',
    back: 'Back', next: 'Next', skip: 'Skip', cancel: 'Cancel', close: 'Close', optional: 'optional', total: 'Total',
    quantity: 'Quantity', increase: 'Increase quantity', decrease: 'Decrease quantity',
    rateNote: 'KHR shown at an illustrative rate of $1 = ៛{rate}, not a live exchange rate.',
    demoCatalogue: 'Demonstration store. Real brands are listed without affiliation and with approximate prices.',
    loading: 'Loading', errorTitle: 'Something went wrong', errorBody: 'This page could not load. Please try again.',
    retry: 'Try again', was: 'Was', soldOut: 'Sold out',
  },

  home: {
    hero: ['Your skin.', 'Your rhythm.', 'Your ritual.'],
    heroSub: 'Personal skincare for the way you live.',
    ctaRoutine: 'Discover your routine',
    ctaExplore: 'Explore products',
    heroNote: 'No account needed.',
    heroAlt: 'Beauty of Joseon and SKIN1004 skincare from the shop, standing together in warm light',
    heroProduct: 'Start with daily sun care',

    concernEyebrow: 'Shop by concern',
    concernTitle: 'What would you like to care for?',
    lifeTitle: 'For life in Cambodia',

    essentialsEyebrow: 'Everyday essentials',
    essentialsTitle: 'Four good places to begin',
    essentialsBody: 'A cleanser, a toner, a moisturizer and a sunscreen that can cope with a Phnom Penh afternoon.',
    viewAll: 'View all products',

    makeupEyebrow: 'Khmer makeup',
    makeupTitle: 'Color from close to home',
    makeupBody: 'Lipstick, blush and powder from PHKA and BARE, two beauty brands from Cambodia.',
    makeupAll: 'View all makeup', makeupBrand: 'Shop {name}',

    brandsEyebrow: 'Shop by brand', brandsTitle: 'Popular brands, all in one place',
    brandsNote: 'Sbek is not affiliated with these brands.',

    ritualEyebrow: 'My Skin Ritual',
    ritualTitle: 'A routine that fits your day, not the other way round.',
    ritualBody: 'Keep your morning and evening in one quiet place. Tick off each step, change a product when your budget changes, and always know what your routine costs.',
    ritualPoints: ['Short morning and evening checklists', 'Swap any step for another option', 'No streaks, no guilt, no pop-up reminders'],
    ritualCta: 'Build my ritual',
    ritualPreview: 'Example morning', ritualPreviewNight: 'Example evening', ritualSum: '{n} products, {price} in total',

  },

  shop: {
    title: 'Shop', intro: 'Find what suits your skin. Filter as little or as much as you like.',
    searchLabel: 'Search products', searchPlaceholder: 'Name, concern or ingredient',
    filters: 'Filters', filtersCount: 'Filters ({n})', sort: 'Sort by',
    sortOptions: { recommended: 'Recommended', priceLow: 'Price: low to high', priceHigh: 'Price: high to low', name: 'Name A–Z' },
    groups: { concern: 'Skin concern', skin: 'Skin type', category: 'Category', price: 'Price', brand: 'Brand', ingredient: 'Ingredient', origin: 'Country of origin', collection: 'Collection', shelf: 'Shop highlights' },
    price: { under8: 'Under {a}', from8: '{a} – {b}', from12: '{a} – {b}', over18: 'Over {a}' },
    shelves: {
      best: { title: 'Best sellers', intro: 'Popular choices and a good place to start.', badge: 'Best seller' },
      new: { title: 'New arrivals', intro: 'The latest products to join the shop.', badge: 'New' },
      clearance: { title: 'Clearance', intro: 'Lower prices on selected products.', badge: '{p}% off' },
    },
    shelfNote: 'Best sellers, new arrivals and clearance prices are examples.',
    all: 'All', countOne: '1 product', countMany: '{n} products', clearAll: 'Clear all', show: 'Show results ({n})',
    removeFilter: 'Remove filter {name}',
    emptyTitle: 'Nothing matches yet', emptyBody: 'Try removing a filter or searching for something broader.',
  },

  compare: {
    add: 'Compare', added: 'Comparing', addLabel: 'Add {name} to comparison', removeLabel: 'Remove {name} from comparison',
    tray: '{n} of 3 selected', need: 'Choose one more to compare', open: 'Compare now', clear: 'Clear',
    title: 'Side by side', price: 'Price', unit: 'Price per 10 ml or g', category: 'Category', size: 'Size',
    concerns: 'Concerns', skin: 'Skin types', ingredients: 'Key ingredients', notes: 'Sensitivity notes', origin: 'Origin', none: 'None flagged', product: 'Product',
  },

  product: {
    breadcrumb: 'Breadcrumb', size: '{n} {unit}',
    about: 'About this product', ingredients: 'Key ingredients', ingredientsNote: 'Demonstration list. A real listing must show the full ingredient list printed on the package.',
    usage: 'How to use', concerns: 'May suit', skin: 'Skin types', sensitivities: 'Possible sensitivities',
    noSensitivities: 'No common triggers flagged. Any product can still cause a reaction, so patch test first.',
    origin: 'Brand’s home country', authenticity: 'Authenticity', notVerified: 'Not verified.', verified: 'Checked with the supplier.',
    drawingNote: 'The picture is an illustration, not the real packaging.',
    photoBy: 'Photo: {name}', packMayDiffer: 'Packaging may differ.',
    photoLargerSize: 'You will receive the {size} size. The photo shows a larger tube.',
    brandPriceNote: 'Not an official listing: Sbek is not affiliated with this brand. The price is the one on the brand’s own website in December 2026, so check it again before buying.',
    realNote: 'Not an official listing: Sbek is not affiliated with this brand. The price is approximate, not a Cambodian shop price.',
    ingredientsUnknown: 'We could not confirm the key ingredients yet. Check the full list on the package.',
    ingredientsNoteReal: 'Headline ingredients only, from online listings. Check the full list on the package.',
    notVerifiedReal: 'Not verified. No supplier has been checked.',
    reviews: 'Customer reviews', noReviews: 'No reviews yet. Only someone whose order was completed can write one.',
    demoReview: 'Written after a demo order', writeReview: 'Write a review', rating: 'Your rating', stars: '{n} out of 5', reviewText: 'Your review', reviewHint: 'Please leave out your name, phone number and health details.', reviewError: 'Choose a rating and write at least 10 letters', sendReview: 'Send review', reviewSent: 'Thank you. The shop checks a review before it appears.', soldOutNote: 'This product is sold out for now.',
    placement: 'Where it fits in your routine', morning: 'Morning', evening: 'Evening', step: 'step {n}',
    notUsed: 'Not used',
    addRitual: 'Add to My Ritual', inRitual: 'In My Ritual', ritualAdded: 'Added to My Ritual', related: 'You could also consider',
    notFoundTitle: 'We could not find that product', notFoundBody: 'It may have been removed from the demonstration catalogue.',
  },

  reasons: {
    concern: 'Chosen for {value}', skinType: 'Suits {value} skin', lightweight: 'Light texture for heat and humidity', fragranceFree: 'No added fragrance',
    khmer: 'From a Cambodian brand (demo)', budget: 'Keeps you within budget', beginner: 'Easy to start with', gentle: 'No common triggers flagged', sun: 'Daily sun protection supports every routine',
  },

  ritual: {
    eyebrow: 'My Skin Ritual', morningTitle: 'Good morning.', eveningTitle: 'Good evening.',
    morningBody: 'A few calm steps before the day begins.', eveningBody: 'Wash the day away and let your skin rest.',
    morning: 'Morning', evening: 'Evening', progress: '{n} of {total} steps done today', allDone: 'All done. Enjoy your day.', allDoneNight: 'All done. Rest well.',
    mark: 'Mark {name} as done', unmark: 'Mark {name} as not done', replace: 'Replace', remove: 'Remove', addStep: 'Add a step', resets: 'The checklist starts fresh each day. Missing a day is perfectly fine.',
    cost: 'Routine cost', costNote: 'Buying each product once. Shared products are counted once.', products: '{n} products',
    budget: 'My budget', budgetNone: 'No limit', upTo: 'Up to {a}', fit: 'Fit routine to budget', fitted: 'Routine updated to fit your budget', fitFail: 'This is the lowest-cost set we could find for these steps.', over: '{a} over your budget', within: 'Within your budget',
    addAll: 'Add routine to bag', addedAll: 'Routine added to your bag',
    saved: 'Saved products', savedEmpty: 'Save products with the heart and they will appear here.', addToRoutine: 'Add to routine',
    emptyTitle: 'Your ritual starts here', emptyBody: 'Begin with three gentle basics and adjust as you go.', startBasic: 'Start with the basics', skinTitle: 'Or start from your skin type', skinBody: 'Four products chosen for each skin type. A general guide, not medical advice.', useSet: 'Use this set',
    emptyPeriod: 'No steps here yet.',
    pickTitle: 'Choose a {category}', current: 'Current', more: '{a} more', less: '{a} less', same: 'Same price', choose: 'Choose', may: 'Check sensitivity notes', noOptions: 'No other options right now.',
    pickCategory: 'Which step would you like to add?', allAdded: 'Every step is already in this routine.',
  },

  favorites: { title: 'Saved', intro: 'Products you want to come back to.', emptyTitle: 'Nothing saved yet', emptyBody: 'Tap the heart on any product to keep it here.', browse: 'Browse products' },

  cart: {
    title: 'Your bag', emptyTitle: 'Your bag is empty', emptyBody: 'When you add something, it will wait for you here.', browse: 'Browse products',
    subtotal: 'Subtotal', discount: 'Coupon {code}', coupon: 'Coupon code', apply: 'Apply', couponOn: '{code} applied', couponUnknown: 'This code is not valid', couponMin: 'This code needs an order of {a} or more',
    soldOutLine: 'Sold out. Please remove it.', fewLine: 'Only {n} left', blocked: 'Please fix the marked items before checkout.', delivery: 'Delivery', deliveryLater: 'Calculated at checkout', from: 'From {a}', checkout: 'Checkout', viewBag: 'View bag', keepShopping: 'Continue shopping',
    removed: '{name} removed', itemOne: '1 item', itemMany: '{n} items', deliveryNote: 'Demo rates: Phnom Penh from {a}, other provinces {b}.', summary: 'Order summary',
  },

  checkout: {
    title: 'Checkout', guest: 'Guest checkout. No account needed.', demo: 'Demonstration checkout. No payment is taken and nothing is shipped.',
    steps: ['Delivery', 'Payment', 'Review'], stepLabel: 'Checkout progress',
    deliveryTitle: 'Where should it go?', name: 'Full name', phone: 'Phone number', phoneHint: 'For example 012 345 678',
    province: 'Province or capital', chooseProvince: 'Choose a province', district: 'District', khan: 'Khan (district)', chooseKhan: 'Choose a khan', commune: 'Commune / Sangkat', address: 'House, street and village', landmark: 'Landmark', landmarkHint: 'Something the driver can spot, such as a market or pagoda',
    method: 'Delivery option', methods: { 'pp-standard': 'Phnom Penh standard', 'pp-express': 'Phnom Penh same day', 'pv-standard': 'Provincial delivery' },
    toPayment: 'Continue to payment', toReview: 'Review order',
    paymentTitle: 'How would you like to pay?',
    pay: {
      khqr: ['KHQR', 'Scan with a Cambodian banking app. Demonstration only: no QR code is issued and no money moves until a verified payment provider is connected.'],
      cod: ['Cash on delivery', 'Pay the driver in cash when your order arrives. Demonstration only.'],
    },
    reviewTitle: 'Check everything once', items: 'Items', deliverTo: 'Deliver to', payWith: 'Payment', edit: 'Edit', editDelivery: 'Edit delivery details', editPayment: 'Edit payment method',
    agree: 'I understand this is a demonstration: no money is collected and nothing will be delivered.',
    place: 'Place demo order', placing: 'Recording…', failed: 'We could not record the order. Please try again.',
    errors: { required: 'Please fill this in.', phone: 'Enter a Cambodian phone number, such as 012 345 678.', choose: 'Please choose one.', agree: 'Please tick this box to continue.', summary: 'Please check the highlighted fields.' },
    emptyTitle: 'There is nothing to check out', emptyBody: 'Add a product to your bag first.',
  },

  confirmation: {
    title: 'Demo order recorded', body: 'This shows what confirmation will look like. Nothing has been charged and nothing will be delivered.',
    ref: 'Demo reference', payment: 'Payment', status: 'Status', progress: 'Order step', statusValue: { khqr: 'Not paid (KHQR not connected)', cod: 'Would be paid on delivery' },
    delivery: 'Delivery', summary: 'Summary', again: 'Continue shopping', ritual: 'Go to My Ritual',
    noneTitle: 'No recent order', noneBody: 'Once you place a demo order, its summary appears here.',
  },

  account: {
    title: 'Your profile', guest: 'You are browsing as a guest. Everything here is stored only on this device.', soon: 'Sign-in will arrive with a future version.',
    ritual: 'My Skin Ritual', ritualBody: '{n} steps across morning and evening', ritualNone: 'Not set up yet', open: 'Open', start: 'Start',
    saved: 'Saved products', savedBody: '{n} saved',
    order: 'Last demo order', orderNone: 'No demo orders yet', dashboard: 'Shop dashboard', dashboardBody: 'For the shop team', preferences: 'Preferences', help: 'Help and information',
    clearTitle: 'Clear my data', clearBody: 'Removes your bag, saved products, routine, demo orders and reviews from this device.', clear: 'Clear data', confirmTitle: 'Clear everything on this device?', confirmBody: 'This cannot be undone.', confirm: 'Yes, clear it', cleared: 'Your data on this device has been cleared',
  },

  about: {
    eyebrow: 'About us', title: 'Most skincare starts with products. We start with people.',
    lead: 'Sbek (ស្បែក) means skin. We help you understand yours, choose calmly and keep a routine that fits life in Cambodia.',
    storyTitle: 'Why we are building Sbek',
    story: [
      'Skincare shelves are crowded, and most advice is written for cooler, drier places. Here, the day means heat, humidity, dust and strong sun, often from the back of a motorbike.',
      'So we keep things simple: well-known Korean, Canadian and Cambodian brands in one place, clear descriptions in Khmer and English, and prices in dollars or riel.',
      'We care about healthy skin in every shade. We do not sell whitening promises or unrealistic standards.',
    ],
    offerTitle: 'What you can do here',
    offer: [
      ['Find what suits you', 'Browse by skin concern, category, brand or price, and compare up to three products side by side.', 'Go to the shop'],
      ['Keep a simple routine', 'Plan your morning and evening, tick off each step and always know what it costs.', 'Open My Ritual'],
      ['Get clear answers', 'Read how delivery, privacy and ordering work before you decide anything.', 'See common questions'],
    ],
    brandsTitle: '{n} products from {b} brands',
    principlesTitle: 'What we hold ourselves to',
    principles: [
      ['Guide, don’t overwhelm', 'Fewer choices, explained well.'],
      ['Personalise, don’t complicate', 'Three basic steps first, extras only when you want them.'],
      ['Educate, don’t pressure', 'No countdown timers and no forced pop-ups.'],
      ['Designed for Cambodia', 'Khmer first-class, riel and dollars, heat, dust and motorbikes in mind.'],
    ],
    honestTitle: 'Where we are now', honest: 'This is a first demonstration. Real brands are listed without any affiliation and their prices are approximate, payments are not connected, and nothing is shipped. Product photos belong to their brands or photographers. Other photos are for illustration; the people shown are not customers and do not endorse Sbek.',
    imageAlt: 'A glass serum bottle on a round wooden board, with white linen and a eucalyptus branch', imageAlt2: 'An amber dropper bottle on a wooden stand, with leaf shadows on the wall',
  },

  contact: {
    eyebrow: 'Customer support', title: 'How can we help?',
    channelsTitle: 'Contact us', none: 'Official contact channels have not been published yet. They will appear here when they are real and monitored.',
    faqTitle: 'Common questions',
    faq: [
      ['Is this a real shop?', 'Not yet. It is a demonstration: no payment is taken and no parcel is sent.'],
      ['Do I need an account?', 'No. Your ritual and checkout both work as a guest.'],
      ['Where is my information kept?', 'Preferences, bag, saved products and routine are kept in this browser only. Your name, phone and address are not saved.'],
      ['Can Sbek diagnose my skin?', 'No. Product suggestions follow simple rules based on the product details. A doctor or dermatologist can diagnose skin conditions.'],
      ['A product irritated my skin. What should I do?', 'Stop using it and rinse gently. Seek medical care promptly for swelling, blistering or trouble breathing.'],
    ],
    deliveryTitle: 'Delivery information', deliveryBody: 'The rates below are illustrative and will be replaced with real courier pricing before launch.', zonePP: 'Phnom Penh', zoneProvince: 'Other provinces',
  },

  legal: {
    draft: 'Draft for the demonstration version. Have it reviewed by a qualified professional before launch.',
    privacy: {
      title: 'Privacy policy',
      sections: [
        ['What is stored', 'This demonstration stores your language, currency, bag, saved products, routine, demo orders and any review you write in your browser’s local storage. The shop dashboard also keeps its changes there.'],
        ['What is not stored', 'Your name, phone number and address are used only while you complete checkout. They are not saved to storage or sent to a server.'],
        ['Who receives data', 'This version has no server, analytics or advertising trackers.'],
        ['Your control', 'You can delete everything at any time from your profile page.'],
      ],
    },
    terms: {
      title: 'Terms of use',
      sections: [
        ['Demonstration service', 'Sbek is not currently selling goods. Orders placed here are not contracts and nothing is delivered.'],
        ['Information, not medical advice', 'Routine examples and product details are general guidance. They do not diagnose or treat any condition.'],
        ['Catalogue', 'Real brands are listed for demonstration, without affiliation or endorsement. Their names belong to their owners and their prices are approximate. No certification or authenticity claim is made.'],
      ],
    },
  },

  footer: {
    about: 'A personal skincare companion for Cambodia.', explore: 'Explore', help: 'Support', delivery: 'Delivery information', support: 'Customer support', privacy: 'Privacy policy', terms: 'Terms', preferences: 'Preferences', demo: 'Demonstration site. No real orders or payments.', photos: 'Some photos: Unsplash contributors.', staff: 'Staff sign in',
  },

  search: { title: 'Search', placeholder: 'Try “sunscreen” or “niacinamide”', popular: 'Popular concerns', products: 'Products', none: 'No results for “{q}”.', all: 'See all results in the shop' },

  notFound: { title: 'This page has wandered off', body: 'The link may be old or mistyped.', home: 'Back to home' },

  dashboard: {
    title: 'Shop dashboard', menu: 'Dashboard menu', viewShop: 'View shop', signOut: 'Sign out',
    signInTitle: 'Staff sign in', signInName: 'Staff sign-in name', signIn: 'Sign in', demoAccounts: 'Demo accounts, no password', notStaff: 'That name is not on the team.',
    gateNote: 'This is a demonstration, not a secure sign-in. Everything is saved only in this browser.',
    noAccess: 'Your role cannot open this page.', saved: 'Saved', empty: 'Nothing here yet.', all: 'All', remove: 'Remove', tapAgain: 'Tap again to confirm',
    roles: {
      owner: { name: 'Owner', can: 'Everything, including the team.' },
      manager: { name: 'Manager', can: 'Daily work, plus sales, coupons, routine sets and settings.' },
      staff: { name: 'Staff', can: 'Orders, products, stock and reviews.' },
    },
    sections: { today: 'Today', orders: 'Orders', products: 'Products', reviews: 'Reviews', sales: 'Sales', coupons: 'Coupons', sets: 'Routine sets', settings: 'Shop settings', team: 'Team' },
    stages: { new: 'New', confirmed: 'Confirmed', preparing: 'Preparing', completed: 'Completed', cancelled: 'Cancelled' },
    today: {
      hello: 'Hello, {name}', new: 'New orders to confirm', prepare: 'Orders to prepare', reviews: 'Reviews to check', low: 'Low stock', expiring: 'Expiring soon', sales: 'Sales today',
      waiting: 'Orders that need you', all: 'See all',
    },
    orders: {
      filter: 'Filter by step', next: { confirmed: 'Confirm order', preparing: 'Start preparing', completed: 'Mark completed' },
      cancel: 'Cancel order', reopen: 'Reopen', moved: '{ref}: {stage}', unpaid: 'Demo order, nothing paid', by: 'Last update by {name}', coupon: 'Coupon {code}',
      privacy: 'Customer names, phone numbers and addresses are not saved in this demonstration.',
    },
    products: {
      add: 'Add product', editTitle: 'Edit product', edit: 'Edit', hide: 'Hide from shop', show: 'Show in shop', hidden: 'Hidden', search: 'Search', filter: 'Filter products',
      filters: { low: 'Low stock', expiring: 'Expiring soon', uncounted: 'Not counted', hidden: 'Hidden' },
      left: '{n} in stock', uncounted: 'Stock not counted', expires: 'Expires {date}', expired: 'Expired {date}',
      brand: 'Brand', category: 'Category', nameEn: 'Name (English)', nameKm: 'Name (Khmer)', skin: 'Good for skin types', concerns: 'Skin concerns',
      photo: 'Product photo', photoHint: 'A clear photo of the product alone, on a plain background. Use only photos you are allowed to use.',
      priceTitle: 'Price and stock', size: 'Size', unit: 'Unit', price: 'Full price (USD)', percent: 'Clearance (% off)', now: 'Shoppers pay {a}', groups: 'Also show in',
      stock: 'Stock', stockHint: 'Leave empty if you have not counted it. It stays on sale. 0 means sold out.', expiry: 'Expiry date', expiryHint: 'Use the earliest date in the box. Expired products stop selling by themselves.',
      aboutEn: 'Description (English)', aboutKm: 'Description (Khmer)', usageEn: 'How to use (English)', usageKm: 'How to use (Khmer)', ingredients: 'Key ingredients', ingredientsHint: 'Choose only what is printed on the pack.',
      errors: {
        name: 'Enter the English name', skin: 'Choose at least one skin type', photo: 'Add a product photo', badPhoto: 'That file is not a photo', size: 'Enter a size above 0, or leave it empty',
        stock: 'Enter a whole number from 0 to 9999, or leave it empty', price: 'Enter a price from 0.5 to 1000', percent: 'Enter a whole number from 0 to 90', expiry: 'Enter a full date, or leave it empty',
        full: 'Not saved: this browser’s storage is full. Use fewer uploaded photos.',
      },
    },
    reviews: { status: { pending: 'Waiting', approved: 'In the shop', hidden: 'Removed' }, approve: 'Approve', none: 'No reviews yet. A shopper can write one after their demo order is completed.' },
    sales: {
      today: 'Sales today', week: 'Last 7 days', month: 'Last 30 days', total: 'All time', count: 'Orders sold', average: 'Average order', top: 'Top products', sold: '{n} sold',
      note: 'Confirmed, preparing and completed demo orders, after coupons and without delivery. No real money has been received.',
    },
    coupons: {
      add: 'Add coupon', code: 'Code', type: 'Type', percent: 'Percent off', fixed: 'Dollars off', value: 'Amount', min: 'Minimum order (USD)', on: 'On', off: 'Off', from: 'from {a}',
      errors: { code: 'Use 3 to 20 English letters or numbers', exists: 'This code already exists', percent: 'Enter a number from 1 to 90', fixed: 'Enter an amount from 0.5 to 500', min: 'Enter 0 or more' },
    },
    sets: {
      intro: 'Choose the four products for each skin type. Shoppers see them on My Ritual.', step: 'Step {n}', auto: 'Best match: {name}', autoNone: 'No match available', unavailable: 'Not available now, so the best match is shown instead.', total: 'Set price:',
    },
    settings: {
      intro: 'Shown to shoppers. Anything left empty stays hidden.', name: 'Shop name', nameHint: 'Used in the browser tab and at the bottom of each page. The logo does not change.',
      phone: 'Phone', email: 'Email', telegram: 'Telegram', facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok', linkHint: 'A name such as {a}, or the full link',
      bannerEn: 'Top banner (English)', bannerKm: 'Top banner (Khmer)', bannerHint: 'One short line above the menu. Leave both empty for no banner.',
      payment: 'Payment methods', paymentHint: 'Demonstration only. Neither one takes money.',
      errors: { phone: 'Enter a Cambodian phone number', email: 'Enter a full email address', link: 'Enter a name or a link from this service', payments: 'Keep at least one payment method' },
      resetTitle: 'Start again', resetBody: 'Removes all demo orders, reviews, coupons, added products and product changes, and empties the shop settings. The team stays.', reset: 'Reset the dashboard', resetDone: 'The dashboard has been reset',
    },
    team: {
      add: 'Add team member', you: 'You', role: 'Role', roleOf: 'Role of {name}', name: 'Name', nameHint: 'A first name is enough.', idHint: 'Small letters and numbers, such as dara. Not an email address.',
      badId: 'Use 2 to 20 small English letters or numbers', exists: 'That name is already on the team',
    },
  },
};
