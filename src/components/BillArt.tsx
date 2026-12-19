import type { ReactNode } from "react";
import type { Utility } from "@/lib/types";

// Placeholder content only. Provider names are generic, no real organisation, logo or customer is depicted.
// Layouts follow how Pakistani utility bills are actually printed: bilingual headers, boxed tables,
// meter reading, tariff slabs, payment history, QR / barcode and a tear-off bank slip.
// Drawn on a 720 x 960 canvas (3:4). It is vector, so it stays sharp at any size.

interface Spec {
  lines: [string, string][];
  total: string;
  late: string;
}

const SPEC: Record<Utility, Spec> = {
  electricity: {
    lines: [
      ["Cost of Electricity", "9,360"],
      ["Fuel Price Adj. (FPA)", "1,248"],
      ["GST 18%", "1,954"],
      ["Fixed + Other Charges", "448"],
    ],
    total: "13,010",
    late: "13,661",
  },
  gas: {
    lines: [
      ["Gas Charges", "3,100"],
      ["Fixed Charges", "450"],
      ["GST 18%", "639"],
      ["Meter Rent", "40"],
    ],
    total: "4,229",
    late: "4,440",
  },
  water: {
    lines: [
      ["Water Charges", "1,250"],
      ["Sewerage Charges", "420"],
      ["Conservancy Fee", "180"],
      ["Arrears B/F", "90"],
    ],
    total: "1,940",
    late: "2,037",
  },
  internet: {
    lines: [
      ["Home Fibre 20 Mbps", "3,500"],
      ["Static IP Address", "500"],
      ["Sales Tax 19.5%", "780"],
      ["Adv. Income Tax 12%", "480"],
    ],
    total: "5,260",
    late: "5,523",
  },
};

const F = "Arial, Helvetica, sans-serif";
const SERIF = "Georgia, 'Times New Roman', serif";
const MONO = "'IBM Plex Mono', 'Courier New', monospace";
const UR = "'Noto Nastaliq Urdu Variable', serif";
const INK = "#1b2733";
const GRAY = "#6b7886";
const LINE = "#cdd5dc";

type Anchor = "start" | "middle" | "end";

function T({
  x,
  y,
  s = 12,
  w = 400,
  c = INK,
  a = "start",
  f = F,
  ls,
  italic,
  children,
}: {
  x: number;
  y: number;
  s?: number;
  w?: number;
  c?: string;
  a?: Anchor;
  f?: string;
  ls?: number;
  italic?: boolean;
  children: ReactNode;
}) {
  return (
    <text x={x} y={y} fontSize={s} fontWeight={w} fill={c} textAnchor={a} fontFamily={f} letterSpacing={ls} fontStyle={italic ? "italic" : undefined}>
      {children}
    </text>
  );
}

/** Small grey label with a bold value under it. */
function KV({ x, y, k, v, vs = 13, vc = INK, f = F, a = "start" }: { x: number; y: number; k: string; v: string; vs?: number; vc?: string; f?: string; a?: Anchor }) {
  return (
    <g>
      <T x={x} y={y} s={8.5} c={GRAY} ls={0.5} a={a}>
        {k}
      </T>
      <T x={x} y={y + 17} s={vs} w={700} c={vc} f={f} a={a}>
        {v}
      </T>
    </g>
  );
}

/** Coloured title bar with white text. */
function Bar({ x, y, w, h = 24, fill, children, s = 11, a = "start" }: { x: number; y: number; w: number; h?: number; fill: string; children: ReactNode; s?: number; a?: Anchor }) {
  const tx = a === "start" ? x + 10 : a === "middle" ? x + w / 2 : x + w - 10;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={fill} />
      <T x={tx} y={y + h / 2 + s * 0.35} s={s} w={700} c="#fff" a={a} ls={0.6}>
        {children}
      </T>
    </g>
  );
}

function Hl({ y, h, i, x = 22, w = 676 }: { y: number; h: number; i: number; x?: number; w?: number }) {
  return <rect className="bill-hl" x={x} y={y} width={w} height={h} rx="3" fill="#0b7a75" style={{ animationDelay: `${0.9 + i * 0.55}s` }} />;
}

const BARCODE = [2, 1, 3, 1, 1, 2, 3, 1, 2, 2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2, 3, 1, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2, 2, 1, 1, 3, 2, 1, 2, 1, 3, 1, 2, 2, 3, 1, 1, 2, 1, 3, 2, 1, 1, 2, 3, 1, 2, 1, 2, 3, 1, 1, 3, 2, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2];

function Barcode({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  const sum = BARCODE.reduce((t, v) => t + v + 1.15, 0);
  const u = w / sum;
  let cx = x;
  return (
    <g fill={INK}>
      {BARCODE.map((v, i) => {
        const rx = cx;
        cx += (v + 1.15) * u;
        return <rect key={i} x={rx} y={y} width={v * u} height={h} />;
      })}
    </g>
  );
}

/** Deterministic QR-style block (decorative, not scannable). */
function Qr({ x, y, s }: { x: number; y: number; s: number }) {
  const n = 25;
  const u = s / n;
  let seed = 11;
  const rnd = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const inFinder = (i: number, j: number) => (i < 8 && j < 8) || (i >= n - 8 && j < 8) || (i < 8 && j >= n - 8);
  let d = "";
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      if (inFinder(i, j)) continue;
      if (rnd() > 0.5) d += `M${(x + i * u).toFixed(2)} ${(y + j * u).toFixed(2)}h${u.toFixed(2)}v${u.toFixed(2)}h${(-u).toFixed(2)}z`;
    }
  }
  const finder = (fx: number, fy: number) => (
    <g key={`${fx}-${fy}`}>
      <rect x={x + fx * u} y={y + fy * u} width={7 * u} height={7 * u} fill={INK} />
      <rect x={x + (fx + 1) * u} y={y + (fy + 1) * u} width={5 * u} height={5 * u} fill="#fff" />
      <rect x={x + (fx + 2) * u} y={y + (fy + 2) * u} width={3 * u} height={3 * u} fill={INK} />
    </g>
  );
  return (
    <g>
      <rect x={x - 3} y={y - 3} width={s + 6} height={s + 6} fill="#fff" />
      <path d={d} fill={INK} />
      {finder(0, 0)}
      {finder(n - 7, 0)}
      {finder(0, n - 7)}
    </g>
  );
}

function Dashed({ y, label }: { y: number; label: string }) {
  return (
    <g>
      <line x1="22" x2="698" y1={y} y2={y} stroke="#9aa6b2" strokeWidth="1.2" strokeDasharray="6 5" />
      <rect x="318" y={y - 8} width="84" height="16" fill="#fff" />
      <T x={360} y={y + 3.5} s={8} c="#9aa6b2" a="middle" ls={1.4}>
        {label}
      </T>
    </g>
  );
}

/* ───────────────────────── ELECTRICITY ───────────────────────── */

