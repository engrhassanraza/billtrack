import type { Utility } from "@/lib/types";

interface Spec {
  title: string;
  urdu: string;
  sub: string;
  head: string;
  soft: string;
  accent: string;
  unit: string;
  usage: string;
  lines: [string, string][];
  total: string;
  late: string;
  bars: number[];
}

// Placeholder content only. Provider names are generic, no real organisation is depicted.
// Styled like a Pakistani bill: Rs., "Units", FPA / GST / ED lines, Urdu title, amount payable after due date.
const SPEC: Record<Utility, Spec> = {
  electricity: {
    title: "Electric Supply Company",
    urdu: "بجلی کا بل",
    sub: "ELECTRICITY BILL",
    head: "#14304d",
    soft: "#fdf1da",
    accent: "#f2a93b",
    unit: "Units",
    usage: "312",
    lines: [
      ["Cost of Electricity", "9,360"],
      ["Fuel Price Adj. (FPA)", "1,248"],
      ["GST 18%", "1,954"],
      ["Fixed + Other Charges", "448"],
    ],
    total: "13,010",
    late: "13,661",
    bars: [44, 52, 40, 36, 30, 28, 34, 48, 60, 66, 58, 70],
  },
  gas: {
    title: "Natural Gas Company",
    urdu: "گیس کا بل",
    sub: "NATURAL GAS BILL",
    head: "#a8431f",
    soft: "#fde8e0",
    accent: "#e8663d",
    unit: "MMBTU",
    usage: "2.4",
    lines: [
      ["Gas Cost", "3,100"],
      ["Fixed Charges", "450"],
      ["GST 18%", "639"],
      ["Meter Rent", "40"],
    ],
    total: "4,229",
    late: "4,440",
    bars: [70, 66, 58, 40, 30, 24, 22, 24, 34, 46, 60, 68],
  },
  water: {
    title: "Water & Sanitation Agency",
    urdu: "پانی کا بل",
    sub: "WATER BILL",
    head: "#175f86",
    soft: "#dcedf6",
    accent: "#2e8bc0",
    unit: "m³",
    usage: "18",
    lines: [
      ["Water Charges", "1,250"],
      ["Sewerage Charges", "420"],
      ["Conservancy Fee", "180"],
      ["Late Payment Surcharge", "90"],
    ],
    total: "1,940",
    late: "2,037",
    bars: [30, 32, 34, 40, 50, 58, 60, 56, 46, 38, 34, 32],
  },
  internet: {
    title: "Broadband Services",
    urdu: "انٹرنیٹ بل",
    sub: "INTERNET BILL",
    head: "#43379f",
    soft: "#e8e5fb",
    accent: "#7060e0",
    unit: "GB",
    usage: "320",
    lines: [
      ["Monthly Package", "3,500"],
      ["Static IP", "500"],
      ["Sales Tax 19.5%", "780"],
      ["Adv. Income Tax 12%", "480"],
    ],
    total: "5,260",
    late: "5,523",
    bars: [40, 42, 44, 46, 50, 52, 54, 58, 60, 62, 64, 66],
  },
};

const BARCODE = [2, 1, 3, 1, 1, 2, 3, 1, 2, 2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2, 2, 1, 1, 3, 2, 1, 2];

/**
 * A vector illustration of a printed utility bill. Crisp at any size.
 * `highlight` adds pulsing row highlights (used in the hero animation).
 */
