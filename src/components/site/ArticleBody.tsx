import { Lightbulb, TriangleAlert, Quote } from "lucide-react";
import type { ArticleBlock } from "@/db/schema";
import { splitBold } from "@/lib/format";

function Inline({ text }: { text: string }) {
  return (
    <>
      {splitBold(text).map((part, i) =>
        part.bold ? (
          <strong key={i} className="font-extrabold text-primary-900">
            {part.text}
          </strong>
        ) : (
          <span key={i}>{part.text}</span>
        )
      )}
    </>
  );
}

/**
 * Renders the structured article body with Persian-optimized typography.
 * h2 blocks get stable ids (`sec-<index>`) used by the table of contents.
 */
export default function ArticleBody({ blocks }: { blocks: ArticleBlock[] }) {
  return (
    <div className="text-[1.075rem] leading-8 text-neutral-800">
      {blocks.map((block, i) => {
        switch (block.type) {
          case "h2":
            return (
              <h2
                key={i}
                id={`sec-${i}`}
                className="mb-4 mt-12 border-r-4 border-secondary-500 pr-4 text-2xl font-extrabold leading-9 text-primary-800"
              >
                {block.text}
              </h2>
            );
          case "h3":
            return (
              <h3 key={i} className="mb-3 mt-8 text-xl font-bold leading-8 text-primary-800">
                {block.text}
              </h3>
            );
          case "p":
            return (
              <p key={i} className="mb-6">
                <Inline text={block.text} />
              </p>
            );
          case "ul":
            return (
              <ul key={i} className="mb-6 list-disc space-y-2 pr-6 marker:text-secondary-700">
                {block.items.map((item, j) => (
                  <li key={j} className="leading-8">
                    <Inline text={item} />
                  </li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={i} className="mb-6 list-decimal space-y-2 pr-6 marker:font-extrabold marker:text-primary-700">
                {block.items.map((item, j) => (
                  <li key={j} className="leading-8">
                    <Inline text={item} />
                  </li>
                ))}
              </ol>
            );
          case "quote":
            return (
              <blockquote
                key={i}
                className="mb-6 flex items-start gap-3 rounded-xl border-r-4 border-primary-500 bg-primary-50 p-5 leading-8 text-primary-900"
              >
                <Quote className="mt-1 size-6 shrink-0 text-primary-500" fill="currentColor" strokeWidth={0} aria-hidden="true" />
                <span className="font-medium"><Inline text={block.text} /></span>
              </blockquote>
            );
          case "tip":
            return (
              <aside key={i} className="mb-6 rounded-xl border border-secondary-100 bg-secondary-50 p-4">
                <p className="flex items-center gap-2 font-extrabold text-secondary-800">
                  <Lightbulb className="size-5" aria-hidden="true" />
                  نکته
                </p>
                <p className="mt-2 leading-8"><Inline text={block.text} /></p>
              </aside>
            );
          case "warning":
            return (
              <aside key={i} className="mb-6 rounded-xl border border-accent-600/40 bg-accent-100 p-4">
                <p className="flex items-center gap-2 font-extrabold text-warning">
                  <TriangleAlert className="size-5" aria-hidden="true" />
                  هشدار
                </p>
                <p className="mt-2 leading-8 text-neutral-900"><Inline text={block.text} /></p>
              </aside>
            );
          case "table":
            return (
              <div key={i} className="thin-scroll mb-6 overflow-x-auto rounded-xl border border-neutral-300/70">
                <table className="w-full min-w-[560px] text-sm leading-7">
                  <thead>
                    <tr className="bg-primary-50 text-primary-800">
                      {block.head.map((h, j) => (
                        <th key={j} scope="col" className="border-b border-neutral-300/70 px-4 py-3 text-right font-extrabold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {block.rows.map((row, j) => (
                      <tr key={j} className="bg-white">
                        {row.map((cell, k) => (
                          <td key={k} className="px-4 py-3 align-top text-neutral-800">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
