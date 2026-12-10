/**
 * Seed data for QA Playground TokoQA Store
 */

export const SEED_USERS = [
  {
    id: 'user-customer',
    username: 'customer',
    password: 'rahasia123',
    role: 'customer',
    name: 'Customer Demo (Rina)',
    email: 'customer@tokoqa.com',
    status: 'active',
    balance: 1000000
  },
  {
    id: 'user-budi',
    username: 'budi',
    password: 'password123',
    role: 'customer',
    name: 'Budi Santoso',
    email: 'budi@example.com',
    status: 'active',
    balance: 500000
  },
  {
    id: 'user-siti',
    username: 'siti',
    password: 'password123',
    role: 'customer',
    name: 'Siti Rahma',
    email: 'siti@example.com',
    status: 'active',
    balance: 750000
  },
  {
    id: 'user-admin',
    username: 'admin',
    password: 'admin123',
    role: 'admin',
    name: 'Administrator QA',
    email: 'admin@tokoqa.com',
    status: 'active',
    balance: 0
  },
  {
    id: 'user-terkunci',
    username: 'terkunci',
    password: 'rahasia123',
    role: 'customer',
    name: 'Akun Terkunci',
    email: 'terkunci@example.com',
    status: 'locked',
    balance: 0
  }
];

export const SEED_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Kopi Arabika Gayo Single Origin 250g',
    category: 'Minuman',
    price: 85000,
    stock: 25,
    rating: 4.8,
    reviewCount: 12,
    description: 'Biji kopi arabika pilihan dari dataran tinggi Gayo Aceh dengan cita rasa fruity dan aroma semerbak.',
    image: '/images/products/kopi-gayo.jpg'
  },
  {
    id: 'prod-2',
    name: 'Wireless Mechanical Keyboard RGB',
    category: 'Elektronik',
    price: 450000,
    stock: 12,
    rating: 4.7,
    reviewCount: 9,
    description: 'Keyboard mekanik 68-key switch cokelat dengan koneksi dual mode Bluetooth 5.0 dan kabel Type-C.',
    image: '/images/products/keyboard.jpg'
  },
  {
    id: 'prod-3',
    name: 'Kaos Polos Cotton Combed 30s Hitam',
    category: 'Pakaian',
    price: 55000,
    stock: 50,
    rating: 4.5,
    reviewCount: 34,
    description: 'Bahan katun combed 30s adem, lembut dan nyaman dipakai sehari-hari. Jahitan rantai standar distro.',
    image: '/images/products/kaos-hitam.jpg'
  },
  {
    id: 'prod-4',
    name: 'Botol Minum Tumbler Stainless 500ml',
    category: 'Peralatan Rumah',
    price: 120000,
    stock: 30,
    rating: 4.9,
    reviewCount: 22,
    description: 'Tumbler vakum insulasi ganda tahan air panas & dingin hingga 12 jam, anti bocor dan food grade.',
    image: '/images/products/tumbler.jpg'
  },
  {
    id: 'prod-5',
    name: 'Headphone Noise Cancelling Wireless',
    category: 'Elektronik',
    price: 650000,
    stock: 8,
    rating: 4.6,
    reviewCount: 15,
    description: 'Headphone over-ear peredam bising aktif (ANC) dengan baterai tahan hingga 30 jam pemakaian.',
    image: '/images/products/headphone.jpg'
  },
  {
    id: 'prod-6',
    name: 'Mouse Gaming Ergonomis 16000 DPI',
    category: 'Elektronik',
    price: 275000,
    stock: 15,
    rating: 4.4,
    reviewCount: 8,
    description: 'Sensor optik presisi tinggi, 6 tombol yang dapat diprogram, dan pencahayaan RGB dinamis.',
    image: '/images/products/mouse.jpg'
  },
  {
    id: 'prod-7',
    name: 'Tas Ransel Laptop Anti Maling Waterproof',
    category: 'Fashion & Tas',
    price: 210000,
    stock: 20,
    rating: 4.8,
    reviewCount: 19,
    description: 'Backpack stylish muat laptop hingga 15.6 inch, dilengkapi slot USB port dan kompartemen tersembunyi.',
    image: '/images/products/backpack.jpg'
  },
  {
    id: 'prod-8',
    name: 'Lampu Meja LED Fleksibel Rechargeable',
    category: 'Peralatan Rumah',
    price: 95000,
    stock: 5,
    rating: 4.3,
    reviewCount: 6,
    description: 'Lampu baca meja dengan 3 tingkat kecerahan, leher fleksibel 360 derajat, dan baterai baterai tanam 1800mAh.',
    image: '/images/products/lampu-meja.jpg'
  }
];

export const SEED_COUPONS = [
  {
    code: 'HEMAT10',
    type: 'percentage',
    discount: 10,
    minPurchase: 50000,
    maxDiscount: 25000,
    expiresAt: '2030-12-31T23:59:59.000Z',
    isActive: true,
    description: 'Diskon 10% minimal belanja Rp 50.000 (maks potongan Rp 25.000)'
  },
  {
    code: 'HEMAT50K',
    type: 'fixed',
    discount: 50000,
    minPurchase: 200000,
    maxDiscount: 50000,
    expiresAt: '2030-12-31T23:59:59.000Z',
    isActive: true,
    description: 'Potongan Rp 50.000 minimal belanja Rp 200.000'
  },
  {
    code: 'KADALUARSA',
    type: 'percentage',
    discount: 50,
    minPurchase: 10000,
    maxDiscount: 50000,
    expiresAt: '2020-01-01T00:00:00.000Z',
    isActive: false,
    description: 'Kupon promo sudah kedaluwarsa'
  }
];

