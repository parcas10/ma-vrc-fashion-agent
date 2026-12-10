export type Channel = 'store' | 'ec';
export type AppMode = 'style' | 'find' | 'discover' | 'body';
export type Category = 'All' | 'Trousers' | 'Blazers' | 'Coats' | 'Denim';

export interface GarmentItem {
  id: string;
  brand: string;
  name: string;
  category: Exclude<Category, 'All'>;
  size: string;
  translatedFrom?: string;
  match: number;
  price: string;
  priceNum: number;
  fabric: string;
  fitDetail: string;
  stockStore: string;
  stockEc: string;
  ease: { zone: string; feel: string; status: 'jade' | 'gold' | 'warn' }[];
  image: string;
  /** Honest no: the agent tells the shopper to skip this piece and why. */
  skip?: string;
}

export interface CuratedLook {
  id: string;
  kicker: string;
  title: string;
  sizeSummary: string;
  match: number;
  image: string;
  proactive: string;
  storeAction: string;
  ecAction: string;
  pieceIds: string[];
  nodes: { top: string; left: string; label: string; detail: string; zone: 'shoulders' | 'waist' | 'inseam' }[];
}

export interface DiscoverSpot {
  id: string;
  area: string;
  store: string;
  walkMins: number;
  x: number;
  y: number;
  whisper: string;
  lightCue: string;
  openMap: string;
  linkedGarmentId: string;
}

