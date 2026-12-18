import { cn } from "@/lib/utils";
import { Moyna } from "./Moyna";

/** Full-area loading state from the kit ("Loading" screen): Moyna thinking + a turmeric progress bar. */
export function MoynaLoader({ label = "Getting the harvest ready", className }: { label?: string; className?: string }) {
  return (
    <div role="status" aria-live="polite" className={cn("flex flex-1 flex-col items-center justify-center px-4 py-24 text-center", className)}>
      <Moyna pose="think" size={150} className="animate-pulse [animation-duration:2.4s]" />
      <p className="mt-8 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">{label}</p>
      <div className="mt-4 h-1.5 w-52 overflow-hidden rounded-full bg-sunk" aria-hidden>
        <div className="h-full w-1/3 animate-[kh-progress_1.4s_ease-in-out_infinite] rounded-full bg-turmeric-500" />
      </div>
    </div>
  );
}
