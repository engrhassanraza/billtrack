"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";

const URDU = "آپ کا استعمال تقریباً 25 فیصد بڑھا ہے، اس لیے بل زیادہ آیا۔ اسے ممکنہ مسئلہ سمجھیں اور اپنی کمپنی سے تصدیق کر لیں۔";
const ENGLISH = "Your usage went up by about 25 percent, which is why the bill is higher. Treat it as a possible issue and confirm with your provider.";

/** Landing-page voice demo: tap to hear the sample answer, tap again to mute. */
export function VoiceDemo() {
  const [playing, setPlaying] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.speechSynthesis?.cancel();
      window.clearTimeout(timer.current);
    },
    [],
  );

  function stop() {
    window.speechSynthesis?.cancel();
    setPlaying(false);
  }

  function toggle() {
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (!synth) return setNote("Voice isn't supported in this browser.");
    if (playing) return stop();
    setNote(null);
    synth.cancel();
    const voices = synth.getVoices();
    const ur = voices.find((v) => v.lang.toLowerCase().startsWith("ur"));
    const en = voices.find((v) => v.lang.toLowerCase().startsWith("en"));
    // Use Urdu when the device has an Urdu voice, otherwise read the English version.
    const u = new SpeechSynthesisUtterance(ur ? URDU : ENGLISH);
    u.lang = ur ? "ur-PK" : "en-US";
    const voice = ur ?? en;
    if (voice) u.voice = voice;
    u.rate = 0.95;
    u.onend = () => setPlaying(false);
    u.onerror = () => setPlaying(false);
    if (!ur) {
      setNote("No Urdu voice on this device, playing English.");
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setNote(null), 4000);
    }
    setPlaying(true);
    synth.speak(u);
  }

  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? "Mute the sample answer" : "Play the sample answer"}
        className="inline-flex items-center gap-3 rounded-full bg-white/10 py-2 pl-2 pr-4 transition hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand">{playing ? <Volume2 size={17} /> : <VolumeX size={17} />}</span>
        <span className="flex h-6 items-center gap-1" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <span
              key={i}
              className={`h-full w-1 rounded-full bg-signal ${playing ? "wave-bar" : "scale-y-[0.35]"}`}
              style={playing ? { animationDelay: `${i * 0.12}s` } : undefined}
            />
          ))}
        </span>
        <span className="text-[12.5px] font-medium text-white/80">{playing ? "Tap to mute" : "Tap to hear"}</span>
      </button>
      {note && <p className="mt-2 text-[12.5px] text-white/55">{note}</p>}
    </div>
  );
}
