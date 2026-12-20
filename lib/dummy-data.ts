export type Product = {
  id: string;
  name: string;
  slug: string;
  price: number;
  originalPrice?: number;
  category: string;
  collectionSlug: string;
  image: string;
  images: string[];
  description: string;
  details: string[];
  inStock: boolean;
  badge?: string;
  rating: number;
  reviewCount: number;
};

export type Collection = {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  productCount: number;
};

export const COLLECTIONS: Collection[] = [
  {
    id: "col-1",
    name: "Summer Glow",
    slug: "summer-glow",
    description:
      "Light, radiant pieces that shimmer in the sunshine. Perfect for warm days and golden evenings.",
    image:
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1200&q=80",
    productCount: 8,
  },
  {
    id: "col-2",
    name: "Midnight Luxe",
    slug: "midnight-luxe",
    description:
      "Sophisticated and dramatic — jewels that come alive under the stars.",
    image:
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=1200&q=80",
    productCount: 6,
  },
  {
    id: "col-3",
    name: "Rose Garden",
    slug: "rose-garden",
    description:
      "Soft, romantic rose gold tones for the woman who embraces her inner bloom.",
    image:
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=1200&q=80",
    productCount: 7,
  },
  {
    id: "col-4",
    name: "Classic Gold",
    slug: "classic-gold",
    description:
      "Timeless gold pieces that never go out of style. Elegant, refined, forever.",
    image:
      "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=1200&q=80",
    productCount: 10,
  },
  {
    id: "col-5",
    name: "Boho Spirit",
    slug: "boho-spirit",
    description:
      "Free-spirited designs with natural textures and earthy charm for the adventurous soul.",
    image:
      "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=1200&q=80",
    productCount: 5,
  },
];

