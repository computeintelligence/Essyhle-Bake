const TONES = {
  default: "text-chocolate",
  accent: "text-terracotta",
  good: "text-[#8A5A1E]",
  warn: "text-[#B4761F]",
};

export default function StatCard({ label, value, hint, tone = "default" }) {
  return (
    <div className="rounded-[18px] border border-sand bg-white px-4 py-4">
      <p className="text-[10px] uppercase tracking-[0.16em] text-chocolate/40">
        {label}
      </p>
      <p className={`mt-2 font-display text-[26px] leading-none ${TONES[tone]}`}>
        {value}
      </p>
      {hint && (
        <p className="mt-1.5 text-[11px] leading-snug text-chocolate/45">{hint}</p>
      )}
    </div>
  );
}