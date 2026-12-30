import Link from "next/link";
import { getDistrictSchools } from "@/lib/districtSchools";
import { getPriorityRegion, getRegionSeoLabel, regionSeoHref } from "@/lib/priorityRegionSeo";
import { relatedSubjects } from "@/lib/relatedTutoringLinks";

type Profile = NonNullable<ReturnType<typeof getPriorityRegion>>;
type Crumb = { label: string; href: string };

export function RegionBreadcrumb({ trail, profile, description }: { trail: Crumb[]; profile?: Profile; description: string }) {
  const origin = "https://studyhigh.co.kr";
  const current = trail[trail.length - 1];
  const schemas = [
    { "@type": "BreadcrumbList", itemListElement: trail.map(({ label, href }, index) => ({
      "@type": "ListItem", position: index + 1, name: label, item: new URL(href, origin).href,
    })) },
    { "@type": "Service", name: `${current.label} 과외 상담`, serviceType: "교과 과외 상담", description,
      url: new URL(current.href, origin).href, provider: { "@type": "EducationalOrganization", name: "스터디하이", url: origin },
      areaServed: { "@type": "Place", name: trail.slice(1).map(({ label }) => label).join(" ") },
    },
    ...(profile ? [{ "@type": "FAQPage", mainEntity: profile.faqs.map(([question, answer]) => ({
      "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer },
    })) }] : []),
  ];
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": schemas }).replace(/</g, "\\u003c") }} />
    <nav aria-label="현재 위치"><ol className="flex flex-wrap items-center gap-2 text-sm font-bold text-[#5426a3]">
      {trail.map(({ label, href }, index) => <li key={href} className="flex items-center gap-2">
        {index > 0 && <span aria-hidden="true">/</span>}
        {index === trail.length - 1 ? <span aria-current="page">{label}</span> : <Link href={href}>{label}</Link>}
      </li>)}
    </ol></nav>
  </>;
}

export function PriorityRegionGuide({ slug, regionPath, profile }: { slug: string; regionPath: string; profile: Profile }) {
  return <>
    <section id="region-study-plan" className="scroll-mt-24 bg-white px-5 py-12 sm:py-16" aria-labelledby="local-areas">
      <div className="mx-auto max-w-7xl">
        <h2 id="local-areas" className="text-3xl font-black">{profile.label} 생활권에서 수업을 잡는 법</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {profile.areas.map(([heading, text]) => <article key={heading} className="rounded-2xl border border-violet-200 bg-white p-5">
            <h3 className="text-xl font-black text-[#412278]">{heading}</h3>
            <p className="mt-3 leading-7 text-slate-800">{text}</p>
          </article>)}
        </div>
        <h3 className="mt-7 text-xl font-black text-[#412278]">방문·화상 수업 비교</h3>
        <p className="mt-2 max-w-3xl leading-7 text-slate-800">{profile.format}</p>
      </div>
    </section>
    <section id="region-schools" className="scroll-mt-24 bg-[#f7f4fc] px-5 py-12 sm:py-16" aria-labelledby="local-schools">
      <div className="mx-auto max-w-7xl">
        <h2 id="local-schools" className="text-3xl font-black">{profile.label} 생활권 학교와 학습 준비</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {profile.schools.map(([district, name, preparation]) => {
            const school = getDistrictSchools(slug, district).find(item => item.name === name);
            if (!school) return null;
            return <article key={name} className="rounded-2xl border border-violet-200 bg-white p-5">
              <p className="text-sm font-bold text-[#5426a3]">{district} · {school.town}</p>
              <h3 className="mt-2 text-xl font-black">{school.name}</h3>
              <p className="mt-3 leading-7 text-slate-800">{preparation}</p>
            </article>;
          })}
        </div>
        <p className="mt-5 text-sm leading-6 text-slate-700">학교 소재지는 기존 나이스 학교 기본정보를 사용했습니다. 시험 범위와 수행평가 기준은 해당 학기 학교 공지와 <a href="https://www.schoolinfo.go.kr/" className="font-bold underline">학교알리미</a>에서 확인하세요.</p>
        <nav aria-label="지역과 과목별 과외 안내" className="mt-6 flex flex-wrap gap-2">
          {profile.subjects.map(subject => {
            const entry = relatedSubjects.find(([, href]) => href.endsWith(`/${subject}`));
            if (!entry) return null;
            const href = subject === "math" && regionPath.includes("/") ? `/regional-subjects/${regionPath}/math` : entry[1];
            return <Link key={subject} href={href} className="rounded-full border border-violet-200 bg-white px-4 py-2 font-bold text-[#5426a3]">{href !== entry[1] ? profile.label + " " : ""}{entry[0]} 공부법</Link>;
          })}
          {profile.nearby.map(key => <Link key={key} href={regionSeoHref(key)} className="rounded-full border border-violet-200 bg-white px-4 py-2 font-bold text-[#5426a3]">{getRegionSeoLabel(key)} 지역 안내</Link>)}
        </nav>
      </div>
    </section>
  </>;
}

export function PriorityRegionFaq({ profile }: { profile: Profile }) {
  return <section id="faq" className="scroll-mt-24 bg-white px-5 py-12" aria-labelledby="local-faq">
    <div className="mx-auto max-w-4xl">
      <h2 id="local-faq" className="text-3xl font-black">{profile.label} 과외 상담에서 자주 묻는 질문</h2>
      <div className="mt-6 grid gap-3">{profile.faqs.map(([question, answer], index) =>
        <details key={question} open={index === 0} className="rounded-2xl border border-violet-200 bg-white p-5">
          <summary className="cursor-pointer font-bold text-[#412278]">{question}</summary>
          <p className="mt-3 leading-7 text-slate-800">{answer}</p>
        </details>
      )}</div>
    </div>
  </section>;
}

export function CompactTutoringInfo() {
  return <aside className="bg-white px-5 py-8">
    <details className="mx-auto max-w-4xl rounded-2xl border border-violet-200 p-5">
      <summary className="cursor-pointer font-bold text-[#412278]">스터디하이 수업과 학습관리 더 보기</summary>
      <nav aria-label="수업 공통 안내" className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold text-[#5426a3]">
        <Link href="/about">수업 방식</Link>
        <Link href="/learning-management">학습관리</Link>
        <Link href="/reviews">전체 수업 후기</Link>
        <Link href="/faq">서비스 공통 질문</Link>
      </nav>
    </details>
  </aside>;
}
