  "use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  FaBriefcase,
  FaCar,
  FaChartLine,
  FaFileInvoiceDollar,
  FaHome,
  FaMoneyBillWave,
  FaPiggyBank,
  FaQuestionCircle,
  FaShoppingBag,
  FaUtensils,
  FaWallet,
} from "react-icons/fa";
import { useInView } from "@/lib/useInView";

const getDateKey = (dateObj) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const buildDailySeries = (transactions, type, days) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const start = new Date(today);
  start.setDate(start.getDate() - (days - 1));

  const grouped = transactions.reduce((acc, txn) => {
    if (txn.type !== type || !txn.date) return acc;

    const txnDate = new Date(txn.date);
    if (Number.isNaN(txnDate.getTime())) return acc;

    txnDate.setHours(0, 0, 0, 0);
    if (txnDate < start || txnDate > today) return acc;

    const key = getDateKey(txnDate);
    acc[key] = (acc[key] || 0) + Number(txn.amount || 0);
    return acc;
  }, {});
   
  const series = [];
  for (let i = 0; i < days; i += 1) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = getDateKey(d);

    series.push({
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      value: grouped[key] || 0,
    });
  }

  return series;
};

const getLinePoints = (series, maxValue) =>
  series
    .map((point, index) => {
      const x = series.length === 1 ? 0 : (index / (series.length - 1)) * 100;
      const y = 36 - (point.value / maxValue) * 30;
      return `${x},${y}`;
    })
    .join(" ");

const transactionIconMap = {
  wallet: FaWallet,
  briefcase: FaBriefcase,
  money: FaMoneyBillWave,
  chart: FaChartLine,
  savings: FaPiggyBank,
  receipt: FaFileInvoiceDollar,
  shopping: FaShoppingBag,
  food: FaUtensils,
  travel: FaCar,
  home: FaHome,
};

const formatCurrency = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;

const resolveTransactionIconKey = (transaction) => {
  const rawIcon = String(transaction?.icon || "")
    .trim()
    .toLowerCase();

  const aliasMap = {
    salary: "wallet",
    business: "briefcase",
    freelance: "chart",
    interest: "savings",
    food: "food",
    travel: "travel",
    bills: "receipt",
    shopping: "shopping",
    health: "receipt",
    education: "receipt",
    entertainment: "shopping",
  };

  if (transactionIconMap[rawIcon]) return rawIcon;
  if (aliasMap[rawIcon] && transactionIconMap[aliasMap[rawIcon]]) return aliasMap[rawIcon];

  const categoryKey = String(transaction?.category || "")
    .trim()
    .toLowerCase();
  if (aliasMap[categoryKey] && transactionIconMap[aliasMap[categoryKey]]) return aliasMap[categoryKey];

  return transaction?.type === "income" ? "wallet" : "receipt";
};