export function BillSvg({ utility, highlight = false, className = "" }: { utility: Utility; highlight?: boolean; className?: string }) {
  const s = SPEC[utility];
  const rowY = (i: number) => 318 + i * 21;
  const totalY = 318 + s.lines.length * 21 + 14;
  let bx = 28;

  return (
    <svg viewBox="0 0 360 480" className={className} role="img" aria-label={`Sample ${utility} bill`} xmlns="http://www.w3.org/2000/svg">
      <rect x="0.5" y="0.5" width="359" height="479" rx="14" fill="#fff" stroke="#dfe5ea" />
      <path d="M0 14C0 6 6 0 14 0h332c8 0 14 6 14 14v62H0V14Z" fill={s.head} />
      <circle cx="34" cy="38" r="15" fill="#ffffff" fillOpacity="0.14" />
      <path d="M28 44l6-14 6 14" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <text x="58" y="35" fill="#fff" fontSize="13.5" fontWeight="700" fontFamily="'Bricolage Grotesque Variable', sans-serif">
        {s.title}
      </text>
      <text x="58" y="52" fill="#fff" fillOpacity="0.75" fontSize="9" letterSpacing="1.6" fontFamily="'IBM Plex Mono', monospace">
        {s.sub}
      </text>
      <text x="332" y="69" textAnchor="end" fill="#fff" fillOpacity="0.92" fontSize="11" fontFamily="'Noto Nastaliq Urdu Variable', serif">
        {s.urdu}
      </text>
      <rect x="258" y="22" width="76" height="24" rx="6" fill={s.accent} />
      <text x="296" y="38" textAnchor="middle" fill="#0f1e2e" fontSize="10" fontWeight="600" fontFamily="'IBM Plex Mono', monospace">
        JUL 26
      </text>

      {/* reference block */}
      {[
        ["REFERENCE NO.", "12 34567 89012 U", 28],
        ["BILL MONTH", "JUL 26", 150],
        ["DUE DATE", "03 AUG 26", 244],
      ].map(([k, v, x]) => (
        <g key={k as string}>
          <text x={x as number} y="104" fontSize="7.5" fill="#7b8896" letterSpacing="1.2" fontFamily="'IBM Plex Mono', monospace">
            {k}
          </text>
          <text x={x as number} y="120" fontSize="11" fill="#0f1e2e" fontWeight="500" fontFamily="'IBM Plex Mono', monospace">
            {v}
          </text>
        </g>
      ))}
      <rect x="28" y="136" width="304" height="1" fill="#e5eaee" />

      {/* consumption chart */}
      <text x="28" y="160" fontSize="7.5" fill="#7b8896" letterSpacing="1.2" fontFamily="'IBM Plex Mono', monospace">
        CONSUMPTION · LAST 12 MONTHS
      </text>
      <g>
        {s.bars.map((h, i) => {
          const x = 28 + i * 17;
          const last = i === s.bars.length - 1;
          return <rect key={i} x={x} y={238 - h * 0.9} width="11" height={h * 0.9} rx="2.5" fill={last ? s.accent : "#d7dee4"} />;
        })}
      </g>
      <text x="332" y="182" textAnchor="end" fontSize="21" fontWeight="600" fill="#0f1e2e" fontFamily="'IBM Plex Mono', monospace">
        {s.usage}
      </text>
      <text x="332" y="196" textAnchor="end" fontSize="9" fill="#7b8896" fontFamily="'IBM Plex Mono', monospace">
        {s.unit} this month
      </text>
      <rect x="28" y="252" width="304" height="1" fill="#e5eaee" />

      {/* charges */}
      <text x="28" y="284" fontSize="7.5" fill="#7b8896" letterSpacing="1.2" fontFamily="'IBM Plex Mono', monospace">
        CHARGES
      </text>
      <text x="332" y="284" textAnchor="end" fontSize="7.5" fill="#7b8896" letterSpacing="1.2" fontFamily="'IBM Plex Mono', monospace">
        Rs.
      </text>
      {s.lines.map(([label, amt], i) => (
        <g key={label}>
          {highlight && i < 3 && (
            <rect
              className="bill-hl"
              x="22"
              y={rowY(i) - 6}
              width="316"
              height="19"
              rx="5"
              fill="#0b7a75"
              style={{ animationDelay: `${0.9 + i * 0.55}s` }}
            />
          )}
          <text x="28" y={rowY(i) + 8} fontSize="10.5" fill="#1d2b3a" fontFamily="'IBM Plex Mono', monospace">
            {label}
          </text>
          <line x1={28 + label.length * 6.4 + 8} x2="288" y1={rowY(i) + 6} y2={rowY(i) + 6} stroke="#c3cdd6" strokeWidth="1.4" strokeDasharray="0.1 4" strokeLinecap="round" />
          <text x="332" y={rowY(i) + 8} textAnchor="end" fontSize="10.5" fill="#0f1e2e" fontWeight="500" fontFamily="'IBM Plex Mono', monospace">
            {amt}
          </text>
        </g>
      ))}

      {/* total */}
      <rect x="22" y={totalY} width="316" height="42" rx="9" fill={s.soft} />
      <text x="34" y={totalY + 17} fontSize="7.5" fill="#5b6b7b" letterSpacing="1.4" fontFamily="'IBM Plex Mono', monospace">
        TOTAL PAYABLE
      </text>
      <text x="326" y={totalY + 12} textAnchor="end" fontSize="7" fill="#7b8896" fontFamily="'IBM Plex Mono', monospace">
        After due date Rs. {s.late}
      </text>
      <text x="34" y={totalY + 33} fontSize="9.5" fill="#5b6b7b" fontFamily="'IBM Plex Mono', monospace">
        Rs.
      </text>
      <text x="326" y={totalY + 33} textAnchor="end" fontSize="20" fontWeight="600" fill="#0f1e2e" fontFamily="'IBM Plex Mono', monospace">
        {s.total}
      </text>

      {/* barcode */}
      <g fill="#0f1e2e">
        {BARCODE.map((w, i) => {
          const x = bx;
          bx += w * 1.7 + 2.2;
          return <rect key={i} x={x} y="460" width={w * 1.7} height="12" />;
        })}
      </g>
      <text x="332" y="470" textAnchor="end" fontSize="7" fill="#9aa6b2" fontFamily="'IBM Plex Mono', monospace">
        SAMPLE
      </text>
    </svg>
  );
}
