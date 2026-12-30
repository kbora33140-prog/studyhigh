import { getPriorityRegion, priorityRegionLinks } from "@/lib/priorityRegionSeo";
import { CompactTutoringInfo, PriorityRegionFaq, PriorityRegionGuide, RegionBreadcrumb } from "@/components/PriorityRegionContent";
import { RegionalLearningFlow } from "@/components/RegionalLearningFlow";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/Marketing";
import { getRegionBySlug, getRegionDistrictDirectory, regions } from "@/lib/regions";
import { regionGuide } from "@/lib/regionGuide";
import { regionEditorial } from "@/lib/regionEditorial";
import { RegionEducationGuide } from "@/components/RegionEducationGuide";
import { RegionalConsultationGuides } from "@/components/RegionalConsultationGuides";
import { renewalFaqs } from "@/data/renewalFaqs";
import { slugifyKorean } from "@/lib/regions";
import { OpenConsultationButton } from "@/components/OpenConsultationButton";

type RegionPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return regions.map((region) => ({ slug: region.slug }));
}

export async function generateMetadata({ params }: RegionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const region = getRegionBySlug(slug);
  if (!region) return {};
  const guide = regionGuide[slug];
  const profile = getPriorityRegion(slug);
  const title = profile?.title ?? `${region.name} 1:1 과외 | 방문·화상 수업`;
  const description = profile?.description ?? (guide
    ? `${region.name} 과외 상담 안내. ${guide.areas} 등 주요 생활권, 학교 예시, 방문·화상 수업 선택 기준을 확인하세요.`
    : `${region.name} 방문·화상 과외 상담 안내.`);
  const image = { url: `/region-og/${slug}`, width: 1200, height: 630, alt: `${region.name} 1:1 맞춤 과외` };

  return {
    title,
    description,
    alternates: { canonical: `/regions/${region.slug}` },
    openGraph: { title, description, locale: "ko_KR", url: `/regions/${slug}`, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export default async function RegionDetailPage({ params }: RegionPageProps) {
  const { slug } = await params;
  const region = getRegionBySlug(slug);
  if (!region) notFound();
  const guide = regionGuide[slug];
  const profile = getPriorityRegion(slug);
  const areaLinks = slug === "sejong"
    ? (getRegionDistrictDirectory(slug)[0]?.dongs ?? []).map(name => ({ name, href: `/regions/sejong/sejong/${slugifyKorean(name)}`, dongs: [] as string[] }))
    : getRegionDistrictDirectory(slug).map(area => ({
        name: area.name,
        href: `/regions/${slug}/${area.slug}`, dongs: area.dongs,
      }));

  return (
    <>
      <Header />
      <main className="studyhigh-home bg-white text-black">
        <section className="bg-[#f7f4ff] py-24 lg:py-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <RegionBreadcrumb trail={[{ label: "지역별 과외", href: "/regions" }, { label: region.name, href: `/regions/${slug}` }]} profile={profile} description={profile?.description ?? `${region.name} 방문·화상 과외 상담`} />
            <h1 className="mt-8 text-5xl font-black tracking-normal sm:text-6xl">
              {profile ? profile.title.replace(" | ", " · ") : `${region.name} 1:1 맞춤 과외`}
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-black/65">
              {profile?.intro ?? `${guide?.areas ?? region.examples} 등 ${region.name}의 교육 생활권을 살펴보세요. 아래 지역 목록에서 가까운 곳을 고르면 학교 안내와 과목별 공부법을 확인할 수 있습니다.`}
            </p>
            <OpenConsultationButton prefill={{ region: region.name }} className="mt-7 rounded-full bg-[#2b105f] px-6 py-3 font-bold text-white" />
          </div>
        </section>

        {profile ? <PriorityRegionGuide slug={slug} regionPath={slug} profile={profile} /> : <RegionEducationGuide slug={slug} regionName={region.name} />}
        <section className="bg-white py-24 lg:py-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <h2 className="text-3xl font-black tracking-normal sm:text-5xl">
              {region.name} 전체 {slug === "sejong" ? "읍·면·동" : "시·군·구"} 선택
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {areaLinks.map((district) => (
                <Link
                  key={district.href}
                  href={district.href}
                  className="flex min-h-12 items-center justify-between gap-2 rounded-xl border border-[#ded0f1] bg-white px-3 py-2 font-bold text-[#2b105f] transition hover:border-[#6736c8] hover:bg-[#f4efff] focus-visible:outline-2 focus-visible:outline-[#6736c8]"
                >
                  <span>{district.name}</span>
                  <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {profile ? <PriorityRegionFaq profile={profile} /> : <><RegionalLearningFlow place={region.name} />
        <section id="faq" className="bg-[#f7f4ff] px-5 py-16">
          <div className="mx-auto max-w-[980px]">
            <h2 className="text-center text-3xl font-black">{region.name} Q&A</h2>
            <div className="mt-8 grid gap-3">
              <details className="rounded-2xl border border-[#dcccf6] bg-white p-5" open>
                <summary className="cursor-pointer font-bold">{region.name}과외 방문 수업은 어떻게 확인하나요?</summary>
                <p className="mt-3 leading-7 text-slate-800">{guide?.areas ?? region.examples} 등 희망 지역과 과목, 가능한 요일을 상담에서 알려주세요. 선생님의 방문 가능 여부와 화상수업 선택지를 안내합니다.</p>
              </details>
              {renewalFaqs.map(([question, answer]) => <details key={question} className="rounded-2xl border border-[#dcccf6] bg-white p-5">
                <summary className="cursor-pointer font-bold">{question}</summary><p className="mt-3 leading-7 text-slate-800">{answer}</p>
              </details>)}
            </div>
          </div>
        </section></>}
        {profile && <CompactTutoringInfo />}
        <RegionalConsultationGuides place={region.name} regionPath={region.slug} prefill={{ region: region.name }} examples={guide?.areas ?? region.examples} compact={Boolean(profile)} />
        {!profile && regionEditorial[slug] && <section className="bg-white px-5 py-16" aria-labelledby="region-editorial-title">
          <div className="mx-auto max-w-[860px] rounded-[24px] border border-[#e7dff4] bg-[#faf8ff] p-7 sm:p-10">
            <h2 id="region-editorial-title" className="text-2xl font-black text-[#241638] sm:text-3xl">{region.name}과외를 알아볼 때</h2>
            {regionEditorial[slug].split("|").map(paragraph => <p key={paragraph} className="mt-5 break-keep leading-8 text-[#403a48]">{paragraph}</p>)}
          </div>
        </section>}
      </main>
      <SiteFooter regionalLinks={profile ? priorityRegionLinks() : undefined} />
    </>
  );
}
