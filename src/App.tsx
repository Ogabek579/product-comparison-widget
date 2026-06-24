import { Check, CircleMinus, Scale, Trash2 } from "lucide-react";
import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState } from "react";

const MAX_SELECTED = 3;
const STORAGE_KEY = "product-comparison:selected-products";

type Product = {
  id: string;
  name: string;
  accent: string;
  image: string;
  specs: Record<string, string>;
};

const products: Product[] = [
  {
    id: "iphone-15",
    name: "iPhone 15",
    accent: "#0f8d8a",
    image: "/products/iphone-15.png",
    specs: {
      Battery: "3,349 mAh",
      Display: "6.1\" Super Retina XDR",
      Weight: "171 g",
      Price: "$799",
    },
  },
  {
    id: "samsung-s24",
    name: "Samsung Galaxy S24",
    accent: "#0f8d8a",
    image: "/products/samsung-s24.png",
    specs: {
      Battery: "4,000 mAh",
      Display: "6.2\" Dynamic AMOLED 2X",
      Weight: "167 g",
      Price: "$799",
    },
  },
  {
    id: "google-pixel-8",
    name: "Google Pixel 8",
    accent: "#38a6e8",
    image: "/products/google-pixel-8.png",
    specs: {
      Battery: "4,575 mAh",
      Display: "6.2\" Actua OLED",
      Weight: "187 g",
      Price: "$699",
    },
  },
  {
    id: "oneplus-12",
    name: "OnePlus 12",
    accent: "#374151",
    image: "/products/oneplus-12.png",
    specs: {
      Battery: "5,400 mAh",
      Display: "6.82\" ProXDR AMOLED",
      Weight: "220 g",
      Price: "$699",
    },
  },
  {
    id: "xiaomi-14",
    name: "Xiaomi 14",
    accent: "#f5b565",
    image: "/products/xiaomi-14.png",
    specs: {
      Battery: "4,610 mAh",
      Display: "6.36\" AMOLED",
      Weight: "193 g",
      Price: "$649",
    },
  },
  {
    id: "nothing-phone-2",
    name: "Nothing Phone (2)",
    accent: "#9fded0",
    image: "/products/nothing-phone-2.png",
    specs: {
      Battery: "4,700 mAh",
      Display: "6.7\" Flexible OLED",
      Weight: "201 g",
      Price: "$599",
    },
  },
];

const specRows = ["Battery", "Display", "Weight", "Price"];

function readStoredSelection() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return ["iphone-15", "samsung-s24"];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return ["iphone-15", "samsung-s24"];
    }

    const validIds = new Set(products.map((product) => product.id));
    return parsed
      .filter((id): id is string => typeof id === "string" && validIds.has(id))
      .slice(0, MAX_SELECTED);
  } catch {
    return ["iphone-15", "samsung-s24"];
  }
}

function hasDifferentValues(row: string, selectedProducts: Product[]) {
  if (selectedProducts.length < 2) {
    return false;
  }

  return new Set(selectedProducts.map((product) => product.specs[row])).size > 1;
}

