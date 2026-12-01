"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { FaCar, FaFileInvoiceDollar, FaHome, FaQuestionCircle, FaShoppingBag, FaUtensils } from "react-icons/fa";
import { useInView } from "@/lib/useInView";

const expenseCategories = ["Food", "Travel", "Bills", "Shopping", "Health", "Education", "Entertainment", "Other"];
const transactionIconOptions = [
  { value: "receipt", label: "Receipt", Icon: FaFileInvoiceDollar },
  { value: "shopping", label: "Shopping", Icon: FaShoppingBag },
  { value: "food", label: "Food", Icon: FaUtensils },
  { value: "travel", label: "Travel", Icon: FaCar },
  { value: "home", label: "Home", Icon: FaHome },
];

const iconComponentMap = transactionIconOptions.reduce((acc, option) => {
  acc[option.value] = option.Icon;
  return acc;
}, {});

const resolveExpenseIconKey = (transaction) => {
  const rawIcon = String(transaction?.icon || "")
    .trim()
    .toLowerCase();

  const aliasMap = {
    food: "food",
    travel: "travel",
    bills: "receipt",
    shopping: "shopping",
    health: "receipt",
    education: "receipt",
    entertainment: "shopping",
    other: "receipt",
  };

  if (iconComponentMap[rawIcon]) return rawIcon;
  if (aliasMap[rawIcon] && iconComponentMap[aliasMap[rawIcon]]) return aliasMap[rawIcon];

  const categoryKey = String(transaction?.category || "")
    .trim()
    .toLowerCase();
  if (aliasMap[categoryKey] && iconComponentMap[aliasMap[categoryKey]]) return aliasMap[categoryKey];

  return "receipt";
};

const formatCurrency = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

const formatDateInput = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0];
};

const getLinePoints = (series, maxValue) =>
  series
    .map((point, index) => {
      const x = series.length === 1 ? 0 : (index / (series.length - 1)) * 100;
      const y = 36 - (point.value / maxValue) * 28;
      return `${x},${y}`;
    })
    .join(" ");

