import { useEffect, useId, useRef, useState } from 'react';
import { ScrollTrigger } from '@/lib/motion';

export default function FaqAccordionItem({
  defaultOpen = false,
  className = '',
  summaryClassName = '',
  chevronClassName = '',
  question,
  children,
}) {
  const [isOpen, setIsOpen] = useState(Boolean(defaultOpen));
  const headingId = useId();
  const panelId = useId();
  const refreshTimerRef = useRef(0);

  useEffect(() => () => window.clearTimeout(refreshTimerRef.current), []);

  const handleToggle = () => {
    setIsOpen((prev) => !prev);
    window.clearTimeout(refreshTimerRef.current);
    refreshTimerRef.current = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 280);
  };

  return (
    <div className={className} data-open={isOpen ? 'true' : 'false'}>
      <button
        id={headingId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={handleToggle}
        className={`w-full flex items-center justify-between gap-gutter-sm lg:gap-gutter-md text-right cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-on-surface ${summaryClassName}`}
      >
        <span className="flex-1">{question}</span>
        <span
          className={`material-symbols-outlined kl-accordion-chevron shrink-0 ${
            isOpen ? 'text-light-primary is-open' : 'text-light-on-surface'
          } ${chevronClassName}`}
          aria-hidden="true"
        >
          expand_more
        </span>
      </button>

      <div
        id={panelId}
        role="region"
        aria-labelledby={headingId}
        data-open={isOpen ? 'true' : 'false'}
        className="kl-accordion-panel"
      >
        <div className="kl-accordion-inner">
          <div className="kl-accordion-body">{children}</div>
        </div>
      </div>
    </div>
  );
}
