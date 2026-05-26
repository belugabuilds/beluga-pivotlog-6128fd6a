"use client";

import { useState, useEffect } from "react";

interface JournalEntry {
  id: string;
  weekOf: string;
  whatWorked: string;
  whatDidnt: string;
  whyAlignment: string;
  energyLevel: number;
  freeform: string;
  createdAt: string;
}

const STORAGE_KEY = "pivotlog_journal";

const PROMPTS = [
  { key: "whatWorked", label: "What worked this week?", placeholder: "Describe any wins, momentum, or positive signals — big or small.", rows: 3 },
  { key: "whatDidnt", label: "What didn't work?", placeholder: "Be honest. What failed, stalled, or drained you?", rows: 3 },
  { key: "whyAlignment", label: "Am I still aligned with my why?", placeholder: "Revisit your original reason for starting. Does it still hold?", rows: 3 },
  { key: "freeform", label: "Anything else on your mind?", placeholder: "Fears, doubts, ideas, realizations — no filter needed.", rows: 4 },
];

function EnergyPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const levels = [
    { v: 1, label: "Burnt out", color: "bg-red-500" },
    { v: 2, label: "Struggling", color: "bg-orange-500" },
    { v: 3, label: "Okay", color: "bg-yellow-500" },
    { v: 4, label: "Good", color: "bg-lime-500" },
    { v: 5, label: "Energized", color: "bg-emerald-500" },
  ];
  return (
    <div className="flex gap-2 flex-wrap">
      {levels.map((l) => (
        <button
          key={l.v}
          type="button"
          onClick={() => onChange(l.v)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border-2 transition-all ${
            value === l.v
              ? `${l.color} border-transparent text-white`
              : "bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-500"
          }`}
        >
          {l.v} — {l.label}
        </button>
      ))}
    </div>
  );
}

function EntryCard({ entry, onDelete }: { entry: JournalEntry; onDelete: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const energyLabels = ["", "Burnt out", "Struggling", "Okay", "Good", "Energized"];
  const energyColors = ["", "text-red-400", "text-orange-400", "text-yellow-400", "text-lime-400", "text-emerald-400"];

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-800/50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-4">
          <div>
            <p className="text-sm font-semibold text-white">
              Week of{" "}
              {new Date(entry.weekOf + "T12:00:00").toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
            <p className="text-xs text-gray-500 mt-0.5">
              {new Date(entry.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <span className={`text-xs font-medium ${energyColors[entry.energyLevel]}`}>
            ⚡ {energyLabels[entry.energyLevel]}
          </span>
          <span className="text-gray-600 text-sm">{expanded ? "▲" : "▼"}</span>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-800 p-4 space-y-4">
          {entry.whatWorked && (
            <div>
              <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wide mb-1">What worked</p>
              <p className="text-sm text-gray-300 whitespace-pre-wrap">{entry.whatWorked}</p>
            </div>
          )}
          {entry.whatDidnt && (
            <div>
              <p className="text-xs font-semibold text-red-400 uppercase tracking-wide mb-1">What didn't work</p>
              <p className="text-sm text-gray-300 whitespace-pre-wrap">{entry.whatDidnt}</p>
            </div>
          )}
          {entry.whyAlignment && (
            <div>
              <p className="text-xs font-semibold text-indigo-400 uppercase tracking-wide mb-1">Alignment with my why</p>
              <p className="text-sm text-gray-300 whitespace-pre-wrap">{entry.whyAlignment}</p>
            </div>
          )}
          {entry.freeform && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Other thoughts</p>
              <p className="text-sm text-gray-300 whitespace-pre-wrap">{entry.freeform}</p>
            </div>
          )}
          <div className="pt-2 flex justify-end">
            <button
              onClick={(e) => { e.stopPropagation(); if (confirm("Delete this entry?")) onDelete(); }}
              className="text-xs text-gray-600 hover:text-red-400 transition-colors"
            >
              Delete entry
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function PivotJournal() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    weekOf: new Date().toISOString().slice(0, 10),
    whatWorked: "",
    whatDidnt: "",
    whyAlignment: "",
    energyLevel: 3,
    freeform: "",
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setEntries(JSON.parse(raw));
    } catch {}
  }, []);

  function save(updated: JournalEntry[]) {
    setEntries(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const entry: JournalEntry = {
      id: crypto.randomUUID(),
      weekOf: form.weekOf,
      whatWorked: form.whatWorked,
      whatDidnt: form.whatDidnt,
      whyAlignment: form.whyAlignment,
      energyLevel: form.energyLevel,
      freeform: form.freeform,
      createdAt: new Date().toISOString(),
    };
    const updated = [entry, ...entries];
    save(updated);
    setForm({
      weekOf: new Date().toISOString().slice(0, 10),
      whatWorked: "",
      whatDidnt: "",
      whyAlignment: "",
      energyLevel: 3,
      freeform: "",
    });
    setShowForm(false);
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Pivot Journal</h2>
          <p className="text-gray-400 text-sm mt-1">Structured weekly check-ins to track your state of mind and business progress.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          + New Entry
        </button>
      </div>

      {showForm && (
        <div className="bg-gray-900 border border-indigo-800 rounded-xl p-6">
          <h3 className="text-base font-semibold text-white mb-5">Weekly Check-In</h3>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Week of</label>
              <input
                type="date"
                value={form.weekOf}
                onChange={(e) => setForm({ ...form, weekOf: e.target.value })}
                required
                className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            {PROMPTS.map((p) => (
              <div key={p.key}>
                <label className="block text-sm font-medium text-gray-300 mb-1">{p.label}</label>
                <textarea
                  rows={p.rows}
                  placeholder={p.placeholder}
                  value={form[p.key as keyof typeof form] as string}
                  onChange={(e) => setForm({ ...form, [p.key]: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 resize-none placeholder-gray-600"
                />
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Energy level this week</label>
              <EnergyPicker value={form.energyLevel} onChange={(v) => setForm({ ...form, energyLevel: v })} />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-5 py-2 rounded-lg transition-colors"
              >
                Save Entry
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-medium px-5 py-2 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {entries.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">
            {entries.length} {entries.length === 1 ? "Entry" : "Entries"}
          </h3>
          {entries.map((entry) => (
            <EntryCard
              key={entry.id}
              entry={entry}
              onDelete={() => save(entries.filter((e) => e.id !== entry.id))}
            />
          ))}
        </div>
      )}

      {entries.length === 0 && !showForm && (
        <div className="text-center py-16 text-gray-600">
          <p className="text-4xl mb-3">📓</p>
          <p className="text-sm">No journal entries yet. Start your first weekly check-in to begin building your reflection log.</p>
        </div>
      )}
    </div>
  );
}
