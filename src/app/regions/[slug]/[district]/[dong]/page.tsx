import { RegionalTownFaq, RegionalTownEditorial } from "@/components/RegionalTownDetails";
import { RegionalLearningFlow } from "@/components/RegionalLearningFlow";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen } from "lucide-react";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/Marketing";
import { RegionalConsultationGuides } from "@/components/RegionalConsultationGuides";
import { RegionEducationGuide, educationRegionSlug } from "@/components/RegionEducationGuide";
import { sheetTutoringRows } from "@/lib/sheetTutoringData";
import {
  findDong,
  getDistrict,
  getRegionBySlug,
  subjects,
} from "@/lib/regions";

type DongPageProps = {
  params: Promise<{ slug: string; district: string; dong: string }>;
};

export const revalidate = 86400;

export async function generateMetadata({ params }: DongPageProps): Promise<Metadata> {
  const { slug, district: districtSlug, dong: dongSlug } = await params;
  const region = getRegionBySlug(slug);
  const district = getDistrict(slug, districtSlug);
  const dong = findDong(slug, districtSlug, dongSlug);
  if (!region || !district || !dong) return {};

  return {
    title: `${region.name} ${district.name} ${dong} 과외 | 과목별 1:1 맞춤과외`,
    description: `${dong} 전과목과외, 국어과외, 수학과외, 영어과외, 과학과외, 사회과외, 한국사 과외 상담 페이지입니다.`,
    alternates: { canonical: `/regions/${region.slug}/${district.slug}/${dongSlug}` },
  };
}

export default async function DongPage({ params }: DongPageProps) {
  const { slug, district: districtSlug, dong: dongSlug } = await params;
  const region = getRegionBySlug(slug);
  const district = getDistrict(slug, districtSlug);
  const dong = findDong(slug, districtSlug, dongSlug);
  if (!region || !district || !dong) notFound();
  const localPages = sheetTutoringRows.filter(row =>
    educationRegionSlug(row[2]) === slug && row[2].trim().split(/\s+/).at(-1) === dong
    && row[2].includes(" " + district.name + " "));

  return (
    <>
      <Header />
      <main className="studyhigh-home bg-white text-black">
        <section className="bg-[#f7f4ff] py-24 lg:py-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <Link
              href={`/regions/${region.slug}/${district.slug}`}
              className="text-sm font-black text-[#2b105f]"
            >
              {district.name} 읍·면·동 목록 보기
            </Link>
            <h1 className="mt-8 text-5xl font-black tracking-normal sm:text-6xl">
              {region.name} {district.name} {dong} 과외
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-black/65">
              {dong}에서 과외를 알아볼 때는 최근 학교 과제와 틀린 문제부터 살펴보세요.
              {localPages.length > 0
                ? ` 아래에서 ${dong}의 학년·과목별 수업 안내 ${localPages.length}건을 확인하고, 학생에게 필요한 공부법을 찾아보세요.`
                : ` 아래 과목별 공부법에서 지금 막히는 유형을 확인하고, ${dong}에서 가능한 수업 일정을 상담할 수 있습니다.`}
            </p>
          </div>
        </section>

        <RegionEducationGuide slug={slug} regionName={region.name} headingName={dong} />
        {localPages.length > 0 && <section className="px-5">
          <div className="mx-auto max-w-7xl">
            <h2>{dong} 학년·과목별 과외 안내</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{localPages.map(row =>
              <li key={row[0]}><Link href={row[0]} prefetch={false} className="block rounded-xl border border-violet-200 bg-white p-4 font-bold text-[#5426a3]">{row[6] || row[9]}</Link></li>
            )}</ul>
          </div>
        </section>}
        <section className="bg-white py-24 lg:py-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <h2 className="text-3xl font-black tracking-normal sm:text-5xl">
              과목 선택
            </h2>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {subjects.map((subject) => (
                <Link
                  key={subject.slug}
                  href={`/regions/${region.slug}/${district.slug}/${dongSlug}/${subject.slug}`}
                  className="rounded-[24px] bg-[#faf8ff] p-6 transition hover:-translate-y-1"
                >
                  <BookOpen className="h-6 w-6 text-[#2b105f]" />
                  <h3 className="mt-5 text-2xl font-black">{subject.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-black/55">
                    {dong} {subject.name} 1:1 맞춤과외
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
        <RegionalLearningFlow place={dong} />
        <RegionalTownFaq place={dong} />
        <RegionalConsultationGuides place={dong} regionPath={`${region.slug}/${district.slug}/${encodeURIComponent(dong)}`} prefill={{ region: `${region.name} ${district.name} ${dong}` }} />
        <RegionalTownEditorial place={dong} district={district.name} />
      </main>
      <SiteFooter />
    </>
  );
}
