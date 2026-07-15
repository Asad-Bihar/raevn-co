import hero from "@/assets/hero.jpg";
import c1 from "@/assets/collection-1.jpg";
import c2 from "@/assets/collection-2.jpg";
import c3 from "@/assets/collection-3.jpg";

export type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAt?: number;
  images: string[];
  category: "hoodies" | "tshirts" | "cargo" | "oversized" | "accessories";
  gender: "men" | "women" | "unisex";
  colors: { name: string; hex: string }[];
  sizes: string[];
  isNew?: boolean;
  isSale?: boolean;
  isBestseller?: boolean;
  fabric: string;
  care: string;
  description: string;
};

const gallery = [hero, c1, c2, c3];

export const PRODUCTS: Product[] = [
  {
    id: "p01", slug: "eclipse-oversized-hoodie",
    name: "Eclipse Oversized Hoodie",
    price: 4890, compareAt: 6200,
    images: [c2, hero, c1],
    category: "hoodies", gender: "unisex",
    colors: [{ name: "Onyx", hex: "#0b0b0b" }, { name: "Cream", hex: "#efe7d6" }],
    sizes: ["S", "M", "L", "XL"],
    isNew: true, isBestseller: true, isSale: true,
    fabric: "480 GSM brushed loopback cotton",
    care: "Cold machine wash. Do not tumble dry. Iron inside out.",
    description: "A weighted, boxed-shoulder hoodie cut from heavyweight loopback cotton. Dropped shoulders, ribbed cuffs, and a soft brushed interior for a considered everyday silhouette.",
  },
  {
    id: "p02", slug: "atelier-cashmere-coat",
    name: "Atelier Cashmere Coat",
    price: 24900,
    images: [hero, c1, c3],
    category: "oversized", gender: "women",
    colors: [{ name: "Cream", hex: "#efe7d6" }, { name: "Camel", hex: "#a68b5b" }],
    sizes: ["XS", "S", "M", "L"],
    isNew: true,
    fabric: "90% wool, 10% cashmere",
    care: "Dry clean only.",
    description: "A tailored longline overcoat in a wool-cashmere blend. Notched lapel, single-button closure, dropped shoulder, and a fluid A-line drape.",
  },
  {
    id: "p03", slug: "monolith-cargo-trouser",
    name: "Monolith Cargo Trouser",
    price: 5490,
    images: [c3, c1, hero],
    category: "cargo", gender: "unisex",
    colors: [{ name: "Sand", hex: "#c9b48a" }, { name: "Onyx", hex: "#0b0b0b" }],
    sizes: ["28", "30", "32", "34", "36"],
    isBestseller: true,
    fabric: "Heavyweight ripstop cotton",
    care: "Machine wash cold. Line dry.",
    description: "Utility silhouette reworked. Bellow pockets, articulated knee, and a tapered leg finished with a raw hem.",
  },
  {
    id: "p04", slug: "aurum-ribbed-tee",
    name: "Aurum Ribbed Tee",
    price: 2290,
    images: [c1, c3, hero],
    category: "tshirts", gender: "women",
    colors: [{ name: "Cream", hex: "#efe7d6" }, { name: "Bone", hex: "#dfd6c1" }],
    sizes: ["XS", "S", "M", "L"],
    isNew: true,
    fabric: "Rib-knit modal cotton",
    care: "Cold wash inside out. Reshape and lay flat.",
    description: "A second-skin ribbed tank with a scooped neckline and elongated hem. Made to layer.",
  },
  {
    id: "p05", slug: "noir-crewneck",
    name: "Noir Heavyweight Crewneck",
    price: 4290,
    images: [c2, hero, c3],
    category: "hoodies", gender: "men",
    colors: [{ name: "Onyx", hex: "#0b0b0b" }],
    sizes: ["S", "M", "L", "XL", "XXL"],
    isBestseller: true,
    fabric: "440 GSM garment-dyed fleece",
    care: "Cold machine wash.",
    description: "The house crewneck. Boxy body, dropped shoulder, garment-dyed for a lived-in hand.",
  },
  {
    id: "p06", slug: "gilded-chain-necklace",
    name: "Gilded Chain Necklace",
    price: 3490,
    images: [c2, hero, c1],
    category: "accessories", gender: "unisex",
    colors: [{ name: "Gold", hex: "#c9a25a" }],
    sizes: ["One size"],
    isNew: true,
    fabric: "18k gold-plated brass",
    care: "Store away from moisture. Wipe with a soft cloth.",
    description: "A weighted curb chain finished in 18k gold plating. Signature RAEVN clasp.",
  },
  {
    id: "p07", slug: "silhouette-wide-leg",
    name: "Silhouette Wide-Leg Trouser",
    price: 6890,
    images: [hero, c1, c3],
    category: "oversized", gender: "women",
    colors: [{ name: "Onyx", hex: "#0b0b0b" }],
    sizes: ["XS", "S", "M", "L"],
    fabric: "Wool suiting",
    care: "Dry clean recommended.",
    description: "High-rise tailored trouser with a fluid wide leg and a clean, unbroken hem.",
  },
  {
    id: "p08", slug: "prism-boxy-tee",
    name: "Prism Boxy Tee",
    price: 1990, compareAt: 2690,
    images: [c1, c2, c3],
    category: "tshirts", gender: "unisex",
    colors: [{ name: "Cream", hex: "#efe7d6" }, { name: "Onyx", hex: "#0b0b0b" }, { name: "Sand", hex: "#c9b48a" }],
    sizes: ["S", "M", "L", "XL"],
    isSale: true,
    fabric: "220 GSM combed cotton",
    care: "Machine wash cold.",
    description: "A boxy, mid-weight tee with a slightly dropped shoulder and clean neckline.",
  },
];

export function getProduct(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug);
}

export const CATEGORIES = [
  { slug: "new", label: "New Arrivals", filter: (p: Product) => p.isNew },
  { slug: "men", label: "Men", filter: (p: Product) => p.gender === "men" || p.gender === "unisex" },
  { slug: "women", label: "Women", filter: (p: Product) => p.gender === "women" || p.gender === "unisex" },
  { slug: "oversized", label: "Oversized", filter: (p: Product) => p.category === "oversized" },
  { slug: "hoodies", label: "Hoodies", filter: (p: Product) => p.category === "hoodies" },
  { slug: "tshirts", label: "T-Shirts", filter: (p: Product) => p.category === "tshirts" },
  { slug: "cargo", label: "Cargo", filter: (p: Product) => p.category === "cargo" },
  { slug: "accessories", label: "Accessories", filter: (p: Product) => p.category === "accessories" },
  { slug: "sale", label: "Sale", filter: (p: Product) => p.isSale },
] as const;

export { gallery };
