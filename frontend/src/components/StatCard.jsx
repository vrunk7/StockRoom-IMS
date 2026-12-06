// A "sticker" behind the number marks the two KPIs that need attention.
const NUMBER_TONES = {
  neutral: '',
warn: 'bg-hazard px-2 -mx-2 text-[#181b1e]',
  danger: 'bg-brick px-2 -mx-2 text-white',
};

// Props: title (string), value (string | number), icon (a lucide component),
//        tone ('neutral' | 'warn' | 'danger'), hint (optional small text)
export default function StatCard({ title, value, icon: Icon, tone = 'neutral', hint }) {
  return (
    <div className="bg-paper p-5">
      <div className="flex items-center justify-between text-steel">
        <p className="text-sm font-semibold">{title}</p>
        {Icon && <Icon className="h-4 w-4" aria-hidden="true" />}
      </div>
      <p className="num mt-4 font-display text-4xl font-semibold leading-none tracking-tight sm:text-5xl">
        <span className={NUMBER_TONES[tone] || ''}>{value}</span>
      </p>
      {hint && <p className="mt-4 text-xs text-steel">{hint}</p>}
    </div>
  );
}
