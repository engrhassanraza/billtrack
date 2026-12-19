import Link from "next/link";
import { ArrowRight, Check, Mic, ShieldCheck, TriangleAlert, Upload, ScanLine, Calculator, MessageCircle } from "lucide-react";
import { Logo } from "@/components/Logo";
import { BillSvg } from "@/components/BillArt";
import { HeroStack } from "@/components/HeroStack";
import { CountUp, Reveal } from "@/components/motion";
import { UtilityIcon } from "@/components/UtilityIcon";
import type { Utility } from "@/lib/types";

const CHARGES = ["Cost of electricity", "GST", "Fuel price adjustment (FPA)", "Fixed charges", "Electricity duty", "PTV fee", "Meter rent", "Sewerage", "Conservancy", "Late payment surcharge", "Monthly package", "Advance income tax"];
const UTILS: Utility[] = ["electricity", "gas", "water", "internet"];

const STEPS = [
  { Icon: Upload, title: "Upload", text: "Add a photo or PDF of the bill. It goes to your private storage, nobody else can open it." },
  { Icon: ScanLine, title: "Read", text: "Every printed charge, reading and date is pulled off the page. Anything unreadable is left blank, never guessed." },
  { Icon: Calculator, title: "Check", text: "We add the lines up ourselves and compare with your earlier bills to catch jumps and totals that don't match." },
  { Icon: MessageCircle, title: "Explain", text: "Ask questions in Urdu or English, by typing or voice. Get a complaint draft if something looks off." },
];

