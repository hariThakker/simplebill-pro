// Ranks products for quick billing: "pbm", "pan but" or "butter" all find "Paneer Butter Masala".
function score(name, query) {
  const text = name.toLowerCase();
  const words = text.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
  if (text.startsWith(query)) return 0;
  const compact = query.replace(/\s+/g, '');
  if (words.map((w) => w[0]).join('').startsWith(compact)) return 1;
  if (query.split(/\s+/).every((part) => words.some((w) => w.startsWith(part)))) return 2;
  if (text.includes(query)) return 3;
  return -1;
}

export function searchProducts(items, rawQuery, soldCounts = {}) {
  const query = rawQuery.toLowerCase().trim();
  if (!query) return items;
  return items
    .map((item) => ({ item, rank: score(item.name, query) }))
    .filter((r) => r.rank >= 0)
    .sort((a, b) => a.rank - b.rank || (soldCounts[b.item.id] || 0) - (soldCounts[a.item.id] || 0))
    .map((r) => r.item);
}

// Total quantity sold per product id across past bills.
export function countSold(bills) {
  const counts = {};
  for (const bill of bills) {
    for (const line of Array.isArray(bill.items) ? bill.items : []) {
      counts[line.id] = (counts[line.id] || 0) + (Number(line.qty) || 0);
    }
  }
  return counts;
}

export function topSellers(items, soldCounts, limit = 8) {
  return items
    .filter((item) => soldCounts[item.id] > 0 && item.stock > 0)
    .sort((a, b) => soldCounts[b.id] - soldCounts[a.id])
    .slice(0, limit);
}
