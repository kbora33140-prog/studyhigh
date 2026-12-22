import { sheetTutoringRows } from "@/lib/sheetTutoringData";
import { RegionEducationGuide, educationRegionSlug } from "@/components/RegionEducationGuide";
import { RegionalLearningFlow } from "@/components/RegionalLearningFlow";
import { renewalFaqs } from "@/data/renewalFaqs";
import { RegionalConsultationGuides } from "@/components/RegionalConsultationGuides";
import { getDistrictSchools, getTownSchools } from "@/lib/districtSchools";
import { districtMathEditorial, townMathEditorial } from "@/lib/districtMathEditorial";
import { MapPin } from "lucide-react";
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
  return { region, district, dong, name, place, regionPath, subject, summary, fullRegion: [region.name, district?.name, dong].filter(Boolean).join(" ") };
}

function mathFaq(place: string) {
  return [
    [`${place} 수학과외는 초등·중등·고등 학생 모두 가능한가요?`, "학생의 학년, 현재 수학 이해도와 희망 목표를 확인한 뒤 연산·개념, 중학교 내신, 고등학교 내신·수능 대비 방향을 상담합니다."],
    [`${place} 수학 내신과 수행평가는 어떻게 준비하나요?`, "학교에서 공개한 시험 범위와 수행평가 채점 기준을 확인하고, 교과서의 기본 문제부터 변형 문제와 서술형 답안까지 단계적으로 연습합니다."],
    ["수학 심화 문제를 자꾸 틀리면 어떻게 하나요?", "오답을 개념 부족, 발상, 조건 해석, 계산 실수로 구분하고, 설명을 들은 뒤 유사 문제를 혼자 다시 풀면서 취약 단원을 확인합니다."],
    ["수학 수업이 없는 날에도 학습관리가 가능한가요?", "과제, 오답, 복습 계획을 확인하고 학생 일정에 맞춰 온라인 독서실을 활용할 수 있습니다. 구체적인 관리 범위는 상담에서 안내합니다."],
    ...renewalFaqs,
  ];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { region, district, dong, place, name, regionPath, subject, summary } = resolve((await params).path);
  const canonical = `/regional-subjects/${regionPath}/${subject}`;
  if (subject === "math" && district) {
    const area = [region.name, district.name, dong].filter(Boolean).join(" ");
    const title = `${area} 수학과외 | 초중고 내신·수능 1:1 맞춤 수업`;
    const towns = dong ?? district.dongs.slice(0, 3).join("·");
    const description = `${area} 수학과외. ${towns ? towns + " 등 " : ""}지역별 초·중·고 학교 안내, 수학 내신·수능 공부법, 오답 관리와 비수업일 학습관리, 방문·화상 1:1 수업 무료 상담.`;
    const image = `/preview/sheet-og?v=3&title=${encodeURIComponent(area + " 수학과외")}`;
    return {
      title, description, alternates: { canonical },
      robots: { index: true, follow: true },
      openGraph: { title, description, url: canonical, locale: "ko_KR", type: "website", images: [{ url: image, width: 1200, height: 630, alt: `${place} 수학과외 · 학습 관리` }] },
      twitter: { card: "summary_large_image", title, description, images: [image] },
    };
  }
  return {
    title: `${place} ${name}과외`,
    description: `${place} ${name}과외 안내. ${summary}`,
    alternates: { canonical },
    robots: { index: false, follow: true },
  };
}
export default async function RegionalSubjectPage({ params }: Props) {
  const { region, district, dong, name, place, regionPath, subject, summary, fullRegion } = resolve((await params).path);
  const districtMath = subject === "math" && district;
  const prefill = { region: fullRegion, subject: name };
  const faqs = districtMath ? mathFaq(place) : [];
  const canonicalUrl = `https://studyhigh.co.kr/regional-subjects/${regionPath}/${subject}`;
  const structuredData = districtMath ? [
    { "@context": "https://schema.org", "@type": "Service", name: `${fullRegion} 수학과외`, serviceType: "초중고 1:1 수학과외", url: canonicalUrl, provider: { "@type": "EducationalOrganization", name: "스터디하이", url: "https://studyhigh.co.kr" }, areaServed: { "@type": "AdministrativeArea", name: fullRegion }, description: `${fullRegion} 초중고 수학 내신·수능 대비와 학습관리, 방문·화상수업 상담` },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "지역별 과외", item: "https://studyhigh.co.kr/regions" },
      { "@type": "ListItem", position: 2, name: region.name, item: `https://studyhigh.co.kr/regions/${region.slug}` },
      { "@type": "ListItem", position: 3, name: place, item: `https://studyhigh.co.kr/regions/${regionPath}` },
      { "@type": "ListItem", position: 4, name: `${place} 수학과외`, item: canonicalUrl },
    ] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) },
  ] : [];
  const localMathPages = districtMath && !dong ? sheetTutoringRows.filter(row => {
    if (row[5] !== "수학" || educationRegionSlug(row[2]) !== region.slug) return false;
    const parts = row[2].trim().split(/\s+/);
    return region.slug === "sejong" ? district.dongs.includes(parts.at(-1) ?? "") :
      district.name.split(" ").every((part, index) => parts[index + 1] === part);
  }) : [];
  const sections = subjectPrograms[subject]?.sections ?? [
    { id: "diagnosis", title: "기출문제로 현재 수준 확인", description: "응시 과정에 맞는 기출을 풀어 과목별로 개념 부족과 시간 부족을 나눠 확인합니다.", points: ["응시 과정 확인", "과목별 기출 풀이", "우선 복습 범위 정리"] },
    { id: "practice", title: "약점 복습과 실전 연습", description: "틀린 유형을 다시 푼 다음 시간에 맞춰 모의 문제를 풀어 봅니다.", points: ["취약 단원 복습", "오답 재풀이", "시간을 재고 연습"] },
  ];

  return <>
    {districtMath && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\u003c") }} />}
    <Header />
    <main className={districtMath ? "studyhigh-home bg-white text-black" : undefined}>
      <section className={districtMath ? "bg-[#f7f4ff] py-24 lg:py-32" : "bg-[#f4effc] px-5 py-16"}>
        <div className={districtMath ? "mx-auto max-w-7xl px-5 lg:px-8" : "mx-auto max-w-[1180px]"}>
          <Link href={`/regions/${regionPath}`} className="font-bold text-[#5426a3]">← {place} 과외</Link>
          <h1 className="mt-4 text-4xl font-black text-[#241638] sm:text-6xl">{place} {name}과외</h1>
          <p className="mt-5 max-w-3xl leading-8 text-[#342743]">{fullRegion}에서 {name} 수업을 알아보는 학생을 위한 안내입니다. {summary}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <OpenConsultationButton prefill={prefill} className="rounded-full bg-[#6736c8] px-6 py-3 font-bold text-white">{districtMath ? `${place} 수학과외 무료 상담 신청` : "무료 상담 신청"}</OpenConsultationButton>
            {districtMath && <Link href="#math-study-plan" className="rounded-full border border-[#d9c9ef] bg-white px-6 py-3 font-bold text-[#5426a3]">학년별 수학 공부법 보기 →</Link>}
          </div>
        </div>
      </section>
      {districtMath && <RegionEducationGuide slug={region.slug} regionName={region.name} headingName={place} districtName={district.name} townName={dong} showStudyPlan={!dong} focus={`${place} 수학 내신과 수능 준비는 학교 평가 범위와 학생의 오답 유형을 확인하는 것부터 시작합니다.`} />}
      <section id={districtMath ? "math-study-plan" : undefined} className="mx-auto max-w-[1180px] px-5 py-16">
        <h2 className="text-3xl font-black text-[#241638]">{place} {name} 공부법</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {sections.map(({ id, title, description, points }) => (
            <article key={id} id={id} className="rounded-2xl border border-[#ded0f1] p-5">
              <h3 className="text-lg font-bold text-[#5426a3]">{title}</h3>
              <p className="mt-2 leading-7">{description}</p>
              <ul className="mt-3 list-disc space-y-1 pl-5">{points?.map((point) => <li key={point}>{point}</li>)}</ul>
            </article>
          ))}
        </div>
        {!districtMath && <><h2 className="mt-12 text-2xl font-black text-[#241638]">함께 보면 좋은 {place} 과목</h2>
        <nav className="mt-4 flex flex-wrap gap-2" aria-label={`${place} 다른 과목`}>
          {relatedSubjects.filter(([label]) => label !== name).map(([label, href]) => (
            <Link key={label} prefetch={false} href={`/regional-subjects/${regionPath}/${href.split("/").pop()}`} className="rounded-full border border-[#d9c9ef] px-4 py-2 font-bold text-[#5426a3]">{place} {label}과외</Link>
          ))}
        </nav></>}
      </section>
      {districtMath && <>
        {!dong ? <section className="bg-white px-5 py-16">
          <div className="mx-auto max-w-7xl">
            <h2 className="text-3xl font-black sm:text-5xl">{place} 읍·면·동 수학과외</h2>
            <p className="mt-3 text-slate-800">행정 읍·면·동 및 학교 소재 지역 {district.dongs.length}곳</p>
            <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {district.dongs.map(town => <Link key={town} prefetch={false} href={`/regional-subjects/${regionPath}/${encodeURIComponent(town)}/math`} className="flex items-center justify-between rounded-xl border border-[#ded0f1] p-3 font-bold text-[#2b105f] hover:bg-[#f4efff]"><span>{town}</span><MapPin className="size-4 shrink-0" aria-hidden="true" /></Link>)}
            </div>
          </div>
        </section> : <section className="bg-white px-5 py-12"><div className="mx-auto max-w-7xl"><h2 className="text-2xl font-black">{place} 주변 수학과외 찾기</h2><Link href={`/regional-subjects/${region.slug}/${district.slug}/math`} className="mt-4 inline-block rounded-full border border-[#d9c9ef] px-5 py-3 font-bold text-[#5426a3]">{district.name} 전체 수학과외 →</Link></div></section>}
        {localMathPages.length > 0 && <section className="px-5 py-12">
          <div className="mx-auto max-w-7xl">
            <h2>{place} 학교·학년별 수학과외</h2>
            <details className="mt-5 rounded-2xl border border-violet-200 bg-white p-5">
              <summary className="cursor-pointer font-bold">수학과외 상세 안내 {localMathPages.length}개</summary>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{localMathPages.map(row =>
                <li key={row[0]}><Link className="font-bold text-[#5426a3] underline" href={row[0]} prefetch={false}>{row[6] || row[9]}</Link></li>)}</ul>
            </details>
          </div>
        </section>}
        <RegionalLearningFlow place={`${place} 수학`} />
        <section id="faq" className="bg-[#f7f4ff] px-5 py-16">
          <div className="mx-auto max-w-[980px]">
            <h2 className="text-center text-3xl font-black">{place} 수학과외 자주 묻는 질문</h2>
            {faqs.map(([question, answer], index) => <details key={question} open={index === 0} className="mt-4 rounded-2xl border border-violet-200 bg-white p-5">
              <summary className="cursor-pointer font-bold">{question}</summary><p className="mt-3 leading-7">{answer}</p>
            </details>)}
          </div>
        </section>
        <RegionalConsultationGuides place={place} consultationTopic="수학" prefill={prefill} examples={dong ?? district.dongs.slice(0, 4).join(" · ")} links={[
          ...relatedSubjects.filter(([label]) => label !== name).map(([label, href]) => ({ label: label + "과외", href: `/regional-subjects/${regionPath}/${href.split("/").pop()}` })),
          { label: "학습관리", href: "#learning-management" },
          { label: "내신대비", href: "#math-study-plan" },
          { label: "자기주도학습", href: "#study-room-guide" },
          { label: "수능대비", href: "#high" },
        ]} />
        <section id="district-math-editorial" className="px-5 py-16">
          <article className="mx-auto max-w-[980px] rounded-[24px] border border-violet-200 bg-[#faf8ff] p-7">
            <h2>{place} 수학과외를 알아볼 때</h2>
            {(dong ? townMathEditorial(fullRegion, dong, getTownSchools(region.slug, district.name, dong), district.name) : districtMathEditorial(place, district.dongs, getDistrictSchools(region.slug, district.name))).map(paragraph => <p key={paragraph} className="mt-5 leading-8">{paragraph}</p>)}
            <OpenConsultationButton prefill={prefill} className="mt-6 rounded-full bg-[#2b105f] px-6 py-3 font-bold text-white">{place} 수학과외 상담 신청 →</OpenConsultationButton>
          </article>
        </section>
      </>}
    </main>
    <SiteFooter />
  </>;
}
