// src/api/dropPrice.ts
export type DropPriceResponse = {
  ok: boolean;
  success: boolean | null;
  final_price: number | null;
  edit_url: string | null;
  error: string | null;
  raw_message: string | null;
};

export async function dropPriceOnce(
  url: string,
  targetPrice: number
): Promise<DropPriceResponse> {
  const res = await fetch("http://127.0.0.1:8000/exec/drop_price", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url, target_price: targetPrice }),
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  return (await res.json()) as DropPriceResponse;
}
