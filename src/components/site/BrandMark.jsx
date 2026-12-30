export default function BrandMark({ className = "h-10 w-10" }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M24 5c10.5 0 19 8.5 19 19s-8.5 19-19 19"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M24 12.5c6.35 0 11.5 5.15 11.5 11.5S30.35 35.5 24 35.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M24 20c2.2 0 4 1.8 4 4s-1.8 4-4 4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}