"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { FaBriefcase, FaChartLine, FaMoneyBillWave, FaPiggyBank, FaQuestionCircle, FaWallet } from "react-icons/fa";
import { useInView } from "@/lib/useInView";

const incomeCategories = ["Salary", "Business", "Freelance", "Interest", "Other"];
const transactionIconOptions = [
  { value: "wallet", label: "Wallet", Icon: FaWallet },
  { value: "briefcase", label: "Briefcase", Icon: FaBriefcase },
  { value: "money", label: "Money", Icon: FaMoneyBillWave },
  { value: "chart", label: "Chart", Icon: FaChartLine },
  { value: "savings", label: "Savings", Icon: FaPiggyBank },
];

const iconComponentMap = transactionIconOptions.reduce((acc, option) => {
  acc[option.value] = option.Icon;
  return acc;
}, {});

const resolveIncomeIconKey = (transaction) => {
  const rawIcon = String(transaction?.icon || "")
    .trim()
    .toLowerCase();

  const aliasMap = {
    salary: "wallet",
    business: "briefcase",
    freelance: "chart",
    interest: "savings",
    other: "money",
    "money bill": "money",
  };

  if (iconComponentMap[rawIcon]) return rawIcon;
  if (aliasMap[rawIcon] && iconComponentMap[aliasMap[rawIcon]]) return aliasMap[rawIcon];

  const categoryKey = String(transaction?.category || "")
    .trim()
    .toLowerCase();
  if (aliasMap[categoryKey] && iconComponentMap[aliasMap[categoryKey]]) return aliasMap[categoryKey];

  return "wallet";
};

const formatCurrency = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

const formatDateInput = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0];
};