function Electricity({ s, hl }: { s: Spec; hl: boolean }) {
  const navy = "#14304d";
  const red = "#c0392b";
  const soft = "#fdf1da";
  const rowsY = 428;
  const charges: [string, string][] = [...s.lines, ["Arrears", "0"]];
  const hist: [string, string, string][][] = [
    [
      ["JUN 26", "289", "11,860"],
      ["MAY 26", "241", "9,680"],
      ["APR 26", "204", "8,150"],
    ],
    [
      ["MAR 26", "188", "7,410"],
      ["FEB 26", "176", "6,890"],
      ["JAN 26", "195", "7,730"],
    ],
  ];

  return (
    <>
      {/* header */}
      <circle cx="62" cy="62" r="36" fill={navy} />
      <path d="M69 34 50 66h12l-6 24 24-36H66z" fill="#f2a93b" />
      <T x={272} y={46} s={19} w={800} c={navy} a="middle">
        ELECTRIC SUPPLY COMPANY
      </T>
      <T x={272} y={66} s={10} w={700} c={red} a="middle" ls={1}>
        YOUR BETTER SERVICE – OUR PRIDE
      </T>
      <T x={272} y={96} s={16} w={800} c={navy} a="middle" ls={0.4}>
        ELECTRICITY CONSUMER BILL
      </T>
      <Qr x={452} y={16} s={84} />
      <T x={698} y={42} s={12.5} c={navy} a="end" f={UR}>
        بجلی بچائیں، روشن مستقبل بنائیں
      </T>
      <T x={698} y={78} s={11} c={GRAY} a="end" f={UR}>
        بل کی بروقت ادائیگی کریں
      </T>
      <line x1="22" x2="698" y1="116" y2="116" stroke={navy} strokeWidth="2" />

      {/* consumer detail */}
      <rect x="22" y="132" width="410" height="168" fill="#fff" stroke={LINE} strokeWidth="1.2" />
      <Bar x={22} y={132} w={410} fill={navy}>
        CONSUMER DETAIL
      </Bar>
      {[196, 236].map((y) => (
        <line key={y} x1="22" x2="432" y1={y} y2={y} stroke={LINE} />
      ))}
      <line x1="158" x2="158" y1="156" y2="300" stroke={LINE} />
      <line x1="294" x2="294" y1="156" y2="300" stroke={LINE} />
      <KV x={30} y={170} k="REFERENCE NO." v="12 34567 89012 U" vs={12} />
      <KV x={166} y={170} k="CATEGORY" v="Protected" />
      <KV x={302} y={170} k="SANCTIONED LOAD" v="3 kW" />
      <KV x={30} y={210} k="CONSUMER ID" v="0345 6789 12" />
      <KV x={166} y={210} k="FEEDER" v="Residential-01" />
      <KV x={302} y={210} k="STATUS" v="Active" />
      <T x={30} y={250} s={8.5} c={GRAY} ls={0.5}>
        NAME &amp; ADDRESS
      </T>
      <T x={30} y={268} s={11.5} w={700}>
        MUHAMMAD ASLAM
      </T>
      <T x={30} y={283} s={10.5} c="#33414f">
        House No. 12, Street 5, Block C,
      </T>
      <T x={30} y={296} s={10.5} c="#33414f">
        Sample Town, Multan.
      </T>
      <KV x={166} y={250} k="SUB DIVISION" v="Sample Town" />
      <KV x={302} y={250} k="TARIFF" v="A-1(a)(01)" />
      <T x={302} y={292} s={10.5} c="#33414f">
        Domestic
      </T>

      {/* meter info */}
      <Bar x={22} y={308} w={410} fill={navy}>
        METER INFO
      </Bar>
      <rect x="22" y="332" width="410" height="56" fill="#fff" stroke={LINE} strokeWidth="1.2" />
      {[104, 186, 268, 350].map((x) => (
        <line key={x} x1={x} x2={x} y1="332" y2="388" stroke={LINE} />
      ))}
      <KV x={30} y={352} k="METER NO." v="S-P 1234567" vs={11.5} />
      <KV x={112} y={352} k="MF" v="1" />
      <KV x={194} y={352} k="PREVIOUS" v="12,345" />
      <KV x={276} y={352} k="PRESENT" v="12,657" />
      <KV x={358} y={352} k="UNITS" v="312" vs={16} vc={red} />
      <ellipse cx="381" cy="364" rx="28" ry="13" fill="none" stroke={red} strokeWidth="1.6" />

      {/* due box */}
      <rect x="448" y="132" width="250" height="256" fill="#fff" stroke={LINE} strokeWidth="1.2" />
      <rect x="448" y="132" width="250" height="22" fill="#e8edf1" />
      <T x={573} y={147} s={9} w={700} c={navy} a="middle" ls={1.2}>
        BILL MONTH
      </T>
      <T x={573} y={186} s={28} w={800} c={navy} a="middle">
        JUL 26
      </T>
      <line x1="448" x2="698" y1="198" y2="198" stroke={LINE} />
      <line x1="573" x2="573" y1="198" y2="238" stroke={LINE} />
      <KV x={458} y={212} k="READING DATE" v="19 JUL 26" vs={12} />
      <KV x={583} y={212} k="ISSUE DATE" v="21 JUL 26" vs={12} />
      <rect x="448" y="244" width="250" height="22" fill="#e8edf1" />
      <T x={573} y={259} s={9} w={700} c={navy} a="middle" ls={1.2}>
        DUE DATE
      </T>
      <T x={573} y={298} s={26} w={800} c={red} a="middle">
        03 AUG 26
      </T>
      <rect x="448" y="312" width="250" height="76" fill={soft} />
      <T x={573} y={330} s={8.5} w={700} c="#5b6b7b" a="middle" ls={1.2}>
        PAYABLE WITHIN DUE DATE
      </T>
      <T x={573} y={369} s={29} w={800} a="middle">
        {"Rs. "}
        {s.total}
      </T>

      {/* charges */}
      <Bar x={22} y={404} w={410} fill={navy}>
        BILL CHARGES BREAKDOWN (Rs.)
      </Bar>
      <rect x="22" y="428" width="410" height="180" fill="#fff" stroke={LINE} strokeWidth="1.2" />
      {charges.map(([k, v], i) => (
        <g key={k}>
          {i % 2 === 0 && <rect x="23" y={rowsY + i * 24} width="408" height="24" fill="#f6f8fa" />}
          {hl && i < 3 && <Hl x={22} w={410} y={rowsY + i * 24} h={24} i={i} />}
          <T x={32} y={rowsY + i * 24 + 16} s={11.5}>
            {k}
          </T>
          <T x={422} y={rowsY + i * 24 + 16} s={11.5} w={600} a="end">
            {v}
          </T>
        </g>
      ))}
      <rect x="23" y={rowsY + 5 * 24} width="408" height="24" fill="#e8edf1" />
      <T x={32} y={rowsY + 5 * 24 + 16} s={11.5} w={800}>
        Current Bill
      </T>
      <T x={422} y={rowsY + 5 * 24 + 16} s={11.5} w={800} a="end">
        {s.total}
      </T>
      <rect x="22" y="572" width="410" height="36" fill={soft} stroke={LINE} strokeWidth="1.2" />
      <T x={32} y={595} s={12} w={800} ls={0.8}>
        GRAND TOTAL
      </T>
      <T x={422} y={596} s={19} w={800} a="end">
        {s.total}
      </T>

      {/* right of charges */}
      <rect x="448" y="404" width="250" height="52" fill="#fff" stroke={LINE} strokeWidth="1.2" />
      <line x1="573" x2="573" y1="404" y2="456" stroke={LINE} />
      <KV x={458} y={420} k="L.P. SURCHARGE" v="651" />
      <KV x={583} y={420} k="AFTER DUE DATE" v={s.late} vc={red} />
      <Qr x={462} y={478} s={118} />
      <T x={598} y={510} s={10.5} w={700} c={navy}>
        Scan to pay
      </T>
      <T x={598} y={526} s={9.5} c={GRAY}>
        via mobile app,
      </T>
      <T x={598} y={540} s={9.5} c={GRAY}>
        bank or wallet
      </T>
      <T x={598} y={566} s={8} c="#9aa6b2">
        Sample code
      </T>

      {/* history */}
      <Bar x={22} y={624} w={676} h={22} fill={navy}>
        BILL HISTORY
      </Bar>
      {[0, 1].map((g) => {
        const gx = 22 + g * 338;
        return (
          <g key={g}>
            <rect x={gx} y="646" width="338" height="20" fill="#e8edf1" />
            <T x={gx + 8} y={660} s={8.5} w={700} c={navy} ls={0.6}>
              MONTH
            </T>
            <T x={gx + 138} y={660} s={8.5} w={700} c={navy} a="end" ls={0.6}>
              UNITS
            </T>
            <T x={gx + 230} y={660} s={8.5} w={700} c={navy} a="end" ls={0.6}>
              BILL (Rs.)
            </T>
            <T x={gx + 328} y={660} s={8.5} w={700} c={navy} a="end" ls={0.6}>
              PAID (Rs.)
            </T>
            {hist[g].map(([m, u, b], i) => (
              <g key={m}>
                <line x1={gx} x2={gx + 338} y1={686 + i * 22} y2={686 + i * 22} stroke={LINE} />
                <T x={gx + 8} y={681 + i * 22} s={10.5}>
                  {m}
                </T>
                <T x={gx + 138} y={681 + i * 22} s={10.5} a="end">
                  {u}
                </T>
                <T x={gx + 230} y={681 + i * 22} s={10.5} a="end">
                  {b}
                </T>
                <T x={gx + 328} y={681 + i * 22} s={10.5} a="end">
                  {b}
                </T>
              </g>
            ))}
          </g>
        );
      })}
      <rect x="22" y="646" width="676" height="88" fill="none" stroke={LINE} strokeWidth="1.2" />
      <line x1="360" x2="360" y1="646" y2="734" stroke={LINE} />

      {/* notice */}
      <rect x="22" y="748" width="676" height="56" rx="6" fill="#fff8e6" stroke="#f2a93b" strokeWidth="1.2" />
      <T x={686} y={771} s={11} c="#5a3b00" a="end" f={UR}>
        براہ کرم بل کی آخری تاریخ سے پہلے ادائیگی کریں، ورنہ لیٹ پیمنٹ سرچارج لاگو ہوگا۔
      </T>
      <T x={34} y={774} s={10} c="#5a3b00">
        Pay before the due date to avoid the late payment surcharge.
      </T>
      <T x={34} y={790} s={10} c="#5a3b00">
        Keep this bill for your records.
      </T>

      {/* slip */}
      <Dashed y={824} label="CUT HERE" />
      <T x={22} y={850} s={14} w={800} c={navy}>
        ELECTRIC SUPPLY COMPANY
      </T>
      <T x={22} y={864} s={9} c={GRAY} ls={1}>
        ELECTRICITY CONSUMER BILL
      </T>
      <T x={698} y={858} s={13} c={navy} a="end" f={UR}>
        بجلی کا بل
      </T>
      {[
        ["BILL MONTH", "JUL 26"],
        ["DUE DATE", "03 AUG 26"],
        ["PAYABLE WITHIN DUE DATE", s.total],
        ["PAYABLE AFTER DUE DATE", s.late],
      ].map(([k, v], i) => (
        <g key={k}>
          <rect x={22 + i * 171} y={874} width={166} height={46} fill={i === 2 ? soft : "#fff"} stroke={LINE} strokeWidth="1.2" />
          <T x={30 + i * 171} y={888} s={7.5} c={GRAY} ls={0.4}>
            {k}
          </T>
          <T x={30 + i * 171} y={910} s={16} w={800} c={i === 1 ? red : INK}>
            {v}
          </T>
        </g>
      ))}
      <Barcode x={22} y={930} w={400} h={22} />
      <T x={698} y={940} s={8} c={GRAY} a="end" ls={0.5}>
        REFERENCE NO.
      </T>
      <T x={698} y={952} s={11} w={700} a="end" f={MONO}>
        12 34567 89012 U
      </T>
    </>
  );
}