const SingleLineChart = ({ title, series, lineColor, emptyLabel }) => {
  const containerRef = useRef(null);
  const polylineRef = useRef(null);
  const inView = useInView(containerRef, { threshold: 0.25, once: true }, series.length);
  const [animate, setAnimate] = useState(false);
  const [lineLength, setLineLength] = useState(0);

  const hasData = series.some((point) => point.value > 0);
  const maxValue = Math.max(...series.map((point) => point.value), 1);
  const midValue = Math.round(maxValue / 2);
  const linePoints = getLinePoints(series, maxValue);
  const middleIndex = Math.floor((series.length - 1) / 2);
  const lastValue = series[series.length - 1]?.value || 0;
  const shouldDash = lineLength > 0;

  useEffect(() => {
    if (!inView || animate) return;
    const timer = setTimeout(() => setAnimate(true), 0);
    return () => clearTimeout(timer);
  }, [inView, animate]);

  useEffect(() => {
    if (!polylineRef.current) return;
    try {
      const nextLength = polylineRef.current.getTotalLength?.() ?? 0;
      if (Number.isFinite(nextLength) && nextLength > 0) {
        const timer = setTimeout(() => setLineLength(nextLength), 0);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore
    }
  }, [linePoints]);

  return (
    <div
      ref={containerRef}
      className="bg-[#111111]/80 backdrop-blur-md p-6 rounded-2xl border border-gray-800 hover:border-purple-500 transition-all duration-300 hover:shadow-purple-500/10 hover:shadow-lg"
    >
      <h3 className="text-xl font-semibold mb-3">{title}</h3>

      {hasData ? (
        <>
          <div className="grid grid-cols-[3rem_1fr] gap-2">
            <div className="flex flex-col items-end justify-between py-2 text-[10px] text-gray-500">
              <span>{formatCurrency(maxValue)}</span>
              <span>{formatCurrency(midValue)}</span>
              <span>₹0</span>
            </div>

            <div>
              <svg viewBox="0 0 100 40" className="h-44 w-full">
                <line x1="0" y1="36" x2="100" y2="36" stroke="#374151" strokeWidth="0.5" />
                <line x1="0" y1="24" x2="100" y2="24" stroke="#1f2937" strokeWidth="0.5" />
                <line x1="0" y1="12" x2="100" y2="12" stroke="#1f2937" strokeWidth="0.5" />
                <polyline
                  ref={polylineRef}
                  fill="none"
                  stroke={lineColor}
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={linePoints}
                  style={{
                    strokeDasharray: shouldDash ? lineLength : undefined,
                    strokeDashoffset: shouldDash ? (animate ? 0 : lineLength) : undefined,
                    opacity: animate ? 1 : 0,
                    transition: "stroke-dashoffset 900ms ease, opacity 250ms ease",
                  }}
                />
              </svg>

              <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                <span>{series[0]?.label}</span>
                <span>{series[middleIndex]?.label}</span>
                <span>{series[series.length - 1]?.label}</span>
              </div>
            </div>
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] text-gray-400">
            <span>Y-axis: Amount (INR)</span>
            <span className="text-sm font-medium text-gray-300">{formatCurrency(lastValue)}</span>
            <span>X-axis: Date</span>
          </div>
        </>
      ) : (
        <p className="text-gray-500">{emptyLabel}</p>
      )}
    </div>
  );
};

