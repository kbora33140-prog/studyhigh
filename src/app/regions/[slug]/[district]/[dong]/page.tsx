import { RegionalDetailLinks } from "@/components/RegionalDetailLinks";
import { sheetDetailLinks } from "@/lib/regionalDetailLinks";
import { getPriorityRegion, priorityRegionLinks } from "@/lib/priorityRegionSeo";
import { CompactTutoringInfo, PriorityRegionFaq, PriorityRegionGuide, RegionBreadcrumb } from "@/components/PriorityRegionContent";
import { RegionalTownFaq, RegionalTownEditorial } from "@/components/RegionalTownDetails";
import { RegionalLearningFlow } from "@/components/RegionalLearningFlow";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen } from "lucide-react";
import { OpenConsultationButton } from "@/components/OpenConsultationButton";
import { searchRegions } from "@/lib/searchRegions";
import { gradeOptions, searchableGradeRoutes } from "@/lib/gradeLevels";
import approvedSheetPaths from "../../../../../../data/manifests/sheet-published-paths.json";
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

  const profile = getPriorityRegion(slug, district.slug, dong);
  const title = profile?.title ?? `${region.name} ${district.name} ${dong} 과외 | 과목별 1:1 맞춤과외`;
  const description = profile?.description ?? `${region.name} ${district.name} ${dong}의 학교와 학습 생활권을 확인하고, 학생의 학년과 과목에 맞는 방문·화상수업을 상담하세요.`;
  const canonical = `/regions/${region.slug}/${district.slug}/${encodeURIComponent(dong)}`;
  const image = `/preview/sheet-og?v=3&title=${encodeURIComponent(dong + " 과외")}`;
  return { title, description, alternates: { canonical }, openGraph: { title, description, url: canonical, locale: "ko_KR", images: [{ url: image, width: 1200, height: 630, alt: `${dong} 과외 · 학습 관리` }] }, twitter: { card: "summary_large_image", images: [image] } };
}

export default async function DongPage({ params }: DongPageProps) {
  const { slug, district: districtSlug, dong: dongSlug } = await params;
  const region = getRegionBySlug(slug);
  const district = getDistrict(slug, districtSlug);
  const dong = findDong(slug, districtSlug, dongSlug);
  if (!region || !district || !dong) notFound();
  const profile = getPriorityRegion(slug, district.slug, dong);
  const regionPath = `${slug}/${district.slug}/${encodeURIComponent(dong)}`;
  const localPages = sheetTutoringRows.filter(row =>
    educationRegionSlug(row[2]) === slug && row[2].trim().split(/\s+/).at(-1) === dong
    && row[2].includes(" " + district.name + " "));
  const legalDistrict = searchRegions.find(item => item.slug === slug)?.districts.find(item => item.name === district.name && item.dongs.includes(dong));
  const gradeBase = legalDistrict ? `/regions/${slug}/${legalDistrict.slug}/${dong}/` : undefined;
  const gradePages = gradeBase ? approvedSheetPaths.filter(path => path.startsWith(gradeBase) && path.split("/").length === 7) : [];

  const detailLinks = [...sheetDetailLinks(localPages), ...gradePages.flatMap(path => {
    const gradeSlug = path.split("/").at(-2);
    const subjectSlug = path.split("/").at(-1);
    const grade = gradeOptions.find(option => option.value === gradeSlug)?.label ?? searchableGradeRoutes.find(route => route.slug === gradeSlug)?.name;
    const subject = subjects.find(item => item.slug === subjectSlug)?.name;
    return grade && subject ? [{ href: encodeURI(path), town: dong, grade, subject }] : [];
  })];

  return (
    <>
      <Header />
      <main className="studyhigh-home bg-white text-black">
        <section className="bg-[#f7f4ff] py-24 lg:py-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <RegionBreadcrumb trail={[{ label: "지역별 과외", href: "/regions" }, { label: region.name, href: `/regions/${slug}` }, { label: district.name, href: `/regions/${slug}/${district.slug}` }, { label: dong, href: `/regions/${regionPath}` }]} profile={profile} description={profile?.description ?? `${dong} 방문·화상 과외 상담`} />
            <h1 className="mt-8 text-5xl font-black tracking-normal sm:text-6xl">
              {profile ? profile.title.replace(" | ", " · ") : `${region.name} ${district.name} ${dong} 과외`}
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-black/65">{profile ? profile.intro : <>
              {dong}에서 과외를 알아볼 때는 최근 학교 과제와 틀린 문제부터 살펴보세요.
              {localPages.length > 0
                ? ` 아래에서 ${dong}의 학년·과목별 수업 안내 ${localPages.length}건을 확인하고, 학생에게 필요한 공부법을 찾아보세요.`
                : ` 아래 과목별 공부법에서 지금 막히는 유형을 확인하고, ${dong}에서 가능한 수업 일정을 상담할 수 있습니다.`}
            </>}</p>
            <OpenConsultationButton prefill={{ region: `${region.name} ${district.name} ${dong}` }} className="mt-7 rounded-full bg-[#2b105f] px-6 py-3 font-bold text-white" />
          </div>
        </section>

        {profile ? <PriorityRegionGuide slug={slug} regionPath={regionPath} profile={profile} /> : <RegionEducationGuide slug={slug} regionName={region.name} headingName={dong} districtName={district.name} townName={dong} />}
        <RegionalDetailLinks title={`${dong} 학년·과목별 과외 안내`} links={detailLinks} />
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
        {profile ? <PriorityRegionFaq profile={profile} /> : <><RegionalLearningFlow place={dong} /><RegionalTownFaq place={dong} /></>}
        {profile && <CompactTutoringInfo />}
        <RegionalConsultationGuides compact={Boolean(profile)} place={dong} regionPath={`${region.slug}/${district.slug}/${encodeURIComponent(dong)}`} prefill={{ region: `${region.name} ${district.name} ${dong}` }} />
        {!profile && <RegionalTownEditorial place={dong} district={district.name} />}
      </main>
      <SiteFooter regionalLinks={profile ? priorityRegionLinks() : undefined} />
    </>
  );
}
