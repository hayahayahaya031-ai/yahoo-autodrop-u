export type ItemRule = {
  id: string;
  url: string;
  amountDrop: number;
  memo?: string;
  enabled: boolean;
};

const BASE_URL = "http://127.0.0.1:8000/config";

export async function fetchItemRules(): Promise<ItemRule[]> {
  const res = await fetch(`${BASE_URL}/items`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const data = (await res.json()) as { items: any[] };

  return (data.items ?? []).map((raw) => ({
    id: String(raw.id),
    url: String(raw.url),
    amountDrop: Number(raw.step_value ?? 0),
    memo: raw.memo ?? "",
    enabled: raw.enabled ?? true,
  }));
}

export async function saveItemRules(rules: ItemRule[]): Promise<void> {
  const payload = {
    items: rules.map((r) => ({
      id: r.id,
      url: r.url,
      drop_type: "amount",
      step_value: r.amountDrop,
      min_price: 0,
      enabled: r.enabled,
      memo: r.memo ?? "",
    })),
  };

  const res = await fetch(`${BASE_URL}/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
}
