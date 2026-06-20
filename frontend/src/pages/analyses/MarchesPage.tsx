import { Store } from 'lucide-react';
import DatasetAnalysisLayout from '../../components/analysis/DatasetAnalysisLayout';

export default function MarchesPage() {
  return (
    <DatasetAnalysisLayout
      layerId="marches"
      color="#EF4444"
      title="Marchés agricoles"
      description="Localisation des marchés et évaluation de l'accès à la commercialisation pour les producteurs."
      icon={Store}
      exportFilename="marches"
    />
  );
}
