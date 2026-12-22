import { RegionalLearningFlow } from "@/components/RegionalLearningFlow";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { SiteFooter } from "@/components/Marketing";
import { OpenConsultationButton } from "@/components/OpenConsultationButton";
import { relatedSubjects } from "@/lib/relatedTutoringLinks";
import { RegionalConsultationGuides } from "@/components/RegionalConsultationGuides";
import { educationRegionSlug, RegionEducationGuide } from "@/components/RegionEducationGuide";
import { getRegionBySlug, getRegionDistrictDirectory } from "@/lib/regions";
import { sheetTutoringRows as rows } from "@/lib/sheetTutoringData";
import { getTutoringNarrative } from "@/lib/tutoringNarrative";

const byPath = new Map(rows.map(row => [row[0], row]));
const base = "/preview/sheet-regions";
const detail = (path: string) => base + "?path=" + encodeURIComponent(path);
const og = (title: string) => "/preview/sheet-og?v=3&title=" + encodeURIComponent(title);
type Props = { searchParams: Promise<{ path?: string; area?: string; subject?: string; type?: string }> };
const nonIndex = { index: false, follow: false };

function pageHeading(row: string[]) {
  const place = row[3] || row[2].trim().split(/\s+/).at(-1) || "";
  const grade = row[4].trim().replace(/^(초등|중등|고등)학교\s*/, "$1 ");
  return [place, grade.trim(), row[5] ? row[5] + "과외" : ""].filter(Boolean).join(" ") || row[6] || row[9];
}

export async function sheetPageMetadata({ searchParams }: Props, published = false, previewRows: string[][] = []): Promise<Metadata> {
  const { path } = await searchParams;
  const row = path ? previewRows.find(item => item[0] === path) ?? byPath.get(path) : undefined;
  const title = row ? pageHeading(row) + " | 내신·학습관리 1:1 맞춤 수업 | 스터디하이" : "지역·과목별 과외 시안";
  return { title: { absolute: title }, description: row?.[8], robots: published && row ? { index: true, follow: true } : nonIndex, ...(published && row ? { alternates: { canonical: row[0] } } : {}), ...(row ? {
    openGraph: { title, description: row[8], locale: "ko_KR", url: row[0], type: "website", images: [{ url: og(pageHeading(row)), width: 1200, height: 630, alt: title + " · 학습 관리" }] },
    twitter: { card: "summary_large_image", title, description: row[8], images: [og(pageHeading(row))] },
  } : {}) };
}

