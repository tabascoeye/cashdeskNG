import React, { useRef, useEffect } from "react";
import activityGraph from "@hsablonniere/activity-graph";
/**
 * Props:
 *   data: Array of { date, purchaseCount, purchaseValue, topups, removes }
 */
export default function ActivityHeatmap({ data }) {
  const graphRef = useRef(null);

  // Map daily stats to ActivityGraphDataEntry with 'parts' for coloring
  useEffect(() => {
    if (!graphRef.current) return;
    
    // Find max activity for scaling intensity
    let maxActivity = 0;
    data.forEach(d => {
      const moneyIn = d.topups || 0;
      const moneyOut = (d.purchaseValue || 0) + (d.removes || 0);
      const totalActivity = moneyIn + moneyOut;
      if (totalActivity > maxActivity) maxActivity = totalActivity;
    });
    
    // Map to ActivityGraphData
    const graphData = {};
    data.forEach(d => {
      let parts = [];
      let title = '';
      const moneyIn = d.topups || 0;
      const purchaseValue = d.purchaseValue || 0;
      const removeValue = d.removes || 0;
      const moneyOut = purchaseValue + removeValue;
      
      // Skip days with no activity
      if (moneyIn === 0 && moneyOut === 0) {
        parts.push('neutral');
        title = `${d.date}: No activity`;
        graphData[d.date] = { title, parts };
        return;
      }
      
      // Calculate activity intensity (1-4) for color saturation
      const totalActivity = moneyIn + moneyOut;
      const intensity = Math.max(1, Math.min(4, Math.ceil((totalActivity / (maxActivity || 1)) * 4)));
      
      // Determine color based on activity type
      if (moneyOut > 0 && moneyIn === 0) {
        // Only purchases/removes - red
        parts.push(`red-${intensity}`);
      } else if (moneyIn > 0) {
        // Any day with topups (with or without purchases) - green
        parts.push(`green-${intensity}`);
      }
      
      // Create detailed tooltip
      let details = [];
      
      // Money in
      if (moneyIn > 0) {
        details.push(`In: ${moneyIn.toFixed(2)}€`);
      }
      
      // Money out (from purchases and removes)
      if (moneyOut > 0) {
        details.push(`Out: ${moneyOut.toFixed(2)}€`);
      }

      if (purchaseValue > 0) {
        details.push(`Purchases: ${purchaseValue.toFixed(2)}€`);
      }

      if (removeValue > 0) {
        details.push(`Removals: ${removeValue.toFixed(2)}€`);
      }
      
      // Activity counts
      const activityCount = [];
      if (d.purchaseCount > 0) {
        activityCount.push(`${d.purchaseCount} purchase${d.purchaseCount > 1 ? 's' : ''}`);
      }
      if (moneyIn > 0) {
        activityCount.push('topup');
      }
      if (removeValue > 0) {
        activityCount.push('removal');
      }
      
      if (activityCount.length > 0) {
        details.push(`Activities: ${activityCount.join(', ')}`);
      }
      
      title = `${d.date}: ${details.join(' | ')}`;
      graphData[d.date] = { title, parts };
    });
    graphRef.current.data = graphData;
  }, [data]);

  // Find range - we know data will have complete months now from activityHeatmapUtils.js
  const startDate = data[0]?.date;
  const endDate = data[data.length - 1]?.date;

  /******************************************************************************************/
  /***** The HTML itself ********/
  return (
    <div style={{ margin: "32px 0" }}>
      <activity-graph
        ref={graphRef}
        start-date={startDate}
        end-date={endDate}
        week-start-day={1}
        month-headers="short"
        weekday-headers="narrow"
        style={{ minHeight: 160, fontFamily: 'Inter, Segoe UI, Arial, sans-serif', fontSize: 15, background: '#1a1b26', borderRadius: 14, padding: 18, boxShadow: '0 2px 16px 0 rgba(30,34,46,0.09)' }}
        aria-label="User activity heatmap"
      />
      <style>{`
        activity-graph {
          --activity-graph-month-gap: 16px;
          display: grid;
          margin-bottom: 10px;
        }
        activity-graph::part(day) {
          border-radius: 6px;
          margin: 1.5px;
          width: 18px;
          height: 18px;
          box-shadow: 0 1px 2px 0 #0002;
          border: 1.5px solid #24283b;
          transition: background 0.18s, box-shadow 0.18s;
          outline: none;
        }
        activity-graph::part(day):hover, activity-graph::part(day):focus {
          box-shadow: 0 0 0 2px #7aa2f7, 0 1px 2px 0 #0003;
          z-index: 1;
        }
        activity-graph::part(green-1) { background: #a6e3a1 !important; }
        activity-graph::part(green-2) { background: #7bd88f !important; }
        activity-graph::part(green-3) { background: #4ade80 !important; }
        activity-graph::part(green-4) { background: #166534 !important; }
        activity-graph::part(red-1) { background: #f7768e !important; }
        activity-graph::part(red-2) { background: #f38ba8 !important; }
        activity-graph::part(red-3) { background: #f43f5e !important; }
        activity-graph::part(red-4) { background: #991b1b !important; }
        activity-graph::part(neutral) { background: #313244 !important; }
        activity-graph::part(month-header), activity-graph::part(weekday-header) {
          color: #a9b1d6;
          font-weight: 600;
          letter-spacing: 0.02em;
          font-size: 15px;
        }
        activity-graph::part(month-header) {
          margin-bottom: 8px;
        }
        activity-graph::part(weekday-header) {
          margin-right: 6px;
        }
      `}</style>

    </div>
  );
}