/* ───────────────────────── GAS ───────────────────────── */

function Gas({ s, hl }: { s: Spec; hl: boolean }) {
  const teal = "#0e8a8f";
  const green = "#3a9f6e";
  const orange = "#e8941f";
  const slate = "#6f808c";
  const tint = "#e3f2f1";
  const amber = "#fde7b5";
  const rows: [string, string][] = [...s.lines];
  const hist: [string, string, string][] = [
    ["Jun 26", "0.612", "3,720"],
    ["May 26", "0.540", "3,310"],
    ["Apr 26", "0.488", "2,980"],
    ["Mar 26", "0.702", "4,310"],
    ["Feb 26", "0.826", "5,070"],
    ["Jan 26", "0.901", "5,530"],
    ["Dec 25", "0.874", "5,360"],
  ];

  return (
    <>
      {/* header */}
      <path d="M0 22Q0 0 22 0H698Q720 0 720 22V104H0Z" fill={teal} />
      <path d="M0 104H720V110L0 104Z" fill={green} />
      <circle cx="62" cy="54" r="38" fill="#fff" />
      <circle cx="62" cy="54" r="33" fill="none" stroke={teal} strokeWidth="2" />
      <path d="M62 28C74 42 80 50 80 60a18 18 0 0 1-36 0c0-8 6-14 10-20 2 6 4 8 8 10 2-8-2-16 0-22Z" fill={teal} />
      <path d="M62 62c5 4 8 8 8 12a8 8 0 0 1-16 0c0-4 4-8 8-12Z" fill="#9ad7d2" />
      <T x={116} y={46} s={18} w={800} c="#fff">
        NATURAL GAS COMPANY LIMITED
      </T>
      <T x={116} y={86} s={16} c="#fff" f={UR}>
        قدرتی گیس کمپنی لمیٹڈ
      </T>
      <rect x="490" y="12" width="208" height="80" rx="5" fill="#fff" />
      <T x={500} y={32} s={9.5} w={700} c={INK}>
        SAMPLE TOWN OFFICE, MULTAN ROAD,
      </T>
      <T x={500} y={47} s={9.5} w={700} c={INK}>
        NEAR SAMPLE CHOWK, MULTAN.
      </T>
      <T x={500} y={66} s={9} c={GRAY}>
        Customer care: 061-1234567
      </T>
      <T x={500} y={82} s={9} c={GRAY}>
        Emergency: 1234
      </T>

      {/* customer + account */}
      {[
        ["Name:", "MUHAMMAD ASLAM"],
        ["Address:", "HOUSE NO. 12, STREET 5,"],
        ["", "BLOCK C, SAMPLE TOWN, MULTAN"],
      ].map(([k, v], i) => (
        <g key={i}>
          <T x={22} y={138 + i * 18} s={10.5} c={GRAY}>
            {k}
          </T>
          <T x={90} y={138 + i * 18} s={11} w={700}>
            {v}
          </T>
        </g>
      ))}
      <line x1="22" x2="440" y1="196" y2="196" stroke={LINE} />
      {[
        ["Account ID", "23315000002", "Bill ID", "239988448871"],
      ].map(([k1, v1, k2, v2]) => (
        <g key={k1}>
          <T x={22} y={216} s={10.5} c={GRAY}>
            {k1}
          </T>
          <T x={92} y={216} s={11.5} w={700}>
            {v1}
          </T>
          <T x={236} y={216} s={10.5} c={GRAY}>
            {k2}
          </T>
          <T x={278} y={216} s={11.5} w={700}>
            {v2}
          </T>
        </g>
      ))}
      <T x={22} y={238} s={10.5} c={GRAY}>
        Consumer GST / NTN
      </T>
      <T x={150} y={238} s={11}>
        /
      </T>
      <T x={22} y={260} s={10.5} c={GRAY}>
        Zone / Postal Code / Book / Page No
      </T>
      <T x={232} y={260} s={11.5} w={700}>
        1030 / 043 / 18
      </T>
      <T x={22} y={282} s={10.5} c={GRAY}>
        Security Deposit (Cash / Bank)
      </T>
      <T x={232} y={282} s={11.5} w={700}>
        1500 / 0
      </T>

      <rect x="446" y="116" width="252" height="168" fill="#fff" stroke={LINE} strokeWidth="1.2" />
      {[
        ["Account ID", "23315000002", "#fff", 12.5],
        ["Billing Month", "Jul 2026", "#eef4f5", 12.5],
        ["Payable within due date (Rs.)", s.total, tint, 20],
        ["Due Date", "03-08-2026", amber, 14],
        ["Amount after due date (Rs.)", s.late, "#fff", 14],
      ].map(([k, v, bg, size], i) => {
        const y = 116 + [0, 28, 56, 94, 130][i];
        const h = [28, 28, 38, 36, 38][i];
        return (
          <g key={k as string}>
            <rect x="447" y={y + 0.5} width="250" height={h - 1} fill={bg as string} />
            <T x={456} y={y + h / 2 + 3.5} s={9.5} c="#33414f">
              {k}
            </T>
            <T x={688} y={y + h / 2 + (size as number) * 0.35} s={size as number} w={800} a="end">
              {v}
            </T>
          </g>
        );
      })}

      {/* meter reading */}
      <Bar x={22} y={298} w={418} h={28} fill={teal} s={12}>
        METER READING
      </Bar>
      <T x={430} y={318} s={12} c="#fff" a="end" f={UR}>
        میٹر ریڈنگ
      </T>
      <T x={22} y={346} s={10.5} c={GRAY}>
        Tariff
      </T>
      <rect x="62" y="332" width="92" height="20" fill="#fff" stroke={LINE} />
      <T x={70} y={346} s={11.5} w={700}>
        DOMP-G
      </T>
      <rect x="22" y="358" width="418" height="22" fill="#e8edf1" />
      {[
        ["Meter No.", 30, "start"],
        ["Current", 214, "end"],
        ["Previous", 306, "end"],
        ["Difference", 432, "end"],
      ].map(([k, x, a]) => (
        <T key={k as string} x={x as number} y={373} s={9.5} w={700} c={teal} a={a as Anchor}>
          {k}
        </T>
      ))}
      <rect x="22" y="380" width="418" height="26" fill="#fff" stroke={LINE} />
      <T x={30} y={398} s={11.5} w={700} f={MONO}>
        ZA0123456
      </T>
      <T x={214} y={398} s={11.5} w={700} a="end" f={MONO}>
        02192
      </T>
      <T x={306} y={398} s={11.5} w={700} a="end" f={MONO}>
        02123
      </T>
      <T x={432} y={398} s={11.5} w={700} a="end" f={MONO}>
        00069
      </T>
      {[
        ["Period From", "23-06-2026", "To", "23-07-2026"],
        ["Issue Date", "26-07-2026", "GCV", "980"],
        ["Gas Consumed HM3", "0.690", "MMBTU", "2.400"],
      ].map(([k1, v1, k2, v2], i) => (
        <g key={k1}>
          <T x={22} y={426 + i * 20} s={10} c={GRAY}>
            {k1}
          </T>
          <T x={140} y={426 + i * 20} s={11} w={700}>
            {v1}
          </T>
          <T x={250} y={426 + i * 20} s={10} c={GRAY}>
            {k2}
          </T>
          <T x={300} y={426 + i * 20} s={11} w={700}>
            {v2}
          </T>
        </g>
      ))}
      <T x={22} y={494} s={9} c="#9aa6b2">
        * MMBTU = HM3 x GCV / 281.7385
      </T>

      {/* current charges */}
      <Bar x={450} y={298} w={248} h={28} fill={green} s={12}>
        CURRENT CHARGES
      </Bar>
      <T x={688} y={318} s={12} c="#fff" a="end" f={UR}>
        موجودہ چارجز
      </T>
      <rect x="450" y="326" width="248" height="196" fill="#fff" stroke={LINE} strokeWidth="1.2" />
      {rows.map(([k, v], i) => (
        <g key={k}>
          {i % 2 === 0 && <rect x="451" y={327 + i * 22} width="246" height="22" fill="#f1f7f4" />}
          {hl && i < 3 && <Hl x={450} w={248} y={326 + i * 22} h={22} i={i} />}
          <T x={458} y={342 + i * 22} s={10.5}>
            {k}
          </T>
          <T x={690} y={342 + i * 22} s={11} w={600} a="end">
            {v}
          </T>
        </g>
      ))}
      <rect x="451" y={326 + 4 * 22} width="246" height="24" fill="#d8eee3" />
      <T x={458} y={326 + 4 * 22 + 16} s={11} w={800}>
        Current Bill
      </T>
      <T x={690} y={326 + 4 * 22 + 16} s={12} w={800} a="end">
        {s.total}
      </T>
      <T x={458} y={326 + 5 * 22 + 18} s={10.5}>
        Arrears / Aging
      </T>
      <T x={690} y={326 + 5 * 22 + 18} s={11} w={600} a="end">
        0.00
      </T>
      <T x={458} y={326 + 6 * 22 + 18} s={10.5}>
        Late Payment Surcharge (Rs.)
      </T>
      <T x={690} y={326 + 6 * 22 + 18} s={11} w={600} a="end">
        211
      </T>
      <rect x="451" y={326 + 7 * 22 + 6} width="246" height="28" fill={amber} />
      <T x={458} y={326 + 7 * 22 + 25} s={11.5} w={800}>
        Total Amount Due
      </T>
      <T x={690} y={326 + 7 * 22 + 26} s={14} w={800} a="end">
        {s.total}
      </T>

      {/* notification + meter photo */}
      <g transform="translate(0 16)">
      <Bar x={22} y={510} w={200} h={26} fill={teal}>
        NOTIFICATION
      </Bar>
      <rect x="22" y="536" width="200" height="62" fill="#fff" stroke={LINE} />
      {["Pay before the due date to", "avoid late payment surcharge.", "Report gas leakage at once:", "Helpline 1234"].map((t, i) => (
        <T key={t} x={30} y={551 + i * 13} s={9} c="#33414f" w={i === 3 ? 700 : 400}>
          {t}
        </T>
      ))}
      <rect x="22" y="608" width="200" height="108" rx="6" fill="#c9d1d8" />
      <rect x="46" y="616" width="152" height="74" rx="9" fill="#eceff2" stroke="#9aa6b0" strokeWidth="1.5" />
      <rect x="62" y="632" width="120" height="30" rx="3" fill="#1c2b36" />
      {[0, 1, 2, 3, 4].map((i) => (
        <text key={i} x={70 + i * 22} y={654} fontSize="22" fontFamily={MONO} fontWeight="600" fill={i > 2 ? "#ff6b5e" : "#f3f6f8"}>
          {"02192"[i]}
        </text>
      ))}
      <T x={122} y={680} s={9} w={700} c="#51606d" a="middle" ls={1}>
        G1.6A  DIAPHRAGM
      </T>
      <circle cx="58" cy="625" r="3" fill="#9aa6b0" />
      <circle cx="186" cy="625" r="3" fill="#9aa6b0" />
      <rect x="22" y="696" width="200" height="20" rx="0" fill="#1c2b36" fillOpacity="0.78" />
      <T x={30} y={710} s={9.5} c="#fff" f={MONO}>
        23-07-2026 07:35
      </T>

      {/* tariff */}
      <Bar x={236} y={510} w={214} h={26} fill={orange}>
        GAS TARIFF
      </Bar>
      <T x={440} y={530} s={11} c="#fff" a="end" f={UR}>
        گیس ٹیرف
      </T>
      <rect x="236" y="536" width="214" height="180" fill="#fff" stroke={LINE} />
      <T x={343} y={554} s={9.5} w={700} a="middle" c="#33414f">
        Gas rates w.e.f. 01-07-2026
      </T>
      <T x={343} y={567} s={8.5} a="middle" c={GRAY}>
        (Domestic category, Rs. per MMBTU)
      </T>
      <rect x="244" y="576" width="198" height="22" fill="#f8e6c6" />
      <T x={252} y={591} s={9} w={700}>
        Slab
      </T>
      <T x={286} y={591} s={9} w={700}>
        Usage of gas in HM3
      </T>
      <T x={436} y={591} s={9} w={700} a="end">
        Rs.
      </T>
      {[
        ["1", "Up to 0.50", "1,100"],
        ["2", "0.50 to 1.00", "1,800"],
        ["3", "Above 1.00", "2,400"],
      ].map(([a, b, c], i) => (
        <g key={a}>
          <line x1="244" x2="442" y1={620 + i * 22} y2={620 + i * 22} stroke={LINE} />
          <T x={256} y={614 + i * 22} s={10.5}>
            {a}
          </T>
          <T x={286} y={614 + i * 22} s={10.5}>
            {b}
          </T>
          <T x={436} y={614 + i * 22} s={10.5} w={600} a="end">
            {c}
          </T>
        </g>
      ))}
      <line x1="244" x2="442" y1="686" y2="686" stroke={LINE} />
      <T x={343} y={702} s={8.5} a="middle" c="#33414f">
        Usage of gas is based on 30 days.
      </T>

      {/* payment history */}
      <Bar x={464} y={510} w={234} h={26} fill={slate}>
        PAYMENT HISTORY
      </Bar>
      <T x={688} y={530} s={11} c="#fff" a="end" f={UR}>
        گزشتہ ادائیگیاں
      </T>
      <rect x="464" y="536" width="234" height="180" fill="#fff" stroke={LINE} />
      <rect x="465" y="537" width="232" height="22" fill="#e8edf1" />
      <T x={472} y={552} s={9} w={700} c={slate}>
        Month
      </T>
      <T x={560} y={552} s={9} w={700} c={slate} a="end">
        HM3
      </T>
      <T x={632} y={552} s={9} w={700} c={slate} a="end">
        Bill
      </T>
      <T x={690} y={552} s={9} w={700} c={slate} a="end">
        Paid
      </T>
      {hist.map(([m, h, b], i) => (
        <g key={m}>
          <line x1="465" x2="697" y1={581 + i * 22} y2={581 + i * 22} stroke="#e3e8ec" />
          <T x={472} y={575 + i * 22} s={10}>
            {m}
          </T>
          <T x={560} y={575 + i * 22} s={10} a="end">
            {h}
          </T>
          <T x={632} y={575 + i * 22} s={10} a="end">
            {b}
          </T>
          <T x={690} y={575 + i * 22} s={10} a="end">
            {b}
          </T>
        </g>
      ))}

      </g>

      {/* slip */}
      <Dashed y={752} label="CUT HERE" />
      <path d="M22 764H698V806H22Z" fill={teal} />
      <circle cx="46" cy="785" r="15" fill="#fff" />
      <path d="M46 773c6 7 9 11 9 16a9 9 0 0 1-18 0c0-4 3-7 5-10 1 3 2 4 4 5 1-4-1-8 0-11Z" fill={teal} />
      <T x={70} y={791} s={14} w={800} c="#fff">
        NATURAL GAS COMPANY LIMITED
      </T>
      <T x={688} y={792} s={13} c="#fff" a="end" f={UR}>
        قدرتی گیس کمپنی لمیٹڈ
      </T>
      {[
        ["Account ID", "23315000002"],
        ["Billing Month", "Jul 2026"],
        ["Name", "MUHAMMAD ASLAM"],
      ].map(([k, v], i) => (
        <g key={k}>
          <T x={22} y={832 + i * 24} s={10} c={GRAY}>
            {k}
          </T>
          <T x={104} y={832 + i * 24} s={11.5} w={700}>
            {v}
          </T>
        </g>
      ))}
      {[
        ["PAYABLE WITHIN DUE DATE", s.total, tint],
        ["AMOUNT AFTER DUE DATE", s.late, "#fff"],
        ["DUE DATE", "03-08-2026", amber],
      ].map(([k, v, bg], i) => (
        <g key={k}>
          <rect x={336 + i * 124} y={816} width={118} height={56} fill={bg} stroke={LINE} strokeWidth="1.2" />
          <T x={395 + i * 124} y={832} s={7} w={700} c="#51606d" a="middle" ls={0.3}>
            {k}
          </T>
          <T x={395 + i * 124} y={860} s={i === 2 ? 14 : 18} w={800} a="middle">
            {v}
          </T>
        </g>
      ))}
      <Barcode x={22} y={892} w={676} h={40} />
      <T x={360} y={950} s={9} c={GRAY} a="middle" f={MONO} ls={1.6}>
        0300023315000002 2607 0000422900 0000444000
      </T>
    </>
  );
}

