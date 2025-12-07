import React, { useState } from "react";
import { LayoutDashboard, List, Settings, Tag } from "lucide-react";

import { ItemRules } from "./components/ItemRules";
import { GlobalSettings } from "./components/GlobalSettings";
import type { TabView } from "./types";
import { dropPriceOnce, type DropPriceResponse } from "@/src/api/dropPrice";
import { Dashboard } from "./components/Dashboard";


function useSingleDrop() {
  const [url, setUrl] = useState("");
  const [targetPrice, setTargetPrice] = useState<number | "">("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DropPriceResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async () => {
    setError(null);
    setResult(null);

    if (!url || targetPrice === "") {
      setError("URL と target_price を入れて。");
      return;
    }

    setLoading(true);
    try {
      const res = await dropPriceOnce(url, Number(targetPrice));
      setResult(res);
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : "Request failed";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const success =
    result != null && result.ok && result.success !== false;

  return {
    url,
    setUrl,
    targetPrice,
    setTargetPrice,
    loading,
    error,
    result,
    success,
    run,
  };
}

function App() {
  const [activeTab, setActiveTab] = useState<TabView>("dashboard");
  const drop = useSingleDrop();

  const renderDashboard = () => {
    const {
      url,
      setUrl,
      targetPrice,
      setTargetPrice,
      loading,
      error,
      result,
      success,
      run,
    } = drop;

    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-semibold text-slate-800 mb-4">
            単発値下げ
          </h2>
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-slate-600 mb-1">
                商品URL（https://...）
              </label>
              <input
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                type="text"
                value={url}
                onChange={(e) => drop.setUrl(e.target.value)}
                placeholder="https://paypayfleamarket.yahoo.co.jp/item/..."
              />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">
                target_price
              </label>
              <input
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                type="number"
                value={targetPrice}
                onChange={(e) =>
                  setTargetPrice(
                    e.target.value === "" ? "" : Number(e.target.value)
                  )
                }
                placeholder="9800"
                min={0}
              />
            </div>
            <button
              onClick={run}
              disabled={loading}
              className="w-full inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? "値下げ中..." : "値下げ実行"}
            </button>
            <div className="min-h-[1.5rem] text-sm">
              {loading && <p>値下げ中...</p>}
              {error && <p className="text-red-600">{error}</p>}
              {result && !loading && (
                <p className={success ? "text-green-600" : "text-red-600"}>
                  {success
                    ? `値下げ成功: 新価格 ${result.final_price ?? "N/A"}`
                    : result.error ||
                      result.raw_message ||
                      "値下げに失敗しました"}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return <Dashboard />; // ← 本物のウルトラ豪華Dashboardを表示
      case "rules":
        return <ItemRules />;
      case "settings":
        return <GlobalSettings />;
      default:
        return <Dashboard />;
    }
  };


  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Top Header / Navigation */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center gap-2">
                <div className="bg-indigo-600 p-1.5 rounded-lg text-white">
                  <Tag size={18} className="mr-2" />
                </div>
                <span className="font-bold text-lg tracking-tight text-slate-800 hidden sm:block">
                  Yahoo AutoDrop
                </span>
              </div>
              <div className="hidden sm:ml-10 sm:flex sm:space-x-8">
                <button
                  onClick={() => setActiveTab("dashboard")}
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium h-full transition-colors ${
                    activeTab === "dashboard"
                      ? "border-indigo-500 text-slate-900"
                      : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700"
                  }`}
                >
                  <LayoutDashboard size={18} className="mr-2" />
                  Dashboard
                </button>
                <button
                  onClick={() => setActiveTab("rules")}
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium h-full transition-colors ${
                    activeTab === "rules"
                      ? "border-indigo-500 text-slate-900"
                      : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700"
                  }`}
                >
                  <List size={18} className="mr-2" />
                  Item Rules
                </button>
                <button
                  onClick={() => setActiveTab("settings")}
                  className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium h-full transition-colors ${
                    activeTab === "settings"
                      ? "border-indigo-500 text-slate-900"
                      : "border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700"
                  }`}
                >
                  <Settings size={18} className="mr-2" />
                  Settings
                </button>
              </div>
            </div>

            {/* Mobile menu button (タブを順番に回すだけの簡易版) */}
            <div className="flex items-center sm:hidden">
              <button
                className="p-2 rounded-md text-slate-400 hover:text-slate-500 hover:bg-slate-100"
                onClick={() => {
                  if (activeTab === "dashboard") setActiveTab("rules");
                  else if (activeTab === "rules") setActiveTab("settings");
                  else setActiveTab("dashboard");
                }}
              >
                <span className="sr-only">Next Tab</span>
                <List size={24} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;