export const PRODUCTS: Product[] = [
  {
    id: "p-1",
    name: "Delicate Gold Chain Necklace",
    slug: "delicate-gold-chain-necklace",
    price: 89,
    category: "Necklaces",
    collectionSlug: "classic-gold",
    image:
      "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=800&q=80",
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80",
      "https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=800&q=80",
    ],
    description:
      "A whisper-thin 18k gold-plated chain necklace that drapes effortlessly. Perfect for layering or wearing alone for an understated elegance.",
    details: [
      "18k gold-plated brass",
      "Length: 45cm + 5cm extension",
      "Lobster claw clasp",
      "Hypoallergenic",
    ],
    inStock: true,
    badge: "Bestseller",
    rating: 4.9,
    reviewCount: 142,
  },
  {
    id: "p-2",
    name: "Pearl Drop Necklace",
    slug: "pearl-drop-necklace",
    price: 125,
    category: "Necklaces",
    collectionSlug: "classic-gold",
    image:
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80",
      "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=800&q=80",
    ],
    description:
      "A single freshwater pearl suspended on a fine gold chain. Timeless, feminine, and utterly graceful.",
    details: [
      "Freshwater cultured pearl",
      "18k gold-plated sterling silver",
      "Length: 42cm",
      "Pearl size: 8–9mm",
    ],
    inStock: true,
    rating: 4.8,
    reviewCount: 87,
  },
  {
    id: "p-3",
    name: "Rose Gold Ring Set",
    slug: "rose-gold-ring-set",
    price: 65,
    originalPrice: 85,
    category: "Rings",
    collectionSlug: "rose-garden",
    image:
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&q=80",
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80",
    ],
    description:
      "A set of three stacking rings in rosy gold tones — mix and match to create your perfect combination.",
    details: [
      "Set of 3 rings",
      "Rose gold-plated 925 sterling silver",
      "Available sizes: 5–9",
      "Tarnish resistant",
    ],
    inStock: true,
    badge: "Sale",
    rating: 4.7,
    reviewCount: 213,
  },
  {
    id: "p-4",
    name: "Crystal Solitaire Ring",
    slug: "crystal-solitaire-ring",
    price: 299,
    category: "Rings",
    collectionSlug: "midnight-luxe",
    image:
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=800&q=80",
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=800&q=80",
    ],
    description:
      "A sparkling AAA cubic zirconia solitaire set in a sleek white gold-plated band. The ultimate statement piece.",
    details: [
      "AAA cubic zirconia, 1.5ct",
      "White gold-plated 925 sterling silver",
      "Available sizes: 5–9",
      "Gift box included",
    ],
    inStock: true,
    badge: "New",
    rating: 4.9,
    reviewCount: 54,
  },
  {
    id: "p-5",
    name: "Gold Charm Bracelet",
    slug: "gold-charm-bracelet",
    price: 75,
    category: "Bracelets",
    collectionSlug: "classic-gold",
    image:
      "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&q=80",
      "https://images.unsplash.com/photo-1611591437281-460bf0881229?w=800&q=80",
    ],
    description:
      "A dainty gold chain bracelet adorned with delicate charms — stars, hearts, and crescent moons for the dreamer in you.",
    details: [
      "18k gold-plated brass",
      "Adjustable: 16–20cm",
      "Lobster claw clasp",
      "5 mixed charms included",
    ],
    inStock: true,
    rating: 4.8,
    reviewCount: 176,
  },
  {
    id: "p-6",
    name: "Crystal Beaded Bracelet",
    slug: "crystal-beaded-bracelet",
    price: 45,
    category: "Bracelets",
    collectionSlug: "summer-glow",
    image:
      "https://images.unsplash.com/photo-1611591437281-460bf0881229?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1611591437281-460bf0881229?w=800&q=80",
      "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&q=80",
    ],
    description:
      "Vibrant faceted crystal beads in soft summer hues strung on an elastic cord. Stackable and effortlessly chic.",
    details: [
      "Faceted crystal glass beads",
      "Elastic cord — one size fits all",
      "Available in 4 color palettes",
      "Sold as single bracelet",
    ],
    inStock: true,
    badge: "Popular",
    rating: 4.6,
    reviewCount: 302,
  },
  {
    id: "p-7",
    name: "Pearl Stud Earrings",
    slug: "pearl-stud-earrings",
    price: 55,
    category: "Earrings",
    collectionSlug: "classic-gold",
    image:
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80",
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80",
    ],
    description:
      "Classic freshwater pearl studs with an 18k gold-plated post. The one pair you'll reach for every single day.",
    details: [
      "Freshwater cultured pearls",
      "18k gold-plated 925 silver posts",
      "Pearl size: 7–8mm",
      "Butterfly backs included",
    ],
    inStock: true,
    rating: 4.9,
    reviewCount: 398,
  },
  {
    id: "p-8",
    name: "Gold Hoop Earrings",
    slug: "gold-hoop-earrings",
    price: 69,
    originalPrice: 90,
    category: "Earrings",
    collectionSlug: "summer-glow",
    image:
      "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=800&q=80",
      "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=800&q=80",
    ],
    description:
      "Medium-sized polished gold hoops with a subtle twist texture. The perfect balance between casual and dressy.",
    details: [
      "18k gold-plated 925 silver",
      "Diameter: 35mm",
      "Hinged closure",
      "Hypoallergenic posts",
    ],
    inStock: true,
    badge: "Sale",
    rating: 4.7,
    reviewCount: 224,
  },
  {
    id: "p-9",
    name: "Boho Beaded Anklet",
    slug: "boho-beaded-anklet",
    price: 35,
    category: "Anklets",
    collectionSlug: "boho-spirit",
    image:
      "https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=800&q=80",
      "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=800&q=80",
    ],
    description:
      "A bohemian anklet featuring tiny turquoise and gold seed beads. Wear it through every season — it goes with everything.",
    details: [
      "Seed beads & natural stones",
      "Adjustable length: 22–26cm",
      "Lobster claw clasp",
      "Waterproof cord",
    ],
    inStock: true,
    rating: 4.6,
    reviewCount: 119,
  },
  {
    id: "p-10",
    name: "Pearl Hair Pins Set",
    slug: "pearl-hair-pins-set",
    price: 28,
    category: "Hair Accessories",
    collectionSlug: "rose-garden",
    image:
      "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=800&q=80",
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80",
    ],
    description:
      "A set of six delicate pearl-tipped bobby pins in gold and rose gold tones. Elevate any hairstyle in seconds.",
    details: [
      "Set of 6 pins",
      "Faux pearl tips",
      "Gold & rose gold mix",
      "Suitable for all hair types",
    ],
    inStock: true,
    badge: "New",
    rating: 4.8,
    reviewCount: 87,
  },
  {
    id: "p-11",
    name: "Layered Necklace Set",
    slug: "layered-necklace-set",
    price: 110,
    category: "Necklaces",
    collectionSlug: "midnight-luxe",
    image:
      "https://images.unsplash.com/photo-1611048267451-e6ed903d4c1c?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1611048267451-e6ed903d4c1c?w=800&q=80",
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800&q=80",
    ],
    description:
      "Three pre-layered gold necklaces of varying lengths for an effortlessly curated look — no styling needed.",
    details: [
      "Set of 3 necklaces",
      "18k gold-plated brass",
      "Lengths: 40cm / 45cm / 50cm",
      "Anti-tangle design",
    ],
    inStock: true,
    badge: "Bestseller",
    rating: 4.9,
    reviewCount: 163,
  },
  {
    id: "p-12",
    name: "Statement Cuff Bracelet",
    slug: "statement-cuff-bracelet",
    price: 95,
    category: "Bracelets",
    collectionSlug: "boho-spirit",
    image:
      "https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1596944924616-7b38e7cfac36?w=800&q=80",
      "https://images.unsplash.com/photo-1611591437281-460bf0881229?w=800&q=80",
    ],
    description:
      "A bold open-ended cuff with intricate engraved floral patterns. One size, adjustable, and impossible to ignore.",
    details: [
      "Brass with 18k gold plating",
      "Open-ended — adjustable fit",
      "Width: 18mm",
      "Engraved floral pattern",
    ],
    inStock: true,
    rating: 4.7,
    reviewCount: 95,
  },
];

