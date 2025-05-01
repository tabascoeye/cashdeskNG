import React, { useRef, useEffect } from "react";
import activityGraph from "@hsablonniere/activity-graph";
/**
 * Props:
 *   data: Array of { date: 'YYYY-MM-DD', purchases: number, topups: number, removes: number }
 *   onClickDay?: function(date, stats)
 */
export default function ActivityHeatmap({ data, onClickDay }) {
  const graphRef = useRef(null);

  // Map daily stats to ActivityGraphDataEntry with 'parts' for coloring
  useEffect(() => {
    if (!graphRef.current) return;
    // Compute min/max for scaling
    let min = 0, max = 0;
    data.forEach(d => {
      const delta = d.topups - d.removes;
      if (delta > max) max = delta;
      if (delta < min) min = delta;
    });
    // Map to ActivityGraphData
    const graphData = {};
    data.forEach(d => {
      let parts = [];
      let title = '';
      const delta = d.topups - d.removes;
      if (delta > 0) {
        // Shades of green, 4 levels
        let lvl = Math.ceil((delta / (max || 1)) * 4);
        parts.push(`green-${lvl}`);
        title = `+${d.topups}€` + (d.removes ? `, -${d.removes}€` : '');
      } else if (d.purchases > 0 && d.topups === 0 && d.removes === 0) {
        // Only purchases: shades of red
        let lvl = Math.min(4, Math.ceil(d.purchases / 2));
        parts.push(`red-${lvl}`);
        title = `${d.purchases} purchases`;
      } else if (delta < 0) {
        // More removed than added: faded red
        let lvl = Math.min(4, Math.ceil(Math.abs(delta) / (Math.abs(min) || 1) * 4));
        parts.push(`red-${lvl}`);
        title = `-${d.removes}€, +${d.topups}€`;
      } else {
        parts.push('neutral');
        title = 'No activity';
      }
      graphData[d.date] = { title, parts };
    });
    graphRef.current.data = graphData;
  }, [data]);

  // Optionally handle onClickDay
  useEffect(() => {
    if (!graphRef.current || !onClickDay) return;
    const handler = e => {
      const date = e.detail;
      const stats = data.find(d => d.date === date);
      onClickDay(date, stats);
    };
    graphRef.current.addEventListener('day-click', handler);
    return () => graphRef.current.removeEventListener('day-click', handler);
  }, [data, onClickDay]);

  // Find range - we know data will have complete months now from activityHeatmapUtils.js
  const startDate = data[0]?.date;
  const endDate = data[data.length - 1]?.date;

  /******************************************************************************************/
  /***** The HTML itself ********/
  return (
    <div style={{ width: "100%", margin: "32px 0" }}>
      <activity-graph
        ref={graphRef}
        start-date={startDate}
        end-date={endDate}
        week-start-day={1}
        month-headers="short"
        weekday-headers="narrow"
        style={{ width: "100%", minHeight: 160, fontFamily: 'Inter, Segoe UI, Arial, sans-serif', fontSize: 15, background: '#1a1b26', borderRadius: 14, padding: 18, boxShadow: '0 2px 16px 0 rgba(30,34,46,0.09)' }}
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
