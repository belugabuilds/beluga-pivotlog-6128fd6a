"use client";

import { useState, useEffect } from "react";

interface Dimension {
  key: string;
  label: string;
  description: string;
  lowLabel: string;
  highLabel: string;
  color: string;
}

interface Scorecard {
  id: string;
  createdAt: string;
  scores: Record<string, number>;
  reflection: string;
}

const STORAGE_KEY = "pivotlog_scorecard";

const DIMENSIONS: Dimension[] = [
  {
    key: "marketDemand",
    label: "Market Demand",
    description: "Are real people actively seeking what you're building?",
    lowLabel: "No signal",
    highLabel: "Strong pull",
    color: "bg-blue-500",
  },
  {
    key: "personalEnergy",
    label: "Personal Energy",
    description: "Do you still feel motivated and capable of pushing forward?",
    lowLabel: "Depleted",
    highLabel: "Fully charged",
    color: "bg-purple-500",
  },
  {
    key: "financialViability",
    label: "Financial Viability",
    description: "Is the path to sustainability realistic within your runway?",
    lowLabel: "Not viable",
    highLabel: "Clear path",
    color: "bg-emerald-500",
  },
  {
    key: "supportSystem",
    label: "Support System",
    description: "Do you have people — family, peers, mentors — who support this journey?",
    lowLabel: "Isolated",
    highLabel: "Well-supported",
    color: "bg-amber-500",
  },
  {
    key: "problemClarity",
    label: "Problem Clarity",
    description: "Do you deeply understand the problem you're solving and who has it?",
    lowLabel: "Very unclear",
    highLabel: "Crystal clear",
    color: "bg-rose-500",
  },
  {
    key: "founderFit",
    label: "Founder-Problem Fit",
    description: "Are you uniquely suited to solve this — through experience, insight, or obsession?",
    lowLabel: "Poor fit",
    highLabel: "Natural fit",
    color: "bg-cyan-500",
  },
];