const OverviewPieChart = ({ title, incomeValue, expenseValue, loading = false }) => {
  const containerRef = useRef(null);
  const inView = useInView(containerRef, { threshold: 0.25, once: true }, `${incomeValue}-${expenseValue}-${loading}`);
  const [animate, setAnimate] = useState(false);

  const total = incomeValue + expenseValue;
  const incomePercent = total > 0 ? (incomeValue / total) * 100 : 0;
  const expensePercent = total > 0 ? (expenseValue / total) * 100 : 0;

  useEffect(() => {
    if (!inView || animate) return;
    const timer = setTimeout(() => setAnimate(true), 0);
    return () => clearTimeout(timer);
  }, [inView, animate]);

  const displayedIncomePercent = animate ? incomePercent : 0;
  const displayedExpensePercent = animate ? expensePercent : 0;

  return (
    <div
      ref={containerRef}
      className="bg-[#111111]/80 backdrop-blur-md p-6 rounded-2xl border border-gray-800 hover:border-purple-500 transition-all duration-300 hover:shadow-purple-500/10 hover:shadow-lg"
    >
      <h3 className="text-xl font-semibold mb-4">{title}</h3>

      {loading ? (
        <div className="grid gap-5">
          <div className="flex items-center justify-center">
            <div className="relative h-48 w-48">
              <div className="absolute inset-0 rounded-full bg-linear-to-tr from-purple-500/40 via-blue-500/35 to-emerald-500/40 blur-[1px] animate-[spin_1.6s_linear_infinite]" />
              <div className="absolute inset-2.5 rounded-full bg-[#0c0c0f] border border-gray-800" />
              <div className="absolute inset-6.5 rounded-full bg-gray-900/70 border border-gray-800 animate-pulse" />
              <div className="absolute inset-0 grid place-items-center">
                <div className="h-4 w-24 rounded-full bg-gray-800/80 animate-pulse" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="rounded-lg border border-gray-800 bg-black/20 p-3">
              <div className="h-3 w-14 rounded bg-gray-800/80 animate-pulse" />
              <div className="mt-2 h-4 w-20 rounded bg-gray-800/80 animate-pulse" />
            </div>
            <div className="rounded-lg border border-gray-800 bg-black/20 p-3">
              <div className="h-3 w-16 rounded bg-gray-800/80 animate-pulse" />
              <div className="mt-2 h-4 w-20 rounded bg-gray-800/80 animate-pulse" />
            </div>
          </div>
        </div>
      ) : total > 0 ? (
        <>
          <div className="flex items-center justify-center">
            <svg
              viewBox="0 0 42 42"
              className="h-48 w-48 -rotate-90"
              style={{
                opacity: animate ? 1 : 0,
                transform: animate ? "scale(1)" : "scale(0.96)",
                transition: "opacity 350ms ease, transform 500ms ease",
              }}
            >
              <defs>
                <linearGradient id="incomeGradient" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#22c55e" stopOpacity="1" />
                  <stop offset="100%" stopColor="#34d399" stopOpacity="1" />
                </linearGradient>
                <linearGradient id="expenseGradient" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#f87171" stopOpacity="1" />
                  <stop offset="100%" stopColor="#fb7185" stopOpacity="1" />
                </linearGradient>
              </defs>
              <circle cx="21" cy="21" r="15.915" fill="none" stroke="#1f2937" strokeWidth="6" />
              <circle
                cx="21"
                cy="21"
                r="15.915"
                fill="none"
                stroke="url(#incomeGradient)"
                strokeWidth="6"
                strokeLinecap="round"
                style={{
                  strokeDasharray: `${displayedIncomePercent} ${100 - displayedIncomePercent}`,
                  strokeDashoffset: animate ? 0 : 25,
                  transition: "stroke-dasharray 900ms ease, stroke-dashoffset 900ms ease",
                }}
              />
              <circle
                cx="21"
                cy="21"
                r="15.915"
                fill="none"
                stroke="url(#expenseGradient)"
                strokeWidth="6"
                strokeLinecap="round"
                style={{
                  strokeDasharray: `${displayedExpensePercent} ${100 - displayedExpensePercent}`,
                  strokeDashoffset: animate ? `-${displayedIncomePercent}` : 25,
                  transition: "stroke-dasharray 900ms ease, stroke-dashoffset 900ms ease",
                }}
              />
            </svg>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div className="rounded-lg border border-gray-800 bg-black/20 p-3">
              <p className="text-gray-400">Income</p>
              <p className="font-semibold text-green-400">{formatCurrency(incomeValue)}</p>
              <p className="mt-1 text-[11px] text-gray-500">{Math.round(incomePercent)}%</p>
            </div>
            <div className="rounded-lg border border-gray-800 bg-black/20 p-3">
              <p className="text-gray-400">Expense</p>
              <p className="font-semibold text-red-400">{formatCurrency(expenseValue)}</p>
              <p className="mt-1 text-[11px] text-gray-500">{Math.round(expensePercent)}%</p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-lg border border-gray-800 bg-black/20 px-3 py-2 text-xs text-gray-400">
            <span>Total</span>
            <span className="font-medium text-gray-200">{formatCurrency(total)}</span>
          </div>
        </>
      ) : (
        <p className="text-gray-500">No transactions available yet for charting.</p>
      )}
    </div>
  );
};

