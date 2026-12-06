import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  ChevronsUpDown,
  Minus,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import StatusBadge from "./StatusBadge";
import { formatCurrency } from "../utils/stock";

// Clickable column header. Props: label, sortKey, sort, onSort, align.
function SortHeader({ label, sortKey, sort, onSort, align = "left" }) {
  const active = sort.key === sortKey;
  const Icon = !active
    ? ChevronsUpDown
    : sort.dir === "asc"
      ? ChevronUp
      : ChevronDown;
  return (
    <th
      className={`px-4 py-3 font-semibold ${align === "right" ? "text-right" : "text-left"}`}
      aria-sort={
        active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"
      }
    >
      <button
        onClick={() => onSort(sortKey)}
        className={`inline-flex items-center gap-1 hover:text-charcoal ${active ? "text-charcoal" : ""}`}
      >
        {label}
        <Icon
          className={`h-3.5 w-3.5 ${active ? "" : "opacity-50"}`}
          aria-hidden="true"
        />
      </button>
    </th>
  );
}

// Props:
//   products    - array of products from MongoDB
//   onEdit      - (product) => void
//   onDelete    - (product) => void
//   onAdjust    - (product, delta) => void   (the +1 / -1 stepper)
//   adjustingId - id of the product whose stepper request is in flight
export default function ProductTable({
  products,
  onEdit,
  onDelete,
  onAdjust,
  adjustingId,
}) {
  // Sorting state lives here: which column, and which direction.
  const [sort, setSort] = useState({ key: null, dir: "asc" });

  const handleSort = (key) =>
    setSort((prev) =>
      prev.key === key
        ? { key, dir: prev.dir === "asc" ? "desc" : "asc" }
        : { key, dir: "asc" },
    );

  const rows = sort.key
    ? [...products].sort((a, b) => {
        const av = a[sort.key];
        const bv = b[sort.key];
        const result =
          typeof av === "string"
            ? av.localeCompare(bv, undefined, { sensitivity: "base" })
            : av - bv;
        return sort.dir === "asc" ? result : -result;
      })
    : products;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-sm">
        <thead className="border-b-2 border-charcoal text-[13px] text-steel">
          <tr>
            <SortHeader
              label="Product"
              sortKey="name"
              sort={sort}
              onSort={handleSort}
            />
            <SortHeader
              label="Category"
              sortKey="category"
              sort={sort}
              onSort={handleSort}
            />
            <SortHeader
              label="Price"
              sortKey="price"
              sort={sort}
              onSort={handleSort}
              align="right"
            />
            <SortHeader
              label="In stock"
              sortKey="quantity"
              sort={sort}
              onSort={handleSort}
              align="left"
            />
            <th className="px-4 py-3 text-right font-semibold">Reorder at</th>
            <th className="px-4 py-3 text-left font-semibold">Status</th>
            <th className="px-4 py-3 text-right font-semibold">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-rule">
          {rows.length === 0 && (
            <tr>
              <td colSpan={7} className="px-4 py-14 text-center text-steel">
                <img
                  src="/images/empty-boxes.png"
                  alt="No matches"
                  className="mx-auto mb-3 h-20 w-20 object-contain"
                />
                No products match these filters. Clear the search or add a new
                product.
              </td>
            </tr>
          )}
          {rows.map((p) => {
            const busy = adjustingId === p._id;
            return (
              <tr key={p._id} className="hover:bg-floor/50">
                <td className="px-4 py-3">
                  <p className="font-semibold">{p.name}</p>
                  <p className="num text-xs tracking-wide text-steel">
                    {p.sku}
                  </p>
                </td>
                <td className="px-4 py-3">{p.category}</td>
                <td className="num px-4 py-3 text-right">
                  {formatCurrency(p.price)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-start gap-2">
                    <div className="inline-flex items-center border border-rule bg-white">
                      <button
                        onClick={() => onAdjust(p, -1)}
                        disabled={busy || p.quantity === 0}
                        aria-label={`Remove one ${p.name}`}
                        className="flex h-8 w-8 items-center justify-center hover:bg-hazard hover:text-[#181b1e] disabled:opacity-30 disabled:hover:bg-transparent"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span
                        className={`num min-w-[3rem] border-x border-rule px-2 text-center font-semibold ${
                          p.quantity === 0 ? "text-brick" : ""
                        }`}
                      >
                        {p.quantity}
                      </span>
                      <button
                        onClick={() => onAdjust(p, 1)}
                        disabled={busy}
                        aria-label={`Add one ${p.name}`}
className="flex h-8 w-8 items-center justify-center hover:bg-hazard hover:text-[#181b1e] disabled:opacity-30 disabled:hover:bg-transparent"                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <span className="w-10 text-xs text-steel">{p.unit}</span>
                  </div>
                </td>
                <td className="num px-4 py-3 text-right">{p.reorderLevel}</td>
                <td className="px-4 py-3">
                  <StatusBadge
                    quantity={p.quantity}
                    reorderLevel={p.reorderLevel}
                  />
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <button
                      onClick={() => onEdit(p)}
                      aria-label={`Edit ${p.name}`}
                      className="p-2 text-steel hover:bg-charcoal hover:text-white"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDelete(p)}
                      aria-label={`Delete ${p.name}`}
                      className="p-2 text-steel hover:bg-brick hover:text-white"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
