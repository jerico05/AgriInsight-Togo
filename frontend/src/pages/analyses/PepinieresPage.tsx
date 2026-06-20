import { TreePine } from 'lucide-react';
import DatasetAnalysisLayout from '../../components/analysis/DatasetAnalysisLayout';

export default function PepinieresPage() {
  return (
    <DatasetAnalysisLayout
      layerId="pepinieres"
      color="#14B8A6"
      title="Pépinières agricoles"
      description="Réseau de pépinières et accessibilité aux plants et intrants végétaux de qualité."
      icon={TreePine}
      exportFilename="pepinieres"
    />
  );
}