export const GARMENTS: GarmentItem[] = [
  {
    id: 'auralee-blazer',
    brand: 'AURALEE',
    name: 'Relaxed Super120s Wool Blazer',
    category: 'Blazers',
    size: 'Size M',
    translatedFrom: 'M in this cut · S pulls across the back',
    match: 98,
    price: '¥68,000',
    priceNum: 68000,
    fabric: '100% Super120s Japanese Wool · Warm Sand',
    fitDetail: 'Zero upper-back pull · Sleeve lands cleanly at wrist bone (58.5cm)',
    stockStore: 'Aoyama Flagship · Floor 2 Rack A3 (2 left)',
    stockEc: 'Ships today · Arrives tomorrow AM',
    ease: [
      { zone: 'Shoulders', feel: 'Clean ease in M', status: 'jade' },
      { zone: 'Upper Back', feel: 'Zero pull buttoned', status: 'jade' },
      { zone: 'Sleeve', feel: 'Hits wrist bone', status: 'jade' },
      { zone: 'Size S Check', feel: 'Snug across back', status: 'warn' },
    ],
    image: 'images/aoyama.jpg',
  },
  {
    id: 'auralee-slacks',
    brand: 'AURALEE',
    name: 'Wool Fulling Flannel Wide Slacks',
    category: 'Trousers',
    size: 'Size 1',
    translatedFrom: 'Exact 72.0cm inseam match',
    match: 99,
    price: '¥44,000',
    priceNum: 44000,
    fabric: 'Brushed Wool Flannel · Deep Charcoal',
    fitDetail: '72.0 cm inseam breaks cleanly over loafers · Zero hemming needed',
    stockStore: 'Aoyama Flagship · Rack B4 (2 left)',
    stockEc: 'Ships today · Free Tokyo courier',
    ease: [
      { zone: 'Waist Rise', feel: 'High · Elongating', status: 'jade' },
      { zone: 'Hip / Seat', feel: 'Relaxed drape', status: 'jade' },
      { zone: '72cm Inseam', feel: 'Zero hemming', status: 'jade' },
      { zone: 'Thigh Ease', feel: 'Clean vertical fall', status: 'jade' },
    ],
    image: 'images/aoyama.jpg',
  },
  {
    id: 'aton-coat',
    brand: 'ATON',
    name: 'Cashmere-Wool Belted Trench Coat',
    category: 'Coats',
    size: 'Size 02',
    translatedFrom: 'Proportioned for 162.4cm frame',
    match: 96,
    price: '¥118,000',
    priceNum: 118000,
    fabric: 'Double-Faced Cashmere Wool · Espresso',
    fitDetail: 'Sits 4 cm below knee · Warm for tonight’s 9°C Ginza gallery dinner',
    stockStore: 'Ginza Six 3F · 1 piece left in Size 02',
    stockEc: 'Express 17:00 Tokyo delivery',
    ease: [
      { zone: 'Shoulders', feel: 'Sculpted drape', status: 'jade' },
      { zone: 'Sleeve', feel: 'Clean cuff line', status: 'jade' },
      { zone: 'Belt Line', feel: 'Natural waist cinch', status: 'jade' },
      { zone: 'Midi Hem', feel: '4cm below knee', status: 'gold' },
    ],
    image: 'images/ginza.jpg',
  },
  {
    id: 'nicholson-trouser',
    brand: 'STUDIO NICHOLSON',
    name: 'Bridges Pleated Wool Trouser',
    category: 'Trousers',
    size: 'Size 0',
    translatedFrom: 'Translated from Auralee Size 1',
    match: 96,
    price: '¥52,800',
    priceNum: 52800,
    fabric: 'Structured Worsted Wool · Deep Slate',
    fitDetail: 'Waist sits 1.5 cm higher · Generous thigh · Clean loafer break',
    stockStore: 'Aoyama Annex · 3 min walk (3 left)',
    stockEc: 'In stock online · Free exchange',
    ease: [
      { zone: 'Waist', feel: 'Structured high rise', status: 'jade' },
      { zone: 'Thigh', feel: 'Generous volume', status: 'gold' },
      { zone: 'Inseam', feel: 'Clean break', status: 'jade' },
      { zone: 'Size 1 Check', feel: 'Runs 2.5cm wide', status: 'warn' },
    ],
    image: 'images/aoyama.jpg',
  },
  {
    id: 'mhl-jacket',
    brand: 'MARGARET HOWELL',
    name: 'Cropped Melton Wool Jacket',
    category: 'Blazers',
    size: 'Size II',
    translatedFrom: 'Translated from Auralee Size M',
    match: 97,
    price: '¥56,000',
    priceNum: 56000,
    fabric: 'Dense British Melton · Slate Navy',
    fitDetail: 'Cropped hem finishes cleanly at high hip · Pairs effortlessly with straight denim',
    stockStore: 'Omotesando Hills B1F · 4 min walk',
    stockEc: 'Ships tomorrow AM',
    ease: [
      { zone: 'Shoulders', feel: 'Crisp structure', status: 'jade' },
      { zone: 'Crop Length', feel: 'High-hip balance', status: 'jade' },
      { zone: 'Armhole', feel: 'Layers over silk/knit', status: 'jade' },
      { zone: 'Size I Check', feel: 'Tight over knitwear', status: 'warn' },
    ],
    image: 'images/shibuya.jpg',
  },
  {
    id: 'ciota-denim',
    brand: 'CIOTA',
    name: 'Suvin Cotton Straight Selvedge',
    category: 'Denim',
    size: 'Size 26',
    translatedFrom: 'UAP Hip/Inseam Precision Match',
    match: 97,
    price: '¥34,100',
    priceNum: 34100,
    fabric: '13.5oz Suvin Cotton Selvedge · Indigo',
    fitDetail: 'Clean single turn-up · Preserves original chain-stitch hem without tailoring',
    stockStore: 'Omotesando Side Street · 2 pairs left',
    stockEc: 'In stock online · Next-day delivery',
    ease: [
      { zone: 'Waist', feel: 'Zero back gap', status: 'jade' },
      { zone: 'Seat / Hip', feel: 'Comfortable ease', status: 'jade' },
      { zone: 'Inseam', feel: 'Clean single cuff', status: 'jade' },
      { zone: 'Stretch', feel: 'Rigid · Softens 1cm', status: 'gold' },
    ],
    image: 'images/shibuya.jpg',
  },
  {
    id: 'skip-tapered',
    brand: 'YAECA',
    name: 'Tapered Wool Twill Trouser',
    category: 'Trousers',
    size: 'No size fits',
    translatedFrom: 'Tight at the hip in 1, long in the rise in 2',
    match: 61,
    price: '¥39,600',
    priceNum: 39600,
    fabric: 'Dense Wool Twill · Navy',
    fitDetail: 'Cut narrow through the seat. Neither size sits well on you.',
    stockStore: 'Aoyama Flagship · Rack B6',
    stockEc: 'In stock online',
    ease: [
      { zone: 'Hip / Seat', feel: 'Tight in Size 1', status: 'warn' },
      { zone: 'Rise', feel: 'Long in Size 2', status: 'warn' },
    ],
    image: 'images/aoyama.jpg',
    skip: 'Skip this one. I would rather save you the fitting room.',
  },
];

