import { Check, ChevronRight, CircleMinus, RotateCcw, Scale, SlidersHorizontal, X } from "lucide-react";
import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState } from "react";

const MAX_SELECTED = 3;
const STORAGE_KEY = "product-comparison:selected-products";

type Product = {
  id: string;
  name: string;
  category: string;
  accent: string;
  specs: Record<string, string>;
};

const products: Product[] = [
  {
    id: "orbit-pro",
    name: "Orbit Pro 14",
    category: "Ultrabook",
    accent: "#14b8a6",
    specs: {
      Price: "$1,249",
      Display: "14.2 in OLED",
      Processor: "Intel Core Ultra 7",
      Memory: "16 GB",
      Storage: "1 TB SSD",
      Battery: "18 hours",
      Weight: "1.24 kg",
      Camera: "12 MP",
      Warranty: "2 years",
    },
  },
  {
    id: "nova-air",
    name: "Nova Air 13",
    category: "Ultraportable",
    accent: "#0ea5e9",
    specs: {
      Price: "$999",
      Display: "13.3 in IPS",
      Processor: "Apple M3",
      Memory: "8 GB",
      Storage: "512 GB SSD",
      Battery: "20 hours",
      Weight: "1.08 kg",
      Camera: "8 MP",
      Warranty: "1 year",
    },
  },
  {
    id: "pixel-studio",
    name: "Pixel Studio 16",
    category: "Creator",
    accent: "#f97316",
    specs: {
      Price: "$1,699",
      Display: "16 in Mini LED",
      Processor: "AMD Ryzen AI 9",
      Memory: "32 GB",
      Storage: "1 TB SSD",
      Battery: "12 hours",
      Weight: "1.86 kg",
      Camera: "12 MP",
      Warranty: "2 years",
    },
  },
  {
    id: "zenbook-slate",
    name: "Zenbook Slate",
    category: "Business",
    accent: "#6366f1",
    specs: {
      Price: "$1,349",
      Display: "14 in IPS",
      Processor: "Intel Core Ultra 5",
      Memory: "16 GB",
      Storage: "512 GB SSD",
      Battery: "16 hours",
      Weight: "1.30 kg",
      Camera: "8 MP",
      Warranty: "3 years",
    },
  },
  {
    id: "apex-g15",
    name: "Apex G15",
    category: "Gaming",
    accent: "#ef4444",
    specs: {
      Price: "$1,499",
      Display: "15.6 in 165Hz",
      Processor: "AMD Ryzen 7",
      Memory: "16 GB",
      Storage: "1 TB SSD",
      Battery: "9 hours",
      Weight: "2.18 kg",
      Camera: "5 MP",
      Warranty: "2 years",
    },
  },
  {
    id: "terra-lite",
    name: "Terra Lite",
    category: "Budget",
    accent: "#22c55e",
    specs: {
      Price: "$729",
      Display: "14 in IPS",
      Processor: "Intel Core i5",
      Memory: "8 GB",
      Storage: "256 GB SSD",
      Battery: "14 hours",
      Weight: "1.41 kg",
      Camera: "5 MP",
      Warranty: "1 year",
    },
  },
  {
    id: "maker-x",
    name: "Maker X Fold",
    category: "Flexible",
    accent: "#a855f7",
    specs: {
      Price: "$1,899",
      Display: "17 in Foldable OLED",
      Processor: "Intel Core Ultra 9",
      Memory: "32 GB",
      Storage: "2 TB SSD",
      Battery: "11 hours",
      Weight: "1.70 kg",
      Camera: "12 MP",
      Warranty: "2 years",
    },
  },
  {
    id: "cloudbook-plus",
    name: "CloudBook Plus",
    category: "Everyday",
    accent: "#0891b2",
    specs: {
      Price: "$849",
      Display: "15.6 in IPS",
      Processor: "Snapdragon X Plus",
      Memory: "16 GB",
      Storage: "512 GB SSD",
      Battery: "22 hours",
      Weight: "1.45 kg",
      Camera: "8 MP",
      Warranty: "1 year",
    },
  },
];

const specRows = [
  "Price",
  "Display",
  "Processor",
  "Memory",
  "Storage",
  "Battery",
  "Weight",
  "Camera",
  "Warranty",
];

function readStoredSelection() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return ["orbit-pro", "nova-air"];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return ["orbit-pro", "nova-air"];
    }

    const validIds = new Set(products.map((product) => product.id));
    return parsed
      .filter((id): id is string => typeof id === "string" && validIds.has(id))
      .slice(0, MAX_SELECTED);
  } catch {
    return ["orbit-pro", "nova-air"];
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
  const [showDifferencesOnly, setShowDifferencesOnly] = useState(false);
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

  const visibleRows = useMemo(() => {
    if (!showDifferencesOnly) {
      return specRows;
    }

    return specRows.filter((row) => hasDifferentValues(row, selectedProducts));
  }, [selectedProducts, showDifferencesOnly]);

  const differenceCount = useMemo(
    () => specRows.filter((row) => hasDifferentValues(row, selectedProducts)).length,
    [selectedProducts],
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
    setShowDifferencesOnly(false);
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
            <RotateCcw size={16} aria-hidden="true" />
            Clear
          </button>
        </div>
      </header>

      <section className="workspace" aria-label="Product comparison widget">
        <aside className="catalog-panel" aria-labelledby="catalog-title">
          <div className="panel-heading">
            <div>
              <p className="section-kicker">Catalog</p>
              <h2 id="catalog-title">Choose products</h2>
            </div>
            <span className="count-badge">{products.length}</span>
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
                  <span className="product-copy">
                    <span className="product-name">{product.name}</span>
                    <span className="product-meta">{product.category}</span>
                  </span>
                  <span className="product-price">{product.specs.Price}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="comparison-panel" aria-labelledby="comparison-title" ref={comparisonRef}>
          <div className="comparison-header">
            <div>
              <p className="section-kicker">Compare</p>
              <h2 id="comparison-title">Selected products</h2>
            </div>
            <div className="comparison-tools">
              <button
                className="toggle-button"
                type="button"
                onClick={() => setShowDifferencesOnly((current) => !current)}
                aria-pressed={showDifferencesOnly}
                disabled={selectedProducts.length < 2}
              >
                <SlidersHorizontal size={16} aria-hidden="true" />
                Differences
              </button>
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
                          <span className="head-accent" style={{ "--accent": product.accent } as CSSProperties} />
                          <span>
                            <strong>{product.name}</strong>
                            <small>{product.category}</small>
                          </span>
                          <button
                            className="icon-button"
                            type="button"
                            onClick={() => removeProduct(product.id)}
                            aria-label={`Remove ${product.name}`}
                            title={`Remove ${product.name}`}
                          >
                            <X size={16} aria-hidden="true" />
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((row) => {
                    const different = hasDifferentValues(row, selectedProducts);

                    return (
                      <tr key={row} className={different ? "is-different" : undefined}>
                        <th scope="row">
                          <span>{row}</span>
                          {different ? <ChevronRight size={15} aria-hidden="true" /> : null}
                        </th>
                        {selectedProducts.map((product) => (
                          <td key={`${product.id}-${row}`}>{product.specs[row]}</td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <footer className="status-bar">
            <span>{differenceCount} differing rows</span>
            <span>{selectedProducts.length ? "Selection is saved locally" : "Waiting for selection"}</span>
          </footer>
        </section>
      </section>
    </main>
  );
}

export default App;
