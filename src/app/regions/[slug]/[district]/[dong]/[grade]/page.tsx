import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SheetTutoringPages, sheetPageMetadata } from "@/components/SheetTutoringPages";
import { regionalSheetRow } from "@/lib/regionalSheetRow";

type Props = {
  params: Promise<{ slug: string; district: string; dong: string; grade: string }>;
};

export const revalidate = 86400;

async function resolve({ params }: Props) {
  const input = await params;
  const row = regionalSheetRow({ ...input, grade: undefined, subject: input.grade });
  if (!row) notFound();
  return { row, searchParams: Promise.resolve({ path: row[0] }) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { row, searchParams } = await resolve(props);
  return sheetPageMetadata({ searchParams }, true, [row]);
}

export default async function Page(props: Props) {
  const { row, searchParams } = await resolve(props);
  return <SheetTutoringPages searchParams={searchParams} published previewRows={[row]} />;
}
