import { SheetTutoringPages, sheetPageMetadata } from "@/components/SheetTutoringPages";

type Props = { searchParams: Promise<{ path?: string; area?: string; subject?: string; type?: string }> };
export function generateMetadata(props: Props) {
  return sheetPageMetadata(props);
}
export default function Preview(props: Props) {
  return <SheetTutoringPages {...props} />;
}
