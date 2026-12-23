import { Storefront } from "./storefront";
import styles from "./storefront.module.css";

export default function Loading() {
  return (
    <Storefront>
      <p className={styles.status} role="status">Loading products…</p>
      <div className={styles.grid} aria-hidden="true">
        {Array.from({ length: 8 }, (_, index) => <div key={index} className={styles.skeleton} />)}
      </div>
    </Storefront>
  );
}
