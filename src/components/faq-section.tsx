import type { FaqItem } from "@/lib/schema";

export function FaqSection({
  faqs,
  heading = "Questions dads ask",
}: {
  faqs: FaqItem[];
  heading?: string;
}) {
  if (faqs.length === 0) {
    return null;
  }

  return (
    <section className="mt-12 max-w-2xl" aria-labelledby="faq-heading">
      <h2
        id="faq-heading"
        className="text-2xl font-semibold tracking-tight sm:text-3xl"
      >
        {heading}
      </h2>
      <dl className="mt-6 divide-y divide-line border-y border-line">
        {faqs.map((faq) => (
          <div key={faq.question} className="py-5">
            <dt className="text-lg font-semibold tracking-tight text-ink">
              {faq.question}
            </dt>
            <dd className="mt-2 text-base leading-relaxed text-ink-soft">
              {faq.answer}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
