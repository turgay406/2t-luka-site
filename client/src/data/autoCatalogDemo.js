export const autoFallbackProducts = [
  {
    _id: 'auto_1',
    name: 'Bosch On Fren Balatasi Seti',
    description: 'OEM uyumlu sessiz fren balatasi seti.',
    price: 2890,
    salePrice: 2390,
    sku: 'BOS-FREN-001',
    stockCode: 'FRN-001',
    oemCode: '8V0698151D',
    stock: 18,
    rating: 4.8,
    reviewCount: 124,
    soldCount: 340,
    isFeatured: true,
    createdAt: new Date().toISOString(),
    images: ['https://images.unsplash.com/photo-1613214150384-a24eb7f0b8e4?w=1200&auto=format&fit=crop&q=80'],
    brand: { name: 'Bosch' },
    category: { name: 'Fren Sistemleri' }
  },
  {
    _id: 'auto_2',
    name: 'Mann Hava Filtresi',
    description: 'Yuksek hava akisi ve uzun omur sunan filtre.',
    price: 890,
    salePrice: 720,
    sku: 'MAN-FLTR-002',
    stockCode: 'FLT-002',
    oemCode: 'C27009',
    stock: 34,
    rating: 4.7,
    reviewCount: 89,
    soldCount: 280,
    isFeatured: true,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    images: ['https://images.unsplash.com/photo-1487754180451-c456f719a1fc?w=1200&auto=format&fit=crop&q=80'],
    brand: { name: 'Mann-Filter' },
    category: { name: 'Filtreler' }
  },
  {
    _id: 'auto_3',
    name: 'Castrol EDGE 5W-30 4L',
    description: 'Turbo dizel ve benzinli motorlar icin tam sentetik yag.',
    price: 2140,
    salePrice: 1890,
    sku: 'CAS-YAG-003',
    stockCode: 'YAG-003',
    oemCode: 'LL04-5W30',
    stock: 26,
    rating: 4.9,
    reviewCount: 172,
    soldCount: 410,
    isFeatured: true,
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    images: ['https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=1200&auto=format&fit=crop&q=80'],
    brand: { name: 'Castrol' },
    category: { name: 'Motor Yağları' }
  },
  {
    _id: 'auto_4',
    name: 'Philips H7 X-treme Vision',
    description: 'Gece surus guvenligi icin yuksek performansli ampul.',
    price: 1240,
    salePrice: 990,
    sku: 'PHL-LGT-004',
    stockCode: 'AYD-004',
    oemCode: 'H7-12972XV',
    stock: 15,
    rating: 4.6,
    reviewCount: 67,
    soldCount: 160,
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    images: ['https://images.unsplash.com/photo-1517520287167-4bbf64a00d66?w=1200&auto=format&fit=crop&q=80'],
    brand: { name: 'Philips' },
    category: { name: 'Aydınlatma' }
  },
  {
    _id: 'auto_5',
    name: 'Monroe On Amortisor Takimi',
    description: 'Sehir ici ve uzun yol kullaniminda dengeli surus saglar.',
    price: 5490,
    salePrice: 4890,
    sku: 'MON-SUS-005',
    stockCode: 'SUS-005',
    oemCode: 'E4700',
    stock: 9,
    rating: 4.8,
    reviewCount: 45,
    soldCount: 92,
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    images: ['https://images.unsplash.com/photo-1615906655593-ad0386982a0f?w=1200&auto=format&fit=crop&q=80'],
    brand: { name: 'Monroe' },
    category: { name: 'Süspansiyon' }
  },
  {
    _id: 'auto_6',
    name: 'Varta 72Ah AGM Aku',
    description: 'Start-stop destekli araclar icin guclu aku cozumudur.',
    price: 6390,
    salePrice: 5790,
    sku: 'VAR-ELK-006',
    stockCode: 'ELK-006',
    oemCode: '580901080',
    stock: 7,
    rating: 4.9,
    reviewCount: 53,
    soldCount: 75,
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    images: ['https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=1200&auto=format&fit=crop&q=80'],
    brand: { name: 'Varta' },
    category: { name: 'Elektrik' }
  },
  {
    _id: 'auto_7',
    name: 'Delphi ABS Sensoru',
    description: 'ABS sistemleri icin hassas hiz olcum sensori.',
    price: 1740,
    salePrice: 1490,
    sku: 'DEL-SNS-007',
    stockCode: 'SNS-007',
    oemCode: 'SS20364',
    stock: 12,
    rating: 4.5,
    reviewCount: 39,
    soldCount: 68,
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    images: ['https://images.unsplash.com/photo-1613214149922-f1809c99b414?w=1200&auto=format&fit=crop&q=80'],
    brand: { name: 'Delphi' },
    category: { name: 'Sensörler' }
  },
  {
    _id: 'auto_8',
    name: 'Hella Sol Stop Lambasi',
    description: 'Arac arka aydinlatma grubuna birebir uyumlu stop lambasi.',
    price: 2840,
    salePrice: 2480,
    sku: 'HEL-KPR-008',
    stockCode: 'KPR-008',
    oemCode: '9EL354678011',
    stock: 11,
    rating: 4.6,
    reviewCount: 28,
    soldCount: 51,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    images: ['https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&auto=format&fit=crop&q=80'],
    brand: { name: 'Hella' },
    category: { name: 'Kaporta ve Koruma' }
  }
];

