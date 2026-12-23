import { createElement, type ComponentType } from "react";
import styles from "./storefront.module.css";

type RichContentProps = {
  promotion: { title: string; description: string };
};
type ContentType = keyof RichContentProps;

const richComponents: { [Kind in ContentType]: ComponentType<RichContentProps[Kind]> } = {
  promotion: ({ title, description }) => (
    <div className={styles.promotion}>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  ),
};

// Each configuration type accepts only the props of its registered component.
type RichContentConfig<Type extends ContentType = ContentType> = {
  [Kind in Type]: {
    id: string;
    type: Kind;
    afterRow: number;
    props: RichContentProps[Kind];
  };
}[Type];

export const catalogRichContent: readonly RichContentConfig[] = [
  {
    id: "gift-promotion",
    type: "promotion",
    afterRow: 2,
    props: {
      title: "Make it a gift",
      description: "Find something for them in jewelry, clothing, and tech.",
    },
  },
];

export function RichContent<Type extends ContentType>({ config }: { config: RichContentConfig<Type> }) {
  const Component: ComponentType<RichContentProps[Type]> = richComponents[config.type];
  return (
    <li className={styles.richItem}>
      {createElement(Component, config.props)}
    </li>
  );
}
