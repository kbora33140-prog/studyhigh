import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/Marketing";
import { OpenConsultationButton } from "@/components/OpenConsultationButton";
import { relatedSubjects } from "@/lib/relatedTutoringLinks";
import { findDong, getDistrict, getRegionBySlug } from "@/lib/regions";
import { subjectPrograms } from "@/lib/subjectPrograms";

type Props = { params: Promise<{ path: string[] }> };

function resolve(path: string[]) {
  if (path.length < 2 || path.length > 4) notFound();
  const parts = path.slice(0, -1);
  const [regionSlug, districtSlug, dongSlug] = parts;
  const subject = path[path.length - 1];
  const region = getRegionBySlug(regionSlug);
  const district = districtSlug ? getDistrict(regionSlug, districtSlug) : undefined;
  const dong = districtSlug && dongSlug ? findDong(regionSlug, districtSlug, dongSlug) : undefined;
  const entry = relatedSubjects.find(([, href]) => href.endsWith(`/${subject}`));
  if (!region || (districtSlug && !district) || (dongSlug && !dong) || !entry) notFound();

  const [name] = entry;
  const place = dong ?? district?.name ?? region.name;
  const regionPath = [region.slug, district?.slug, dong && encodeURIComponent(dong)].filter(Boolean).join("/");
  const summary = subjectPrograms[subject]?.summary ??
    "응시할 검정고시 과정의 기출문제를 풀어보고, 과목별로 자주 틀리는 단원부터 공부 순서를 정합니다.";
  return { name, place, regionPath, subject, summary, fullRegion: [region.name, district?.name, dong].filter(Boolean).join(" ") };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { place, name, regionPath, subject, summary } = resolve((await params).path);
  return {
    title: `${place} ${name}과외`,
    description: `${place} ${name}과외 안내. ${summary}`,
    alternates: { canonical: `/regional-subjects/${regionPath}/${subject}` },
    robots: { index: false, follow: true },
  };
}

export default async function RegionalSubjectPage({ params }: Props) {
  const { name, place, regionPath, subject, summary, fullRegion } = resolve((await params).path);
  const sections = subjectPrograms[subject]?.sections ?? [
    { id: "diagnosis", title: "기출문제로 현재 수준 확인", description: "응시 과정에 맞는 기출을 풀어 과목별로 개념 부족과 시간 부족을 나눠 확인합니다.", points: ["응시 과정 확인", "과목별 기출 풀이", "우선 복습 범위 정리"] },
    { id: "practice", title: "약점 복습과 실전 연습", description: "틀린 유형을 다시 푼 다음 시간에 맞춰 모의 문제를 풀어 봅니다.", points: ["취약 단원 복습", "오답 재풀이", "시간을 재고 연습"] },
  ];

  return <>
    <Header />
    <main>
      <section className="bg-[#f4effc] px-5 py-16">
        <div className="mx-auto max-w-[1180px]">
          <Link href={`/regions/${regionPath}`} className="font-bold text-[#5426a3]">← {place} 과외</Link>
          <h1 className="mt-4 text-4xl font-black text-[#241638] sm:text-6xl">{place} {name}과외</h1>
          <p className="mt-5 max-w-3xl leading-8 text-[#342743]">{fullRegion}에서 {name} 수업을 알아보는 학생을 위한 안내입니다. {summary}</p>
          <OpenConsultationButton prefill={{ region: fullRegion, subject: name }} className="mt-6 rounded-full bg-[#6736c8] px-6 py-3 font-bold text-white">무료 상담 신청</OpenConsultationButton>
        </div>
      </section>
      <section className="mx-auto max-w-[1180px] px-5 py-16">
        <h2 className="text-3xl font-black text-[#241638]">{place} {name} 공부법</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {sections.map(({ id, title, description, points }) => (
            <article key={id} className="rounded-2xl border border-[#ded0f1] p-5">
              <h3 className="text-lg font-bold text-[#5426a3]">{title}</h3>
              <p className="mt-2 leading-7">{description}</p>
              <ul className="mt-3 list-disc space-y-1 pl-5">{points?.map((point) => <li key={point}>{point}</li>)}</ul>
            </article>
          ))}
        </div>
        <h2 className="mt-12 text-2xl font-black text-[#241638]">함께 보면 좋은 {place} 과목</h2>
        <nav className="mt-4 flex flex-wrap gap-2" aria-label={`${place} 다른 과목`}>
          {relatedSubjects.filter(([label]) => label !== name).map(([label, href]) => (
            <Link key={label} prefetch={false} href={`/regional-subjects/${regionPath}/${href.split("/").pop()}`} className="rounded-full border border-[#d9c9ef] px-4 py-2 font-bold text-[#5426a3]">{place} {label}과외</Link>
          ))}
        </nav>
      </section>
    </main>
    <SiteFooter />
  </>;
}
