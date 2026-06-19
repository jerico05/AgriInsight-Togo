import { Sparkles } from 'lucide-react';

interface Props {
  insights: string[];
  title?: string;
}

export default function InsightCard({ insights, title = 'Synthèse — AgriInsight' }: Props) {
  return (
    <div className="rounded-lg border border-[#e8dff5] bg-gradient-to-br from-[#f9f5ff] to-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#4B0082]/10">
          <Sparkles className="h-4 w-4 text-[#4B0082]" strokeWidth={2} />
        </div>
        <h3 className="text-sm font-semibold text-[#4B0082]">{title}</h3>
      </div>
      <ul className="space-y-3">
        {insights.map((text, i) => (
          <li key={i} className="flex gap-3 text-sm leading-relaxed text-gray-600">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#7B3FE4]" />
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}