export const TESTIMONIALS = [
  {
    id: "t-1",
    name: "Sarah M.",
    location: "Cairo, Egypt",
    avatar: "https://picsum.photos/seed/rodo-t1/80/80",
    rating: 5,
    text: "I ordered the Pearl Drop Necklace and it arrived in the most beautiful packaging. The quality is absolutely stunning — I've received so many compliments already!",
    product: "Pearl Drop Necklace",
  },
  {
    id: "t-2",
    name: "Nour A.",
    location: "Alexandria, Egypt",
    avatar: "https://picsum.photos/seed/rodo-t2/80/80",
    rating: 5,
    text: "RoDo Store is my go-to for gifts and self-treats. The Rose Gold Ring Set is gorgeous and fits perfectly. Fast shipping and lovely presentation!",
    product: "Rose Gold Ring Set",
  },
  {
    id: "t-3",
    name: "Lina K.",
    location: "Dubai, UAE",
    avatar: "https://picsum.photos/seed/rodo-t3/80/80",
    rating: 5,
    text: "Bought the Layered Necklace Set as a birthday gift for my sister and she absolutely loves it. Will definitely be back for more!",
    product: "Layered Necklace Set",
  },
  {
    id: "t-4",
    name: "Mona R.",
    location: "Riyadh, KSA",
    avatar: "https://picsum.photos/seed/rodo-t4/80/80",
    rating: 5,
    text: "The Gold Charm Bracelet is even more beautiful in person. Super lightweight, doesn't tarnish, and the packaging is luxurious. Love this store!",
    product: "Gold Charm Bracelet",
  },
] as const;

export const CATEGORIES = [
  {
    name: "Necklaces",
    slug: "necklaces",
    image:
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&q=80",
    count: 18,
  },
  {
    name: "Rings",
    slug: "rings",
    image:
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&q=80",
    count: 14,
  },
  {
    name: "Bracelets",
    slug: "bracelets",
    image:
      "https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=400&q=80",
    count: 12,
  },
  {
    name: "Earrings",
    slug: "earrings",
    image:
      "https://images.unsplash.com/photo-1630019852942-f89202989a59?w=400&q=80",
    count: 16,
  },
  {
    name: "Anklets",
    slug: "anklets",
    image:
      "https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=400&q=80",
    count: 8,
  },
  {
    name: "Hair Accessories",
    slug: "hair",
    image:
      "https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=400&q=80",
    count: 10,
  },
] as const;
