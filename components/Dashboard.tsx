import React, { useState } from "react";
import { Clock, Activity, History, Play, FolderOpen, ExternalLink } from "lucide-react";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";
import { LogEntry } from "../types";
import { dropPriceOnce } from "@/src/api/dropPrice";
import type { DropPriceResponse } from "@/src/api/dropPrice";

const MOCK_LOGS: LogEntry[] = [];

type RegisteredItem = {
  id: string;
  url: string;
  targetPrice: number;
};

export const Dashboard: React.FC = () => {
  const [url, setUrl] = useState("https://paypayfleamarket.yahoo.co.jp/item/z523461486");
  const [targetPrice, setTargetPrice] = useState<string>("9800");
  const [running, setRunning] = useState(false);
  const [lastResult, setLastResult] = useState<DropPriceResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [registeredItems, setRegisteredItems] = useState<RegisteredItem[]>([]);
  const [newItemUrl, setNewItemUrl] = useState("");
  const [newItemTarget, setNewItemTarget] = useState<string>("");
  const [batchRunning, setBatchRunning] = useState(false);
  const [batchMessage, setBatchMessage] = useState<string | null>(null);

  const handleRunNow = async () => {
    setError(null);
    setLastResult(null);

    if (!url || targetPrice.trim() === "") {
      setError("商品URLとtarget_priceを入力して。");
      return;
    }

    setRunning(true);
    try {
      const res = await dropPriceOnce(url, Number(targetPrice));
      setLastResult(res);
      if (!res.ok || res.success === false) {
        setError(res.error || res.raw_message || "値下げに失敗しました");
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "リクエストに失敗しました";
      setError(msg);
    } finally {
      setRunning(false);
    }
  };

  const renderRunStatus = () => {
    if (running) return <p className="text-sm text-slate-500">値下げ実行中…</p>;
    if (error) return <p className="text-sm text-red-600">{error}</p>;
    if (lastResult) {
      const success = lastResult.ok && lastResult.success !== false;
      return (
        <p className={`text-sm ${success ? "text-emerald-600" : "text-red-600"}`}>
          {success
            ? `値下げ成功: 新価格 ${lastResult.final_price ?? "N/A"}`
            : lastResult.error || lastResult.raw_message || "値下げに失敗しました"}
        </p>
      );
    }
    return null;
  };

  const handleAddRegisteredItem = () => {
    if (!newItemUrl.trim() || newItemTarget.trim() === "") {
      return;
    }

    setRegisteredItems((prev) => [
      ...prev,
      {
        id: crypto.randomUUID
          ? crypto.randomUUID()
          : String(Date.now()) + Math.random().toString(36).slice(2),
        url: newItemUrl.trim(),
        targetPrice: Number(newItemTarget),
      },
    ]);

    setNewItemUrl("");
    setNewItemTarget("");
  };

  const handleBatchDrop = async () => {
    if (registeredItems.length === 0) {
      setBatchMessage("登録されたアイテムがありません。");
      return;
    }

    setBatchRunning(true);
    setBatchMessage(null);

    let successCount = 0;
    let failCount = 0;

    for (const item of registeredItems) {
      try {
        const res = await dropPriceOnce(item.url, item.targetPrice);
        if (res.ok && res.success !== false) {
          successCount += 1;
        } else {
          failCount += 1;
        }
      } catch {
        failCount += 1;
      }
    }

    setBatchRunning(false);
    setBatchMessage(`実行完了: 成功 ${successCount} 件 / 失敗 ${failCount} 件`);
  };

  return (
    <div className="space-y-6">
      {/* Top Section: Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-blue-100 rounded-full text-blue-600">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">次回のスケジュール実行</p>
              <h3 className="text-2xl font-bold text-slate-900">—</h3>
              <p className="text-xs text-slate-400 mt-1">—</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-emerald-100 rounded-full text-emerald-600">
              <Activity size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">追跡されたアイテムの合計数</p>
              <h3 className="text-2xl font-bold text-slate-900">—</h3>
              <p className="text-xs text-slate-400 mt-1">—</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-amber-100 rounded-full text-amber-600">
              <History size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">最終実行の概要</p>
              <h3 className="text-2xl font-bold text-slate-900">—</h3>
              <p className="text-xs text-slate-400 mt-1">—</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Single Drop Section */}
      <Card title="単発値下げ">
        <div className="space-y-3">
          <div>
            <label className="block text-sm text-slate-600 mb-1">商品URL（https://…）</label>
            <input
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://paypayfleamarket.yahoo.co.jp/item/..."
            />
          </div>
          <div>
            <label className="block text-sm text-slate-600 mb-1">target_price</label>
            <input
              className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              type="number"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              placeholder="9800"
              min={0}
            />
          </div>
          <Button
            icon={<Play size={16} />}
            onClick={handleRunNow}
            disabled={running}
            className="w-full justify-center"
          >
            {running ? "実行中..." : "値下げ実行"}
          </Button>
          <div className="min-h-[1.5rem]">{renderRunStatus()}</div>
        </div>
      </Card>

      {/* Batch Drop Section */}
      <Card title="登録アイテムの連続値下げ">
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row gap-2">
            <input
              className="flex-1 border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              type="text"
              placeholder="https://paypayfleamarket.yahoo.co.jp/item/..."
              value={newItemUrl}
              onChange={(e) => setNewItemUrl(e.target.value)}
            />
            <input
              className="w-full md:w-40 border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              type="number"
              placeholder="9800"
              value={newItemTarget}
              onChange={(e) => setNewItemTarget(e.target.value)}
              min={0}
            />
            <Button onClick={handleAddRegisteredItem} className="md:w-auto w-full">
              追加
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    URL
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    target_price
                  </th>
                  <th className="px-4 py-2 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {registeredItems.length === 0 ? (
                  <tr>
                    <td className="px-4 py-3 text-sm text-slate-500" colSpan={3}>
                      まだ登録されたアイテムはありません。
                    </td>
                  </tr>
                ) : (
                  registeredItems.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3 text-sm text-slate-700 max-w-xs truncate">
                        {item.url}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-700">
                        ¥{item.targetPrice.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="secondary"
                          onClick={() =>
                            setRegisteredItems((prev) => prev.filter((x) => x.id !== item.id))
                          }
                        >
                          削除
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="space-y-2">
            <Button
              className="w-full md:w-auto"
              onClick={handleBatchDrop}
              disabled={batchRunning || registeredItems.length === 0}
            >
              {batchRunning ? "連続値下げ中..." : "登録アイテムを順次値下げ"}
            </Button>
            <div className="min-h-[1.25rem] text-sm text-slate-600">
              {batchRunning ? "連続値下げ中..." : batchMessage}
            </div>
          </div>
        </div>
      </Card>

      {/* Middle Section: Recent Logs */}
      <Card title="Recent Activity Logs">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Timestamp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Item ID
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Old Price
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                  New Price
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Link
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {MOCK_LOGS.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 font-mono">
                    {log.timestamp}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize
                      ${
                        log.status === "success"
                          ? "bg-green-100 text-green-800"
                          : log.status === "failed"
                          ? "bg-red-100 text-red-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {log.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-medium">
                    {log.itemId}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 text-right">
                    ¥{log.oldPrice.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 font-bold text-right">
                    ¥{log.newPrice.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-center">
                    <a
                      href={log.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-600 hover:text-indigo-900 inline-flex items-center"
                    >
                      <ExternalLink size={14} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Bottom Section: Manual Actions */}
      <Card>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap gap-4">
            <Button
              variant="secondary"
              icon={<FolderOpen size={16} />}
              onClick={() => console.log("Open config")}
            >
              設定フォルダを開く
            </Button>
            <Button
              variant="secondary"
              icon={<FolderOpen size={16} />}
              onClick={() => console.log("Open logs")}
            >
              ログフォルダを開く
            </Button>
          </div>
          <div className="text-xs text-slate-400 italic text-right max-w-xs">
            ※実際の自動化はバックエンドスクリプトによって処理されます。この画面はコントローラーのみです。
          </div>
        </div>
      </Card>
    </div>
  );
};
