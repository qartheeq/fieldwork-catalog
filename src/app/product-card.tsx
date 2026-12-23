import Image from "next/image";
import { useState } from "react";
import type { Product } from "../lib/products";
import styles from "./storefront.module.css";

const prices = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const counts = new Intl.NumberFormat("en-US");

export function ProductCard({ product, eager }: { product: Product; eager: boolean }) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <li className={styles.card} data-product-id={product.id}>
      <div className={styles.productImage}>
        {imageFailed ? <span>Image unavailable</span> : (
          <Image
            src={product.image}
            alt={product.title}
            fill
            sizes="(min-width: 1160px) 265px, (min-width: 1100px) calc(25vw - 25px), (min-width: 560px) calc(50vw - 26px), calc(100vw - 40px)"
            loading={eager ? "eager" : "lazy"}
            onError={() => setImageFailed(true)}
          />
        )}
      </div>
      <div className={styles.cardDetails}>
        <p className={styles.category}>{product.category === "jewelery" ? "Jewelry" : product.category}</p>
        <h2>{product.title}</h2>
        <p className={styles.rating}>
          <span aria-hidden="true">★</span> {product.rating.rate.toFixed(1)}<span className={styles.srOnly}> out of 5</span>
          {" "}({counts.format(product.rating.count)}<span className={styles.srOnly}> reviews</span>)
        </p>
        <div className={styles.cardFooter}>
          <strong>{prices.format(product.price)}</strong>
          <button type="button" className={styles.cartButton} disabled title="Cart is not part of this demo">
            Add to Cart
          </button>
        </div>
      </div>
    </li>
  );
}
