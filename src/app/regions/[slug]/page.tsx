import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/Marketing";
import { getRegionBySlug, regions } from "@/lib/regions";
import { regionGuide } from "@/lib/regionGuide";
import { regionEditorial } from "@/lib/regionEditorial";
import { RegionEducationGuide } from "@/components/RegionEducationGuide";
import { relatedSubjects } from "@/lib/relatedTutoringLinks";
import { StudyhighHomeSection } from "@/components/StudyhighHomeSection";
import { RegionalLearningScenarios } from "@/components/RegionalLearningScenarios";
import { StudyhighClassMethods } from "@/components/StudyhighRenewalPreview";
import { renewalFaqs } from "@/data/renewalFaqs";
import { getAdditionalAreas, regionAreaUnit, sejongNeighborhoods } from "@/lib/regionDirectory";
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
  const title = `${region.name} 1:1 과외 | 방문·화상 수업`;
  const description = guide
    ? `${region.name} 과외 상담 안내. ${guide.areas} 등 주요 생활권, 학교 예시, 방문·화상 수업 선택 기준을 확인하세요.`
    : `${region.name} 방문·화상 과외 상담 안내.`;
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
  const unit = regionAreaUnit(slug);
  const areaLinks = slug === "sejong"
    ? sejongNeighborhoods.map(name => ({ name, href: `/regions/sejong/sejong/${slugifyKorean(name)}`, dongs: [] as string[] }))
    : [...region.districts, ...getAdditionalAreas(slug)].filter(area => area.name.endsWith(unit)).map(area => ({
        name: slug === "incheon" && area.slug === "seo" ? "서해구" : area.name,
        href: `/regions/${slug}/${area.slug}`, dongs: area.dongs,
      }));

  return (
    <>
      <Header />
      <main className="studyhigh-home bg-white text-black">
        <section className="bg-[#f7f4ff] py-24 lg:py-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <Link href="/regions" className="text-sm font-black text-[#2b105f]">
              지역별 과외 전체 보기
            </Link>
            <h1 className="mt-8 text-5xl font-black tracking-normal sm:text-6xl">
              {region.name} 1:1 맞춤 과외
            </h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-black/65">
              {region.examples} 등 {region.name} 주요 지역에서 방문과외 상담을
              진행합니다. 화상과외는 전국 어디서나 가능하며, 구와 동을 선택하면
              지역별 과목 페이지로 이동할 수 있습니다.
            </p>
            <OpenConsultationButton prefill={{ region: region.name }} className="mt-7 rounded-full bg-[#2b105f] px-6 py-3 font-bold text-white" />
          </div>
        </section>

        <RegionEducationGuide slug={slug} regionName={region.name} />
        <section className="bg-white py-24 lg:py-32">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <h2 className="text-3xl font-black tracking-normal sm:text-5xl">
              {region.name} 전체 {unit} 선택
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

        <StudyhighHomeSection name="why" regionName={region.name} />
        <StudyhighHomeSection name="change" regionName={region.name} />
        <StudyhighHomeSection name="matching" regionName={region.name} />
        <StudyhighHomeSection name="weekly" regionName={region.name} />
        <StudyhighClassMethods regionName={region.name} />
        <RegionalLearningScenarios regionName={region.name} />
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
        </section>
        <section id="contact" className="px-5 py-16">
          <div className="mx-auto grid max-w-[1180px] items-center gap-7 rounded-[28px] bg-[#2b105f] p-8 text-white sm:p-12 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="mb-3 font-bold text-[#e0ceff]">{region.name}과외 무료 상담</p>
              <h2 className="text-3xl font-black">우리 아이, 어디서 막히는지부터 확인하세요</h2>
              <p className="mt-4 max-w-2xl leading-7 text-[#efe6ff]">{guide?.areas ?? region.examples} 등 희망 지역과 학년·과목을 알려주세요. 아이의 학습 고민을 듣고 방문·화상 수업과 선생님 선택 기준을 안내합니다.</p>
            </div>
            <OpenConsultationButton prefill={{ region: region.name }} className="justify-self-start rounded-full bg-white px-7 py-4 font-black text-[#2b105f]">{region.name} 무료 상담 신청 →</OpenConsultationButton>
          </div>
        </section>
        <section id="related-guides" className="px-5" aria-labelledby="related-guides-title">
          <div className="mx-auto max-w-[860px]">
            <h2 id="related-guides-title" className="font-black text-[#241638]">{region.name}과외와 함께 보면 좋은 페이지</h2>
            <nav aria-label={`${region.name}과외 관련 안내`} className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                [`${region.name} 과목별 공부법`, "#regional-subject-guides", "국어부터 코딩까지"],
                [`${region.name} 학교별 안내`, "#region-schools", "교육 생활권과 초·중·고 학교"],
                [`${region.name} 학습후기`, "#reviews", "학부모·학생 관점의 학습 시나리오"],
              ].map(([label, href, description]) => <Link key={href} href={href} className="rounded-2xl border border-[#ded0f1] bg-white p-4 hover:border-[#6736c8] focus-visible:outline-2 focus-visible:outline-[#6736c8]">
                <span className="font-black text-[#5426a3]">{label} →</span>
                <span className="mt-1 block text-sm leading-6 text-[#403a48]">{description}</span>
              </Link>)}
            </nav>
            <nav id="regional-subject-guides" aria-label={`${region.name} 과목별 상세 공부법`} className="mt-4 flex scroll-mt-24 flex-wrap gap-2">
              {relatedSubjects.map(([label, href]) =>
                <Link key={label} href={href} className="rounded-full border border-[#d9c9ef] bg-white px-4 py-2 text-sm font-bold text-[#5426a3]">{region.name} {label}과외</Link>
              )}
              {[["학습관리", "/#learning-management"], ["내신대비", "#region-study-plan"], ["자기주도학습", "/#study-room-guide"], ["수능대비", "/subjects/math#high"]].map(([label, href]) =>
                <Link key={label} href={href} className="rounded-full border border-[#d9c9ef] bg-white px-4 py-2 text-sm font-bold text-[#5426a3]">{region.name} {label}</Link>
              )}
            </nav>
          </div>
        </section>
        {regionEditorial[slug] && <section className="bg-white px-5 py-16" aria-labelledby="region-editorial-title">
          <div className="mx-auto max-w-[860px] rounded-[24px] border border-[#e7dff4] bg-[#faf8ff] p-7 sm:p-10">
            <h2 id="region-editorial-title" className="text-2xl font-black text-[#241638] sm:text-3xl">{region.name}과외를 알아볼 때</h2>
            {regionEditorial[slug].split("|").map(paragraph => <p key={paragraph} className="mt-5 break-keep leading-8 text-[#403a48]">{paragraph}</p>)}
          </div>
        </section>}
      </main>
      <SiteFooter />
    </>
  );
}
