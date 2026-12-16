import { Link } from 'react-router-dom';

const CHECKOUT_STEPS = [
  { id: 1, code: '01 // CART', label: 'سبد خرید', to: '/cart', icon: 'shopping_bag' },
  { id: 2, code: '02 // ORDER', label: 'مشخصات و آدرس', to: '/order', icon: 'local_shipping' },
  { id: 3, code: '03 // PAYMENT', label: 'پرداخت', to: '/payment', icon: 'credit_card' },
  { id: 4, code: '04 // RESULT', label: 'نتیجه تراکنش', to: '/payment/result', icon: 'verified' },
];

export default function CheckoutStepper({ currentStep = 1, canNavigateBack = true }) {
  return (
    <div className="bg-light-surface border-b border-light-outline-variant">
      <div className="max-w-[1360px] mx-auto px-gutter-md lg:px-gutter-xl py-gutter-md lg:py-gutter-lg">
        <nav aria-label="مراحل خرید و پرداخت" className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-sm lg:gap-gutter-md">
          {CHECKOUT_STEPS.map((step) => {
            const isCompleted = step.id < currentStep;
            const isCurrent = step.id === currentStep;
            const isClickable = canNavigateBack && isCompleted && currentStep < 4;

            const cardClass = isCurrent
              ? 'border-2 border-light-primary bg-light-surface-container-lowest rounded-md px-gutter-md py-3 flex items-center justify-between gap-gutter-sm'
              : isCompleted
                ? 'border border-light-on-surface bg-light-surface-container-lowest hover:bg-light-surface-container-low rounded-md px-gutter-md py-3 flex items-center justify-between gap-gutter-sm transition-colors duration-state-change ease-state-change'
                : 'border border-light-outline-variant bg-light-surface-container-low rounded-md px-gutter-md py-3 flex items-center justify-between gap-gutter-sm opacity-65';

            const inner = (
              <>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span
                    dir="ltr"
                    className={`font-mono text-mono-sm text-right truncate ${
                      isCurrent
                        ? 'text-light-primary'
                        : isCompleted
                          ? 'text-light-on-surface'
                          : 'text-light-secondary'
                    }`}
                  >
                    {step.code}
                  </span>
                  <span className="font-title text-title-md text-light-on-surface truncate">
                    {step.label}
                  </span>
                </div>

                <span
                  className={`w-8 h-8 rounded flex items-center justify-center shrink-0 ${
                    isCurrent
                      ? 'bg-light-primary text-light-on-primary'
                      : isCompleted
                        ? 'bg-light-inverse-surface text-light-inverse-on-surface'
                        : 'bg-light-surface-container text-light-secondary border border-light-outline-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {isCompleted ? 'check' : step.icon}
                  </span>
                </span>
              </>
            );

            return isClickable ? (
              <Link key={step.id} to={step.to} className={cardClass}>
                {inner}
              </Link>
            ) : (
              <div
                key={step.id}
                aria-current={isCurrent ? 'step' : undefined}
                className={cardClass}
              >
                {inner}
              </div>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
