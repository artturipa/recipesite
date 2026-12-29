import { createElement } from "react";
import Markdown from "marked-react";
import imageLoader, { canOptimize } from "lib/image-loader";

const renderer = {
  // The recipe title is the only h1 on the page, so headings in the text go one level down.
  heading(children, level) {
    return createElement(
      `h${Math.min(level + 1, 6)}`,
      { key: this.elementId },
      children
    );
  },
  image(src, alt) {
    return (
      <img
        key={this.elementId}
        src={canOptimize(src) ? imageLoader({ src, width: 1200 }) : src}
        alt={alt}
        loading="lazy"
      />
    );
  },
};

// List items that can be ticked off. An item with its own list is a heading, so it has no box.
const checkableRenderer = {
  ...renderer,
  listItem(children) {
    const isGroup = [children].flat(Infinity).some((x) => x?.type === "ul" || x?.type === "ol");
    return (
      <li key={this.elementId}>
        {isGroup ? (
          children
        ) : (
          <label>
            <input type="checkbox" />
            <span>{children}</span>
          </label>
        )}
      </li>
    );
  },
};

export default function RecipeText({ content, checkable }) {
  return (
    <Markdown renderer={checkable ? checkableRenderer : renderer}>
      {content}
    </Markdown>
  );
}
