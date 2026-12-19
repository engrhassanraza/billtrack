import { ShieldCheck } from "lucide-react";
import { UploadFlow } from "@/components/UploadFlow";
import { PageHeader } from "@/components/PageHeader";

const NEXT = [
  ["Upload", "Your file goes to private storage that only your account can open."],
  ["Read", "Charges, units, dates and the total are pulled from the page. Unreadable values stay blank."],
  ["Check", "We add up the lines and compare with your earlier bills of the same kind."],
];

export const metadata = { title: "Upload a bill" };

export default function UploadPage() {
  return (
    <>
      <PageHeader eyebrow="New bill" title="Upload a bill" subtitle="Pick the utility, add a photo or PDF, and we'll take it from there." />
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
        <UploadFlow />
        <aside className="flex flex-col gap-4">
          <div className="panel p-5">
            <h2 className="mb-3 text-[17px] font-semibold">What happens next</h2>
            <ol className="space-y-4">
              {NEXT.map(([t, d], i) => (
                <li key={t} className="flex gap-3">
                  <span className="num flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink text-[12px] text-white">{i + 1}</span>
                  <div>
                    <p className="text-[14.5px] font-semibold">{t}</p>
                    <p className="text-[13.5px] leading-relaxed text-mute">{d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <p className="flex items-start gap-2 px-1 text-[13px] leading-relaxed text-mute">
            <ShieldCheck size={16} className="mt-0.5 shrink-0 text-brand" />
            Tip: a flat, well-lit photo or the original PDF reads best. Avoid cropping the total.
          </p>
        </aside>
      </div>
    </>
  );
}
