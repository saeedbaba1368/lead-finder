import Counter from "./Counter";
import { SITE, STATS } from "@/lib/site";

export default function StatsBand() {
  return (
    <section aria-label={`آمار و دستاوردهای ${SITE.shortName}`} className="stats-pattern">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-y-10 px-6 py-12 sm:py-14 md:grid-cols-4 md:divide-x md:divide-x-reverse md:divide-white/15">
        {STATS.map((s) => (
          <Counter key={s.label} value={s.value} suffix={s.suffix} label={s.label} />
        ))}
      </div>
    </section>
  );
}
