import { supabase } from "@/integrations/supabase/client";

export type Product = {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAt?: number;
  images: string[];
  category: string;
  gender: "men" | "women" | "unisex";
  colors: { name: string; hex: string }[];
  sizes: string[];
  isNew?: boolean;
  isSale?: boolean;
  isBestseller?: boolean;
  featured?: boolean;
  stock: number;
  fabric: string;
  care: string;
  description: string;
};

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price: number | string;
  compare_at_price: number | string | null;
  category: string;
  gender: string;
  images: string[];
  sizes: string[];
  colors: unknown;
  stock: number;
  featured: boolean;
  is_new: boolean;
  is_sale: boolean;
  is_bestseller: boolean;
  fabric: string | null;
  care: string | null;
  active: boolean;
};

function mapRow(r: ProductRow): Product {
  const colors = Array.isArray(r.colors)
    ? (r.colors as Array<{ name: string; hex: string }>)
    : [];
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    description: r.description ?? "",
    price: Number(r.price),
    compareAt: r.compare_at_price != null ? Number(r.compare_at_price) : undefined,
    category: r.category,
    gender: (r.gender as Product["gender"]) ?? "unisex",
    images: r.images ?? [],
    sizes: r.sizes ?? [],
    colors,
    stock: r.stock,
    featured: r.featured,
    isNew: r.is_new,
    isSale: r.is_sale,
    isBestseller: r.is_bestseller,
    fabric: r.fabric ?? "",
    care: r.care ?? "",
  };
}

const SELECT =
  "id,slug,name,description,price,compare_at_price,category,gender,images,sizes,colors,stock,featured,is_new,is_sale,is_bestseller,fabric,care,active";

export async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select(SELECT)
    .eq("active", true)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as unknown as ProductRow[]).map(mapRow);
}

export async function fetchProductBySlug(slug: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from("products")
    .select(SELECT)
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  if (error) throw error;
  return data ? mapRow(data as unknown as ProductRow) : null;
}

export async function fetchProductsByIds(ids: string[]): Promise<Product[]> {
  if (ids.length === 0) return [];
  const { data, error } = await supabase
    .from("products")
    .select(SELECT)
    .in("id", ids);
  if (error) throw error;
  return (data as unknown as ProductRow[]).map(mapRow);
}

export const CATEGORIES = [
  { slug: "new", label: "New Arrivals", filter: (p: Product) => !!p.isNew },
  { slug: "men", label: "Men", filter: (p: Product) => p.gender === "men" || p.gender === "unisex" },
  { slug: "women", label: "Women", filter: (p: Product) => p.gender === "women" || p.gender === "unisex" },
  { slug: "oversized", label: "Oversized", filter: (p: Product) => p.category === "oversized" },
  { slug: "hoodies", label: "Hoodies", filter: (p: Product) => p.category === "hoodies" },
  { slug: "tshirts", label: "T-Shirts", filter: (p: Product) => p.category === "tshirts" },
  { slug: "cargo", label: "Cargo", filter: (p: Product) => p.category === "cargo" },
  { slug: "accessories", label: "Accessories", filter: (p: Product) => p.category === "accessories" },
  { slug: "sale", label: "Sale", filter: (p: Product) => !!p.isSale },
] as const;

import { queryOptions } from "@tanstack/react-query";

export const productsQueryOptions = queryOptions({
  queryKey: ["products"],
  queryFn: fetchProducts,
});

export const productBySlugQueryOptions = (slug: string) =>
  queryOptions({
    queryKey: ["product", slug],
    queryFn: () => fetchProductBySlug(slug),
  });