/* ───────────────────────── WATER ───────────────────────── */

function Water({ s }: { s: Spec }) {
  const blue = "#1a6fc0";
  const sky = "#d6eaf8";
  const red = "#d12f2f";
  const [w1, w2, w3, w4] = s.lines;
  return (
    <>
      {/* header */}
      <circle cx="66" cy="58" r="40" fill="#fff" stroke={blue} strokeWidth="3" />
      <path d="M66 24c12 16 20 26 20 38a20 20 0 0 1-40 0c0-12 8-22 20-38Z" fill={blue} />
      <path d="M54 66c4 8 12 10 18 6" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M40 90c8-6 14-6 20 0s14 6 20 0 14-6 20 0" stroke="#5fb2ec" strokeWidth="3" fill="none" strokeLinecap="round" />
      <T x={124} y={52} s={28} w={700} c={blue} f={SERIF}>
        Water and Sanitation Agency,
      </T>
      <T x={124} y={80} s={13} c={GRAY} f={SERIF} italic>
        Sample City
      </T>
      <T x={698} y={22} s={10} c={GRAY} a="end">
        Web Generated
      </T>
      <T x={698} y={35} s={10} c={GRAY} a="end">
        Original Bill
      </T>
      <T x={698} y={80} s={13} w={700} c={blue} a="end" f={SERIF} italic>
        {"(Water & Sewerage / Drainage Bill)"}
      </T>
      <T x={698} y={108} s={10.5} c={red} a="end" f={UR}>
        یہ بل صرف پانی اور سیوریج کی سہولت کے لیے جاری کیا جاتا ہے۔
      </T>

      {/* info boxes */}
      <rect x="22" y="128" width="236" height="140" fill="#fff" stroke={INK} strokeWidth="1" />
      {["MUHAMMAD ASLAM", "HOUSE NO. 12, STREET 5,", "BLOCK C, SAMPLE TOWN,", "MULTAN."].map((t, i) => (
        <T key={t} x={32} y={152 + i * 20} s={11} w={i === 0 ? 700 : 400}>
          {t}
        </T>
      ))}
      <rect x="268" y="128" width="222" height="140" fill="#fff" stroke={INK} strokeWidth="1" />
      {[
        ["DDR", "Sample Town"],
        ["Sub Division", "Block C"],
        ["Ward #", "505"],
        ["Bill Area", "BILLAREA-505-447"],
        ["Walk Sort", "9999"],
        ["Property #", "SB6R-1234"],
        ["Connection Type", "DOMESTIC"],
      ].map(([k, v], i) => (
        <g key={k}>
          <T x={276} y={147 + i * 19.5} s={9} c={GRAY}>
            {k}
          </T>
          <T x={364} y={147 + i * 19.5} s={9.5} w={700}>
            {v}
          </T>
        </g>
      ))}
      <rect x="500" y="128" width="198" height="140" fill="#fff" stroke={INK} strokeWidth="1" />
      <T x={508} y={152} s={9} c={GRAY}>
        Account #
      </T>
      <T x={690} y={152} s={12.5} w={700} a="end">
        94809918
      </T>
      <T x={508} y={180} s={9} c={GRAY}>
        Amount Payable
      </T>
      <T x={690} y={182} s={17} w={800} a="end">
        {s.total}
      </T>
      <rect x="504" y="196" width="190" height="26" fill="none" stroke={red} strokeWidth="1.3" />
      <T x={510} y={213} s={9} c={GRAY}>
        Due Date
      </T>
      <T x={688} y={214} s={12} w={700} a="end">
        24-AUG-26
      </T>
      <rect x="504" y="232" width="190" height="26" fill="none" stroke={red} strokeWidth="1.3" />
      <T x={510} y={249} s={9} c={GRAY}>
        Billing Month
      </T>
      <T x={688} y={250} s={12} w={700} a="end">
        JUL 2026
      </T>

      {/* three columns */}
      <rect x="22" y="288" width="210" height="30" fill={blue} />
      <T x={127} y={308} s={11.5} w={800} c="#fff" a="middle">
        BILLED / PAID HISTORY
      </T>
      <rect x="240" y="288" width="220" height="30" fill={blue} />
      <T x={350} y={308} s={11.5} w={800} c="#fff" a="middle">
        CONNECTION DETAILS
      </T>
      <rect x="468" y="288" width="230" height="30" fill={blue} />
      <T x={583} y={308} s={11.5} w={800} c="#fff" a="middle">
        CURRENT BILL DETAIL
      </T>

      <rect x="22" y="318" width="210" height="242" fill={sky} />
      <T x={32} y={340} s={8.5} w={700} c={blue}>
        MONTH
      </T>
      <T x={150} y={340} s={8.5} w={700} c={blue} a="end">
        BILLED
      </T>
      <T x={222} y={340} s={8.5} w={700} c={blue} a="end">
        PAID
      </T>
      {[
        ["JUN 2026", "1,850", "1,850"],
        ["MAY 2026", "1,850", "1,850"],
        ["APR 2026", "1,850", "1,850"],
        ["MAR 2026", "1,780", "1,780"],
        ["FEB 2026", "1,780", "1,780"],
        ["JAN 2026", "1,780", "1,780"],
        ["DEC 2025", "1,780", "1,780"],
      ].map(([m, b, p], i) => (
        <g key={m}>
          <line x1="30" x2="224" y1={348 + i * 28} y2={348 + i * 28} stroke="#a9cfec" />
          <T x={32} y={367 + i * 28} s={10}>
            {m}
          </T>
          <T x={150} y={367 + i * 28} s={10} a="end">
            {b}
          </T>
          <T x={222} y={367 + i * 28} s={10} a="end">
            {p}
          </T>
        </g>
      ))}

      <rect x="240" y="318" width="220" height="242" fill="#fff" stroke={LINE} strokeWidth="1.2" />
      <rect x="241" y="319" width="218" height="26" fill={sky} />
      <T x={350} y={337} s={10} w={700} c={blue} a="middle">
        Billing Month  JUL 2026
      </T>
      {[
        ["Connection Type", "DOMESTIC"],
        ["Meter Status", "UN-METERED"],
        ["Plot Size", "5 MARLA"],
        ["Connection Date", "12-03-2014"],
        ["Tariff Slab", "SLAB-2"],
        ["Zone", "NORTH"],
        ["Billing Cycle", "MONTHLY"],
      ].map(([k, v], i) => (
        <g key={k}>
          <line x1="241" x2="459" y1={345 + i * 30} y2={345 + i * 30} stroke="#e3e8ec" />
          <T x={250} y={366 + i * 30} s={9.5} c={GRAY}>
            {k}
          </T>
          <T x={450} y={366 + i * 30} s={11} w={700} a="end">
            {v}
          </T>
        </g>
      ))}

      <rect x="468" y="318" width="230" height="242" fill="#fff" stroke={LINE} strokeWidth="1.2" />
      <T x={478} y={341} s={10} c={GRAY}>
        Issue Date
      </T>
      <T x={688} y={341} s={11} w={700} a="end">
        12-JUL-26
      </T>
      {[
        [w1[0].replace("Charges", "Demand"), w1[1], false],
        ["Sewer Demand", w2[1], false],
        [w3[0], w3[1], false],
        ["Total Current Demand", "1,850", true],
        [w4[0], w4[1], false],
        ["Amount Payable", s.total, true],
        ["Surcharge", "97", false],
        ["Payable After Due Date", s.late, true],
      ].map(([k, v, bold], i) => {
        const y = 350 + i * 25;
        return (
          <g key={k as string}>
            <line x1="468" x2="698" y1={y} y2={y} stroke="#e3e8ec" />
            {k === "Amount Payable" && <rect x="469" y={y + 0.5} width="228" height="24" fill={sky} />}
            <T x={478} y={y + 16} s={10.5} w={bold ? 800 : 400}>
              {k as string}
            </T>
            <T x={688} y={y + 16} s={11} w={bold ? 800 : 500} a="end">
              {v as string}
            </T>
          </g>
        );
      })}

      {/* pay box + banners */}
      <rect x="22" y="580" width="210" height="72" fill="#fff" stroke={red} strokeWidth="1.5" />
      {["PAY YOUR BILL BY SCANNING", "THE CODE WITH ANY BANKING", "APP, WALLET OR AT ANY", "PARTNER BANK BRANCH"].map((t, i) => (
        <T key={t} x={127} y={600 + i * 14} s={9.5} w={800} c={red} a="middle">
          {t}
        </T>
      ))}
      <rect x="240" y="580" width="224" height="72" fill="#0c5d3a" />
      <rect x="240" y="580" width="64" height="72" fill="#0c5d3a" />
      <circle cx="272" cy="616" r="19" fill="#fff" />
      <circle cx="278" cy="616" r="16" fill="#0c5d3a" />
      <path d="m290 604 2.6 6.8 7.2.4-5.6 4.6 1.9 7-6.1-4-6.1 4 1.9-7-5.6-4.6 7.2-.4Z" fill="#fff" />
      {["WITH FAITH, DISCIPLINE AND", "SELFLESS DEVOTION TO DUTY,", "THERE IS NOTHING WORTHWHILE", "THAT YOU CANNOT ACHIEVE"].map((t, i) => (
        <T key={t} x={312} y={600 + i * 12} s={7.8} w={700} c="#fff">
          {t}
        </T>
      ))}
      <rect x="472" y="580" width="226" height="72" fill="#0b4f93" />
      <path d="M498 596c9 12 15 19 15 28a15 15 0 0 1-30 0c0-9 6-16 15-28Z" fill="#7cc4f5" />
      <T x={688} y={608} s={13} c="#fff" a="end" f={UR}>
        پانی زندگی ہے،
      </T>
      <T x={688} y={634} s={13} c="#fff" a="end" f={UR}>
        اسے ضائع نہ کریں
      </T>

      {/* bank slip */}
      <Dashed y={678} label="BANK SLIP" />
      <T x={22} y={708} s={15} w={800} c={blue}>
        Bank Slip
      </T>
      <T x={698} y={708} s={19} w={700} c={blue} a="end" f={SERIF}>
        Water and Sanitation Agency,
      </T>
      <rect x="22" y="724" width="320" height="156" fill={sky} />
      {[
        ["DDR", "Sample Town"],
        ["Ward #", "505"],
        ["Property #", "SB6R-1234"],
        ["Name", "MUHAMMAD ASLAM"],
      ].map(([k, v], i) => (
        <g key={k}>
          <T x={34} y={754 + i * 28} s={10} c="#33414f">
            {k}
          </T>
          <T x={120} y={754 + i * 28} s={11.5} w={700}>
            {v}
          </T>
        </g>
      ))}
      <rect x="360" y="724" width="338" height="156" fill="#fff" stroke={INK} strokeWidth="1" />
      {[
        ["Account #", "94809918", false],
        ["Billing Month", "JUL 2026", false],
        ["Amount Payable", s.total, true],
        ["Surcharge", "97", false],
        ["Payment after due date", s.late, false],
        ["Due Date", "24-AUG-26", true],
      ].map(([k, v, b], i) => (
        <g key={k as string}>
          <T x={372} y={746 + i * 24} s={10.5}>
            {k as string}
          </T>
          <T x={688} y={746 + i * 24} s={b ? 13 : 11} w={b ? 800 : 500} a="end">
            {v as string}
          </T>
        </g>
      ))}
      <Barcode x={22} y={898} w={676} h={34} />
      <T x={360} y={948} s={9} c={GRAY} a="middle" f={MONO} ls={1.6}>
        94809918 202607 0000194000 0000203700
      </T>
    </>
  );
}

