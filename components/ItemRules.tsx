import React, { useEffect, useState } from "react";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";
import { fetchItemRules, saveItemRules, type ItemRule } from "@/src/api/items";

type ScheduleMode = "manual" | "daily" | "weekly";

export const ItemRules: React.FC = () => {
  const [rules, setRules] = useState<ItemRule[]>([]);
  const [newUrl, setNewUrl] = useState("");
  const [newAmountDrop, setNewAmountDrop] = useState<string>("");
  const [newMemo, setNewMemo] = useState("");
  const [scheduleMode, setScheduleMode] = useState<ScheduleMode>("manual");
  const [dailyTime, setDailyTime] = useState<string>("09:00");
  const [weeklyDay, setWeeklyDay] = useState<string>("mon");
  const [weeklyTime, setWeeklyTime] = useState<string>("09:00");
  const [waitSeconds, setWaitSeconds] = useState<string>("2");
  const [rulesMessage, setRulesMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const loaded = await fetchItemRules();
        if (!cancelled) {
          setRules(loaded);
        }
      } catch (e) {
        if (!cancelled) {
          console.error("Failed to load item rules", e);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const persistRules = (updater: (prev: ItemRule[]) => ItemRule[]) => {
    setRules((prev) => {
      const next = updater(prev);
      saveItemRules(next).catch((e) => console.error("Failed to save item rules", e));
      return next;
    });
  };

  const handleAddRule = () => {
    if (!newUrl.trim() || !newAmountDrop.trim()) {
      return;
    }

    const rule: ItemRule = {
      id: crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now()) + Math.random().toString(36).slice(2),
      url: newUrl.trim(),
      amountDrop: Number(newAmountDrop),
      enabled: true,
      memo: newMemo.trim() || undefined,
    };

    persistRules((prev) => [...prev, rule]);
    setNewUrl("");
    setNewAmountDrop("");
    setNewMemo("");
  };

  const updateRule = (id: string, updates: Partial<ItemRule>) => {
    persistRules((prev) => prev.map((rule) => (rule.id === id ? { ...rule, ...updates } : rule)));
  };

  const toggleEnabled = (id: string) => {
    persistRules((prev) =>
      prev.map((rule) => (rule.id === id ? { ...rule, enabled: !rule.enabled } : rule))
    );
  };

  const deleteRule = (id: string) => {
    persistRules((prev) => prev.filter((rule) => rule.id !== id));
  };

  const handleSaveExecutionRules = () => {
    let summary = "";

    if (scheduleMode === "manual") {
      summary = "スケジュール: 手動のみ";
    } else if (scheduleMode === "daily") {
      summary = `スケジュール: 毎日 ${dailyTime} に実行`;
    } else {
      summary = `スケジュール: 毎週 ${weeklyDay} の ${weeklyTime} に実行`;
    }

    const wait = Number(waitSeconds) || 0;
    summary += ` / 動作間の待機: ${wait} 秒`;

    setRulesMessage(summary);

    console.log(
      "[ExecutionRules] mode=%s daily=%s weekly=%s %s wait=%s",
      scheduleMode,
      dailyTime,
      weeklyDay,
      weeklyTime,
      waitSeconds
    );
  };

  return (
    <div className="space-y-6">
      <Card title="アイテムルール登録">
        <div className="space-y-3">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1">
              <label className="block text-sm text-slate-600 mb-1">商品URL</label>
              <input
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                type="text"
                placeholder="https://paypayfleamarket.yahoo.co.jp/item/..."
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
              />
            </div>
            <div className="w-full md:w-40">
              <label className="block text-sm text-slate-600 mb-1">値下げ幅 (amountDrop)</label>
              <input
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                type="number"
                placeholder="9800"
                value={newAmountDrop}
                onChange={(e) => setNewAmountDrop(e.target.value)}
                min={0}
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm text-slate-600 mb-1">メモ</label>
              <input
                className="w-full border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                type="text"
                placeholder="例: マンスリー値下げ用"
                value={newMemo}
                onChange={(e) => setNewMemo(e.target.value)}
              />
            </div>
            <div className="md:self-end">
              <Button onClick={handleAddRule} className="w-full md:w-auto">
                ルール追加
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <Card title="実行ルール設定">
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">実行スケジュール</p>
            <div className="flex flex-col md:flex-row gap-3">
              <select
                value={scheduleMode}
                onChange={(e) => setScheduleMode(e.target.value as ScheduleMode)}
                className="w-full md:w-60 border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
              >
                <option value="manual">手動のみ</option>
                <option value="daily">毎日（指定時刻）</option>
                <option value="weekly">毎週（曜日＋時刻）</option>
              </select>

              {scheduleMode === "daily" && (
                <input
                  type="time"
                  value={dailyTime}
                  onChange={(e) => setDailyTime(e.target.value)}
                  className="w-full md:w-40 border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              )}

              {scheduleMode === "weekly" && (
                <div className="flex flex-col md:flex-row gap-3 w-full">
                  <select
                    value={weeklyDay}
                    onChange={(e) => setWeeklyDay(e.target.value)}
                    className="w-full md:w-48 border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                  >
                    <option value="mon">月曜日</option>
                    <option value="tue">火曜日</option>
                    <option value="wed">水曜日</option>
                    <option value="thu">木曜日</option>
                    <option value="fri">金曜日</option>
                    <option value="sat">土曜日</option>
                    <option value="sun">日曜日</option>
                  </select>
                  <input
                    type="time"
                    value={weeklyTime}
                    onChange={(e) => setWeeklyTime(e.target.value)}
                    className="w-full md:w-40 border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              )}

              {scheduleMode === "manual" && (
                <div className="text-sm text-slate-500 flex items-center">
                  手動実行のみ（スケジュールなし）
                </div>
              )}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-slate-700 mb-2">動作間の待機（秒）</p>
            <input
              type="number"
              min={0}
              value={waitSeconds}
              onChange={(e) => setWaitSeconds(e.target.value)}
              className="w-full md:w-40 border border-slate-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              placeholder="2"
            />
          </div>

          <div>
            <Button onClick={handleSaveExecutionRules} className="w-full md:w-auto">
              実行ルールを保存
            </Button>
            <div className="mt-2 min-h-[1.5rem] text-sm text-slate-600">{rulesMessage}</div>
          </div>
        </div>
      </Card>

      <Card title="登録済みルール">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  URL
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  値下げ幅
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  メモ
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  状態
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {rules.length === 0 ? (
                <tr>
                  <td className="px-4 py-4 text-sm text-slate-500" colSpan={5}>
                    まだアイテムルールが登録されていません。
                  </td>
                </tr>
              ) : (
                rules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-slate-700 max-w-xs">
                      <input
                        className="w-full border border-slate-200 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        type="text"
                        value={rule.url}
                        onChange={(e) => updateRule(rule.id, { url: e.target.value })}
                      />
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-700">
                      <div className="flex items-center gap-1">
                        <span className="text-slate-500">¥</span>
                        <input
                          className="w-32 border border-slate-200 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                          type="number"
                          value={rule.amountDrop}
                          onChange={(e) => updateRule(rule.id, { amountDrop: Number(e.target.value) })}
                          min={0}
                        />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-700">
                      <input
                        className="w-full border border-slate-200 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        type="text"
                        value={rule.memo ?? ""}
                        onChange={(e) => updateRule(rule.id, { memo: e.target.value })}
                        placeholder="メモ"
                      />
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-700">
                      <Button
                        variant="secondary"
                        onClick={() => toggleEnabled(rule.id)}
                        className="w-24 justify-center"
                      >
                        {rule.enabled ? "有効" : "無効"}
                      </Button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="danger" onClick={() => deleteRule(rule.id)}>
                        削除
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
