"use client";

import { useState } from "react";
import RunwayTracker from "./components/RunwayTracker";
import PivotJournal from "./components/PivotJournal";
import DecisionFramework from "./components/DecisionFramework";

type Tab = "runway" | "journal" | "decision";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("runway");

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: "runway", label: "Runway Tracker", icon: "📊" },
    { id: "journal", label: "Pivot Journal", icon: "📓" },
    { id: "decision", label: "Stay or Pivot", icon: "🧭" },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900">
        <div className="max-w-4xl mx-auto px-4 py-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-lg">
              P
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">PivotLog</h1>
              <p className="text-xs text-gray-400">Your private founder reflection space</p>
            </div>
          </div>
        </div>
      </header>

      {/* Nav Tabs */}
      <nav className="border-b border-gray-800 bg-gray-900 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? "border-indigo-500 text-indigo-400"
                    : "border-transparent text-gray-400 hover:text-gray-200 hover:border-gray-600"
                }`}
              >
                <span>{tab.icon}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {activeTab === "runway" && <RunwayTracker />}
        {activeTab === "journal" && <PivotJournal />}
        {activeTab === "decision" && <DecisionFramework />}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-800 mt-16">
        <div className="max-w-4xl mx-auto px-4 py-5 text-center text-xs text-gray-600">
          All data stored locally in your browser. Nothing leaves your device.
        </div>
      </footer>
    </div>
  );
}
