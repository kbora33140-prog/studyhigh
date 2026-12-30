import Link from "next/link";
import { priorityRegionLinks } from "@/lib/priorityRegionSeo";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Search } from "lucide-react";
import { MotionSection } from "@/components/MotionSection";
import { RegionLessonSearchForm } from "@/components/RegionLessonSearchForm";
import { RegionLessonSearchResults } from "@/components/RegionLessonSearchResults";
import StudyhighRenewalPreview from "@/components/StudyhighRenewalPreview";
import { regions } from "@/lib/regions";
import { searchRegions } from "@/lib/searchRegions";

export const metadata: Metadata = {
  title: "지역별 수업 | 시군구·학교·학년·과목별 1:1 맞춤 과외",
  description:
    "스터디하이 지역별 수업 검색. 시·군·구, 동·면·읍, 학년, 학교, 희망 과목, 요청사항 기준으로 방문과외와 화상과외를 찾고 1:1 맞춤수업 상담을 신청하세요.",
  alternates: {
    canonical: "/regions",
  },
  openGraph: {
    title: "스터디하이 지역별 수업",
    description:
      "전국 지역별 방문과외와 화상과외를 시군구, 동면읍, 학교, 학년, 희망 과목, 요청사항 기준으로 찾는 1:1 맞춤수업 페이지입니다.",
    url: "/regions",
    type: "website",
    images: [{ url: "/preview/sheet-og?v=3&title=전국%20지역별%201%3A1%20맞춤%20과외", width: 1200, height: 630, alt: "전국 지역별 1:1 맞춤 과외 · 학습 관리" }],
  },
};

export default function RegionsPage() {
  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "스터디하이 지역별 수업",
    itemListElement: regions.map((region, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: `${region.name} 지역별 수업`,
      url: `https://studyhigh.co.kr/regions/${region.slug}`,
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "홈",
        item: "https://studyhigh.co.kr",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "지역별 수업",
        item: "https://studyhigh.co.kr/regions",
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <StudyhighRenewalPreview preview={false} regionalSearch={
        <MotionSection className="mx-auto max-w-7xl px-5 pb-20 pt-16 sm:pt-20 lg:px-8 lg:pb-28">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
            <div className="max-w-3xl">
              <p className="text-xs font-black uppercase tracking-[0.32em] text-[#6736C8]">
                REGIONAL CLASS SEARCH
              </p>
              <h2 className="mt-6 text-4xl font-black leading-[1.12] tracking-normal text-black sm:text-5xl lg:text-[3.55rem]">
                지역별 수업을
                <br />
                <span className="whitespace-nowrap">원하는 조건에 맞게</span>
                <br />
                찾으세요.
              </h2>
              <p className="mt-7 text-lg font-medium leading-8 text-black/68">
                <span className="block">
                  방문과외와 화상과외를
                </span>
                <span className="block">
                  지역, 학교, 학년, 과목에 맞춰 연결합니다.
                </span>
              </p>
              <p className="mt-5 text-base leading-7 text-black/58">
                <span className="block">
                  내신대비, 검정고시, 학습관리까지
                </span>
                <span className="block">
                  1:1로 상담합니다.
                </span>
              </p>
            </div>

            <section
              aria-labelledby="search-heading"
              className="rounded-[2rem] bg-[#f6f1ff] p-4 shadow-[0_24px_70px_rgba(37,18,84,0.12)] sm:p-6"
            >
              <div className="rounded-[1.55rem] bg-white p-5 sm:p-7">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#6736C8] text-white">
                    <Search className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 id="search-heading" className="text-xl font-black text-black">
                      지역별 수업 검색
                    </h2>
                    <p className="mt-1 text-sm font-medium text-black/55">
                      시·도, 시·군·구와 희망 과목을 선택해 수업을 검색하세요.
                    </p>
                  </div>
                </div>

                <RegionLessonSearchForm regions={searchRegions} />
                <Suspense fallback={null}>
                  <RegionLessonSearchResults regions={searchRegions} />
                </Suspense>
              </div>
            </section>
          </div>
          <nav aria-label="주요 지역 과외 안내" className="mt-10 flex flex-wrap gap-2">
            {priorityRegionLinks().map(({ href, label }) => <Link key={href} href={href} className="rounded-full border border-violet-200 bg-white px-4 py-2 font-bold text-[#5426a3]">{label}</Link>)}
          </nav>
          <details className="mt-5 rounded-2xl border border-violet-200 bg-white p-5">
            <summary className="cursor-pointer font-bold text-[#5426a3]">전국 시·도 페이지 보기</summary>
            <nav aria-label="전국 시·도" className="mt-4 flex flex-wrap gap-2">
              {regions.map(region => <Link key={region.slug} href={`/regions/${region.slug}`} className="rounded-full px-3 py-2 font-bold text-[#5426a3] hover:bg-violet-50">{region.name}</Link>)}
            </nav>
          </details>
        </MotionSection>
      } />
    </>
  );
}
