import type { Product } from "./products";

type Placement = { id: string; afterRow: number };

type GridItem<Content extends Placement> =
  | { kind: "product"; product: Product; productIndex: number }
  | { kind: "rich"; content: Content };

// Products are already filtered and sliced. Rich items do not change their indices.
export function composeGrid<Content extends Placement>(
  products: readonly Product[],
  columns: number,
  placements: readonly Content[],
): GridItem<Content>[] {
  const placementsBeforeProduct = new Map<number, Content[]>();
  const hasMeasuredColumns = Number.isSafeInteger(columns) && columns > 0;

  for (const placement of hasMeasuredColumns ? placements : []) {
    if (!Number.isSafeInteger(placement.afterRow) || placement.afterRow < 1) continue;

    const index = columns * placement.afterRow;
    // Row numbers are one-based: after row 2 in a four-column grid, insert
    // before the ninth product. Without that product, the banner would trail the grid.
    if (index >= products.length) continue;

    const entries = placementsBeforeProduct.get(index);
    if (entries) entries.push(placement);
    else placementsBeforeProduct.set(index, [placement]);
  }

  const items: GridItem<Content>[] = [];
  products.forEach((product, productIndex) => {
    for (const content of placementsBeforeProduct.get(productIndex) ?? []) {
      items.push({ kind: "rich", content });
    }
    items.push({ kind: "product", product, productIndex });
  });
  return items;
}
