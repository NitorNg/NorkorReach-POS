interface DeltaTextProps {
  pct: number | null;
}

export default function DeltaText({ pct }: DeltaTextProps) {
  if (pct === null || !Number.isFinite(pct)) {
    return (
      <span className="text-xs font-medium tabular-nums text-[#8B7B6E]">—</span>
    );
  }
  const isPositive = pct >= 0;
  const colorClass = isPositive ? "text-[#2A6F44]" : "text-[#A63A37]";
  return (
    <span className={`text-xs font-semibold tabular-nums ${colorClass}`}>
      {isPositive ? "+" : "−"}
      {Math.abs(pct).toFixed(1)}%
    </span>
  );
}
