// Utility to aggregate transactions into daily stats for the activity heatmap
// Returns: [{ date: 'YYYY-MM-DD', purchases, topups, removes }]
export function aggregateTransactionsByDay(transactions) {
  const days = {};
  transactions.forEach(t => {
    if (!t.timestamp) return; // Skip invalid timestamps
    
    const date = new Date(t.timestamp).toISOString().slice(0, 10); // YYYY-MM-DD
    if (!days[date]) days[date] = { date, purchases: 0, topups: 0, removes: 0 };
    if (t.type === 'purchase') days[date].purchases += 1;
    if (t.type === 'topup') days[date].topups += t.creditDelta || 0;
    if (t.type === 'remove') days[date].removes += Math.abs(t.creditDelta || 0);
  });
  
  // Fill missing days for the last year (for a full graph)
  // We need to ensure we have complete months to avoid the activity-graph error
  const result = [];
  
  // Get the first day of the current month
  const now = new Date();
  const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  
  // Go back 12 full months to get a complete year
  const startDate = new Date(startOfCurrentMonth);
  startDate.setMonth(startDate.getMonth() - 12);
  
  // Create a date range with all days between startDate and now
  let currentDate = new Date(startDate);
  while (currentDate <= now) {
    const dateStr = currentDate.toISOString().slice(0, 10);
    result.push(days[dateStr] || { date: dateStr, purchases: 0, topups: 0, removes: 0 });
    
    // Move to next day
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return result;
}
