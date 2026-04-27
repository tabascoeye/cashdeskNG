// Utility to aggregate transactions into daily stats for the activity heatmap
// Returns: [{ date, purchaseCount, purchaseValue, topups, removes }]
export function aggregateTransactionsByDay(transactions) {
  const days = {};
  transactions.forEach(t => {
    if (!t.timestamp) return; // Skip invalid timestamps
    
    const date = new Date(t.timestamp).toISOString().slice(0, 10); // YYYY-MM-DD
    if (!days[date]) {
      days[date] = { date, purchaseCount: 0, purchaseValue: 0, topups: 0, removes: 0 };
    }
    if (t.type === 'purchase') {
      days[date].purchaseCount += 1;
      days[date].purchaseValue += Math.abs(t.creditDelta || 0);
    }
    if (t.type === 'topup') days[date].topups += t.creditDelta || 0;
    if (t.type === 'remove') days[date].removes += Math.abs(t.creditDelta || 0);
  });
  
  // Fill missing days for the last year (for a full graph)
  // We need to ensure we have complete months to avoid the activity-graph error
  const result = [];
  
  // Get the first and last day of the current month
  const now = new Date();
  const endOfCurrentMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  
  // Go back 11 full months to get the last year
  const startDate = new Date(now.getFullYear(), now.getMonth() - 11, 2);
  
  // Create a date range with all days between startDate and end of current month
  let currentDate = new Date(startDate);
  while (currentDate <= endOfCurrentMonth) {
    const dateStr = currentDate.toISOString().slice(0, 10);
    result.push(days[dateStr] || { date: dateStr, purchaseCount: 0, purchaseValue: 0, topups: 0, removes: 0 });
    currentDate.setDate(currentDate.getDate() + 1);
  }
  return result;
}

export function formatActivityGraphData(transactions) {
  const dailyStats = aggregateTransactionsByDay(transactions);
  
  return dailyStats.map(day => {
    const creditAdded = day.topups;
    const creditSubtracted = day.purchaseValue + day.removes;
    const totalActivity = creditAdded + creditSubtracted;
    
    // Determine the activity type
    const hasTopups = day.topups > 0;
    const hasPurchases = day.purchaseCount > 0;
    const hasRemoves = day.removes > 0;
    
    let activityType = 'none';
    if (hasTopups && !hasPurchases && !hasRemoves) {
      activityType = 'topup-only';
    } else if ((hasPurchases || hasRemoves) && !hasTopups) {
      activityType = 'purchase-only';
    } else if (hasTopups && (hasPurchases || hasRemoves)) {
      activityType = 'mixed';
    }
    
    return {
      date: day.date,
      topups: day.topups,
      purchaseCount: day.purchaseCount,
      purchaseValue: day.purchaseValue,
      removes: day.removes,
      creditAdded,
      creditSubtracted,
      activityType,
      totalActivity
    };
  });
}
