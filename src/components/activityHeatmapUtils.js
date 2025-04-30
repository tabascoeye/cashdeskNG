// Utility to aggregate transactions into daily stats for the activity heatmap
// Returns: [{ date: 'YYYY-MM-DD', purchases, topups, removes }]
export function aggregateTransactionsByDay(transactions) {
  const days = {};
  transactions.forEach(t => {
    const date = new Date(t.timestamp).toISOString().slice(0, 10); // YYYY-MM-DD
    if (!days[date]) days[date] = { date, purchases: 0, topups: 0, removes: 0 };
    if (t.type === 'purchase') days[date].purchases += 1;
    if (t.type === 'topup') days[date].topups += t.creditDelta || 0;
    if (t.type === 'remove') days[date].removes += Math.abs(t.creditDelta || 0);
  });
  // Fill missing days for the last year (for a full graph)
  const result = [];
  const now = new Date();
  for (let i = 0; i < 365; ++i) {
    const d = new Date(now.getTime() - i * 86400000);
    const dateStr = d.toISOString().slice(0, 10);
    result.unshift(days[dateStr] || { date: dateStr, purchases: 0, topups: 0, removes: 0 });
  }
  return result;
}
