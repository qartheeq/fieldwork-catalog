import { connection } from "next/server";
import { getProducts } from "../lib/products";
import { Catalog, CatalogError } from "./catalog";
import { Storefront } from "./storefront";

export default async function Page() {
  await connection();
  const result = await getProducts().catch((error: unknown) => {
    console.error("Could not load the product catalog:", error);
    return null;
  });

  return (
    <Storefront>
      {result === null ? <CatalogError /> : <Catalog products={result} />}
    </Storefront>
  );
}
