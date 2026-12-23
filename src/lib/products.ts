export type Product = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: { rate: number; count: number };
};

const PRODUCTS_URL = "https://fakestoreapi.com/products/";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonnegativeNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function isStoreImage(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return url.origin === "https://fakestoreapi.com" && url.pathname.startsWith("/img/");
}

function isProduct(value: unknown): value is Product {
  if (!isRecord(value) || !isRecord(value.rating)) return false;

  return (
    isNonnegativeNumber(value.id) && Number.isSafeInteger(value.id) &&
    typeof value.title === "string" && value.title.trim().length > 0 &&
    isNonnegativeNumber(value.price) &&
    typeof value.description === "string" &&
    typeof value.category === "string" && value.category.trim().length > 0 &&
    isStoreImage(value.image) &&
    isNonnegativeNumber(value.rating.rate) && value.rating.rate <= 5 &&
    isNonnegativeNumber(value.rating.count) && Number.isSafeInteger(value.rating.count)
  );
}

export async function getProducts(): Promise<Product[]> {
  const response = await fetch(PRODUCTS_URL, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Fake Store API returned HTTP ${response.status}`);
  }

  const payload: unknown = await response.json();
  if (!Array.isArray(payload) || !payload.every(isProduct)) {
    throw new Error("Fake Store API returned an invalid product catalog");
  }

  const unique = new Map<number, Product>();
  for (const product of payload) unique.set(product.id, product);
  return [...unique.values()];
}
