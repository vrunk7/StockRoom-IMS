import { useCallback, useEffect, useState } from "react";
import { Download, Loader2, Plus, Search } from "lucide-react";
import api, { getErrorMessage } from "../../services/api";
import ProductTable from "../../components/ProductTable";
import ProductFormModal from "../../components/ProductFormModal";
import Toast from "../../components/Toast";
import { getStatus } from "../../utils/stock";
import { PRODUCT_COLUMNS, downloadCsv, todayStamp } from "../../utils/csv";

const STATUS_OPTIONS = ["All", "In Stock", "Low Stock", "Out of Stock"];

export default function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // filters
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // modal + delete confirmation
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null); // null = adding a new product
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // +1 / -1 stepper: which product has a request in flight
  const [adjustingId, setAdjustingId] = useState(null);

  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/products");
      setProducts(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // ---- derived data (filters run on the already-loaded list) ----
  const categories = [...new Set(products.map((p) => p.category))].sort();
  const term = search.trim().toLowerCase();
  const filtered = products.filter((p) => {
    const matchesSearch =
      !term ||
      p.name.toLowerCase().includes(term) ||
      p.sku.toLowerCase().includes(term);
    const matchesCategory =
      categoryFilter === "All" || p.category === categoryFilter;
    const matchesStatus =
      statusFilter === "All" || getStatus(p) === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });
  const filtersActive =
    term || categoryFilter !== "All" || statusFilter !== "All";

  // ---- handlers ----
  const openAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };
  const openEdit = (product) => {
    setEditing(product);
    setModalOpen(true);
  };
  const closeModal = useCallback(() => setModalOpen(false), []);

  // Called by ProductFormModal. Errors are re-thrown to the modal so it can show them.
  const handleSave = async (payload) => {
    if (editing) {
      const { data } = await api.put(`/products/${editing._id}`, payload);
      setProducts((prev) =>
        prev.map((p) => (p._id === editing._id ? data.data : p)),
      );
      setToast({ type: "success", message: `${data.data.name} updated` });
    } else {
      const { data } = await api.post("/products", payload);
      setProducts((prev) => [data.data, ...prev]);
      setToast({
        type: "success",
        message: `${data.data.name} added to inventory`,
      });
    }
    setModalOpen(false);
  };

  // Inline stepper: PUT the new quantity straight away, no modal needed.
  const handleAdjust = async (product, delta) => {
    const next = Math.max(0, product.quantity + delta);
    if (next === product.quantity) return;
    setAdjustingId(product._id);
    try {
      const { data } = await api.put(`/products/${product._id}`, {
        quantity: next,
      });
      setProducts((prev) =>
        prev.map((p) => (p._id === product._id ? data.data : p)),
      );
    } catch (err) {
      setToast({ type: "error", message: getErrorMessage(err) });
    } finally {
      setAdjustingId(null);
    }
  };

  // Downloads exactly what the table is showing after search + filters.
  const handleExport = () => {
    if (filtered.length === 0) {
      setToast({
        type: "error",
        message: "Nothing to export. No products match the current filters.",
      });
      return;
    }
    downloadCsv(`inventory-${todayStamp()}.csv`, PRODUCT_COLUMNS, filtered);
    setToast({
      type: "success",
      message: `Exported ${filtered.length} products to CSV`,
    });
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await api.delete(`/products/${deleteTarget._id}`);
      setProducts((prev) => prev.filter((p) => p._id !== deleteTarget._id));
      setToast({ type: "success", message: `${deleteTarget.name} deleted` });
      setDeleteTarget(null);
    } catch (err) {
      setToast({ type: "error", message: getErrorMessage(err) });
    } finally {
      setDeleting(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setCategoryFilter("All");
    setStatusFilter("All");
  };

  return (
    <div>
      <Toast toast={toast} onClose={closeToast} />

      {/* <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-white">
            Inventory
          </h1>
          <p className="text-sm text-white/70">
            Every product on the shelf. Search, adjust counts, add or remove.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleExport}
            disabled={loading || Boolean(error)}
            className="btn btn-outline"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button onClick={openAdd} className="btn btn-primary">
            <Plus className="h-4 w-4" /> Add product
          </button>
        </div>
      </div> */}

      
<div className="relative mb-6 overflow-hidden border border-charcoal bg-charcoal px-6 py-5 text-white print:hidden">
  {/* Warehouse background image */}
  <img
    src="/images/header2.png"
    alt=""
    aria-hidden="true"
    className="absolute inset-0 h-full w-full object-cover object-center"
  />

  {/* Dark overlay for text readability */}
  <div
    className="absolute inset-0 bg-gradient-to-r from-charcoal/30 via-charcoal/20 to-charcoal/20"
    aria-hidden="true"
  />

  {/* Header content */}
  <div className="relative flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="font-display text-4xl font-semibold tracking-tight">
        Inventory
      </h1>
      <p className="text-sm text-white/100">
        Every product on the shelf. Search, adjust counts, add or remove.
      </p>
    </div>

    <div className="flex flex-wrap gap-2">
      <button
        onClick={handleExport}
        disabled={loading || Boolean(error)}
        className="btn btn-outline"
      >
        <Download className="h-4 w-4" />
        Export CSV
      </button>

      <button onClick={openAdd} className="btn btn-primary">
        <Plus className="h-4 w-4" />
        Add product
      </button>
    </div>
  </div>
</div>


      <div className="border border-rule bg-paper">
        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-3 border-b border-rule p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or SKU"
              aria-label="Search products"
              className="field pl-9"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="field w-auto"
          >
            <option value="All">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by stock status"
            className="field w-auto"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s === "All" ? "All statuses" : s}
              </option>
            ))}
          </select>
          {filtersActive && (
            <button
              onClick={clearFilters}
              className="text-sm font-semibold underline underline-offset-4 decoration-hazard decoration-2"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Body: loading / error / table */}
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-24 text-steel">
            <Loader2 className="h-5 w-5 animate-spin" /> Loading products...
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
            <p className="text-sm font-medium text-brick">{error}</p>
            <button onClick={fetchProducts} className="btn btn-dark">
              Try again
            </button>
          </div>
        ) : (
          <>
            <ProductTable
              products={filtered}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
              onAdjust={handleAdjust}
              adjustingId={adjustingId}
            />
            <p className="border-t border-rule px-4 py-3 text-xs text-steel">
              Showing {filtered.length} of {products.length} products
            </p>
          </>
        )}
      </div>

      <ProductFormModal
        isOpen={modalOpen}
        product={editing}
        categories={categories}
        onClose={closeModal}
        onSubmit={handleSave}
      />

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/60 p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            className="w-full max-w-sm border-t-4 border-brick bg-paper p-5 shadow-xl"
          >
            <h2 className="font-display text-3xl font-semibold">
              Delete this product?
            </h2>
            <p className="mt-2 text-sm text-steel">
              <span className="font-semibold text-charcoal">
                {deleteTarget.name}
              </span>{" "}
              ({deleteTarget.sku}) will be removed permanently.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="btn btn-outline"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="btn btn-danger"
              >
                {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                Delete product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
