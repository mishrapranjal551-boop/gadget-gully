export const LOW_STOCK = 5;
export function StockBadge({ stock, testid }: { stock: number; testid?: string }) {
  const [kind, text] = stock === 0 ? ["badge-bad", "Out of Stock"] : stock <= LOW_STOCK ? ["badge-warn", `Only ${stock} left!`] : ["badge-ok", "In Stock"];
  return <span className={`badge ${kind}`} data-testid={testid}><span aria-hidden className="size-1.5 rounded-full bg-current" />{text}</span>;
}