/* ───────────────────────── INTERNET ───────────────────────── */

function Internet({ s }: { s: Spec }) {
  const navy = "#223f8f";
  const ink = "#1b2733";
  const [pkg, ip, tax, adv] = s.lines;
  return (
    <>
      {/* header */}
      <T x={36} y={38} s={13} w={800} c={navy}>
        Experience the power of
      </T>
      <T x={36} y={56} s={12} c={GRAY}>
        100% Fibre-Optic
      </T>
      <circle cx="92" cy="116" r="54" fill="#eef2f6" stroke="#c6d0da" strokeWidth="2" />
      <path d="M54 126A38 38 0 0 1 73 93" stroke="#3aa660" strokeWidth="10" fill="none" />
      <path d="M73 93A38 38 0 0 1 111 93" stroke="#f2c230" strokeWidth="10" fill="none" />
      <path d="M111 93A38 38 0 0 1 130 126" stroke="#e0572f" strokeWidth="10" fill="none" />
      <path d="M92 126 114 100" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="92" cy="126" r="6" fill={ink} />
      <T x={92} y={152} s={9} w={700} c={GRAY} a="middle" ls={1}>
        MBPS
      </T>

      <path d="M250 78 270 46h-12l6-18-22 36h12l-6 14Z" fill="#f2a93b" />
      <T x={372} y={76} s={40} w={800} c={navy} a="middle">
        FibreNet
      </T>
      <T x={360} y={104} s={14} c={GRAY} a="middle" ls={1.2}>
        Internet | Phone
      </T>
      <circle cx="332" cy="136" r="14" fill="#fff" stroke={ink} strokeWidth="1.6" />
      <circle cx="332" cy="136" r="7" fill="none" stroke={ink} strokeWidth="1.4" />
      <circle cx="388" cy="136" r="14" fill="#fff" stroke={ink} strokeWidth="1.6" />
      <path d="M381 140c3-9 11-9 14 0M383 134h10" stroke={ink} strokeWidth="1.4" fill="none" />
      <rect x="296" y="152" width="128" height="18" rx="9" fill="#fff" stroke="#c6d0da" />
      <T x={360} y={165} s={8.5} w={700} c={GRAY} a="middle">
        Powered by FibreGrid
      </T>

      <T x={698} y={38} s={13} w={800} c={navy} a="end">
        Enjoy fast, stable internet
      </T>
      <T x={698} y={56} s={12} c={GRAY} a="end">
        at home and at work
      </T>
      <rect x="520" y="104" width="160" height="38" rx="8" fill="#2a2f3a" />
      <path d="M548 104V80M652 104V80" stroke="#2a2f3a" strokeWidth="5" strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={540 + i * 14} cy={123} r="3" fill={i < 3 ? "#3dd68c" : "#5b6270"} />
      ))}
      <rect x="616" y="118" width="52" height="10" rx="3" fill="#3b4150" />
      <T x={600} y={160} s={9} c={GRAY} a="middle">
        Fibre router with 4 ports
      </T>
      <line x1="22" x2="698" y1="180" y2="180" stroke={navy} strokeWidth="1.5" />

      {/* billing summary + customer */}
      <rect x="22" y="196" width="330" height="190" fill="#fff" stroke={navy} strokeWidth="1.3" />
      <Bar x={22} y={196} w={330} h={24} fill={navy} a="middle">
        Billing Summary
      </Bar>
      {[
        ["Number:", "P-1324579-07-26"],
        ["Date:", "01-Jul-2026"],
        ["Due Date:", "10-Jul-2026"],
        ["", ""],
        ["Customer No.:", "P0660563-0"],
        ["Billing Month/Year:", "07-2026"],
        ["Payable Amount (PKR):", s.total],
        ["Last Paid Amount (PKR):", "4,980"],
      ].map(([k, v], i) => (
        <g key={i}>
          <T x={32} y={240 + i * 18.5} s={10.5}>
            {k}
          </T>
          <T x={170} y={240 + i * 18.5} s={10.5} w={600}>
            {v}
          </T>
        </g>
      ))}
      <rect x="368" y="196" width="330" height="190" fill="#fff" stroke={navy} strokeWidth="1.3" />
      <Bar x={368} y={196} w={330} h={24} fill={navy} a="middle">
        Customer Details
      </Bar>
      {[
        ["User ID:", "aslam.multan@example.com"],
        ["Name:", "MUHAMMAD ASLAM"],
        ["Address:", "House # 12, Street 5, Block C,"],
        ["", "Sample Town, Multan"],
        ["Mobile #:", "0300-1234567"],
        ["Email:", "aslam.multan@example.com"],
        ["NTN/CNIC:", "36302-1234567-1"],
      ].map(([k, v], i) => (
        <g key={i}>
          <T x={378} y={240 + i * 18.5} s={10.5}>
            {k}
          </T>
          <T x={450} y={240 + i * 18.5} s={10.5} w={i === 1 ? 700 : 500}>
            {v}
          </T>
        </g>
      ))}

      {/* service table */}
      <rect x="22" y="406" width="676" height="26" fill="#fff" stroke={ink} strokeWidth="1" />
      <line x1="262" x2="262" y1="406" y2="560" stroke={ink} />
      <line x1="522" x2="522" y1="406" y2="560" stroke={ink} />
      <T x={142} y={424} s={10.5} w={800} a="middle">
        Service
      </T>
      <T x={392} y={424} s={10.5} w={800} a="middle">
        Billing Period
      </T>
      <T x={610} y={424} s={10.5} w={800} a="middle">
        Charges (PKR)
      </T>
      <rect x="22" y="432" width="676" height="128" fill="#fff" stroke={ink} strokeWidth="1" />
      <T x={30} y={450} s={10} c={navy}>
        INTERNET
      </T>
      {[
        [pkg[0], pkg[1]],
        [ip[0], ip[1]],
      ].map(([k, v], i) => (
        <g key={k}>
          <T x={30} y={472 + i * 22} s={10.5}>
            {k}
          </T>
          <T x={392} y={472 + i * 22} s={10} a="middle">
            01-Jul-2026   -   31-Jul-2026
          </T>
          <T x={690} y={472 + i * 22} s={10.5} a="end">
            {v}
          </T>
        </g>
      ))}
      <line x1="22" x2="698" y1="508" y2="508" stroke={ink} />
      <T x={30} y={526} s={10.5} w={800}>
        Total
      </T>
      <T x={690} y={526} s={10.5} w={800} a="end">
        4,000
      </T>
      <line x1="22" x2="698" y1="536" y2="536" stroke="#c6d0da" />
      <T x={30} y={552} s={9.5} c={GRAY}>
        Data used this month: 320 GB   |   Average speed: 18.6 Mbps
      </T>

      {/* totals */}
      {[
        ["Grand Total", "4,000", 800],
        [`${tax[0].replace("Sales Tax", "Sales Tax")}`, tax[1], 800],
        [adv[0].replace("Adv. Income Tax", "Advance Income Tax"), adv[1], 800],
      ].map(([k, v, w], i) => (
        <g key={k as string}>
          <T x={30} y={590 + i * 22} s={11} w={w as number}>
            {k as string}
          </T>
          <T x={690} y={590 + i * 22} s={11} w={w as number} a="end">
            {v as string}
          </T>
        </g>
      ))}
      <line x1="22" x2="698" y1="662" y2="662" stroke={ink} />
      <T x={30} y={684} s={11} w={800} c={navy}>
        Current Invoice Due
      </T>
      <T x={690} y={684} s={11} w={800} c={navy} a="end">
        {s.total}
      </T>
      <T x={30} y={706} s={11} w={800}>
        Carry Forward Amount
      </T>
      <T x={690} y={706} s={11} w={800} a="end">
        0
      </T>
      <rect x="22" y="718" width="676" height="34" fill="#eef2fa" stroke="#c6d0da" />
      <T x={30} y={740} s={12} w={800} c={navy}>
        Total Amount Due
      </T>
      <T x={690} y={741} s={16} w={800} c={navy} a="end">
        {s.total}
      </T>
      <T x={22} y={774} s={10} c="#33414f">
        Amount in words (Due Amount): PKR Five thousand two hundred sixty only
      </T>

      {/* footer */}
      <line x1="22" x2="698" y1="796" y2="796" stroke={navy} strokeWidth="1.5" />
      <T x={360} y={816} s={9.5} c="#33414f" a="middle">
        Please make all payment cheques in favour of FIBRENET SERVICES (PVT) LIMITED. Bank charges applicable.
      </T>
      <T x={360} y={831} s={9.5} c="#33414f" a="middle">
        For billing concerns please contact billing@example.com or 111-000-000.
      </T>
      <T x={360} y={846} s={8.5} c={GRAY} a="middle">
        Note: Please pay all your outstanding dues before the due date to avoid suspension of services.
      </T>
      <T x={360} y={878} s={14} w={800} c={navy} a="middle">
        FibreNet Smart Payment Solutions
      </T>
      {[
        ["Bank Branch", "#0f7a4d"],
        ["Mobile Wallet", "#d6403a"],
        ["ATM / Banking App", "#223f8f"],
        ["Online Banking", "#e8941f"],
      ].map(([k, c], i) => (
        <g key={k}>
          <rect x={22 + i * 171} y={894} width={166} height={30} rx="6" fill="#fff" stroke="#c6d0da" />
          <circle cx={40 + i * 171} cy={909} r="7" fill={c} />
          <T x={54 + i * 171} y={913} s={10.5} w={700} c="#33414f">
            {k}
          </T>
        </g>
      ))}
      <T x={360} y={948} s={8.5} c={GRAY} a="middle">
        Copyright © 2026 FibreNet. All rights reserved.
      </T>
    </>
  );
}

/**
 * A vector illustration of a printed Pakistani utility bill.
 * `highlight` adds pulsing row highlights (used in the hero animation).
 */
export function BillSvg({ utility, highlight = false, className = "" }: { utility: Utility; highlight?: boolean; className?: string }) {
  const s = SPEC[utility];
  return (
    <svg
      viewBox="0 0 720 960"
      className={className}
      role="img"
      aria-label={`Sample ${utility} bill`}
      xmlns="http://www.w3.org/2000/svg"
      textRendering="geometricPrecision"
      shapeRendering="geometricPrecision"
    >
      <rect x="0.5" y="0.5" width="719" height="959" rx="22" fill="#fff" stroke="#d5dce2" />
      <text
        x="360"
        y="560"
        textAnchor="middle"
        fontSize="170"
        fontWeight="800"
        fontFamily={F}
        fill="#1b2733"
        fillOpacity="0.028"
        transform="rotate(-28 360 480)"
      >
        SAMPLE
      </text>
      {utility === "electricity" && <Electricity s={s} hl={highlight} />}
      {utility === "gas" && <Gas s={s} hl={highlight} />}
      {utility === "water" && <Water s={s} />}
      {utility === "internet" && <Internet s={s} />}
    </svg>
  );
}
