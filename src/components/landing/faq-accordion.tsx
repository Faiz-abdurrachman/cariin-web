"use client";

import { useId, useState } from "react";

import type { LandingFaq } from "@/content/landing";

export function FaqAccordion({ items }: { items: readonly LandingFaq[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();

  return (
    <div className="faq-list">
      {items.map((item, index) => {
        const isOpen = index === openIndex;
        const answerId = `${baseId}-answer-${index}`;
        const buttonId = `${baseId}-button-${index}`;

        return (
          <div className="faq-item" data-open={isOpen} key={item.question}>
            <h3>
              <button
                aria-controls={answerId}
                aria-expanded={isOpen}
                id={buttonId}
                onClick={() => setOpenIndex(isOpen ? null : index)}
                type="button"
              >
                <span>{item.question}</span>
                <span aria-hidden="true" className="faq-toggle-icon" />
              </button>
            </h3>
            <div
              aria-hidden={!isOpen}
              aria-labelledby={buttonId}
              className="faq-answer-grid"
              id={answerId}
              role="region"
            >
              <div>
                <p>{item.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
