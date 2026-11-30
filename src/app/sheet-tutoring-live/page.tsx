import { SheetTutoringPages, sheetPageMetadata } from "@/components/SheetTutoringPages";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

type Props = { searchParams: Promise<{ path: string }> };

async function validate(props: Props) {
  const { path } = await props.searchParams;
  if (!path || (await headers()).get("x-studyhigh-sheet-route") !== path) notFound();
}

export async function generateMetadata(props: Props) {
  await validate(props);
  return sheetPageMetadata(props, true);
}

export default async function PublishedSheetTutoring(props: Props) {
  await validate(props);
  return <SheetTutoringPages {...props} published />;
}
