import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface Props {
  data: Record<string, { grandes: number; petites: number; plantations: number }>;
}

const REGIONS = ['Maritime', 'Plateaux', 'Centrale', 'Kara', 'Savanes'];

export default function DensityLineChart({ data }: Props) {
  const chartData = REGIONS.map((r) => ({
    region: r,
    grandes: data[r]?.grandes ?? 0,
    petites: data[r]?.petites ?? 0,
    plantations: data[r]?.plantations ?? 0,
  }));

  return (
    <div className="rounded-lg bg-white p-5 shadow-[0_1px_3px_rgba(0,0,0,0.08)]">
      <h3 className="mb-1 text-sm font-semibold text-gray-800">Métriques par type d&apos;exploitation</h3>
      <p className="mb-4 text-xs text-gray-400">Répartition régionale des exploitations agricoles</p>
      <div className="mb-4 flex flex-wrap gap-6">
        {[
          { label: 'Petites', value: chartData.reduce((s, d) => s + d.petites, 0), color: '#7B3FE4' },
          { label: 'Plantations', value: chartData.reduce((s, d) => s + d.plantations, 0), color: '#14B8A6' },
          { label: 'Grandes', value: chartData.reduce((s, d) => s + d.grandes, 0), color: '#3B82F6' },
        ].map((m) => (
          <div key={m.label} className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ background: m.color }} />
            <span className="text-xs text-gray-500">{m.label}</span>
            <span className="text-sm font-semibold text-gray-800">{m.value.toLocaleString('fr-FR')}</span>
          </div>
        ))}
      </div>
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="region" tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="petites" name="Petites" stroke="#7B3FE4" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="plantations" name="Plantations" stroke="#14B8A6" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="grandes" name="Grandes" stroke="#3B82F6" strokeWidth={2} dot={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
