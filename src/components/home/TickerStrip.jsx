export default function TickerStrip() {
  return (
    <div className="bg-light-inverse-surface text-light-inverse-on-surface border-b border-dark-outline-variant py-2.5 lg:py-3 px-gutter-md lg:px-gutter-xl overflow-hidden">
      {/* Desktop Ticker */}
      <div className="hidden md:flex max-w-[1360px] mx-auto flex-wrap items-center justify-between gap-gutter-lg">
        <span className="font-mono text-mono-sm">100% AUTHENTICATED SNEAKERS</span>
        <span className="font-label text-label-md">ضمانت اصالت بی‌قیدوشرط</span>
        <span className="font-mono text-mono-sm">NIKE • JORDAN • ADIDAS • NEW BALANCE • ASICS</span>
        <span className="font-label text-label-md">۷۲ ساعت مهلت تعویض سایز</span>
        <span className="font-mono text-mono-sm">EU 36 — 47</span>
      </div>

      {/* Mobile Ticker */}
      <div className="flex md:hidden items-center justify-between gap-gutter-sm">
        <span className="font-mono text-mono-sm">100% AUTHENTIC</span>
        <span className="font-label text-label-sm">ضمانت اصالت بی‌قیدوشرط</span>
        <span className="font-mono text-mono-sm">EU 36—47</span>
      </div>
    </div>
  );
}