function App() {
  const [selectedIds, setSelectedIds] = useState<string[]>(readStoredSelection);
  const comparisonRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedIds));
  }, [selectedIds]);

  const selectedProducts = useMemo(
    () =>
      selectedIds
        .map((id) => products.find((product) => product.id === id))
        .filter((product): product is Product => Boolean(product)),
    [selectedIds],
  );

  function toggleProduct(productId: string) {
    setSelectedIds((current) => {
      if (current.includes(productId)) {
        return current.filter((id) => id !== productId);
      }

      if (current.length >= MAX_SELECTED) {
        return current;
      }

      return [...current, productId];
    });
  }

  function removeProduct(productId: string) {
    setSelectedIds((current) => current.filter((id) => id !== productId));
  }

  function resetSelection() {
    setSelectedIds([]);
  }

  function scrollToComparison() {
    comparisonRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const isAtLimit = selectedIds.length >= MAX_SELECTED;

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <h1>Product Comparison</h1>
        </div>
        <div className="topbar-actions">
          <div className="selection-pill">
            <Check size={16} aria-hidden="true" />
            <span>
              Selected {selectedIds.length}/{MAX_SELECTED}
            </span>
          </div>
          <button
            className="primary-button"
            type="button"
            onClick={scrollToComparison}
            disabled={selectedIds.length === 0}
          >
            <Scale size={17} aria-hidden="true" />
            Compare
          </button>
          <button className="ghost-button" type="button" onClick={resetSelection}>
            <Trash2 size={17} aria-hidden="true" />
            Clear
          </button>
        </div>
      </header>

      <section className="workspace" aria-label="Product comparison widget">
        <aside className="catalog-panel" aria-labelledby="catalog-title">
          <div className="panel-heading">
            <div>
              <h2 id="catalog-title">Products</h2>
            </div>
          </div>

          <div className="product-list">
            {products.map((product) => {
              const selected = selectedIds.includes(product.id);
              const disabled = !selected && isAtLimit;

              return (
                <button
                  className="product-row"
                  type="button"
                  key={product.id}
                  onClick={() => toggleProduct(product.id)}
                  disabled={disabled}
                  aria-pressed={selected}
                >
                  <span className="product-mark" style={{ "--accent": product.accent } as CSSProperties}>
                    {selected ? <Check size={15} aria-hidden="true" /> : null}
                  </span>
                  <span className="product-thumb" aria-hidden="true">
                    <img src={product.image} alt="" />
                  </span>
                  <span className="product-copy">
                    <span className="product-name">{product.name}</span>
                    <span className="product-meta">{product.specs.Price}</span>
                  </span>
                  <span className="product-action">Add to compare</span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="comparison-panel" aria-labelledby="comparison-title" ref={comparisonRef}>
          <div className="comparison-header">
            <div>
              <h2 id="comparison-title">
                Compare <span className="count-badge">{selectedProducts.length}</span>
              </h2>
            </div>
          </div>

          {selectedProducts.length === 0 ? (
            <div className="empty-state">
              <CircleMinus size={28} aria-hidden="true" />
              <h3>No products selected</h3>
              <p>Select up to three products from the catalog to build a comparison table.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col" className="feature-column">
                      Feature
                    </th>
                    {selectedProducts.map((product) => (
                      <th scope="col" key={product.id}>
                        <div className="table-product-head">
                          <span className="head-image" style={{ "--accent": product.accent } as CSSProperties}>
                            <img src={product.image} alt="" />
                          </span>
                          <span>
                            <strong>{product.name}</strong>
                            <small>{product.specs.Price}</small>
                          </span>
                          <button
                            className="icon-button"
                            type="button"
                            onClick={() => removeProduct(product.id)}
                            aria-label={`Remove ${product.name}`}
                            title={`Remove ${product.name}`}
                          >
                            <Trash2 size={16} aria-hidden="true" />
                            Remove
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {specRows.map((row) => {
                    const different = hasDifferentValues(row, selectedProducts);

                    return (
                      <tr key={row} className={different ? "is-different" : undefined}>
                        <th scope="row">
                          <span>{row}</span>
                        </th>
                        {selectedProducts.map((product, index) => {
                          const isComparisonHighlight = selectedProducts.length > 1 && index === 1 && row !== "Price";
                          const tone = row === "Weight" ? "higher" : "lower";

                          return (
                            <td
                              key={`${product.id}-${row}`}
                              className={isComparisonHighlight ? `value-highlight ${tone}` : undefined}
                            >
                              {product.specs[row]}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <footer className="status-bar">
            <strong>Differences</strong>
            <span className="legend-item higher">
              <span />
              Higher is better
            </span>
            <span className="legend-item lower">
              <span />
              Lower is better
            </span>
            <span className="showing-count">Showing {specRows.length} of {specRows.length}</span>
          </footer>
        </section>
      </section>
    </main>
  );
}

export default App;
