interface TestimonialItem {
  quote: string;
  name: string;
  role: string;
}

interface TestimonialsProps {
  items: TestimonialItem[];
}

export function Testimonials({ items }: TestimonialsProps) {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {items.map((item, index) => (
        <div key={index} className="rounded-lg border p-6">
          <p className="text-muted-foreground text-sm">&ldquo;{item.quote}&rdquo;</p>
          <div className="mt-4 text-sm font-medium">
            &mdash; {item.name}, {item.role}
          </div>
        </div>
      ))}
    </div>
  );
}
