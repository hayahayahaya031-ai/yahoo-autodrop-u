// api/items.ts
import { ItemRule } from '../types';

const BASE_URL = 'http://127.0.0.1:8000';

function snakeToCamel(raw: any): ItemRule {
  return {
    id: raw.id ?? '',
    url: raw.url ?? '',
    type: raw.type === 'percent' ? 'percent' : 'amount',
    stepValue: Number(raw.step_value ?? 0),
    minPrice: Number(raw.min_price ?? 0),
    enabled: Boolean(raw.enabled ?? false),
    memo: raw.memo ?? '',
  };
}

function camelToSnake(rule: ItemRule) {
  return {
    id: rule.id,
    url: rule.url,
    type: rule.type,
    step_value: rule.stepValue,
    min_price: rule.minPrice,
    enabled: rule.enabled,
    memo: rule.memo ?? '',
  };
}

export async function fetchItemRules(): Promise<ItemRule[]> {
  const res = await fetch(`${BASE_URL}/config/items`);

  if (!res.ok) {
    throw new Error(`Failed to fetch item rules: ${res.status}`);
  }

  const data = await res.json(); // expects { items: [...] }
  const items = Array.isArray(data.items) ? data.items : [];
  return items.map(snakeToCamel);
}

export async function saveItemRules(rules: ItemRule[]): Promise<void> {
  const payload = {
    items: rules.map(camelToSnake),
  };

  const res = await fetch(`${BASE_URL}/config/items`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    let text = '';
    try {
      text = await res.text();
    } catch {
      // ignore
    }
    throw new Error(`Failed to save item rules: ${res.status} ${text}`);
  }
}
