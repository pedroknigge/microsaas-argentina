"use client";

interface FaqItem {
  question: string;
  answer: string;
}

interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  return (
    <div className="divide-border w-full divide-y">
      {items.map((item, index) => (
        <details key={index} className="group py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium">
            {item.question}
            <svg
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-180"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2}
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </summary>
          <p className="text-muted-foreground pt-2 text-sm">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