export const CURATED_LOOKS: CuratedLook[] = [
  {
    id: 'aoyama',
    kicker: 'AURALEE × YAECA · ¥112,000 SET',
    title: 'Aoyama Tailoring',
    sizeSummary: 'Blazer M · Trousers 1',
    match: 98,
    image: 'images/aoyama.jpg',
    proactive: 'You sit between S and M at the shoulder. In this cut, M drapes cleanly with no pull across the upper back.',
    storeAction: 'Hold Look in Booth 2',
    ecAction: 'Order Verified Look',
    pieceIds: ['auralee-blazer', 'auralee-slacks'],
    nodes: [
      { top: '32%', left: '61%', label: 'Size M Shoulder', detail: 'No pull · clean ease', zone: 'shoulders' },
      { top: '46%', left: '44%', label: '72.0 cm Break', detail: 'High waist · Zero hemming', zone: 'inseam' },
    ],
  },
  {
    id: 'ginza',
    kicker: 'ATON CASHMERE-WOOL · ¥118,000',
    title: 'Ginza Espresso Coat',
    sizeSummary: 'Coat 02 · Knit S',
    match: 96,
    image: 'images/ginza.jpg',
    proactive: '9°C tonight for your 19:30 Ginza gallery dinner · 1 piece left in Size 02 at Ginza Six 3F.',
    storeAction: 'Hold Size 02 · Ginza Six',
    ecAction: 'Express 17:00 Delivery',
    pieceIds: ['aton-coat'],
    nodes: [
      { top: '31%', left: '56%', label: 'Sculpted Collar', detail: 'Frames 162cm height', zone: 'shoulders' },
      { top: '45%', left: '48%', label: 'Natural Waist', detail: 'Midi hem · 4cm below knee', zone: 'waist' },
    ],
  },
  {
    id: 'shibuya',
    kicker: 'MARGARET HOWELL × CIOTA · ¥90,100 SET',
    title: 'Omotesando Cropped',
    sizeSummary: 'Jacket II · Denim 26',
    match: 97,
    image: 'images/shibuya.jpg',
    proactive: 'Cropped slate-navy hem finishes right at your high hip. Straight selvedge falls cleanly without ankle bunching.',
    storeAction: 'Hold at Omotesando B1F',
    ecAction: 'Order Cross-Brand Fit',
    pieceIds: ['mhl-jacket', 'ciota-denim'],
    nodes: [
      { top: '33%', left: '57%', label: 'Cropped Cut', detail: 'High-hip balance', zone: 'shoulders' },
      { top: '47%', left: '46%', label: 'Denim Size 26', detail: 'Clean cuff · Zero hemming', zone: 'inseam' },
    ],
  },
];

export const DISCOVER_SPOTS: DiscoverSpot[] = [
  {
    id: 'spot-aoyama',
    area: '3 min walk · Aoyama Minami',
    store: 'Minimalist Select Atelier',
    walkMins: 3,
    x: 34,
    y: 44,
    whisper: 'A softly belted espresso wool coat on the second rack matches your shoulder line. Worth feeling the fabric yourself.',
    lightCue: 'Second rack by the stone bench · Size 02 in stock · Brushed wool-cashmere that layers cleanly over charcoal trousers.',
    openMap: '240m down Kotto-dori · Floor 1 left alcove · Zero fitting-room wait. Tap below to hold Size 02 anonymously until 18:30.',
    linkedGarmentId: 'aton-coat',
  },
  {
    id: 'spot-omotesando',
    area: '5 min walk · Jingumae Side Street',
    store: 'Atelier Linen & Selvedge',
    walkMins: 5,
    x: 68,
    y: 36,
    whisper: 'If you feel like wandering: a raw Suvin-cotton straight cut here rarely needs hemming for your proportions.',
    lightCue: 'Ask for Size 26 straight selvedge: clean single cuff without altering the original chain-stitch hem.',
    openMap: '420m east toward Jingumae · Independent atelier · 2 pairs in Size 26 available right now.',
    linkedGarmentId: 'ciota-denim',
  },
  {
    id: 'spot-ginza',
    area: '14 min metro · Ginza Six 3F',
    store: 'ATON Flagship Corner',
    walkMins: 14,
    x: 56,
    y: 72,
    whisper: 'Quiet evening note: one sculpted coat in your exact sleeve length is waiting near tonight’s gallery dinner.',
    lightCue: 'Ginza Six 3F north corner · 1 left in Size 02 · Warm enough for tonight’s 9°C drop.',
    openMap: 'Direct Chiyoda/Ginza line · Hold anonymously under code MA-402 until 18:30.',
    linkedGarmentId: 'aton-coat',
  },
];

export const INITIAL_UAP_PERMISSIONS = [
  { id: 'auralee', brand: 'AURALEE Aoyama', scope: 'Fit match only (no raw cm)', enabled: true },
  { id: 'ginzasix', brand: 'Ginza Six / ATON', scope: 'Anonymous Booth Hold', enabled: true },
  { id: 'scanbe', brand: 'Wacoal SCANBE base', scope: 'Time-series posture sync', enabled: true },
  { id: 'nicholson', brand: 'Studio Nicholson JP', scope: 'Cross-brand size translation', enabled: false },
];
