import { getPriorityRegion, priorityRegionLinks } from "@/lib/priorityRegionSeo";
import { CompactTutoringInfo, PriorityRegionFaq, PriorityRegionGuide, RegionBreadcrumb } from "@/components/PriorityRegionContent";
import { RegionalLearningFlow } from "@/components/RegionalLearningFlow";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/Marketing";
import { getDistrict, getRegionBySlug, regions, slugifyKorean } from "@/lib/regions";
import { OpenConsultationButton } from "@/components/OpenConsultationButton";
import { RegionEducationGuide, educationRegionSlug } from "@/components/RegionEducationGuide";
import { sheetTutoringRows } from "@/lib/sheetTutoringData";
import { RegionalConsultationGuides } from "@/components/RegionalConsultationGuides";
import { renewalFaqs } from "@/data/renewalFaqs";

type DistrictPageProps = {
  params: Promise<{ slug: string; district: string }>;
};

export function generateStaticParams() {
  return regions.flatMap((region) =>
    region.districts.map((district) => ({
      slug: region.slug,
      district: district.slug,
    })),
  );
}

export async function generateMetadata({ params }: DistrictPageProps): Promise<Metadata> {
  const { slug, district: districtSlug } = await params;
  const region = getRegionBySlug(slug);
  const district = getDistrict(slug, districtSlug);
  if (!region || !district) return {};
  const image = `/preview/sheet-og?v=3&title=${encodeURIComponent(region.name + " " + district.name + " 과외")}`;
  const profile = getPriorityRegion(slug, district.slug);
  const title = profile?.title ?? `${region.name} ${district.name} 과외 | 동별 1:1 맞춤과외`;
  const description = profile?.description ?? `${region.name} ${district.name} 방문과외와 화상과외 상담을 동별로 확인하세요. 전과목, 국어, 수학, 영어, 과학, 사회, 한국사 과외를 제공합니다.`;
  return {
    title,
    description,
    alternates: { canonical: `/regions/${region.slug}/${district.slug}` },
    openGraph: { title, description, url: `/regions/${region.slug}/${district.slug}`, locale: "ko_KR", images: [{ url: image, width: 1200, height: 630, alt: `${district.name} 과외 · 학습 관리` }] },
    twitter: { card: "summary_large_image", images: [image] },
    ...(district.dongs.length === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function DistrictPage({ params }: DistrictPageProps) {
  const { slug, district: districtSlug } = await params;
  const region = getRegionBySlug(slug);
  const district = getDistrict(slug, districtSlug);
  if (!region || !district) notFound();
  const profile = getPriorityRegion(slug, district.slug);
  const regionPath = `${slug}/${district.slug}`;
  const areaName = slug === "incheon" && districtSlug === "seo" ? "서해구" : district.name;
  const townSet = new Set(district.dongs);
  const prefill = { region: `${region.name} ${areaName}` };
  const exampleTowns = district.dongs.slice(0, 4).join(" · ");
  const localPages = sheetTutoringRows.filter(row => {
    const parts = row[2].split(/\s+/);
    const districtParts = areaName.split(" ");
    return educationRegionSlug(row[2]) === slug && districtParts.every((part, index) => parts[index + 1] === part)
      || slug === "sejong" && educationRegionSlug(row[2]) === slug && townSet.has(parts.at(-1) ?? "");
  });

  return (
    <>
      <Header />
      <main className="studyhigh-home bg-white text-black">
        <section className="bg-[#f7f4ff] py-24 lg:py-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <RegionBreadcrumb trail={[{ label: "지역별 과외", href: "/regions" }, { label: region.name, href: `/regions/${slug}` }, { label: areaName, href: `/regions/${regionPath}` }]} profile={profile} description={profile?.description ?? `${areaName} 방문·화상 과외 상담`} />
            <h1 className="mt-8 text-5xl font-black tracking-normal sm:text-6xl">
              {profile ? profile.title.replace(" | ", " · ") : `${areaName.startsWith(region.name) ? areaName : `${region.name} ${areaName}`} 1:1 맞춤 과외`}
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-black/65">
              {profile?.intro ?? (exampleTowns
                ? `${exampleTowns} 등 ${areaName} 안에서 수업받을 지역을 골라보세요. 학교 진도와 하교 후 일정을 기준으로 필요한 과목과 방문·화상 수업 방식을 함께 살펴볼 수 있습니다.`
                : `${areaName}에서 과외를 알아보고 있다면 현재 학교 진도와 막히는 단원, 수업 가능한 요일을 알려주세요. 상담에서 학생에게 맞는 교과와 수업 방식을 안내합니다.`)}
            </p>
            <OpenConsultationButton prefill={prefill} className="mt-6 rounded-full bg-[#2b105f] px-6 py-3 font-bold text-white" />
          </div>
        </section>

        {profile ? <PriorityRegionGuide slug={slug} regionPath={regionPath} profile={profile} /> : <RegionEducationGuide slug={slug} regionName={region.name} headingName={areaName} districtName={district.name} focus={exampleTowns ? `${exampleTowns} 등에서 과외를 알아볼 때에는 학교 진도와 실제 하교 시간을 기준으로 학습 일정을 정해 보세요.` : undefined} />}
        {district.dongs.length > 0 && <section className="bg-white py-24 lg:py-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <h2 className="text-3xl font-black tracking-normal sm:text-5xl">
              {areaName} 전체 읍·면·동 선택
            </h2>
            <p className="mt-3 text-slate-800">행정 읍·면·동 및 학교 소재 지역 {district.dongs.length}곳</p>
            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {district.dongs.map((dong) => (
                <Link
                  key={dong}
                  href={`/regions/${region.slug}/${district.slug}/${slugifyKorean(dong)}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#ded0f1] bg-white p-3 font-bold text-[#2b105f] hover:bg-[#f4efff]"
                >
                  <span>{dong}</span><MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </section>}
        {localPages.length > 0 && <section className="px-5">
          <div className="mx-auto max-w-7xl">
            <h2>{areaName} 학년·과목별 과외</h2>
            <details className="mt-5 rounded-2xl border border-violet-200 bg-white p-5">
              <summary className="cursor-pointer font-bold">시트 기반 상세 안내 {localPages.length}개</summary>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{localPages.map(row =>
                <li key={row[0]}><Link className="font-bold text-[#5426a3] underline" href={row[0]} prefetch={false}>{row[6] || row[9]}</Link></li>
              )}</ul>
            </details>
          </div>
        </section>}
        {profile ? <PriorityRegionFaq profile={profile} /> : <><RegionalLearningFlow place={areaName} />
        <section id="faq" className="px-5">
          <div className="mx-auto max-w-[980px]">
            <h2 className="text-center">{areaName} Q&A</h2>
            <div className="mt-7 grid gap-3">
              <details open className="rounded-2xl border border-violet-200 bg-white p-5">
                <summary className="cursor-pointer font-bold">{areaName}에서 방문과외를 받을 수 있나요?</summary>
                <p className="mt-3 leading-7">상담에서 정확한 읍·면·동과 희망 요일을 알려주시면 방문 가능 여부를 확인합니다. 일정이 맞지 않으면 화상수업도 비교할 수 있습니다.</p>
              </details>
              {renewalFaqs.map(([question, answer]) => <details key={question} className="rounded-2xl border border-violet-200 bg-white p-5">
                <summary className="cursor-pointer font-bold">{question}</summary><p className="mt-3 leading-7">{answer}</p>
              </details>)}
            </div>
          </div>
        </section></>}
        {profile && <CompactTutoringInfo />}
        <RegionalConsultationGuides place={areaName} regionPath={`${region.slug}/${district.slug}`} prefill={prefill} examples={exampleTowns} compact={Boolean(profile)} />
        {!profile && <section id="district-editorial" className="px-5">
          <article className="mx-auto max-w-[980px] rounded-[24px] border border-violet-200 bg-[#faf8ff] p-7">
            <h2>{areaName}과외를 알아볼 때</h2>
            {exampleTowns && <p className="mt-5 leading-8">{exampleTowns} 등 {areaName}의 행정 읍·면·동 및 학교 소재 지역 {district.dongs.length}곳을 위에서 선택할 수 있습니다. 집과 학교가 다른 생활권에 있다면 하교 시간과 실제 귀가 시간을 먼저 적어 보세요.</p>}
            {localPages.length > 0 && <p className="mt-4 leading-8">이 지역의 학년·과목 상세 안내 {localPages.length}건 중에는 {localPages.slice(0, 3).map(row => row[6] || row[9]).join(", ")} 등이 있습니다. 현재 공부 중인 과목을 선택해 해당 안내의 오답 관리 방법과 상담 질문을 확인하세요.</p>}
            <p className="mt-4 leading-8">상담 전에 최근 시험지나 틀린 문제 두세 개, 학교에서 쓰는 교재를 준비하면 수업 방향을 구체적으로 정할 수 있습니다. 체험수업에서는 아이가 풀이를 자기 말로 설명해 보고, 수업이 없는 날 혼자 다시 풀 수 있는 분량까지 함께 정해 보세요.</p>
          </article>
        </section>}
      </main>
      <SiteFooter regionalLinks={profile ? priorityRegionLinks() : undefined} />
    </>
  );
}