export default function DashboardPage() {
  const [username, setUsername] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [balance, setBalance] = useState(0);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(true);

  useEffect(() => {
    getFliedata();
    const interval = setInterval(getFliedata, 5000);

    return () => clearInterval(interval);
  }, []);

  const getFliedata = async () => {
    try {
      const res = await fetch("/api/transactions", {
        method: "GET",
        credentials: "include",
      });

      if (res.ok) {
        const data = await res.json();

        setUsername(data.username);
        setImageUrl(data.imageUrl);
        setBalance(data.balance);
        setTotalIncome(data.totalIncome);
        setTotalExpense(data.totalExpense);
        setTransactions(Array.isArray(data.transactions) ? data.transactions : []);

        console.log("Data:", data);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsLoadingTransactions(false);
    }
  };

  const userDisplayName = username?.trim() || "User";
  const userInitial = userDisplayName.charAt(0).toUpperCase();
  const now = new Date();

  const getWindowTotal = (type, days) => {
    const cutoff = new Date(now);
    cutoff.setDate(cutoff.getDate() - (days - 1));

    return transactions
      .filter((txn) => txn.type === type && txn.date && new Date(txn.date) >= cutoff)
      .reduce((total, txn) => total + Number(txn.amount || 0), 0);
  };

  const expenseLast30Days = getWindowTotal("expense", 30);
  const incomeLast60Days = getWindowTotal("income", 60);
  const expense30Series = buildDailySeries(transactions, "expense", 30);
  const income60Series = buildDailySeries(transactions, "income", 60);
  const income30Series = buildDailySeries(transactions, "income", 30);
  const incomeLast30Days = income30Series.reduce((sum, item) => sum + item.value, 0);
  const expenseLast30Items = transactions
    .filter((txn) => txn.type === "expense" && txn.date && new Date(txn.date) >= new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29))
    .slice(0, 4);
  const incomeLast60Items = transactions
    .filter((txn) => txn.type === "income" && txn.date && new Date(txn.date) >= new Date(now.getFullYear(), now.getMonth(), now.getDate() - 59))
    .slice(0, 4);

  return (
    <div className="relative min-h-screen text-white bg-[#05070d] bg-[radial-gradient(circle_at_15%_15%,rgba(124,58,237,0.16),transparent_42%),radial-gradient(circle_at_85%_20%,rgba(59,130,246,0.14),transparent_45%),radial-gradient(circle_at_50%_90%,rgba(168,85,247,0.08),transparent_40%),linear-gradient(to_bottom,rgba(10,14,24,0.72),rgba(4,7,13,0.94))]">

      <div className="flex">

        {/* Sidebar */}
        <aside className="fixed left-0 top-16 hidden h-[calc(100vh-4rem)] w-64 overflow-y-auto border-r border-gray-800 bg-[#0c0c0f] p-6 md:block">
          {/*<h2 className="text-2xl font-bold mb-8 bg-linear-to-r from-purple-500 to-blue-500 bg-clip-text text-transparent">
            SmartExpense
          </h2>*/}
          <div className="mb-8 rounded-2xl border border-gray-800 bg-linear-to-br from-[#111111]/95 to-[#0b0f17]/95 p-4 shadow-[0_10px_25px_-20px_rgba(59,130,246,0.55)]">
            <div className="flex items-center gap-3">
              <div className="relative h-14 w-14">
                <div className="h-14 w-14 overflow-hidden rounded-full ring-2 ring-purple-500/70 ring-offset-2 ring-offset-[#0c0c0f]">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={`${userDisplayName} profile`}
                      className="h-full w-full object-cover"
                    />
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
            <Link href="/dashboard" className="block w-full rounded-lg bg-linear-to-r from-purple-600 to-blue-500 px-4 py-2 text-left">
              Dashboard
            </Link>
            <Link href="/income" className="block w-full rounded-lg px-4 py-2 text-left hover:bg-gray-800">
              Income
            </Link>
            <Link href="/expense" className="block w-full rounded-lg px-4 py-2 text-left hover:bg-gray-800">
              Expense
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 md:ml-64 md:p-10">

          {/* Top Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            
           <div className="bg-[#111111]/80 backdrop-blur-md p-6 rounded-2xl border border-gray-800 hover:border-purple-500 transition-all duration-300 hover:shadow-purple-500/10 hover:shadow-lg">
              <h3 className="text-gray-400">Total Balance</h3>
              <p className="text-2xl font-bold mt-2 text-purple-400">{formatCurrency(balance)}</p>
            </div>

            <div className="bg-[#111111]/80 backdrop-blur-md p-6 rounded-2xl border border-gray-800 hover:border-purple-500 transition-all duration-300 hover:shadow-purple-500/10 hover:shadow-lg">
              <h3 className="text-gray-400">Total Income</h3>
              <p className="text-2xl font-bold mt-2 text-green-400">{formatCurrency(totalIncome)}</p>
            </div>

            <div className="bg-[#111111]/80 backdrop-blur-md p-6 rounded-2xl border border-gray-800 hover:border-purple-500 transition-all duration-300 hover:shadow-purple-500/10 hover:shadow-lg">
              <h3 className="text-gray-400">Total Expense</h3>
              <p className="text-2xl font-bold mt-2 text-red-400">{formatCurrency(totalExpense)}</p>
            </div>

          </div>

          {/* Bottom Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

            {/* Transactions */}
            <div className="bg-[#111111]/80 backdrop-blur-md p-6 rounded-2xl border border-gray-800 hover:border-purple-500 transition-all duration-300 hover:shadow-purple-500/10 hover:shadow-lg">
              <h3 className="text-xl font-semibold mb-6">Recent Transactions</h3>

              <div className="space-y-4">
                {isLoadingTransactions && (
                  <p className="text-sm text-gray-400">Loading transactions...</p>
                )}

                {!isLoadingTransactions && transactions.length === 0 && (
                  <p className="text-sm text-gray-400">No transactions yet.</p>
                )}

                {!isLoadingTransactions &&
                  transactions.slice(0, 6).map((txn) => {
                    const isIncome = txn.type === "income";
                    const amount = Number(txn.amount || 0);
                    const formattedAmount = formatCurrency(amount);
                    const TransactionIcon =
                      transactionIconMap[resolveTransactionIconKey(txn)] || (isIncome ? FaWallet : FaFileInvoiceDollar);
                    const txnDate = txn.date
                      ? new Date(txn.date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "No date";

                    return (
                      <div
                        key={txn._id}
                        className="flex items-center justify-between border-b border-gray-800 pb-2"
                      >
                        <div className="min-w-0 flex items-center gap-3">
                          <div className={isIncome ? "flex h-9 w-9 items-center justify-center rounded-lg bg-green-500/10 text-green-300" : "flex h-9 w-9 items-center justify-center rounded-lg bg-red-500/10 text-red-300"}>
                            <TransactionIcon className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="truncate">{txn.title}</p>
                            <p className="text-xs text-gray-500">{txnDate}</p>
                          </div>
                        </div>
                        <span className={isIncome ? "text-green-400" : "text-red-400"}>
                          {isIncome ? "+" : "-"} {formattedAmount}
                        </span>
                      </div>
                    );
                  })}
              </div>
            </div>

            <OverviewPieChart
              title="Financial Overview (Last 30 Days)"
              incomeValue={incomeLast30Days}
              expenseValue={expenseLast30Days}
              loading={isLoadingTransactions}
            />

          </div>

          {/* Last 30 Days Expense */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-[#111111]/80 backdrop-blur-md p-6 rounded-2xl border border-gray-800 hover:border-purple-500 transition-all duration-300 hover:shadow-purple-500/10 hover:shadow-lg">
              <h3 className="text-xl font-semibold mb-3">Last 30 Days Expenses</h3>
              <p className="text-3xl font-bold text-red-400">{formatCurrency(expenseLast30Days)}</p>
              <p className="mt-2 text-sm text-gray-500">Expense total for the past 30 days.</p>
              <div className="mt-4 space-y-2">
                {expenseLast30Items.length === 0 && <p className="text-xs text-gray-500">No expense entries in last 30 days.</p>}
                {expenseLast30Items.map((txn) => (
                  <div key={txn._id} className="flex items-center justify-between rounded-lg border border-gray-800 bg-black/20 px-3 py-2 text-sm">
                    <span className="truncate pr-3">{txn.title}</span>
                    <span className="text-red-400">- {formatCurrency(txn.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
            <SingleLineChart
              title="30 Day Expense Graph"
              series={expense30Series}
              lineColor="#f87171"
              emptyLabel="No expense data in the last 30 days."
            />
          </div>

          {/* Last 60 Days Income */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <SingleLineChart
              title="Last 60 Days Income Chart"
              series={income60Series}
              lineColor="#22c55e"
              emptyLabel="No income data in the last 60 days."
            />
            <div className="bg-[#111111]/80 backdrop-blur-md p-6 rounded-2xl border border-gray-800 hover:border-purple-500 transition-all duration-300 hover:shadow-purple-500/10 hover:shadow-lg">
              <h3 className="text-xl font-semibold mb-3">Last 60 Days Income</h3>
              <p className="text-3xl font-bold text-green-400">{formatCurrency(incomeLast60Days)}</p>
              <p className="mt-2 text-sm text-gray-500">Income total for the past 60 days.</p>
              <div className="mt-4 space-y-2">
                {incomeLast60Items.length === 0 && <p className="text-xs text-gray-500">No income entries in last 60 days.</p>}
                {incomeLast60Items.map((txn) => (
                  <div key={txn._id} className="flex items-center justify-between rounded-lg border border-gray-800 bg-black/20 px-3 py-2 text-sm">
                    <span className="truncate pr-3">{txn.title}</span>
                    <span className="text-green-400">+ {formatCurrency(txn.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}
