import Image from "next/image";
import { cn } from "@/lib/cn";
import { SITE } from "@/lib/site";

export default function Logo({
  inverted = false,
  className,
}: {
  inverted?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2 select-none sm:gap-2.5", className)}>
      <Image
        src={SITE.brandMark}
        alt=""
        width={44}
        height={44}
        unoptimized
        className="size-9 shrink-0 sm:size-11"
      />
      <span className="flex flex-col gap-0.5 leading-tight">
        <span
          className={cn(
            "whitespace-nowrap text-sm font-extrabold sm:text-base xl:text-lg",
            inverted ? "text-white" : "text-primary-900"
          )}
        >
          {SITE.wordmarkPrefix && `${SITE.wordmarkPrefix} `}
          <span className={inverted ? "text-secondary-100" : "text-secondary-700"}>{SITE.shortName}</span>
        </span>
        <span
          lang="en"
          dir="ltr"
          className={cn(
            "self-start text-[0.55rem] font-semibold uppercase tracking-[0.2em] sm:text-[0.62rem]",
            inverted ? "text-white/75" : "text-neutral-600"
          )}
        >
          {SITE.nameEn}
        </span>
      </span>
    </span>
  );
}
