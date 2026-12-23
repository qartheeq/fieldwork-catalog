"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { composeGrid } from "../lib/compose-grid";
import type { Product } from "../lib/products";
import { CategoryFilter } from "./category-filter";
import { ProductCard } from "./product-card";
import { catalogRichContent, RichContent } from "./rich-content";
import styles from "./storefront.module.css";

const INITIAL_PRODUCT_COUNT = 8;
const PRODUCT_BATCH_SIZE = 4;

export function Catalog({ products }: { products: Product[] }) {
  const [category, setCategory] = useState<string | null>(null);
  const [limit, setLimit] = useState(INITIAL_PRODUCT_COUNT);
  const [columns, setColumns] = useState(0);
  const grid = useRef<HTMLUListElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  const categories = [...new Set(products.map((product) => product.category))].sort();
  const matches = category === null ? products : products.filter((product) => product.category === category);
  const visible = matches.slice(0, limit);
  const hasVisibleProducts = visible.length > 0;
  const hasMore = visible.length < matches.length;
  const nextLimit = Math.min(visible.length + PRODUCT_BATCH_SIZE, matches.length);
  // Compose after filtering and slicing so rich items never count toward a batch.
  const gridItems = composeGrid(visible, columns, catalogRichContent);

  const loadMore = useCallback(() => {
    // A click and an observer event for the same batch share one target.
    setLimit(nextLimit);
  }, [nextLimit]);

  useEffect(() => {
    const element = grid.current;
    if (!element) return;

    // Leave the banner out of the server render and first client render. Then
    // read the column count from CSS instead of duplicating breakpoint rules.
    const updateColumns = () => setColumns(Number(getComputedStyle(element).getPropertyValue("--columns")));
    updateColumns();
    window.addEventListener("resize", updateColumns);
    return () => window.removeEventListener("resize", updateColumns);
  }, [hasVisibleProducts]);

  useEffect(() => {
    const element = sentinel.current;
    if (!hasMore || !element || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.unobserve(element);
      loadMore();
    }, { rootMargin: "0px 0px 160px 0px" });
    observer.observe(element);
    return () => {
      observer.disconnect();
      observer.takeRecords();
    };
  }, [hasMore, category, loadMore]);

  function selectCategory(next: string | null) {
    if (next === category) return;
    setCategory(next);
    setLimit(INITIAL_PRODUCT_COUNT);
  }

  if (products.length === 0) {
    return <p className={styles.status} role="status">There are no products in the catalog yet.</p>;
  }

  return (
    <section aria-label="Products">
      <div className={styles.toolbar}>
        <CategoryFilter categories={categories} selected={category} onChange={selectCategory} />
        <p className={styles.count} role="status">
          {visible.length} of {matches.length} {matches.length === 1 ? "product" : "products"}
        </p>
      </div>
      {!hasVisibleProducts ? (
        <p className={styles.status}>No products match this category.</p>
      ) : (
        <ul className={styles.grid} ref={grid} role="list">
          {gridItems.map((item) => item.kind === "product" ? (
            <ProductCard key={`product-${item.product.id}`} product={item.product} eager={item.productIndex < 4} />
          ) : (
            <RichContent key={`rich-${item.content.id}`} config={item.content} />
          ))}
        </ul>
      )}
      {hasMore ? (
        <div className={styles.catalogEnd} ref={sentinel}>
          <button type="button" className={styles.action} onClick={loadMore}>Load more</button>
        </div>
      ) : hasVisibleProducts && (
        <p className={styles.catalogEnd}>You’ve reached the end of the results.</p>
      )}
    </section>
  );
}

export function CatalogError() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <div className={styles.status}>
      <h2>Products couldn’t load</h2>
      <p>The catalog is temporarily unavailable. Try again in a moment.</p>
      <button type="button" className={styles.action} disabled={pending} onClick={() => startTransition(() => router.refresh())}>
        {pending ? "Retrying…" : "Try again"}
      </button>
    </div>
  );
}
