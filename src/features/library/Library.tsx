import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  GripVertical,
  Plus,
  Search,
  Shapes,
} from "lucide-react";
import { categories, technologies, type Category } from "./registry";
import { TechnologyIcon } from "../../components/Icon";

export function Library({ onAdd }: { onAdd: (technology: string) => void }) {
  const [query, setQuery] = useState("");
  const [closed, setClosed] = useState<Category[]>([
    "Messaging",
    "Infrastructure",
    "Generic",
  ]);
  const filtered = technologies.filter((item) =>
    `${item.label} ${item.category}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  return (
    <aside className="library panel" aria-label="Technology library">
      <div className="panel-heading">
        <div>
          <Shapes size={16} />
          <h2>Components</h2>
        </div>
        <span className="count">{technologies.length}</span>
      </div>
      <div className="library-search">
        <Search size={15} />
        <input
          aria-label="Search components"
          placeholder="Search components..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <kbd>/</kbd>
      </div>
      <div className="library-scroll">
        {categories.map((category) => {
          const items = filtered.filter((item) => item.category === category);
          if (!items.length) return null;
          const collapsed = closed.includes(category) && !query;
          return (
            <section className="category" key={category}>
              <button
                className="category-heading"
                aria-expanded={!collapsed}
                onClick={() =>
                  setClosed((current) =>
                    current.includes(category)
                      ? current.filter((item) => item !== category)
                      : [...current, category],
                  )
                }
              >
                {collapsed ? (
                  <ChevronRight size={13} />
                ) : (
                  <ChevronDown size={13} />
                )}
                <span>
                  {category === "Generic" ? "Generic components" : category}
                </span>
                <small>{items.length}</small>
              </button>
              {!collapsed && (
                <div className="technology-list">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      className="technology-item"
                      draggable
                      onDragStart={(event) => {
                        event.dataTransfer.setData(
                          "application/flowarch",
                          item.id,
                        );
                        event.dataTransfer.effectAllowed = "copy";
                      }}
                      onClick={() => onAdd(item.id)}
                      title={`Add ${item.label}. Drag onto canvas to place.`}
                    >
                      <span
                        className="technology-tile"
                        style={{ background: `${item.color}10` }}
                      >
                        <TechnologyIcon technology={item.id} size={19} />
                      </span>
                      <span>{item.label}</span>
                      <GripVertical className="drag-grip" size={14} />
                      <Plus className="add-glyph" size={14} />
                    </button>
                  ))}
                </div>
              )}
            </section>
          );
        })}
        {!filtered.length && (
          <div className="empty-search">No components match “{query}”.</div>
        )}
      </div>
      <div className="library-tip">
        <span className="tip-icon">
          <Plus size={14} />
        </span>
        <p>
          Drag a component onto the canvas
          <br />
          <span>or click to add it.</span>
        </p>
      </div>
    </aside>
  );
}
