interface Props {
  label?: string;
  className?: string;
}

export default function PageLoader({ label = 'Chargement des données…', className = '' }: Props) {
  return (
    <div className={`flex items-center gap-3 rounded-lg border border-gray-100 bg-white px-4 py-6 text-sm text-gray-500 shadow-sm ${className}`}>
      <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-[#7B3FE4] border-t-transparent" />
      {label}
    </div>
  );
}