export default function Landing() {
  return (
    <div className="overflow-x-clip">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-line/70 bg-paper/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Logo size={30} />
          <nav className="hidden items-center gap-8 text-[14.5px] font-medium text-mute md:flex" aria-label="Sections">
            <a href="#how" className="hover:text-ink">How it works</a>
            <a href="#features" className="hover:text-ink">Features</a>
            <a href="#urdu" className="hover:text-ink">Urdu &amp; English</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="flex min-h-11 items-center px-3 text-[14.5px] font-semibold">Log in</Link>
            <Link href="/signup" className="btn btn-ink !min-h-11 !px-4 !text-[14px]">Get started</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div className="pointer-events-none absolute inset-0 -z-10 [background-image:radial-gradient(#d3dae1_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_at_60%_30%,black,transparent_70%)]" />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-10 lg:grid-cols-[1.02fr_1fr] lg:gap-6 lg:pb-24 lg:pt-16">
          <div className="rise">
            <p className="eyebrow mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1.5 !tracking-[0.1em]">
              <span className="h-1.5 w-1.5 rounded-full bg-brand" /> Electricity · Gas · Water · Internet
            </p>
            <h1 className="text-[44px] font-semibold leading-[1.02] sm:text-[56px] lg:text-[72px]">
              Your bill,
              <br />
              <span className="relative inline-block">
                line by line.
                <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 14" fill="none" aria-hidden="true" preserveAspectRatio="none">
                  <path d="M3 9c40-8 80-8 120-3s110 6 174-2" stroke="#f2a93b" strokeWidth="5" strokeLinecap="round" className="draw" style={{ animation: "drawline 1.2s ease 0.6s forwards" }} />
                </svg>
              </span>
            </h1>
            <p className="mt-7 max-w-lg text-[17px] leading-relaxed text-mute lg:text-[18px]">
              Upload a utility bill. BillTrack reads every charge, checks the arithmetic against your earlier bills, and explains it in Urdu or English, so you know what you&apos;re paying for before you pay.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="btn btn-primary !min-h-[52px] !px-7 !text-[16px]">
                Upload your first bill <ArrowRight size={18} />
              </Link>
              <a href="#how" className="btn btn-ghost !min-h-[52px] !px-6 !text-[16px]">See how it works</a>
            </div>
            <div className="mt-8 flex items-center gap-3">
              <div className="flex -space-x-2">
                {UTILS.map((u) => (
                  <span key={u} className="rounded-xl ring-2 ring-paper"><UtilityIcon utility={u} size={34} /></span>
                ))}
              </div>
              <p className="text-[13.5px] text-mute">One place for all four monthly bills.</p>
            </div>
          </div>
          <HeroStack />
        </div>
      </section>

      {/* Marquee of the vocabulary on a bill */}
      <section className="border-y border-line bg-white py-4" aria-label="Charges we read">
        <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
          <div className="marquee">
            {[0, 1].map((k) => (
              <ul key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
                {CHARGES.map((c) => (
                  <li key={c} className="flex items-center gap-6 pr-6 font-mono text-[13px] uppercase tracking-[0.12em] text-mute">
                    {c} <span className="h-1 w-1 rounded-full bg-signal" />
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-5 py-20 lg:py-28">
        <Reveal>
          <p className="eyebrow mb-2">How a bill gets read</p>
          <h2 className="max-w-xl text-[34px] font-semibold leading-tight lg:text-[44px]">From a photo of paper to a clear answer.</h2>
        </Reveal>
        <div className="mt-12 grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal className="mx-auto w-full max-w-[380px] lg:sticky lg:top-28">
            <div className="relative overflow-hidden rounded-[14px] drop-shadow-[0_30px_40px_rgba(15,30,46,0.22)]">
              <BillSvg utility="gas" highlight />
              <div className="scan-beam pointer-events-none absolute inset-x-0 top-0 h-20" />
            </div>
          </Reveal>
          <ol className="flex flex-col gap-4">
            {STEPS.map(({ Icon, title, text }, i) => (
              <Reveal key={title} delay={i * 90}>
                <li className="panel flex gap-4 p-5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-white">
                    <Icon size={22} />
                  </span>
                  <div>
                    <p className="eyebrow">Step {i + 1}</p>
                    <h3 className="text-[20px] font-semibold">{title}</h3>
                    <p className="mt-1 text-[15px] leading-relaxed text-mute">{text}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-white/60 py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-5">
          <Reveal>
            <p className="eyebrow mb-2">What you get</p>
            <h2 className="max-w-2xl text-[34px] font-semibold leading-tight lg:text-[44px]">Everything on the page, nothing hidden in the fine print.</h2>
          </Reveal>

          <div className="mt-12 grid gap-4 md:grid-cols-6">
            {/* A: ledger */}
            <Reveal className="md:col-span-4">
              <div className="panel grid h-full gap-6 overflow-hidden p-6 sm:grid-cols-2 lg:p-8">
                <div>
                  <h3 className="text-[24px] font-semibold">Every charge, listed</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-mute">Energy, taxes, adjustments and fees pulled out one by one, so you see what each rupee is for.</p>
                </div>
                <div className="slip px-5 pb-10 pt-5">
                  {[["Cost of electricity", "9,360"], ["Fuel price adj. (FPA)", "1,248"], ["GST 18%", "1,954"], ["Fixed + other", "448"]].map(([l, v]) => (
                    <div key={l} className="ledger-row mb-2"><span>{l}</span><i className="leader" /><b>{v}</b></div>
                  ))}
                  <div className="my-3 border-t-2 border-dashed border-line" />
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="eyebrow">Total</p>
                      <p className="num text-[26px] font-semibold leading-none"><span className="mr-1 text-[13px] text-mute">Rs.</span><CountUp to={13010} /></p>
                    </div>
                    <span className="stamp stamp-in text-brand-dark">Totals match</span>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* B: spike */}
            <Reveal className="md:col-span-2" delay={80}>
              <div className="panel flex h-full flex-col p-6">
                <h3 className="text-[22px] font-semibold">Unusual jumps, flagged</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-mute">Compared with your earlier bills, never judged on the amount alone.</p>
                <svg viewBox="0 0 240 110" className="mt-auto w-full pt-4" fill="none" aria-hidden="true">
                  <path d="M0 90H240M0 60H240M0 30H240" stroke="#edf0f3" />
                  <path d="M8 78 48 70 88 74 128 62 168 66 208 18" stroke="#0b7a75" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="draw" />
                  <circle cx="208" cy="18" r="6" fill="#f2a93b" stroke="#fff" strokeWidth="3" />
                  <circle cx="208" cy="18" r="13" fill="#f2a93b" opacity="0.25" className="blob" />
                </svg>
              </div>
            </Reveal>

            {/* C: four utilities */}
            <Reveal className="md:col-span-2">
              <div className="panel h-full overflow-hidden p-6">
                <h3 className="text-[22px] font-semibold">Four utilities, one place</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-mute">Electricity, gas, water and internet side by side.</p>
                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  {UTILS.map((u, i) => (
                    <div key={u} className="h-[74px] overflow-hidden rounded-xl border border-line shadow-sm transition hover:-translate-y-1" style={{ transform: `rotate(${[-2, 2, 1.5, -1.5][i]}deg)` }}>
                      <BillSvg utility={u} />
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* D: Urdu */}
            <Reveal className="md:col-span-4" delay={80}>
              <div id="urdu" className="relative h-full overflow-hidden rounded-2xl bg-ink p-6 text-white lg:p-8">
                <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
                  <div>
                    <h3 className="text-[24px] font-semibold">Ask in Urdu or English</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-white/70">Type or tap the mic. Answers use only what&apos;s on your bills, and call anything unusual a possible issue, not a verdict.</p>
                    <div className="mt-5 inline-flex items-center gap-3 rounded-full bg-white/10 py-2 pl-2 pr-4">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand"><Mic size={17} /></span>
                      <span className="flex h-6 items-center gap-1" aria-hidden="true">
                        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                          <span key={i} className="wave-bar h-full w-1 rounded-full bg-signal" style={{ animationDelay: `${i * 0.12}s` }} />
                        ))}
                      </span>
                    </div>
                  </div>
                  <div dir="rtl" className="flex flex-col gap-3">
                    <p className="urdu self-start rounded-2xl rounded-tr-sm bg-white/12 px-4 py-1 text-[16px]">میرا بل پچھلے مہینے سے زیادہ کیوں ہے؟</p>
                    <p className="urdu self-end rounded-2xl rounded-tl-sm bg-white px-4 py-1 text-[16px] text-ink">
                      آپ کا استعمال تقریباً 25 فیصد بڑھا ہے، اس لیے بل زیادہ آیا۔ اسے ممکنہ مسئلہ سمجھیں اور اپنی کمپنی سے تصدیق کر لیں۔
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>

            {/* E: complaint */}
            <Reveal className="md:col-span-3">
              <div className="panel h-full p-6 lg:p-8">
                <h3 className="text-[22px] font-semibold">A complaint, drafted</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-mute">If something looks wrong, get a polite letter that cites your bill. You review and send it.</p>
                <div className="mt-5 space-y-2 rounded-xl bg-paper p-4 font-mono text-[12.5px] text-mute">
                  {["Dear Sir/Madam,", "I am writing about my July bill (Rs. 13,010).", "Listed charges add up to Rs. 12,010, a possible", "discrepancy of Rs. 1,000. Please review.", "Regards, [Your Name]"].map((l, i) => (
                    <Reveal key={l} delay={i * 220}><p>{l}</p></Reveal>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* F: history */}
            <Reveal className="md:col-span-3" delay={80}>
              <div className="panel h-full p-6 lg:p-8">
                <h3 className="text-[22px] font-semibold">Month-by-month history</h3>
                <p className="mt-2 text-[14.5px] leading-relaxed text-mute">See how usage and spending change, and when a bill was the odd one out.</p>
                <div className="mt-6 flex h-28 items-end gap-2.5" aria-hidden="true">
                  {[38, 44, 40, 52, 48, 70].map((h, i) => (
                    <div key={i} className="flex-1">
                      <div className={`bar-grow w-full rounded-t-lg ${i === 5 ? "bg-brand" : "bg-[#cdd7df]"}`} style={{ height: `${h * 1.5}px`, animationDelay: `${i * 90}ms` }} />
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Honest by design */}
      <section className="mx-auto max-w-6xl px-5 py-20 lg:py-28">
        <Reveal>
          <div className="relative grid gap-10 overflow-hidden rounded-[28px] bg-ink p-8 text-white lg:grid-cols-[1.2fr_1fr] lg:p-14">
            <div className="blob absolute -right-10 -top-10 h-64 w-64 rounded-full bg-brand/30 blur-3xl" />
            <div className="relative">
              <p className="eyebrow !text-white/50">Our rule</p>
              <h2 className="mt-2 flex items-center gap-3 text-[34px] font-semibold leading-tight lg:text-[44px]">
                <ShieldCheck className="shrink-0 text-signal" size={38} /> A high bill isn&apos;t a wrong bill.
              </h2>
              <ul className="mt-6 space-y-3 text-[16px] text-white/80">
                {["We recalculate what we can and mark anything we couldn't verify.", "Flags are possible issues for you to confirm with your provider, never accusations.", "AI answers are information, not financial or legal advice."].map((t) => (
                  <li key={t} className="flex gap-3"><Check size={20} className="mt-0.5 shrink-0 text-brand" strokeWidth={3} />{t}</li>
                ))}
              </ul>
            </div>
            <div className="relative flex flex-col items-center justify-center gap-5">
              <span className="stamp stamp-in stamp-light !text-[15px] text-signal"><TriangleAlert size={15} className="mr-1.5 inline -translate-y-px" />Possible issue</span>
              <span className="stamp stamp-in stamp-light !text-[13px] !text-white/60 [animation-delay:0.8s]">Tariff: unverified</span>
              <span className="stamp stamp-in stamp-light !text-[15px] text-[#5fb3ab] [animation-delay:1.1s]">Totals match</span>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden pb-0 pt-4">
        <div className="mx-auto max-w-3xl px-5 text-center">
          <Reveal>
            <h2 className="text-[38px] font-semibold leading-tight lg:text-[56px]">Bring your next bill.</h2>
            <p className="mx-auto mt-4 max-w-md text-[17px] text-mute">It takes one photo to see where every rupee goes.</p>
            <Link href="/signup" className="btn btn-primary mt-8 !min-h-[54px] !px-8 !text-[16px]">Get started <ArrowRight size={18} /></Link>
          </Reveal>
        </div>
        <div className="relative mx-auto mt-14 h-[220px] max-w-4xl sm:h-[280px]" aria-hidden="true">
          <div className="float-b absolute bottom-[-40%] left-[6%] w-[30%]"><BillSvg utility="water" /></div>
          <div className="float-a absolute bottom-[-46%] left-[35%] w-[30%]"><BillSvg utility="electricity" /></div>
          <div className="float-c absolute bottom-[-40%] right-[6%] w-[30%]"><BillSvg utility="internet" /></div>
        </div>
      </section>

      <footer className="border-t border-line bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 text-[13px] text-mute">
          <Logo size={24} />
          <div className="text-left sm:text-right">
            <p>Sample bills shown are illustrations. © {new Date().getFullYear()} BillTrack</p>
            <p className="mt-1 font-medium text-ink">Developed by Engr. Mohammad Hassan Raza</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
