import styles from "./storefront.module.css";

export function Storefront({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className={styles.header}>
        <div className={styles.container}>
          <a className={styles.brand} href="/" aria-label="Fieldwork home">fieldwork<span>.</span></a>
        </div>
      </header>
      <main className={styles.container}>
        <div className={styles.intro}>
          <h1>Shop the catalog</h1>
          <p>Browse clothing, jewelry, and electronics.</p>
        </div>
        {children}
      </main>
    </>
  );
}
