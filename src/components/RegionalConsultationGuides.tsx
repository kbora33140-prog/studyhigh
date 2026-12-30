import Link from "next/link";
import { OpenConsultationButton, type ConsultationPrefill } from "@/components/OpenConsultationButton";
import { relatedSubjects } from "@/lib/relatedTutoringLinks";

type GuideLink = { label: string; href: string };

export function RegionalConsultationGuides({ place, prefill, examples, links, regionPath, consultationTopic, compact = false }: {
  place: string;
  prefill: ConsultationPrefill;
  examples?: string;
  links?: GuideLink[];
  regionPath?: string;
  consultationTopic?: string;
  compact?: boolean;
}) {
  const consultationName = consultationTopic ? `${place} ${consultationTopic}과외` : `${place}과외`;
  const quickLinks = links ?? [
    ...relatedSubjects.map(([label, href]) => ({
      label: label + "과외",
      href: regionPath && (!compact || href === "/subjects/math" && regionPath.includes("/")) ? `/regional-subjects/${regionPath}/${href.split("/").pop()}` : href,
    })),
    { label: "학습관리", href: "/#learning-management" },
    { label: "내신대비", href: "#region-study-plan" },
    { label: "자기주도학습", href: "/#study-room-guide" },
    { label: "수능대비", href: "/subjects/math#high" },
  ];
  return <>
        <section id="contact" className="!bg-[#f7f4fc] px-5 py-16">
          <div className="mx-auto grid max-w-[1180px] items-center gap-7 rounded-[28px] bg-[#2b105f] p-8 text-white sm:p-12 lg:grid-cols-[1fr_auto]">
            <div>
              <p className="mb-3 font-bold text-[#e0ceff]">{consultationName} 무료 상담</p>
              <h2 className="text-3xl font-black">우리 아이, 어디서 막히는지부터 확인하세요</h2>
              <p className="mt-4 max-w-2xl leading-7 text-[#efe6ff]">{examples || place} 등 희망 지역과 학년·과목을 알려주세요. 아이의 학습 고민을 듣고 방문·화상 수업과 선생님 선택 기준을 안내합니다.</p>
            </div>
            <OpenConsultationButton prefill={prefill} className="justify-self-start rounded-full bg-white px-7 py-4 font-black text-[#2b105f]">{consultationTopic ? consultationName : place} 무료 상담 신청 →</OpenConsultationButton>
          </div>
        </section>
        <section id="related-guides" className="!bg-white px-5" aria-labelledby="related-guides-title">
          <div className="mx-auto max-w-[1180px]">
            <h2 id="related-guides-title" className="font-black text-[#241638]">{consultationName}와 함께 보면 좋은 페이지</h2>
            <nav aria-label={`${place}과외 관련 안내`} className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                [`${place} 과목별 공부법`, "#regional-subject-guides", "국어부터 코딩까지"],
                [`${place} 학교별 안내`, "#region-schools", "교육 생활권과 초·중·고 학교"],
                compact ? ["전체 수업 후기", "/reviews", "학생과 학부모의 수업 후기"] : [`${place} 학습후기`, "#reviews", "학부모·학생 관점의 학습 시나리오"],
              ].map(([label, href, description]) => <Link key={href} href={href} className="rounded-2xl border border-[#ded0f1] bg-white p-4 hover:border-[#6736c8] focus-visible:outline-2 focus-visible:outline-[#6736c8]">
                <span className="font-black text-[#5426a3]">{label} →</span>
                <span className="mt-1 block text-sm leading-6 text-[#403a48]">{description}</span>
              </Link>)}
            </nav>
            <nav id="regional-subject-guides" aria-label={`${place} 과목별 상세 공부법`} className="mt-4 flex scroll-mt-24 flex-wrap gap-2">
              {quickLinks.map(({ label, href }) =>
                <Link key={label} href={href} prefetch={false} className="rounded-full border border-[#d9c9ef] bg-white px-4 py-2 text-sm font-bold text-[#5426a3]">{place} {label}</Link>
              )}
            </nav>
          </div>
        </section>
  </>;
}