export default function ExpensePage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [form, setForm] = useState({
    title: "",
    amount: "",
    category: "Food",
    icon: "receipt",
    date: formatDateInput(new Date()),
  });

  const fetchData = async () => {
    try {
      const res = await fetch("/api/transactions", { credentials: "include" });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      setUsername(data.username || "");
      setImageUrl(data.imageUrl || "");
      setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
    } catch (error) {
      console.error("Failed to fetch expense data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [router]);

  const expenseTransactions = useMemo(
    () => transactions.filter((txn) => txn.type === "expense"),
    [transactions]
  );

  const expenseTotal = useMemo(
    () => expenseTransactions.reduce((sum, txn) => sum + Number(txn.amount || 0), 0),
    [expenseTransactions]
  );

  const recentExpensesForChart = useMemo(
    () =>
      expenseTransactions
        .filter((txn) => txn.date)
        .slice(0, 7)
        .reverse()
        .map((txn) => ({
          id: txn._id,
          label: new Date(txn.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
          value: Number(txn.amount || 0),
        })),
    [expenseTransactions]
  );

  const chartMax = Math.max(...recentExpensesForChart.map((item) => item.value), 1);
  const chartMid = Math.round(chartMax / 2);
  const linePoints = getLinePoints(recentExpensesForChart, chartMax);
  const areaPoints = `0,36 ${linePoints} 100,36`;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddExpense = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    const amountNumber = Number(form.amount);
    if (!form.title.trim() || !form.category || !form.date || !amountNumber || amountNumber <= 0) {
      setErrorMessage("Please fill all fields with a valid amount.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/transactions", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          amount: amountNumber,
          category: form.category,
          icon: form.icon,
          date: form.date,
          type: "expense",
        }),
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        setErrorMessage(payload.message || "Failed to add expense.");
        return;
      }

      setForm({
        title: "",
        amount: "",
        category: "Food",
        icon: "receipt",
        date: formatDateInput(new Date()),
      });
      setShowForm(false);
      await fetchData();
    } catch (error) {
      console.error("Failed to add expense:", error);
      setErrorMessage("Failed to add expense.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteExpense = async (id) => {
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) return;
      await fetchData();
    } catch (error) {
      console.error("Failed to delete expense:", error);
    }
  };

  const downloadExpenseCsv = () => {
    const rows = [
      ["Title", "Category", "Icon", "Date", "Amount"],
      ...expenseTransactions.map((txn) => [
        txn.title,
        txn.category,
        txn.icon || "",
        new Date(txn.date).toLocaleDateString("en-US"),
        Number(txn.amount || 0).toFixed(2),
      ]),
    ];

    const csv = rows.map((row) => row.map((item) => `"${String(item).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "expense-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const userDisplayName = username?.trim() || "User";
  const userInitial = userDisplayName.charAt(0).toUpperCase();
  const chartRef = useRef(null);
  const chartLineRef = useRef(null);
  const chartInView = useInView(chartRef, { threshold: 0.25, once: true }, recentExpensesForChart.length);
  const [chartAnimate, setChartAnimate] = useState(false);
  const [chartLineLength, setChartLineLength] = useState(0);
  const shouldDash = chartLineLength > 0;

  useEffect(() => {
    if (!chartInView || chartAnimate) return;
    const timer = setTimeout(() => setChartAnimate(true), 0);
    return () => clearTimeout(timer);
  }, [chartInView, chartAnimate]);

  useEffect(() => {
    if (!chartLineRef.current) return;
    try {
      const nextLength = chartLineRef.current.getTotalLength?.() ?? 0;
      if (Number.isFinite(nextLength) && nextLength > 0) {
        const timer = setTimeout(() => setChartLineLength(nextLength), 0);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore
    }
  }, [linePoints]);

  return (
    <div className="relative min-h-screen text-white bg-[#05070d] bg-[radial-gradient(circle_at_15%_15%,rgba(124,58,237,0.16),transparent_42%),radial-gradient(circle_at_85%_20%,rgba(59,130,246,0.14),transparent_45%),radial-gradient(circle_at_50%_90%,rgba(168,85,247,0.08),transparent_40%),linear-gradient(to_bottom,rgba(10,14,24,0.72),rgba(4,7,13,0.94))]">
      <div className="flex">
        <aside className="fixed left-0 top-16 hidden h-[calc(100vh-4rem)] w-64 overflow-y-auto border-r border-gray-800 bg-[#0c0c0f] p-6 md:block">
          <div className="mb-8 rounded-2xl border border-gray-800 bg-linear-to-br from-[#111111]/95 to-[#0b0f17]/95 p-4 shadow-[0_10px_25px_-20px_rgba(59,130,246,0.55)]">
            <div className="flex items-center gap-3">
              <div className="relative h-14 w-14">
                <div className="h-14 w-14 overflow-hidden rounded-full ring-2 ring-purple-500/70 ring-offset-2 ring-offset-[#0c0c0f]">
                  {imageUrl ? (
                    <img src={imageUrl} alt={`${userDisplayName} profile`} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-purple-600 to-blue-500 text-xl font-semibold text-white">
                      {userInitial}
                    </div>
                  )}
                </div>
              </div>
              <div className="min-w-0">
                <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400">Account</p>
                <p className="truncate text-lg font-semibold leading-tight text-white">{userDisplayName}</p>
                <p className="truncate text-xs text-emerald-300/90">Active now</p>
              </div>
            </div>
          </div>

          <nav className="space-y-4">
            <Link href="/dashboard" className="block w-full rounded-lg px-4 py-2 text-left hover:bg-gray-800">
              Dashboard
            </Link>
            <Link href="/income" className="block w-full rounded-lg px-4 py-2 text-left hover:bg-gray-800">
              Income
            </Link>
            <Link href="/expense" className="block w-full rounded-lg bg-linear-to-r from-purple-600 to-blue-500 px-4 py-2 text-left">
              Expense
            </Link>
          </nav>
        </aside>

        <main className="flex-1 p-6 md:ml-64 md:p-10">
          <section className="rounded-2xl border border-gray-800 bg-[#111111]/80 p-6 backdrop-blur-md">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold">Expense Overview</h1>
                <p className="text-sm text-gray-400">Track your spending trends and understand where your money goes.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowForm((prev) => !prev)}
                className="rounded-lg bg-linear-to-r from-purple-600 to-blue-500 px-4 py-2 text-sm font-medium"
              >
                {showForm ? "Close Form" : "+ Add Expense"}
              </button>
            </div>

            {showForm && (
              <form onSubmit={handleAddExpense} className="mb-6 grid grid-cols-1 gap-3 rounded-xl border border-gray-800 bg-black/20 p-4 md:grid-cols-5">
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Expense title"
                  className="rounded-lg border border-gray-700 bg-[#0b0f17] px-3 py-2 text-sm outline-none focus:border-purple-500"
                />
                <input
                  name="amount"
                  type="number"
                  min="0"
                  value={form.amount}
                  onChange={handleChange}
                  placeholder="Amount"
                  className="rounded-lg border border-gray-700 bg-[#0b0f17] px-3 py-2 text-sm outline-none focus:border-purple-500"
                />
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="rounded-lg border border-gray-700 bg-[#0b0f17] px-3 py-2 text-sm outline-none focus:border-purple-500"
                >
                  {expenseCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <select
                  name="icon"
                  value={form.icon}
                  onChange={handleChange}
                  className="rounded-lg border border-gray-700 bg-[#0b0f17] px-3 py-2 text-sm outline-none focus:border-purple-500"
                >
                  {transactionIconOptions.map((iconOption) => (
                    <option key={iconOption.value} value={iconOption.value}>
                      {iconOption.label}
                    </option>
                  ))}
                </select>
                <input
                  name="date"
                  type="date"
                  value={form.date}
                  onChange={handleChange}
                  className="rounded-lg border border-gray-700 bg-[#0b0f17] px-3 py-2 text-sm outline-none focus:border-purple-500"
                />
                <div className="md:col-span-5 flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium disabled:opacity-60"
                  >
                    {isSubmitting ? "Saving..." : "Save Expense"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setForm({ title: "", amount: "", category: "Food", icon: "receipt", date: formatDateInput(new Date()) })
                    }
                    className="rounded-lg border border-gray-700 px-4 py-2 text-sm"
                  >
                    Reset
                  </button>
                  {errorMessage && <p className="text-sm text-red-400">{errorMessage}</p>}
                </div>
              </form>
            )}

            {recentExpensesForChart.length === 0 ? (
              <p className="text-gray-500">{isLoading ? "Loading chart..." : "No expense data yet."}</p>
            ) : (
              <div ref={chartRef} className="grid grid-cols-[3rem_1fr] gap-2">
                <div className="flex flex-col items-end justify-between py-2 text-[10px] text-gray-500">
                  <span>{formatCurrency(chartMax)}</span>
                  <span>{formatCurrency(chartMid)}</span>
                  <span>₹0</span>
                </div>
                <div>
                  <svg viewBox="0 0 100 40" className="h-52 w-full">
                    <defs>
                      <linearGradient id="expenseArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.32" />
                        <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.03" />
                      </linearGradient>
                    </defs>
                    <line x1="0" y1="36" x2="100" y2="36" stroke="#374151" strokeWidth="0.5" />
                    <line x1="0" y1="24" x2="100" y2="24" stroke="#1f2937" strokeWidth="0.5" />
                    <line x1="0" y1="12" x2="100" y2="12" stroke="#1f2937" strokeWidth="0.5" />
                    <polygon
                      points={areaPoints}
                      fill="url(#expenseArea)"
                      style={{
                        opacity: chartAnimate ? 1 : 0,
                        transition: "opacity 450ms ease",
                      }}
                    />
                    <polyline
                      ref={chartLineRef}
                      fill="none"
                      stroke="#8b5cf6"
                      strokeWidth="1.8"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      points={linePoints}
                      style={{
                        strokeDasharray: shouldDash ? chartLineLength : undefined,
                        strokeDashoffset: shouldDash ? (chartAnimate ? 0 : chartLineLength) : undefined,
                        opacity: chartAnimate ? 1 : 0,
                        transition: "stroke-dashoffset 900ms ease, opacity 250ms ease",
                      }}
                    />
                    {recentExpensesForChart.map((point, index) => {
                      const x = recentExpensesForChart.length === 1 ? 0 : (index / (recentExpensesForChart.length - 1)) * 100;
                      const y = 36 - (point.value / chartMax) * 28;
                      return (
                        <circle
                          key={point.id}
                          cx={x}
                          cy={y}
                          r="0.75"
                          fill="#8b5cf6"
                          style={{
                            opacity: chartAnimate ? 1 : 0,
                            transition: "opacity 300ms ease 200ms",
                          }}
                        />
                      );
                    })}
                  </svg>

                  <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                    <span>{recentExpensesForChart[0]?.label}</span>
                    <span>{recentExpensesForChart[Math.floor((recentExpensesForChart.length - 1) / 2)]?.label}</span>
                    <span>{recentExpensesForChart[recentExpensesForChart.length - 1]?.label}</span>
                  </div>
                </div>
              </div>
            )}
          </section>

          <section className="mt-8 rounded-2xl border border-gray-800 bg-[#111111]/80 p-6 backdrop-blur-md">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">All Expenses</h2>
                <p className="text-sm text-gray-400">Total expense: {formatCurrency(expenseTotal)}</p>
              </div>
              <button type="button" onClick={downloadExpenseCsv} className="rounded-lg border border-gray-700 px-4 py-2 text-sm hover:bg-gray-800">
                Download
              </button>
            </div>

            <div className="space-y-3">
              {isLoading && <p className="text-gray-500">Loading expenses...</p>}
              {!isLoading && expenseTransactions.length === 0 && <p className="text-gray-500">No expense entries yet.</p>}
              {expenseTransactions.slice(0, 10).map((expense) => (
                <div key={expense._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-800 bg-black/20 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/10 text-red-300">
                      {(() => {
                        const ExpenseIcon = iconComponentMap[resolveExpenseIconKey(expense)] || FaQuestionCircle;
                        return <ExpenseIcon className="h-4 w-4" />;
                      })()}
                    </div>
                    <div>
                      <p className="font-medium">{expense.title}</p>
                      <p className="text-xs text-gray-400">
                        {expense.category} | {new Date(expense.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-red-500/10 px-3 py-1 text-sm font-semibold text-red-400">
                      - {formatCurrency(expense.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteExpense(expense._id)}
                      className="rounded-lg border border-red-500/50 px-3 py-1 text-xs text-red-300 hover:bg-red-500/10"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