function ScoreSlider({
  dimension,
  value,
  onChange,
}: {
  dimension: Dimension;
  value: number;
  onChange: (v: number) => void;
}) {
  const pct = ((value - 1) / 9) * 100;

  return (
    <div className="space-y-2">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-sm font-semibold text-white">{dimension.label}</p>
          <p className="text-xs text-gray-500 mt-0.5">{dimension.description}</p>
        </div>
        <span className="text-lg font-bold text-white ml-4 min-w-[2rem] text-right">{value}</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs text-gray-600 w-16 text-right">{dimension.lowLabel}</span>
        <div className="relative flex-1 h-6 flex items-center">
          <div className="w-full h-2 bg-gray-700 rounded-full">
            <div
              className={`h-2 rounded-full ${dimension.color} transition-all`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <input
            type="range"
            min={1}
            max={10}
            step={1}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="absolute inset-0 w-full opacity-0 cursor-pointer h-6"
          />
          <div
            className={`absolute w-4 h-4 rounded-full ${dimension.color} border-2 border-gray-900 shadow-md pointer-events-none transition-all`}
            style={{ left: `calc(${pct}% - 8px)` }}
          />
        </div>
        <span className="text-xs text-gray-600 w-16">{dimension.highLabel}</span>
      </div>
    </div>
  );
}

function RadarReadout({ scores }: { scores: Record<string, number> }) {
  const avg = Object.values(scores).reduce((a, b) => a + b, 0) / Object.values(scores).length;
  const rounded = Math.round(avg * 10) / 10;

  const interpretation =
    avg >= 7.5
      ? { label: "Strong foundation", desc: "Most signals look positive. The data suggests continuing — but only you know the full picture.", color: "text-emerald-400", bg: "bg-emerald-900/20 border-emerald-800" }
      : avg >= 5
      ? { label: "Mixed signals", desc: "Some areas are holding strong, others are strained. This is a natural moment to explore what a pivot might look like.", color: "text-yellow-400", bg: "bg-yellow-900/20 border-yellow-800" }
      : avg >= 3
      ? { label: "Significant strain", desc: "Multiple dimensions are under pressure. It's worth seriously exploring alternatives — including stepping back.", color: "text-orange-400", bg: "bg-orange-900/20 border-orange-800" }
      : { label: "Critical stress", desc: "Nearly all signals point to a breaking point. Give yourself permission to honestly consider walking away.", color: "text-red-400", bg: "bg-red-900/20 border-red-800" };

  return (
    <div className={`border rounded-xl p-5 space-y-4 ${interpretation.bg}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wide">Composite Score</p>
          <p className={`text-3xl font-bold mt-1 ${interpretation.color}`}>{rounded} / 10</p>
        </div>
        <div className="text-right">
          <p className={`text-base font-semibold ${interpretation.color}`}>{interpretation.label}</p>
          <p className="text-xs text-gray-400 mt-0.5">Reflection, not a verdict</p>
        </div>
      </div>
      <p className="text-sm text-gray-300 leading-relaxed">{interpretation.desc}</p>

      {/* Bar chart */}
      <div className="space-y-2 pt-2">
        {DIMENSIONS.map((d) => {
          const v = scores[d.key] ?? 5;
          return (
            <div key={d.key} className="flex items-center gap-3">
              <span className="text-xs text-gray-400 w-36 text-right">{d.label}</span>
              <div className="flex-1 bg-gray-800 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${d.color} transition-all`}
                  style={{ width: `${((v - 1) / 9) * 100}%` }}
                />
              </div>
              <span className="text-xs text-gray-300 w-4">{v}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ScorecardHistoryItem({ card, onDelete }: { card: Scorecard; onDelete: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const avg = Object.values(card.scores).reduce((a, b) => a + b, 0) / Object.values(card.scores).length;
  const rounded = Math.round(avg * 10) / 10;

  const scoreColor =
    avg >= 7.5 ? "text-emerald-400" : avg >= 5 ? "text-yellow-400" : avg >= 3 ? "text-orange-400" : "text-red-400";

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-800/50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <p className="text-sm font-semibold text-white">
          {new Date(card.createdAt).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </p>
        <div className="flex items-center gap-4">
          <span className={`text-sm font-bold ${scoreColor}`}>{rounded}/10</span>
          <span className="text-gray-600 text-sm">{expanded ? "▲" : "▼"}</span>
        </div>
      </div>
      {expanded && (
        <div className="border-t border-gray-800 p-4 space-y-4">
          <div className="space-y-2">
            {DIMENSIONS.map((d) => {
              const v = card.scores[d.key] ?? 5;
              return (
                <div key={d.key} className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-40 text-right">{d.label}</span>
                  <div className="flex-1 bg-gray-800 rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full ${d.color}`}
                      style={{ width: `${((v - 1) / 9) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-300 w-4">{v}</span>
                </div>
              );
            })}
          </div>
          {card.reflection && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Reflection</p>
              <p className="text-sm text-gray-300 whitespace-pre-wrap">{card.reflection}</p>
            </div>
          )}
          <div className="flex justify-end">
            <button
              onClick={(e) => { e.stopPropagation(); if (confirm("Delete this scorecard?")) onDelete(); }}
              className="text-xs text-gray-600 hover:text-red-400 transition-colors"
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DecisionFramework() {
  const [history, setHistory] = useState<Scorecard[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [scores, setScores] = useState<Record<string, number>>(
    Object.fromEntries(DIMENSIONS.map((d) => [d.key, 5]))
  );
  const [reflection, setReflection] = useState("");
  const [showReadout, setShowReadout] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch {}
  }, []);

  function saveHistory(updated: Scorecard[]) {
    setHistory(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  function handleSave() {
    const card: Scorecard = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      scores: { ...scores },
      reflection,
    };
    saveHistory([card, ...history]);
    setScores(Object.fromEntries(DIMENSIONS.map((d) => [d.key, 5])));
    setReflection("");
    setShowForm(false);
    setShowReadout(false);
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Stay or Pivot?</h2>
          <p className="text-gray-400 text-sm mt-1">
            A structured scorecard to help you reflect — not a verdict, but a clearer mirror.
          </p>
        </div>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setShowReadout(false);
          }}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          + New Scorecard
        </button>
      </div>

      {showForm && (
        <div className="bg-gray-900 border border-indigo-800 rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-white">Rate Each Dimension</h3>
            <span className="text-xs text-gray-500">1 = very low · 10 = very high</span>
          </div>

          <div className="space-y-6">
            {DIMENSIONS.map((d) => (
              <ScoreSlider
                key={d.key}
                dimension={d}
                value={scores[d.key]}
                onChange={(v) => setScores({ ...scores, [d.key]: v })}
              />
            ))}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">
              What's driving your scores today? (optional)
            </label>
            <textarea
              rows={3}
              placeholder="Add any context or reflection about where you are right now..."
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-indigo-500 resize-none placeholder-gray-600"
            />
          </div>

          <div className="space-y-3">
            {!showReadout ? (
              <button
                onClick={() => setShowReadout(true)}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium py-3 rounded-lg transition-colors"
              >
                See My Readout
              </button>
            ) : (
              <>
                <RadarReadout scores={scores} />
                <div className="flex gap-3">
                  <button
                    onClick={handleSave}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium py-2.5 rounded-lg transition-colors"
                  >
                    Save Scorecard
                  </button>
                  <button
                    onClick={() => { setShowForm(false); setShowReadout(false); }}
                    className="bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
                  >
                    Discard
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Disclaimer */}
      {!showForm && (
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
          <p className="text-xs text-gray-500 leading-relaxed">
            <span className="font-semibold text-gray-400">This is a reflection tool, not a decision engine.</span>{" "}
            No score will tell you whether to stay or leave — only you can decide that. Use this scorecard to surface patterns over time and check in with yourself honestly.
          </p>
        </div>
      )}

      {history.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wide">Scorecard History</h3>
          {history.map((card) => (
            <ScorecardHistoryItem
              key={card.id}
              card={card}
              onDelete={() => saveHistory(history.filter((c) => c.id !== card.id))}
            />
          ))}
        </div>
      )}

      {history.length === 0 && !showForm && (
        <div className="text-center py-16 text-gray-600">
          <p className="text-4xl mb-3">🧭</p>
          <p className="text-sm">No scorecards yet. Run your first assessment to get a structured reflection on where you stand.</p>
        </div>
      )}
    </div>
  );
}
