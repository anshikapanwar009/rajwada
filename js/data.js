/* ==========================================================================
   data.js  –  All the content of the site lives here (hotels, places, etc.)
   --------------------------------------------------------------------------
   SYLLABUS: Unit 3 → arrays, objects, ES6 (const, template strings)
   NOTE: Hotel names, prices and reviews are made-up sample data for a
         college project. They are NOT real hotels.
   ========================================================================== */

// "RW" is our one global namespace. Every file attaches its own module to it.
// That is a simple way of doing "modular JavaScript" without needing a server
// (real ES modules need http://, they do not run when you double-click a file).
window.RW = window.RW || {};

RW.data = (() => {
  'use strict';

  // Colour palettes used by the SVG artwork of each hotel / destination
  const PALETTE = {
    pink:    { sky1: '#ffb8a0', sky2: '#c2410c', wall: '#f4a5a5', trim: '#7b1e3a', dome: '#d9a521' },
    lake:    { sky1: '#ffd9a0', sky2: '#9a3412', wall: '#fff1d6', trim: '#0a6c74', dome: '#d9a521' },
    blue:    { sky1: '#b9e3ff', sky2: '#1d4ed8', wall: '#7fb8f0', trim: '#fff7e6', dome: '#e8c15a' },
    gold:    { sky1: '#ffe29a', sky2: '#d97706', wall: '#f0c46a', trim: '#7a3b10', dome: '#7b1e3a' },
    marble:  { sky1: '#fbd3e9', sky2: '#6d28d9', wall: '#fffaf0', trim: '#0a6c74', dome: '#e8c15a' },
    green:   { sky1: '#bbf7d0', sky2: '#047857', wall: '#fde9b8', trim: '#065f46', dome: '#d9a521' },
    ghat:    { sky1: '#fed7aa', sky2: '#7c2d12', wall: '#e9b37c', trim: '#7b1e3a', dome: '#d9a521' },
    mysuru:  { sky1: '#fde68a', sky2: '#b45309', wall: '#fff3c4', trim: '#9a3412', dome: '#d9a521' },
    hill:    { sky1: '#c7d2fe', sky2: '#312e81', wall: '#b9805a', trim: '#fff7e6', dome: '#8b5e3c' },
    beach:   { sky1: '#fecaca', sky2: '#0e7490', wall: '#fff7e6', trim: '#be123c', dome: '#f59e0b' },
    nizami:  { sky1: '#ddd6fe', sky2: '#4c1d95', wall: '#f1e6d0', trim: '#4c1d95', dome: '#d9a521' },
    punjab:  { sky1: '#fef08a', sky2: '#b45309', wall: '#fffbeb', trim: '#92400e', dome: '#fbbf24' }
  };

  // ---- 12 destinations (lat/lon are used for the live weather Fetch call) ----
  const DESTINATIONS = [
    { id: 1,  name: 'Jaipur',    state: 'Rajasthan',      category: 'Heritage',  best: 'Oct – Mar', lat: 26.9124, lon: 75.7873, scene: 'city',      pal: 'pink',
      tag: 'The Pink City, ekdum shaandaar!', desc: 'Hawa Mahal, Amer Fort and bazaars bursting with bandhani, blue pottery and lac bangles.', famous: ['Amer Fort', 'Hawa Mahal', 'Johari Bazaar'] },
    { id: 2,  name: 'Udaipur',   state: 'Rajasthan',      category: 'Heritage',  best: 'Sep – Mar', lat: 24.5854, lon: 73.7125, scene: 'lake',      pal: 'lake',
      tag: 'City of Lakes, dil jeet liya!', desc: 'Palaces floating on Lake Pichola, sunset boat rides and the best rooftop thalis in Rajasthan.', famous: ['City Palace', 'Lake Pichola', 'Jag Mandir'] },
    { id: 3,  name: 'Jodhpur',   state: 'Rajasthan',      category: 'Heritage',  best: 'Oct – Feb', lat: 26.2389, lon: 73.0243, scene: 'city',      pal: 'blue',
      tag: 'The Blue City under Mehrangarh', desc: 'A giant fort, blue-washed lanes and mirchi vada that will make your eyes water (in a good way).', famous: ['Mehrangarh Fort', 'Clock Tower Market', 'Jaswant Thada'] },
    { id: 4,  name: 'Jaisalmer', state: 'Rajasthan',      category: 'Desert',    best: 'Nov – Feb', lat: 26.9157, lon: 70.9083, scene: 'desert',    pal: 'gold',
      tag: 'Sone ka Qila – the Golden Fort', desc: 'A living sandstone fort, sand dunes at Sam and star-filled nights with folk music around a bonfire.', famous: ['Jaisalmer Fort', 'Sam Sand Dunes', 'Patwon Ki Haveli'] },
    { id: 5,  name: 'Agra',      state: 'Uttar Pradesh',  category: 'Heritage',  best: 'Oct – Mar', lat: 27.1767, lon: 78.0081, scene: 'city',      pal: 'marble',
      tag: 'Home of the Taj, bas kya kahein!', desc: 'The Taj Mahal at sunrise, Agra Fort and petha so sweet your dentist will cry.', famous: ['Taj Mahal', 'Agra Fort', 'Mehtab Bagh'] },
    { id: 6,  name: 'Varanasi',  state: 'Uttar Pradesh',  category: 'Spiritual', best: 'Oct – Mar', lat: 25.3176, lon: 82.9739, scene: 'ghat',      pal: 'ghat',
      tag: 'Kashi – timeless, intense, magical', desc: 'Dawn boat rides, the evening Ganga Aarti and narrow galis full of silk, chai and kachori.', famous: ['Dashashwamedh Ghat', 'Ganga Aarti', 'Kashi Vishwanath'] },
    { id: 7,  name: 'Alleppey',  state: 'Kerala',         category: 'Backwaters', best: 'Nov – Feb', lat: 9.4981,  lon: 76.3388, scene: 'backwater', pal: 'green',
      tag: "God's Own Country, ekdum chill", desc: 'Drift through palm-lined backwaters on a kettuvallam and eat karimeen fry on a banana leaf.', famous: ['Backwater Cruise', 'Vembanad Lake', 'Marari Beach'] },
    { id: 8,  name: 'Mysuru',    state: 'Karnataka',      category: 'Heritage',  best: 'Oct – Feb', lat: 12.2958, lon: 76.6394, scene: 'city',      pal: 'mysuru',
      tag: 'City of Palaces & Sandalwood', desc: 'A palace lit by 97,000 bulbs during Dasara, sandalwood, silk and a crisp ghee Mysore pak.', famous: ['Mysore Palace', 'Chamundi Hills', 'Devaraja Market'] },
    { id: 9,  name: 'Goa',       state: 'Goa',            category: 'Beach',     best: 'Nov – Feb', lat: 15.4909, lon: 73.8278, scene: 'beach',     pal: 'beach',
      tag: 'Susegad life, bindaas mood', desc: 'Portuguese lanes in Fontainhas, quiet beaches in the south and fish curry-rice by the sea.', famous: ['Fontainhas', 'Palolem Beach', 'Basilica of Bom Jesus'] },
    { id: 10, name: 'Shimla',    state: 'Himachal Pradesh', category: 'Hills',   best: 'Mar – Jun', lat: 31.1048, lon: 77.1734, scene: 'hill',      pal: 'hill',
      tag: 'Queen of Hills, thandi thandi!', desc: 'Colonial mansions, deodar forests, the Ridge and a toy train that feels like a storybook.', famous: ['The Ridge', 'Kalka–Shimla Toy Train', 'Mall Road'] },
    { id: 11, name: 'Hyderabad', state: 'Telangana',      category: 'Heritage',  best: 'Oct – Feb', lat: 17.3850, lon: 78.4867, scene: 'city',      pal: 'nizami',
      tag: 'City of Pearls & Biryani', desc: 'Charminar, Nizami palaces, bangles at Laad Bazaar and a dum biryani worth crossing a state for.', famous: ['Charminar', 'Chowmahalla Palace', 'Golconda Fort'] },
    { id: 12, name: 'Amritsar',  state: 'Punjab',         category: 'Spiritual', best: 'Oct – Mar', lat: 31.6340, lon: 74.8723, scene: 'city',      pal: 'punjab',
      tag: 'Sat Sri Akal! Langar & love', desc: 'The golden glow of Harmandir Sahib, Wagah Border ceremony and kulchas dripping with butter.', famous: ['Golden Temple', 'Wagah Border', 'Jallianwala Bagh'] }
  ];

  // ---- 12 royal stays (all sample data) ----
  // price = tariff per night for the basic "Rajwada Room" in rupees (₹)
  const HOTELS = [
    { id: 1,  name: 'Mayur Mahal Palace',        city: 'Jaipur',    state: 'Rajasthan',       type: 'Palace',    price: 18500, rating: 4.8, reviews: 1240, scene: 'city',      pal: 'pink',
      tag: 'Wake up like a Maharaja',
      desc: 'A pink sandstone palace with peacock-filled gardens, marble courtyards and a polo ground. Evening begins with a live sitar and masala chai on the lawn.',
      amenities: ['WiFi', 'Pool', 'Ayurveda Spa', 'Fine Dining', 'Heritage Walk', 'Airport Pickup'] },
    { id: 2,  name: 'Pichola Prasad Lake Palace', city: 'Udaipur',  state: 'Rajasthan',       type: 'Palace',    price: 24000, rating: 4.9, reviews: 2105, scene: 'lake',      pal: 'lake',
      tag: 'A palace floating on the lake',
      desc: 'Reach it by private boat. White marble rooms, jharokha windows and sunsets so beautiful that dinner goes cold while everyone clicks photos.',
      amenities: ['WiFi', 'Pool', 'Ayurveda Spa', 'Fine Dining', 'Boat Ride', 'Cultural Show'] },
    { id: 3,  name: 'Neel Durg Haveli',          city: 'Jodhpur',   state: 'Rajasthan',       type: 'Haveli',    price: 8500,  rating: 4.6, reviews: 860,  scene: 'city',      pal: 'blue',
      tag: 'Blue lanes, golden hospitality',
      desc: 'A 200-year-old blue haveli in the old city with a rooftop restaurant that stares straight at Mehrangarh Fort. Very paisa vasool.',
      amenities: ['WiFi', 'Fine Dining', 'Heritage Walk', 'Cultural Show'] },
    { id: 4,  name: 'Swarn Qila Desert Camp',    city: 'Jaisalmer', state: 'Rajasthan',       type: 'Camp',      price: 12000, rating: 4.7, reviews: 970,  scene: 'desert',    pal: 'gold',
      tag: 'Luxury tents on the golden dunes',
      desc: 'Air-conditioned royal tents, camel rides at sunset, Manganiyar folk singers and a sky full of stars. Glamping, but with a Rajasthani swag.',
      amenities: ['WiFi', 'Pool', 'Jeep Safari', 'Cultural Show', 'Fine Dining'] },
    { id: 5,  name: 'Mughal Bagh Residency',     city: 'Agra',      state: 'Uttar Pradesh',   type: 'Heritage',  price: 9800,  rating: 4.5, reviews: 1430, scene: 'city',      pal: 'marble',
      tag: 'Wake up to the Taj view',
      desc: 'Charbagh-style gardens, fountains and rooms with a straight view of the Taj Mahal at sunrise. Breakfast includes hot jalebis.',
      amenities: ['WiFi', 'Pool', 'Ayurveda Spa', 'Fine Dining', 'Airport Pickup'] },
    { id: 6,  name: 'Ganga Ghat Mahal',          city: 'Varanasi',  state: 'Uttar Pradesh',   type: 'Haveli',    price: 7200,  rating: 4.4, reviews: 690,  scene: 'ghat',      pal: 'ghat',
      tag: 'Aarti, chai and the holy Ganga',
      desc: 'A riverside haveli with a balcony for the evening Ganga Aarti. Yoga on the terrace at dawn, kachori-jalebi breakfast right after.',
      amenities: ['WiFi', 'Yoga', 'Boat Ride', 'Heritage Walk'] },
    { id: 7,  name: 'Kettuvallam Royal Houseboat', city: 'Alleppey', state: 'Kerala',         type: 'Houseboat', price: 11000, rating: 4.7, reviews: 1120, scene: 'backwater', pal: 'green',
      tag: 'Floating through paradise',
      desc: 'A teak-and-coir houseboat with a private chef, a sundeck and fresh karimeen fry. The only traffic jam here is of herons.',
      amenities: ['WiFi', 'Fine Dining', 'Boat Ride', 'Ayurveda Spa'] },
    { id: 8,  name: 'Chamundi Vilas Palace',     city: 'Mysuru',    state: 'Karnataka',       type: 'Palace',    price: 14500, rating: 4.6, reviews: 780,  scene: 'city',      pal: 'mysuru',
      tag: 'Wodeyar-style royal living',
      desc: 'Stained glass, teak staircases and a ballroom where the royal band once played. Sandalwood spa treatments come included.',
      amenities: ['WiFi', 'Pool', 'Ayurveda Spa', 'Yoga', 'Fine Dining'] },
    { id: 9,  name: 'Konkan Rani Villa',         city: 'Goa',       state: 'Goa',             type: 'Resort',    price: 9500,  rating: 4.3, reviews: 540,  scene: 'beach',     pal: 'beach',
      tag: 'Portuguese charm, desi heart',
      desc: 'A restored Indo-Portuguese villa with a courtyard pool, azulejo tiles and a kitchen that serves the most heavenly prawn balchão.',
      amenities: ['WiFi', 'Pool', 'Yoga', 'Fine Dining', 'Airport Pickup'] },
    { id: 10, name: 'Devdar Castle',             city: 'Shimla',    state: 'Himachal Pradesh', type: 'Heritage', price: 10500, rating: 4.5, reviews: 620,  scene: 'hill',      pal: 'hill',
      tag: 'A cosy castle in the clouds',
      desc: 'Stone fireplaces, deodar-wood corridors and hot kahwa on a cold evening. Mist rolls in every afternoon like clockwork.',
      amenities: ['WiFi', 'Ayurveda Spa', 'Fine Dining', 'Heritage Walk'] },
    { id: 11, name: 'Nizam Daulat Khana',        city: 'Hyderabad', state: 'Telangana',       type: 'Palace',    price: 13500, rating: 4.6, reviews: 910,  scene: 'city',      pal: 'nizami',
      tag: 'Nawabi nakhre, royal biryani',
      desc: 'An Indo-Saracenic palace with chandeliers, a courtyard fountain and a chef who guards the biryani recipe like a state secret.',
      amenities: ['WiFi', 'Pool', 'Ayurveda Spa', 'Fine Dining', 'Cultural Show'] },
    { id: 12, name: 'Harmandir Haveli Suites',   city: 'Amritsar',  state: 'Punjab',          type: 'Haveli',    price: 6500,  rating: 4.4, reviews: 1010, scene: 'city',      pal: 'punjab',
      tag: 'Punjabi pyaar, double butter',
      desc: 'A bright haveli with phulkari textiles, a short walk to the Golden Temple, and unlimited lassi (we do not judge).',
      amenities: ['WiFi', 'Fine Dining', 'Heritage Walk', 'Airport Pickup'] }
  ];

  // Room categories: multiplier is applied on the hotel's base price
  const ROOMS = [
    { id: 'rajwada',  name: 'Rajwada Room',   mult: 1,   size: '35 m²', note: 'Heritage décor, courtyard view' },
    { id: 'rani',     name: 'Rani Suite',     mult: 1.6, size: '60 m²', note: 'Private sit-out, jharokha window' },
    { id: 'maharaja', name: 'Maharaja Suite', mult: 2.4, size: '110 m²', note: 'Butler, private dining, royal bath' }
  ];

  // Optional extras on the booking page (perPerson = multiplied by guests)
  const ADDONS = [
    { id: 'palki',   name: 'Palki Swagat (royal welcome)',     price: 1500, perPerson: false },
    { id: 'thali',   name: 'Shahi Thali Dinner',               price: 2200, perPerson: true  },
    { id: 'folk',    name: 'Folk Evening (Ghoomar + Puppets)', price: 1200, perPerson: true  },
    { id: 'chauffeur', name: 'Chauffeur-driven Airport Transfer', price: 2500, perPerson: false }
  ];

  const PACKAGES = [
    { name: 'Rajputana Royal Trail',  route: 'Jaipur → Jodhpur → Udaipur',        nights: 7, price: 129999, icon: '🏰' },
    { name: 'Dakshin Darshan',        route: 'Mysuru → Alleppey',                 nights: 6, price: 84999,  icon: '🛶' },
    { name: 'Kashi & Taj Yatra',      route: 'Varanasi → Agra',                   nights: 5, price: 69999,  icon: '🕌' },
    { name: 'Himalayan Heritage',     route: 'Shimla + Amritsar',                 nights: 5, price: 62999,  icon: '🏔️' }
  ];

  const EXPERIENCES = [
    { icon: '🪔', title: 'Palki Swagat',      text: 'Get carried in with flower petals, dhol and a tilak. Yes, you are the Maharaja today.' },
    { icon: '🍛', title: 'Shahi Thali',        text: 'Fourteen dishes, one banana leaf. Dal baati, laal maas, gatte ki sabzi... come hungry!' },
    { icon: '🎭', title: 'Kathputli Evening',  text: 'Traditional puppet shows and Ghoomar dance in a lantern-lit courtyard.' },
    { icon: '🐪', title: 'Dune Sunset',        text: 'Camel ride, hot chai and a sky that turns saffron, pink and finally starry.' },
    { icon: '🎨', title: 'Mehndi & Rangoli',   text: 'Learn from local artists. Take home henna on your hands and a new hobby.' },
    { icon: '🧘', title: 'Sunrise Yoga',       text: 'Surya Namaskar on a palace terrace. Namaste, but with a view.' }
  ];

  const REVIEWS = [
    { name: 'Aarav Sharma',  from: 'Pune',      stay: 'Mayur Mahal Palace',         stars: 5, text: 'Poora paisa vasool! They welcomed us with a palki, rose petals and aarti. My kids still talk about the peacocks in the garden.' },
    { name: 'Meera Krishnan', from: 'Chennai',  stay: 'Kettuvallam Royal Houseboat', stars: 5, text: 'Quiet mornings, fresh karimeen, and a chef who remembered my chai preference. Ekdum perfect honeymoon.' },
    { name: 'Gurpreet Singh', from: 'Ludhiana', stay: 'Swarn Qila Desert Camp',      stars: 5, text: 'Bonfire, folk songs and stars everywhere. Bhai, what a night! Tents are better than most city hotels.' },
    { name: 'Emily Carter',   from: 'London',   stay: 'Pichola Prasad Lake Palace',  stars: 4, text: 'The most romantic place I have ever stayed. Staff taught me a few Hindi words and I now say "bahut badhiya" to everyone.' },
    { name: 'Farhan Qureshi', from: 'Hyderabad', stay: 'Neel Durg Haveli',           stars: 4, text: 'The rooftop view of Mehrangarh at night is unreal. Great value for a heritage stay, would book again.' }
  ];

  const FAQS = [
    { q: 'Are these real hotels?', a: 'No. Rajwada Retreats is a college project, so all hotels, prices and reviews are sample data. Do not try to book a real room here!' },
    { q: 'Which is the best time to visit India?', a: 'October to March is pleasant for most of the country. The hills are lovely from March to June, while the Kerala backwaters shine between November and February.' },
    { q: 'How are taxes calculated?', a: 'We follow the usual hotel GST slabs: 12% when the room tariff is up to ₹7,500 per night and 18% above that. You can see the full break-up on the booking page.' },
    { q: 'Can I cancel my booking?', a: 'Yes. You can cancel any booking from the Booking History list on the booking page. Everything is stored in your own browser.' },
    { q: 'Do you offer discounts?', a: 'Try the promo codes NAMASTE10, SHAHI15 (3+ nights) or MOR500 (flat ₹500 off) on the booking page.' }
  ];

  const PROMOS = {
    NAMASTE10: { label: '10% off on room charges', type: 'percent', value: 10, minNights: 1 },
    SHAHI15:   { label: '15% off for 3+ nights',   type: 'percent', value: 15, minNights: 3 },
    MOR500:    { label: 'Flat ₹500 off',            type: 'flat',    value: 500, minNights: 1 }
  };

  // Public API of this module (the only things other files can see)
  return { PALETTE, DESTINATIONS, HOTELS, ROOMS, ADDONS, PACKAGES, EXPERIENCES, REVIEWS, FAQS, PROMOS };
})();
