"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import SocialIcon from "./SocialIcons";
import { cn } from "@/lib/cn";

export default function ShareButtons({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const links = [
    { label: "تلگرام", href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`, node: <SocialIcon name="telegram" className="size-5" /> },
    { label: "واتساپ", href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}`, node: <SocialIcon name="whatsapp" className="size-5" /> },
    { label: "لینکدین", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`, node: <SocialIcon name="linkedin" className="size-5" /> },
    { label: "ایکس", href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}`, node: (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-5">
          <path d="M4 4h3.4l6.1 8.7L19.6 4H22l-7.2 9.4L21.6 20h-3.4l-6.1-8.7L5 20H2.6l6.8-9L4 4z" />
        </svg>
      ) },
  ];

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const el = document.createElement("textarea");
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  }

  async function nativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        /* user cancelled */
      }
    } else {
      void copy();
    }
  }

  return (
    <div className="flex items-center gap-2">
      <span className="flex items-center gap-1.5 text-sm font-bold text-neutral-600">
        <Share2 className="size-4" aria-hidden="true" />
        اشتراک‌گذاری:
      </span>
      {links.map((l) => (
        <a
          key={l.label}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`اشتراک در ${l.label}`}
          className="flex size-11 items-center justify-center rounded-full border border-neutral-300 text-neutral-700 transition hover:border-primary-500 hover:text-primary-700"
        >
          {l.node}
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? "لینک کپی شد" : "کپی لینک مقاله"}
        className={cn(
          "flex size-11 items-center justify-center rounded-full border transition",
          copied ? "border-secondary-700 bg-secondary-100 text-secondary-800" : "border-neutral-300 text-neutral-700 hover:border-primary-500 hover:text-primary-700"
        )}
      >
        {copied ? <Check className="size-5" aria-hidden="true" /> : <Copy className="size-5" aria-hidden="true" />}
      </button>
      {/* native share (mainly mobile) */}
      <button
        type="button"
        onClick={nativeShare}
        aria-label="اشتراک با برنامه‌های گوشی"
        className="flex size-11 items-center justify-center rounded-full border border-neutral-300 text-neutral-700 transition hover:border-primary-500 hover:text-primary-700 sm:hidden"
      >
        <Share2 className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
