import { SheetTutoringPages, sheetPageMetadata } from "@/components/SheetTutoringPages";

import { approvedGradePreviewRows as previewRows } from "@/data/approvedRegionalSample";

type Props = { searchParams: Promise<{ path?: string; area?: string; subject?: string; type?: string }> };
export function generateMetadata(props: Props) {
  return sheetPageMetadata(props, false, previewRows);
}
export default function Preview(props: Props) {
  return <SheetTutoringPages {...props} previewRows={previewRows} />;
}
