import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  Download,
  Loader2,
  Package,
  PackagePlus,
  PackageX,
  Printer,
  RefreshCw,
  Wallet,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import api, { getErrorMessage } from "../../services/api";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import Toast from "../../components/Toast";
import { formatCurrency } from "../../utils/stock";
import { PRODUCT_COLUMNS, downloadCsv, todayStamp } from "../../utils/csv";

const compact = new Intl.NumberFormat("en-IN", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const todayLong = new Date().toLocaleDateString("en-IN", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [metric, setMetric] = useState("quantity"); // chart toggle: 'quantity' | 'value'
  const [restockingId, setRestockingId] = useState(null);
  const [toast, setToast] = useState(null);

  const closeToast = useCallback(() => setToast(null), []);

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/products/stats");
      setStats(data.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  // Load KPIs once when the page mounts.
  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  // +10 Restock -> PUT /api/products/:id, then refresh the numbers.
  const handleRestock = async (item) => {
    setRestockingId(item._id);
    try {
      await api.put(`/products/${item._id}`, { quantity: item.quantity + 10 });
      setToast({
        type: "success",
        message: `Restocked ${item.name}: +10 ${item.unit}`,
      });
      await fetchStats();
    } catch (err) {
      setToast({ type: "error", message: getErrorMessage(err) });
    } finally {
      setRestockingId(null);
    }
  };

  // Download the reorder queue as a .csv (no backend change needed).
  const handleExportQueue = () => {
    downloadCsv(
      `reorder-queue-${todayStamp()}.csv`,
      PRODUCT_COLUMNS,
      stats.reorderQueue,
    );
    setToast({
      type: "success",
      message: `Exported ${stats.reorderQueue.length} products to CSV`,
    });
  };

  const chartKey = metric === "quantity" ? "totalQuantity" : "totalValue";

  return (
    <div>
      <Toast toast={toast} onClose={closeToast} />

      {/* Everything except the reorder queue is hidden when printing (print:hidden).
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3 print:hidden">
       <div>
  <h1 className="font-display text-4xl font-semibold tracking-tight text-white">Stock position</h1>
  <p className="text-sm text-white/70">As of {todayLong}</p>
</div>
        <button
          onClick={fetchStats}
          disabled={loading}
          className="btn btn-outline"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div> */}
{/* Dark-shaded warehouse header banner */}
      <div className="relative mb-6 overflow-hidden border border-charcoal bg-charcoal px-6 py-5 text-white print:hidden">
        <img
          src="/images/header.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center "
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-charcoal via-charcoal/30 to-charcoal/20"
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-4xl font-semibold tracking-tight">Stock position</h1>
            <p className="text-sm text-white/100">As of {todayLong}</p>
          </div>
          <button onClick={fetchStats} disabled={loading} className="btn btn-primary">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>
      

      {error && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-l-4 border-brick bg-brick/10 px-4 py-3 text-sm font-medium text-brick print:hidden">
          <span>{error}</span>
          <button onClick={fetchStats} className="btn btn-danger btn-sm">
            Try again
          </button>
        </div>
      )}

      {loading && !stats && (
        <div className="flex items-center justify-center gap-2 py-24 text-steel">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading stock figures...
        </div>
      )}

      {stats && (
        <>
          {/* KPI cards: data is passed down to StatCard as props */}
          <div className="grid gap-px border border-rule bg-rule sm:grid-cols-2 xl:grid-cols-4 print:hidden">
            <StatCard
              title="Total products"
              value={stats.totalProducts}
              icon={Package}
              hint="Distinct SKUs in the catalog"
            />
            <StatCard
              title="Inventory value"
              value={formatCurrency(stats.totalValue, 0)}
              icon={Wallet}
              hint="Price x quantity, all products"
            />
            <StatCard
              title="Low stock items"
              value={stats.lowStock}
              icon={AlertTriangle}
              tone="warn"
              hint="At or below reorder level"
            />
            <StatCard
              title="Out of stock items"
              value={stats.outOfStock}
              icon={PackageX}
              tone="danger"
              hint="Quantity is zero"
            />
          </div>

          {/* Category chart */}
          <section className="mt-6 border border-rule bg-paper p-5 print:hidden">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold">
                Stock by category
              </h2>
              <div className="flex gap-4 text-sm font-semibold">
                {[
                  ["quantity", "Units"],
                  ["value", "Value"],
                ].map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setMetric(key)}
                    aria-pressed={metric === key}
                    className={`border-b-2 pb-0.5 ${metric === key ? "border-hazard text-charcoal" : "border-transparent text-steel hover:text-charcoal"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {stats.categories.length === 0 ? (
              <p className="py-12 text-center text-sm text-steel">
                No data yet. Add products on the Inventory page.
              </p>
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.categories}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="2 4"
                      vertical={false}
                      stroke="#c9cdcb"
                    />
                    <XAxis
                      dataKey="category"
                      tickLine={false}
                      axisLine={{ stroke: "#23272b" }}
                      fontSize={13}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      fontSize={12}
                      tickFormatter={(v) => compact.format(v)}
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(242,193,0,0.25)" }}
                      contentStyle={{
                        borderRadius: 2,
                        border: "1px solid #23272b",
                        fontSize: 13,
                      }}
                      formatter={(v) =>
                        metric === "value" ? formatCurrency(v, 0) : `${v} units`
                      }
                      labelStyle={{ fontWeight: 600 }}
                    />
                    <Bar
                      dataKey={chartKey}
                      name={
                        metric === "value" ? "Stock value" : "Units in stock"
                      }
                      fill="#23272b"
                      maxBarSize={72}
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          {/* Reorder queue (this is the part that prints) */}
          <section className="mt-6 border border-rule bg-paper print:mt-0 print:border-0">
            <div className="hazard-stripe print:hidden" aria-hidden="true" />

            <div className="flex flex-wrap items-end justify-between gap-3 px-5 py-4 print:hidden">
              <div>
                <h2 className="font-display text-2xl font-semibold">
                  Reorder queue
                </h2>
                <p className="text-sm text-steel">
                  At or below reorder level, most urgent first.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleExportQueue}
                  disabled={stats.reorderQueue.length === 0}
                  className="btn btn-outline"
                >
                  <Download className="h-4 w-4" /> Export CSV
                </button>
                <button
                  onClick={() => window.print()}
                  disabled={stats.reorderQueue.length === 0}
                  className="btn btn-dark"
                >
                  <Printer className="h-4 w-4" /> Print reorder list
                </button>
              </div>
            </div>

            {/* Only visible on paper */}
            <div className="hidden pb-4 print:block">
              <h1 className="font-display text-4xl font-semibold">
                Restock sheet
              </h1>
              <p className="text-sm">
                Printed {todayLong}. {stats.reorderQueue.length} products at or
                below their reorder level.
              </p>
            </div>

            {stats.reorderQueue.length === 0 ? (
              <div className="flex flex-col items-center px-5 py-10 text-center">
                <img
                  src="/images/empty-boxes.png"
                  alt="All stocked up"
                  className="mb-3 h-20 w-20 object-contain"
                />
                <p className="text-sm text-steel">
                  Everything is above its reorder level.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-sm print:min-w-0">
                  <thead className="border-b-2 border-charcoal text-[13px] text-steel print:text-charcoal">
                    <tr>
                      <th className="px-5 py-3 text-left font-semibold">
                        Product
                      </th>
                      <th className="px-5 py-3 text-left font-semibold">
                        Category
                      </th>
                      <th className="px-5 py-3 text-right font-semibold">
                        In stock
                      </th>
                      <th className="px-5 py-3 text-right font-semibold">
                        Reorder at
                      </th>
                      <th className="px-5 py-3 text-left font-semibold">
                        Status
                      </th>
                      <th className="px-5 py-3 text-right font-semibold print:hidden">
                        Action
                      </th>
                      <th className="hidden px-5 py-3 text-left font-semibold print:table-cell">
                        Order qty
                      </th>
                      <th className="hidden px-5 py-3 text-left font-semibold print:table-cell">
                        Done
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule print:divide-charcoal/40">
                    {stats.reorderQueue.map((item) => (
                      <tr
                        key={item._id}
                        className="hover:bg-floor/50 print:break-inside-avoid"
                      >
                        <td className="px-5 py-3">
                          <p className="font-semibold">{item.name}</p>
                          <p className="num text-xs tracking-wide text-steel">
                            {item.sku}
                          </p>
                        </td>
                        <td className="px-5 py-3">{item.category}</td>
                        <td className="num px-5 py-3 text-right">
                          {item.quantity}{" "}
                          <span className="text-xs text-steel">
                            {item.unit}
                          </span>
                        </td>
                        <td className="num px-5 py-3 text-right">
                          {item.reorderLevel}
                        </td>
                        <td className="px-5 py-3">
                          <StatusBadge
                            quantity={item.quantity}
                            reorderLevel={item.reorderLevel}
                          />
                        </td>
                        <td className="px-5 py-3 text-right print:hidden">
                          <button
                            onClick={() => handleRestock(item)}
                            disabled={restockingId === item._id}
                            className="btn btn-dark btn-sm"
                          >
                            {restockingId === item._id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <PackagePlus className="h-3.5 w-3.5" />
                            )}
                            +10 Restock
                          </button>
                        </td>
                        <td className="hidden px-5 py-3 print:table-cell">
                          <span className="inline-block h-6 w-20 border-b border-charcoal" />
                        </td>
                        <td className="hidden px-5 py-3 print:table-cell">
                          <span className="inline-block h-5 w-5 border border-charcoal" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