export const autoCategoryMeta = {
  'Fren Sistemleri': {
    icon: '🛞',
    color: '#dc2626',
    desc: 'Balata, disk, kampana ve hidrolik fren cozumleri',
    trending: true,
    subCategories: ['Balata', 'Disk', 'Kaliper', 'Hidrolik']
  },
  Filtreler: {
    icon: '🧰',
    color: '#2563eb',
    desc: 'Hava, yag, polen ve yakit filtreleri',
    trending: true,
    subCategories: ['Hava', 'Yag', 'Polen', 'Yakit']
  },
  'Motor Yağları': {
    icon: '🛢️',
    color: '#16a34a',
    desc: 'Binek ve hafif ticari araclar icin yag ve bakim urunleri',
    trending: true,
    subCategories: ['5W-30', '5W-40', 'Katki', 'Bakim Seti']
  },
  'Aydınlatma': {
    icon: '💡',
    color: '#f59e0b',
    desc: 'Far, stop, sis ve ampul grubu urunleri',
    subCategories: ['Far', 'Stop', 'Ampul', 'Sis']
  },
  'Süspansiyon': {
    icon: '⚙️',
    color: '#7c3aed',
    desc: 'Amortisor, yay ve yol tutus cozumleri',
    subCategories: ['Amortisor', 'Yay', 'Z-Rot', 'Burc']
  },
  Elektrik: {
    icon: '🔋',
    color: '#0891b2',
    desc: 'Aku, sarj ve elektrik sistemlerine yonelik urunler',
    subCategories: ['Aku', 'Alternator', 'Mars', 'Sigorta']
  },
  'Sensörler': {
    icon: '📟',
    color: '#e11d48',
    desc: 'ABS, map, krank ve sicaklik sensorleri',
    subCategories: ['ABS', 'MAP', 'Krank', 'Sicaklik']
  },
  'Kaporta ve Koruma': {
    icon: '🚘',
    color: '#0f766e',
    desc: 'Stop, ayna, muhafaza ve koruma grubu parcalar',
    subCategories: ['Stop', 'Ayna', 'Muhafaza', 'Tampon']
  }
};

