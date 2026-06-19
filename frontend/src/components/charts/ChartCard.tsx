interface Props {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export default function ChartCard({ title, subtitle, children, footer, className = '' }: Props) {
  return (
    <div className={`rounded-xl border border-gray-100 bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.06)] ${className}`}>
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs leading-relaxed text-gray-500">{subtitle}</p>}
      </div>
      {children}
      {footer && <div className="mt-3 border-t border-gray-100 pt-3 text-xs text-gray-500">{footer}</div>}
    </div>
  );
}