export async function SheetTutoringPages({ searchParams, published = false, previewRows = [] }: Props & { published?: boolean; previewRows?: string[][] }) {
  const { path, area, subject, type } = await searchParams;
  const row = path ? previewRows.find(item => item[0] === path) ?? byPath.get(path) : undefined;
  if (path && !row) notFound();
  const place = row ? row[2].trim().split(/\s+/).at(-1) || row[2] : "";
  const province = row ? getRegionBySlug(educationRegionSlug(row[2])) : undefined;
  const district = province && row ? getRegionDistrictDirectory(province.slug)
    .filter(item => row[2].includes(` ${item.name} `) && item.dongs.includes(place))
    .sort((a, b) => b.name.length - a.name.length)[0] : undefined;
  const regionPath = province && district ? `${province.slug}/${district.slug}/${encodeURIComponent(place)}` : undefined;
  const prefill = row ? { region: row[2], subject: row[5], grade: row[4].replace(/학교/g, "").replace(/^고([123])$/, "고등 $1학년") } : {};
  const gradeRoutePrefix = row?.[0].startsWith("/regions/") ? row[0].split("/").slice(0, -1).join("/") : undefined;
  const guides = [
    ["self-study", "자기주도학습", "수업이 없는 날에는 목표를 하나 정하고 끝낸 범위와 다음 질문을 기록해 보세요."],
    ["learning-care", "학습관리", "지난 과제를 확인하고 틀린 이유와 다시 풀 날짜를 정합니다."],
    ["study-method", "공부방법", "개념을 자기 말로 설명한 뒤 대표 문제를 풀고 풀이 근거를 확인합니다."],
    ["school-exams", "내신대비", "학교의 공지된 시험 범위와 교과서, 수업 자료를 먼저 모으세요. 학교마다 실제 범위는 다를 수 있습니다."],
    ["csat", "수능대비", "고등학생은 내신 복습과 수능 기출 시간을 나누고, 시간 부족과 개념 부족을 구분해 기록합니다."],
  ];
  const faq = row ? [[row[16], row[17]], [row[18], row[19]],
    ...guides.map(([, label, answer]) => [`${place} ${row[5]} ${label}, 무엇부터 시작할까요?`, answer]),
    ["방문과 화상 중 어떻게 고르나요?", "수업 장소와 시간, 화면 공유 환경을 확인하고 체험수업에서 아이가 편하게 질문할 수 있는 방식을 선택하세요."],
    ["상담할 때 무엇을 가져가나요?", "최근 시험지와 오답, 교재, 가능한 수업 요일을 알려주면 학습 방향을 구체화할 수 있습니다."],
    ["선생님과 잘 맞는지 어떻게 알 수 있나요?", "체험수업에서 학생이 자기 말로 풀이를 설명할 수 있는지, 막힐 때 부담 없이 질문할 수 있는지 살펴보세요."],
  ].filter(([question, answer]) => question && answer) : [];
  const localSubjects = new Map(row ? rows.filter(item => item[1] === row[1] && item[2] === row[2] && (row[1] !== "school" || item[3] === row[3]))
    .sort((a, b) => Number(a[4] === row[4]) - Number(b[4] === row[4]))
    .map(item => [item[5], item]) : []);
  const editorial = row ? [...new Set([row[10] || row[8], row[12], row[14], row[15]].filter(Boolean))] : [];
  const length = editorial.join(" ").length;
  if (row && length < 450) editorial.push(
    `${pageHeading(row)} 상담 전에는 최근에 자주 틀린 문제와 사용하는 교재를 준비하세요. 학생이 막힌 지점을 직접 설명하면 수업 방식과 비수업일 복습 계획을 함께 정하기 쉽습니다.`
  );
  if (row && editorial.join(" ").length < 500) {
    const narrative = getTutoringNarrative({ key: row[0], region: row[2], school: row[3], grade: row[4].startsWith("초") ? "초등" : row[4].startsWith("중") ? "중등" : "고등", subject: row[5], concern: `${row[5]}의 취약 단원과 학습 습관`, method: row[15] || "최근 과제와 오답을 확인하고 다음 복습 범위를 정합니다." });
    for (const paragraph of [narrative.schoolContext, narrative.habit, narrative.subject, narrative.selfStudy, narrative.parentCommunication, narrative.consultation]) {
      if (editorial.join(" ").length >= 500) break;
      editorial.push(paragraph);
    }
  }
  const service = row ? {
    "@context": "https://schema.org",
    "@type": "Service",
    name: pageHeading(row),
    description: row[8],
    serviceType: row[5] + " 1:1 과외",
    areaServed: { "@type": "Place", name: row[2] },
    provider: { "@type": "Organization", name: "스터디하이", url: "https://studyhigh.co.kr/" },
  } : undefined;
  const selectedType = type === "school" ? "school" : "region";
  const entries = [...rows, ...previewRows].filter(item => item[1] === selectedType);
  const areas = [...new Set(entries.map(item => item[2].split(" ")[0]))].sort();
  const available = entries.filter(item => !area || item[2].split(" ")[0] === area);
  const subjects = [...new Set(available.map(item => item[5]).filter(Boolean))].sort();
  const filtered = available.filter(item => !subject || item[5] === subject);
  return <>
    <Header />
    <main className="studyhigh-home text-[#241638]">
      {!published && <div className="bg-[#2b105f] px-4 py-2 text-center text-xs font-bold text-white">지역·과목별 페이지 미리보기</div>}
      {row ? <>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([service, { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } })) }]).replace(/</g, "\\u003c") }} />
        <section className="!bg-[#f4efff] px-5">
          <div className="mx-auto max-w-[1180px]">
            <Link href={published ? "/regions" : base + "?" + new URLSearchParams({ type: row[1], area: row[2].split(" ")[0], subject: row[5] })} className="font-bold text-[#5426a3]">{published ? "← 전체 지역 과외 안내" : "← 같은 지역·과목 목록"}</Link>
            {province && district && <nav className="mt-5 flex flex-wrap items-center gap-2 text-sm font-bold text-[#5426a3]" aria-label="지역별 과외 경로"><Link href={`/regions/${province.slug}`}>{province.name}과외</Link><span>›</span><Link href={`/regions/${province.slug}/${district.slug}`}>{district.name}과외</Link><span>›</span><Link href={`/regions/${regionPath}`}>{place}과외</Link></nav>}
            <p className="mt-8 font-bold text-[#6736c8]">{[row[2], row[3], row[4], row[5]].filter(Boolean).join(" · ")}</p>
            <h1 className="mt-4 text-4xl font-black sm:text-6xl">{pageHeading(row)}</h1>
            <p className="mt-5 max-w-3xl leading-8 text-[#403a48]">{row[10] || row[8]}</p>
            <OpenConsultationButton prefill={prefill} className="mt-7 rounded-full bg-[#2b105f] px-6 py-3 font-bold text-white" />
          </div>
        </section>
        {province && <RegionEducationGuide slug={province.slug} regionName={province.name} headingName={place} districtName={district?.name} schoolName={row[3]} focus={row[15]} local={row[4] ? { address: row[2], place, grade: row[4], subject: row[5] } : undefined} />}
        <section className="px-5">
          <div className="mx-auto grid gap-4 md:grid-cols-2">
            {[[row[11], row[12]], [row[13], row[14]]].filter(([title, body]) => title && body).map(([title, body]) =>
              <article key={title} className="rounded-2xl border border-violet-200 bg-white p-6"><h2 className="!text-2xl font-black">{title}</h2><p className="mt-4 leading-8">{body}</p></article>
            )}
          </div>
          {row[15] && <div className="mt-6 rounded-2xl bg-[#f4efff] p-6"><h2 className="!text-xl font-black">{row[5]} 공부법</h2><p className="mt-3 leading-7">{row[15]}</p></div>}
        </section>
        <RegionalLearningFlow place={place} />
        <section id="faq" className="px-5">
          <div className="mx-auto max-w-[860px]">
            <h2 className="text-center">{row[6]} Q&A</h2>
            {faq.map(([q, answer]) => <details key={q} className="mt-4 rounded-2xl border border-violet-200 bg-white p-5"><summary className="cursor-pointer font-bold">{q}</summary><p className="mt-3 leading-7">{answer}</p></details>)}
          </div>
        </section>
        <RegionalConsultationGuides place={place} consultationTopic={row[5]} prefill={prefill} links={[
          ...relatedSubjects.filter(([label]) => label !== row[5]).map(([label, fallback]) => {
            const item = localSubjects.get(label);
            const subjectSlug = fallback.split("/").pop();
            const sameGrade = gradeRoutePrefix && subjectSlug && !["ged", "coding"].includes(subjectSlug) ? `${gradeRoutePrefix}/${subjectSlug}` : undefined;
            return { label: label + "과외", href: sameGrade ?? (item ? published ? item[0] : detail(item[0]) : regionPath ? `/regional-subjects/${regionPath}/${subjectSlug}` : fallback) };
          }),
          ...guides.map(([id, label]) => ({ label, href: "#" + id })),
        ]} />
        <section id="local-editorial" className="px-5">
          <article className="mx-auto max-w-[860px] rounded-[24px] border border-[#e7dff4] bg-[#faf8ff] p-7 sm:p-10">
            <h2>{pageHeading(row)}를 알아볼 때</h2>
            {editorial.map(paragraph => <p key={paragraph} className="mt-5 break-keep leading-8 text-[#403a48]">{paragraph}</p>)}
            <div className="mt-6 grid gap-3">
              {guides.map(([id, label, answer]) => <div id={id} key={id} className="scroll-mt-24 rounded-xl bg-white p-4"><h3 className="font-bold">{place} {label}</h3><p className="mt-2 leading-7">{answer}</p></div>)}
            </div>
          </article>
        </section>
      </> : <section className="px-5">
        <div className="mx-auto">
          <h1 className="text-4xl font-black">지역·과목별 과외 시뮬레이션</h1>
          <p className="mt-4 leading-7">지역과 과목을 선택해 시트의 내용이 반영된 상세 페이지를 확인하세요.</p>
          <form action={base} className="my-6 flex flex-wrap items-end gap-3 rounded-2xl bg-[#f4efff] p-5">
            <label className="grid gap-2 font-bold">유형<select className="rounded-lg bg-white p-2" name="type" defaultValue={selectedType}><option value="region">지역별</option><option value="school">학교별</option></select></label>
            <label className="grid gap-2 font-bold">지역<select className="rounded-lg bg-white p-2" name="area" defaultValue={area || ""}><option value="">전체 지역</option>{areas.map(name => <option key={name}>{name}</option>)}</select></label>
            <label className="grid gap-2 font-bold">과목<select className="rounded-lg bg-white p-2" name="subject" defaultValue={subject || ""}><option value="">전체 과목</option>{subjects.map(name => <option key={name}>{name}</option>)}</select></label>
            <button className="rounded-full bg-[#2b105f] px-5 py-2 font-bold text-white">찾기</button>
            <Link href={base} className="p-2 font-bold text-[#5426a3]">초기화</Link>
          </form>
          <p className="mb-4 font-bold">{filtered.length}개 페이지</p>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(item => <li key={item[0]} className="rounded-xl border border-violet-200 bg-white p-4"><Link prefetch={false} href={detail(item[0])} className="block hover:text-[#5426a3]"><strong>{item[6] || item[9]}</strong><span className="mt-1 block text-sm">{item[2]} · {item[5]}</span></Link><a href={og(pageHeading(item))} className="mt-3 inline-block text-sm font-bold text-[#5426a3] underline">OG 이미지 보기</a></li>)}</ul>
        </div>
      </section>}
    </main>
    <SiteFooter />
  </>;
}
