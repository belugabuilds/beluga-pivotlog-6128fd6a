"use client";

import { useState, useEffect } from "react";

interface Snapshot {
  id: string;
  month: string;
  income: number;
  expenses: number;
  savings: number;
  createdAt: string;
}

const STORAGE_KEY = "pivotlog_runway";

function getMonthsRemaining(savings: number, expenses: number, income: number): number {
  const netBurn = expenses - income;
  if (netBurn <= 0) return 99;
  return Math.max(0, savings / netBurn);
}

function RunwayBar({ months }: { months: number }) {
  const capped = Math.min(months, 24);
  const pct = (capped / 24) * 100;
  const color =
    months >= 12
      ? "bg-emerald-500"
      : months >= 6
      ? "bg-yellow-500"
      : months >= 3
      ? "bg-orange-500"
      : "bg-red-500";

  const label =
    months >= 99
      ? "Profitable / No Burn"
      : months === 0
      ? "Out of Runway"
      : `~${months.toFixed(1)} months remaining`;

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-gray-400">Runway</span>
        <span
          className={`font-semibold ${
            months >= 12 ? "text-emerald-400" : months >= 6 ? "text-yellow-400" : months >= 3 ? "text-orange-400" : "text-red-400"
          }`}
        >
          {label}
        </span>
      </div>
      <div className="w-full bg-gray-800 rounded-full h-4 overflow-hidden">
        <div
          className={`h-4 rounded-full transition-all duration-700 ${color}`}
          style={{ width: `${Math.max(pct, months > 0 ? 2 : 0)}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-600">
        <span>0 mo</span>
        <span>12 mo</span>
        <span>24+ mo</span>
      </div>
    </div>
  );
}

export default function RunwayTracker() {
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    month: new Date().toISOString().slice(0, 7),
    income: "",
    expenses: "",
    savings: "",
  });
  const [editId, setEditId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setSnapshots(JSON.parse(raw));
    } catch {}
  }, []);

  function save(updated: Snapshot[]) {
    setSnapshots(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const income = parseFloat(form.income) || 0;
    const expenses = parseFloat(form.expenses) || 0;
    const savings = parseFloat(form.savings) || 0;

    if (editId) {
      const updated = snapshots.map((s) =>
        s.id === editId ? { ...s, month: form.month, income, expenses, savings } : s
      );
      save(updated);
      setEditId(null);
    } else {
      const newSnap: Snapshot = {
        id: crypto.randomUUID(),
        month: form.month,
        income,
        expenses,
        savings,
        createdAt: new Date().toISOString(),
      };
      const updated = [newSnap, ...snapshots].sort((a, b) => b.month.localeCompare(a.month));
      save(updated);
    }
    setForm({ month: new Date().toISOString().slice(0, 7), income: "", expenses: "", savings: "" });
    setShowForm(false);
  }

  function handleEdit(s: Snapshot) {
    setForm({
      month: s.month,
      income: String(s.income),
      expenses: String(s.expenses),
      savings: String(s.savings),
    });
    setEditId(s.id);
    setShowForm(true);
  }

  function handleDelete(id: string) {
    if (confirm("Delete this snapshot?")) {
      save(snapshots.filter((s) => s.id !== id));
    }
  }

  const latest = snapshots[0];
  const latestMonths = latest ? getMonthsRemaining(latest.savings, latest.expenses, latest.income) : null;

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Runway Tracker</h2>
          <p className="text-gray-400 text-sm mt-1">Log monthly financials and visualize how much time you have left.</p>
        </div>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setEditId(null);
            setForm({ month: new Date().toISOString().slice(0, 7), income: "", expenses: "", savings: "" });
          }}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          + Add Snapshot
        </button>
      </div>

      {/* Latest Runway Visual */}
      {latest && latestMonths !== null && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-300 uppercase tracking-wide">Current Runway</h3>
            <span className="text-xs text-gray-500">
              {new Date(latest.month + "-01").toLocaleDateString("en-US", { month: "long", year: "numeric" })}
            </span>
          </div>
          <RunwayBar months={latestMonths} />
          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Monthly Income</p>
              <p className="text-lg font-bold text-emerald-400">${latest.income.toLocaleString()}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Monthly Expenses</p>
              <p className="text-lg font-bold text-red-400">${latest.expenses.toLocaleString()}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500 mb-1">Savings Remaining</p>
              <p className="text-lg font-bold text-blue-400">${latest.savings.toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}

      {/* Form */}
      {showForm && (
        <div className="bg-gray-900 border border-indigo-800 rounded-xl p-6">
          <h3 className="text-base font-semibold text-white mb-4">
            {editId ? "Edit Snapshot" : "New Monthly Snapshot"}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Month</label>
              <input
                type="month"
                value={form.month}
                onChange={(e) => setForm({ ...form, month: e.target.value })}
                required
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Monthly Income ($)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={form.income}
                  onChange={(e) => setForm({ ...form, income: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Monthly Expenses ($)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={form.expenses}
                  onChange={(e) => setForm({ ...form, expenses: e.target.value })}
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Savings Remaining ($)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={form.savings}
                  onChange={(e) => setForm({ ...form, savings: e.target.value })}
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-5 py-2 rounded-lg transition-colors"
              >
                {editId ? "Save Changes" : "Add Snapshot"}
              </button>
              <button
                type="button"
                onClick={() => { setShowForm(false); setEditId(null); }}
                className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-medium px-5 py-2 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* History */}
      {snapshots.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">Snapshot History</h3>
          <div className="space-y-3">
            {snapshots.map((s, i) => {
              const months = getMonthsRemaining(s.savings, s.expenses, s.income);
              const netBurn = s.expenses - s.income;
              return (
                <div
                  key={s.id}
                  className={`bg-gray-900 border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    i === 0 ? "border-indigo-800" : "border-gray-800"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {new Date(s.month + "-01").toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {netBurn > 0 ? `Burning $${netBurn.toLocaleString()}/mo` : `Net positive $${Math.abs(netBurn).toLocaleString()}/mo`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-xs text-gray-400">
                      <span className="text-emerald-400 font-medium">${s.income.toLocaleString()}</span> in ·{" "}
                      <span className="text-red-400 font-medium">${s.expenses.toLocaleString()}</span> out ·{" "}
                      <span className="text-blue-400 font-medium">${s.savings.toLocaleString()}</span> saved
                    </div>
                    <div
                      className={`text-xs font-semibold px-2 py-1 rounded-md ${
                        months >= 12
                          ? "bg-emerald-900/40 text-emerald-400"
                          : months >= 6
                          ? "bg-yellow-900/40 text-yellow-400"
                          : months >= 3
                          ? "bg-orange-900/40 text-orange-400"
                          : "bg-red-900/40 text-red-400"
                      }`}
                    >
                      {months >= 99 ? "∞" : `${months.toFixed(1)}mo`}
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(s)}
                        className="text-xs text-gray-500 hover:text-gray-300 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(s.id)}
                        className="text-xs text-gray-600 hover:text-red-400 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {snapshots.length === 0 && !showForm && (
        <div className="text-center py-16 text-gray-600">
          <p className="text-4xl mb-3">📊</p>
          <p className="text-sm">No snapshots yet. Add your first monthly snapshot to start tracking your runway.</p>
        </div>
      )}
    </div>
  );
}
