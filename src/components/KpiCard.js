// src/components/KpiCard.js
import { useEffect, useState } from "react";

export default function KpiCard({ title, value }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = Number(String(value).replace(/[^0-9.-]+/g,""));
    if (isNaN(end)) { setDisplayValue(value); return; }

    const duration = 900;
    const stepTime = Math.max(Math.floor(duration / end), 20);
    const timer = setInterval(() => {
      start += Math.ceil(end / 30);
      if (start >= end) { clearInterval(timer); setDisplayValue(end); }
      else setDisplayValue(start);
    }, stepTime);

    return () => clearInterval(timer);
  }, [value]);

  const formatNumber = (num) => Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits:1 }).format(num);

  return (
    <div className="kpi-card">
      <h4>{title}</h4>
      <p>{typeof displayValue === "number" ? formatNumber(displayValue) : displayValue}</p>
    </div>
  );
}
