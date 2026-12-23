# Fieldwork catalog

A product listing built with Next.js App Router, TypeScript, and CSS Modules for the Loblaw Digital interview assignment.

## Run locally

Use Node.js 22 or later and npm:

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run typecheck` to check types or `npm run build` to verify the production build.

## Catalog flow

- [The server page](src/app/page.tsx) fetches Fake Store API once per request. The [product service](src/lib/products.ts) validates the response and deduplicates by product ID. The page handles loading, an empty catalog, and errors with a retry.
- The [client catalog](src/app/catalog.tsx) derives categories from the full catalog and filters before slicing. Changing or clearing a filter resets the view to eight matches. Scrolling or clicking **Load more** reveals four more at a time. No extra product requests are needed: the upstream API has a limit but no page or cursor pagination.
- The [grid stylesheet](src/app/storefront.module.css) defines one column below 560px, two from 560px, and four from 1100px. Without `IntersectionObserver`, **Load more** still works.

## Configure rich content

Edit the `catalogRichContent` array in [rich-content.tsx](src/app/rich-content.tsx). Each entry needs a unique `id`, a registered `type`, a one-based `afterRow`, and that component's `props`. For example:

```ts
{
  id: "gift-promotion",
  type: "promotion",
  afterRow: 2,
  props: {
    title: "Make it a gift",
    description: "Find something for them in jewelry, clothing, and tech.",
  },
}
```

Change `afterRow` to move the banner, or remove the entry to hide it. The [pure grid composer](src/lib/compose-grid.ts) uses the CSS column count and only the visible products. A banner after row 2 follows 2, 4, or 8 products depending on the layout. It appears only when another product follows, and never contributes to a product count.

To add a new type:

1. Define its props in `RichContentProps`.
2. Register a component under the same key in `richComponents`. Return the content only; the shared wrapper spans the full grid width.
3. Add a configuration entry using the new type and props. No changes are needed in the grid or composer.

## Limitations

The catalog and images depend on Fake Store API availability. Prices use USD. **Add to Cart** is display-only; there is no cart or checkout. The app targets Chrome and Edge 111+, Firefox 111+, and Safari 16.4+.

## AI tooling

OpenAI Codex assisted with planning, API investigation, implementation, and verification.
