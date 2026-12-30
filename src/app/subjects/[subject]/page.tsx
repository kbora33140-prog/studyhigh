import { priorityRegionLinks } from "@/lib/priorityRegionSeo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProgramLanding } from "@/components/ProgramLanding";
import { subjectPrograms as subjects } from "@/lib/subjectPrograms";

export function generateStaticParams() { return Object.keys(subjects).map((subject) => ({ subject })); }
export async function generateMetadata({ params }: { params: Promise<{ subject: string }> }): Promise<Metadata> {
  const { subject } = await params; const data = subjects[subject];
  if (!data) return {};
  return { title: `${data.name} 과외`, description: data.summary, alternates: { canonical: `/subjects/${subject}` } };
}
export default async function SubjectPage({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params; const data = subjects[subject]; if (!data) notFound();
  return <ProgramLanding eyebrow="SUBJECT PROGRAM" title={`${data.name} 1:1 맞춤 과외`} description={data.summary} sections={data.sections} regionalLinks={priorityRegionLinks(subject)} />;
}