export default function IncomePage() {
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
    category: "Salary",
    icon: "wallet",
    date: formatDateInput(new Date()),
  });

  const fetchData = async () => {
    try {
      const res = await fetch("/api/transactions", {
        method: "GET",
        credentials: "include",
      });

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
      console.error("Failed to fetch income data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [router]);

  const incomeTransactions = useMemo(
    () => transactions.filter((txn) => txn.type === "income").slice(0, 8),
    [transactions]
  );

  const incomeTotal = useMemo(
    () =>
      transactions
        .filter((txn) => txn.type === "income")
        .reduce((sum, txn) => sum + Number(txn.amount || 0), 0),
    [transactions]
  );

  const chartData = useMemo(() => {
    const recent = transactions
      .filter((txn) => txn.type === "income" && txn.date)
      .slice(0, 6)
      .reverse();

    return recent.map((txn) => ({
      id: txn._id,
      label: new Date(txn.date).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      value: Number(txn.amount || 0),
    }));
  }, [transactions]);

  const yAxisMax = useMemo(() => {
    const rawMax = Math.max(...chartData.map((item) => item.value), 0);
    if (rawMax <= 0) return 1000;

    // Build a readable dynamic axis that expands as new inputs arrive.
    const baseStep = rawMax / 4;
    const roundedStep = Math.max(100, Math.ceil(baseStep / 100) * 100);
    return roundedStep * 4;
  }, [chartData]);

  const yAxisTicks = useMemo(
    () => [yAxisMax, Math.round(yAxisMax * 0.75), Math.round(yAxisMax * 0.5), Math.round(yAxisMax * 0.25), 0],
    [yAxisMax]
  );
  const chartRef = useRef(null);
  const chartInView = useInView(chartRef, { threshold: 0.25, once: true }, `${chartData.length}-${isLoading}`);
  const [chartAnimate, setChartAnimate] = useState(false);

  useEffect(() => {
    if (!chartInView || chartAnimate) return;
    const timer = setTimeout(() => setChartAnimate(true), 0);
    return () => clearTimeout(timer);
  }, [chartInView, chartAnimate]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddIncome = async (event) => {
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
          type: "income",
        }),
      });

      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        setErrorMessage(payload.message || "Failed to add income.");
        return;
      }

      setForm({
        title: "",
        amount: "",
        category: "Salary",
        icon: "wallet",
        date: formatDateInput(new Date()),
      });
      setShowForm(false);
      await fetchData();
    } catch (error) {
      console.error("Failed to add income:", error);
      setErrorMessage("Failed to add income.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteIncome = async (id) => {
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) return;
      await fetchData();
    } catch (error) {
      console.error("Failed to delete income:", error);
    }
  };

  const downloadIncomeCsv = () => {
    const rows = [
      ["Title", "Category", "Icon", "Date", "Amount"],
      ...transactions
        .filter((txn) => txn.type === "income")
        .map((txn) => [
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
    link.download = "income-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const userDisplayName = username?.trim() || "User";
  const userInitial = userDisplayName.charAt(0).toUpperCase();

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
            <Link href="/income" className="block w-full rounded-lg bg-linear-to-r from-purple-600 to-blue-500 px-4 py-2 text-left">
              Income
            </Link>
            <Link href="/expense" className="block w-full rounded-lg px-4 py-2 text-left hover:bg-gray-800">
              Expense
            </Link>
          </nav>
        </aside>

        <main className="flex-1 p-6 md:ml-64 md:p-10">
          <section className="rounded-2xl border border-gray-800 bg-[#111111]/80 p-6 backdrop-blur-md">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold">Income Overview</h1>
                <p className="text-sm text-gray-400">Track your earnings and monitor your income trend.</p>
              </div>
              <button
                type="button"
                onClick={() => setShowForm((prev) => !prev)}
                className="rounded-lg bg-linear-to-r from-purple-600 to-blue-500 px-4 py-2 text-sm font-medium"
              >
                {showForm ? "Close Form" : "+ Add Income"}
              </button>
            </div>

            {showForm && (
              <form onSubmit={handleAddIncome} className="mb-6 grid grid-cols-1 gap-3 rounded-xl border border-gray-800 bg-black/20 p-4 md:grid-cols-5">
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Income title"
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
                  {incomeCategories.map((category) => (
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
                    className="rounded-lg bg-green-600 px-4 py-2 text-sm font-medium disabled:opacity-60"
                  >
                    {isSubmitting ? "Saving..." : "Save Income"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ title: "", amount: "", category: "Salary", icon: "wallet", date: formatDateInput(new Date()) })}
                    className="rounded-lg border border-gray-700 px-4 py-2 text-sm"
                  >
                    Reset
                  </button>
                  {errorMessage && <p className="text-sm text-red-400">{errorMessage}</p>}
                </div>
              </form>
            )}

            {chartData.length === 0 ? (
              <p className="text-gray-500">{isLoading ? "Loading chart..." : "No income data yet."}</p>
            ) : (
              <>
                <div className="grid grid-cols-[3rem_1fr] gap-2">
                  <div className="flex flex-col items-end justify-between py-2 text-[10px] text-gray-500">
                    {yAxisTicks.map((tick) => (
                      <span key={tick}>{tick === 0 ? "₹0" : formatCurrency(tick)}</span>
                    ))}
                  </div>

                  <div ref={chartRef} className="grid grid-cols-1 gap-4 md:grid-cols-6">
                    {chartData.map((bar, index) => (
                      <div key={bar.id} className="md:col-span-1">
                        <div className="mb-2 flex h-52 items-end rounded-xl bg-[#0b0f17] p-3">
                          <div
                            className="mx-auto mt-auto w-full rounded-t-lg bg-linear-to-t from-purple-600 to-blue-500"
                            style={{
                              height: `${chartAnimate ? Math.max((bar.value / yAxisMax) * 100, 8) : 0}%`,
                              opacity: chartAnimate ? 1 : 0,
                              transform: chartAnimate ? "translateY(0)" : "translateY(10px)",
                              transitionProperty: "height, opacity, transform",
                              transitionDuration: "900ms, 300ms, 300ms",
                              transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)",
                              transitionDelay: `${index * 80}ms`,
                            }}
                          />
                        </div>
                        <p className="text-center text-xs text-gray-400">{bar.label}</p>
                        <p className="text-center text-sm font-semibold text-green-400">{formatCurrency(bar.value)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-between text-[11px] text-gray-400">
                  <span>Y-axis: Amount (INR)</span>
                  <span>X-axis: Date</span>
                </div>
              </>
            )}
          </section>

          <section className="mt-8 rounded-2xl border border-gray-800 bg-[#111111]/80 p-6 backdrop-blur-md">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold">Income Sources</h2>
                <p className="text-sm text-gray-400">Total income: {formatCurrency(incomeTotal)}</p>
              </div>
              <button type="button" onClick={downloadIncomeCsv} className="rounded-lg border border-gray-700 px-4 py-2 text-sm hover:bg-gray-800">
                Download
              </button>
            </div>

            <div className="space-y-3">
              {isLoading && <p className="text-gray-500">Loading incomes...</p>}
              {!isLoading && incomeTransactions.length === 0 && <p className="text-gray-500">No income entries yet.</p>}

              {incomeTransactions.map((income) => (
                <div key={income._id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-800 bg-black/20 px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10 text-green-300">
                      {(() => {
                        const IncomeIcon = iconComponentMap[resolveIncomeIconKey(income)] || FaQuestionCircle;
                        return <IncomeIcon className="h-4 w-4" />;
                      })()}
                    </div>
                    <div>
                      <p className="font-medium">{income.title}</p>
                      <p className="text-xs text-gray-400">
                        {income.category} | {new Date(income.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-green-500/10 px-3 py-1 text-sm font-semibold text-green-400">
                      + {formatCurrency(income.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteIncome(income._id)}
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