export const SEED_REVIEWS = [
  {
    id: 'rev-1',
    productId: 'prod-1',
    userName: 'Budi Santoso',
    rating: 5,
    comment: 'Aromanya wangi sekali dan acidity-nya pas! Sangat cocok untuk V60 pagi hari.',
    createdAt: '2026-03-10T10:00:00.000Z'
  },
  {
    id: 'rev-2',
    productId: 'prod-1',
    userName: 'Dewi Lestari',
    rating: 4,
    comment: 'Pengiriman cepat, kemasan kedap udara mantap.',
    createdAt: '2026-03-15T14:30:00.000Z'
  },
  {
    id: 'rev-3',
    productId: 'prod-2',
    userName: 'Siti Rahma',
    rating: 5,
    comment: 'Suara switch cokelat mantap, koneksi bluetooth stabil di MacOS dan Windows.',
    createdAt: '2026-03-12T09:20:00.000Z'
  },
  {
    id: 'rev-4',
    productId: 'prod-3',
    userName: 'Ahmad Faiz',
    rating: 4,
    comment: 'Ukuran pas L, bahannya adem tidak gerah dicuci berulang kali tidak melar.',
    createdAt: '2026-03-18T16:45:00.000Z'
  }
];

export const SEED_ADDRESSES = [
  {
    id: 1,
    userId: 'user-customer',
    label: 'Rumah',
    recipient: 'Rina Wulandari',
    recipientName: 'Rina Wulandari',
    phone: '081234567890',
    street: 'Jl. Asia Afrika 8',
    addressLine: 'Jl. Asia Afrika 8',
    city: 'Bandung',
    postalCode: '40115',
    isDefault: true,
    isPrimary: true,
    createdAt: '2026-10-03T08:15:00.000Z',
    updatedAt: '2026-10-03T08:15:00.000Z'
  },
  {
    id: 'addr-1',
    userId: 'user-budi',
    recipientName: 'Budi Santoso',
    phone: '081234567890',
    addressLine: 'Jl. Sudirman No. 45, RT 01/RW 02',
    city: 'Jakarta Selatan',
    postalCode: '12190',
    isPrimary: true
  },
  {
    id: 'addr-2',
    userId: 'user-budi',
    recipientName: 'Budi (Kantor)',
    phone: '081234567890',
    addressLine: 'Gedung Menara Mandiri Lt. 12, Kav. 54-55',
    city: 'Jakarta Pusat',
    postalCode: '10210',
    isPrimary: false
  },
  {
    id: 'addr-3',
    userId: 'user-siti',
    recipientName: 'Siti Rahma',
    phone: '089876543210',
    addressLine: 'Jl. Dago No. 108',
    city: 'Bandung',
    postalCode: '40132',
    isPrimary: true
  }
];

export const SEED_ORDERS = [
  {
    id: 'ORD-20261101-1030',
    userId: 'user-customer',
    username: 'customer',
    recipientName: 'Rina Wulandari',
    name: 'Rina Wulandari',
    items: [
      {
        productId: 'prod-2',
        name: 'Mouse Wireless Ergonomis Silent Click',
        price: 185000,
        qty: 1,
        quantity: 1,
        subtotal: 185000
      }
    ],
    totalQty: 1,
    subtotal: 185000,
    shipping: 'reguler',
    shippingFee: 0,
    shippingLabel: 'Reguler',
    shippingEta: '3 sampai 5 hari kerja',
    couponCode: 'HEMAT10',
    discountAmount: 18500,
    total: 166500,
    status: 'Baru',
    paymentMethod: 'bank_transfer',
    createdAt: '2026-11-01T10:30:00.000Z',
    shippingAddress: {
      recipientName: 'Rina Wulandari',
      phone: '081234567890',
      addressLine: 'Jl. Asia Afrika 8',
      city: 'Bandung',
      postalCode: '40115'
    }
  },
  {
    id: 'ORD-20260301-001',
    userId: 'user-budi',
    recipientName: 'Budi Santoso',
    items: [
      {
        productId: 'prod-1',
        name: 'Kopi Arabika Gayo Single Origin 250g',
        price: 85000,
        quantity: 2,
        subtotal: 170000
      }
    ],
    subtotal: 170000,
    shippingFee: 15000,
    couponCode: 'HEMAT10',
    discountAmount: 17000,
    total: 168000,
    status: 'selesai',
    paymentMethod: 'bank_transfer',
    createdAt: '2026-03-01T08:15:00.000Z',
    shippingAddress: {
      recipientName: 'Budi Santoso',
      phone: '081234567890',
      addressLine: 'Jl. Sudirman No. 45, RT 01/RW 02',
      city: 'Jakarta Selatan',
      postalCode: '12190'
    }
  }
];