export const autoBrandMeta = {
  Bosch: { color: '#e10600', country: 'Almanya', founded: 1886, desc: 'OEM ve premium servis kalitesi', featured: true, rating: 4.8 },
  'Mann-Filter': { color: '#f5c400', country: 'Almanya', founded: 1941, desc: 'Filtrasyon uzmanligi', featured: true, rating: 4.7 },
  Castrol: { color: '#0f8a4b', country: 'Ingiltere', founded: 1899, desc: 'Yag ve performans urunleri', featured: true, rating: 4.9 },
  Philips: { color: '#0055a4', country: 'Hollanda', founded: 1891, desc: 'Aydinlatma ve elektrik cozumleri', featured: true, rating: 4.6 },
  Monroe: { color: '#1f2937', country: 'ABD', founded: 1916, desc: 'Suspansiyon ve surus konforu', rating: 4.8 },
  Varta: { color: '#1d4ed8', country: 'Almanya', founded: 1887, desc: 'Aku ve enerji cozumleri', featured: true, rating: 4.9 },
  Delphi: { color: '#2563eb', country: 'Ingiltere', founded: 1994, desc: 'Elektronik ve sensor sistemleri', rating: 4.5 },
  Hella: { color: '#f59e0b', country: 'Almanya', founded: 1899, desc: 'Aydinlatma ve elektronik uzmanligi', rating: 4.6 },
  Valeo: { color: '#16a34a', country: 'Fransa', founded: 1923, desc: 'OEM sinifi debriyaj ve aydinlatma', featured: true, rating: 4.7 },
  NGK: { color: '#dc2626', country: 'Japonya', founded: 1936, desc: 'Buji ve atesleme sistemleri', rating: 4.7 },
  SKF: { color: '#0ea5e9', country: 'Isvec', founded: 1907, desc: 'Rulman ve aktarma cozumleri', rating: 4.7 },
  Continental: { color: '#facc15', country: 'Almanya', founded: 1871, desc: 'Kayis ve guvenlik sistemleri', rating: 4.8 },
  Behr: { color: '#7c3aed', country: 'Almanya', founded: 1905, desc: 'Sogutma ve termostat cozumleri', rating: 4.5 },
  'Liqui Moly': { color: '#2563eb', country: 'Almanya', founded: 1957, desc: 'Katki ve performans kimyasallari', rating: 4.8 }
};

export const headerCategories = [
  { name: 'Fren Sistemleri', emoji: '🛞', color: '#dc2626' },
  { name: 'Filtreler', emoji: '🧰', color: '#2563eb' },
  { name: 'Motor Yağları', emoji: '🛢️', color: '#16a34a' },
  { name: 'Aydınlatma', emoji: '💡', color: '#f59e0b' },
  { name: 'Süspansiyon', emoji: '⚙️', color: '#7c3aed' },
  { name: 'Elektrik', emoji: '🔋', color: '#0891b2' },
  { name: 'Sensörler', emoji: '📟', color: '#e11d48' },
  { name: 'Kaporta ve Koruma', emoji: '🚘', color: '#0f766e' }
];

export const autoSearchSuggestions = [
  'Bosch fren balatasi',
  'Mann hava filtresi',
  '5W-30 motor yagi',
  'H7 far ampulu',
  'Varta 72Ah aku',
  'ABS sensoru',
  'OEM kod ile parca',
  'Plakadan parca ara'
];

export const buildFallbackCategories = (products = autoFallbackProducts) => {
  const counts = products.reduce((acc, product) => {
    const name = product?.category?.name || 'Diger';
    acc[name] = (acc[name] || 0) + 1;
    return acc;
  }, {});

  return Object.keys(counts).map((name, index) => {
    const meta = autoCategoryMeta[name] || {};
    return {
      _id: `cat_${index + 1}`,
      name,
      count: counts[name],
      ...meta
    };
  });
};

export const buildFallbackBrands = (products = autoFallbackProducts) => {
  const counts = products.reduce((acc, product) => {
    const name = product?.brand?.name || 'Genel';
    acc[name] = (acc[name] || 0) + 1;
    return acc;
  }, {});

  return Object.keys(counts).map((name, index) => {
    const meta = autoBrandMeta[name] || {};
    return {
      _id: `brand_${index + 1}`,
      name,
      count: counts[name],
      initial: name[0]?.toUpperCase() || 'G',
      verified: true,
      rating: meta.rating || 4.6,
      country: meta.country || 'Global',
      founded: meta.founded || 2000,
      desc: meta.desc || 'Servis ve yedek parca markasi',
      featured: Boolean(meta.featured),
      color: meta.color || '#1f2937'
    };
  });
};
