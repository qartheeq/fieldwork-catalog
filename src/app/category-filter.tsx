import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import styles from "./storefront.module.css";

function categoryLabel(category: string | null) {
  if (category === null) return "All products";
  return category === "jewelery" ? "Jewelry" : category.charAt(0).toUpperCase() + category.slice(1);
}

export function CategoryFilter({
  categories,
  selected,
  onChange,
}: {
  categories: readonly string[];
  selected: string | null;
  onChange: (category: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const popupId = useId();
  const dropdown = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    dropdown.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
    function dismissOutside(event: PointerEvent) {
      if (event.target instanceof Node && !dropdown.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [open]);

  function choose(category: string | null) {
    onChange(category);
    setOpen(false);
    trigger.current?.focus();
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    if (!open) return;
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      trigger.current?.focus();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;

    const options = Array.from(dropdown.current?.querySelectorAll<HTMLButtonElement>("button[aria-pressed]") ?? []);
    const current = options.findIndex((option) => option === document.activeElement);
    if (current < 0) return;
    event.preventDefault();
    const step = event.key === "ArrowDown" ? 1 : -1;
    options[(current + step + options.length) % options.length]?.focus();
  }

  return (
    <div className={styles.filters}>
      <span aria-hidden="true">Category</span>
      <div
        className={styles.categoryFilter}
        ref={dropdown}
        onKeyDown={handleKey}
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
        }}
      >
        <button
          type="button"
          className={styles.categoryTrigger}
          ref={trigger}
          aria-label={`Category: ${categoryLabel(selected)}`}
          aria-expanded={open}
          aria-controls={popupId}
          onClick={() => setOpen(!open)}
        >
          {categoryLabel(selected)}
          <span className={styles.categoryChevron} aria-hidden="true" />
        </button>
        <div id={popupId} className={styles.categoryOptions} role="group" aria-label="Category options" hidden={!open}>
          {[null, ...categories].map((category) => (
            <button
              key={category ?? ""}
              type="button"
              aria-pressed={selected === category}
              onClick={() => choose(category)}
            >
              {categoryLabel(category)}
            </button>
          ))}
        </div>
      </div>
      <button type="button" className={styles.action} disabled={selected === null} onClick={() => choose(null)}>
        Clear filter
      </button>
    </div>
  );
}
