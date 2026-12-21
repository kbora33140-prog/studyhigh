import { RegionalLearningScenarios } from "@/components/RegionalLearningScenarios";
import { StudyhighHomeSection } from "@/components/StudyhighHomeSection";
import { StudyhighClassMethods } from "@/components/StudyhighRenewalPreview";

export function RegionalLearningFlow({ place }: { place: string }) {
  return <>
    <StudyhighHomeSection name="why" regionName={place} />
    <StudyhighHomeSection name="change" regionName={place} />
    <StudyhighHomeSection name="matching" regionName={place} />
    <StudyhighHomeSection name="weekly" regionName={place} />
    <StudyhighClassMethods regionName={place} />
    <RegionalLearningScenarios regionName={place} />
  </>;
}
