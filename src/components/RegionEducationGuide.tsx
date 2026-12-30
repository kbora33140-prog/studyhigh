import { getDistrictSchools, getTownSchools, getRepresentativeSchoolGroups } from "@/lib/districtSchools";
import { regionGuide } from "@/lib/regionGuide";
import { regionStudyPlans } from "@/lib/regionStudyPlans";
import type { LocatedSchool } from "@/lib/districtSchools";

const provinceNames: Record<string, string> = {
  서울특별시: "seoul", 경기도: "gyeonggi", 인천광역시: "incheon", 부산광역시: "busan",
  대구광역시: "daegu", 대전광역시: "daejeon", 광주광역시: "gwangju", 울산광역시: "ulsan",
  세종특별자치시: "sejong", 강원특별자치도: "gangwon", 강원도: "gangwon", 충청북도: "chungbuk",
  충청남도: "chungnam", 전북특별자치도: "jeonbuk", 전라북도: "jeonbuk", 전라남도: "jeonnam",
  경상북도: "gyeongbuk", 경상남도: "gyeongnam", 제주특별자치도: "jeju", 제주도: "jeju",
};

export function educationRegionSlug(address: string) {
  return provinceNames[address.trim().split(/\s+/)[0]];
}

export function RegionEducationGuide({ slug, regionName, headingName = regionName, schoolName, focus, local, districtName, townName, showStudyPlan = true }: {
  slug: string; regionName: string; headingName?: string; schoolName?: string; focus?: string; districtName?: string; townName?: string;
  local?: { address: string; place: string; grade: string; subject: string }; showStudyPlan?: boolean;
}) {
  const guide = regionGuide[slug];
  const studyPlan = districtName || townName ? [
    "현재 단원에서 아이가 스스로 설명하기 어려운 문제를 골라, 교과서 예제와 나란히 풀어 보세요.",
    "재학 학교의 이번 학기 시험 범위와 수행평가 안내를 확인하고, 제출물과 서술형 복습 계획을 따로 정하세요.",
    "학교 시험과 모의고사의 오답을 구분하고, 놓친 조건이나 시간 부족처럼 다시 확인할 이유를 기록하세요.",
  ] : regionStudyPlans[slug];
  const representativeGroups = getRepresentativeSchoolGroups(slug, guide?.areas.split("·") ?? [], districtName, local?.place ?? townName);
  const districtSchools = districtName ? (townName ? getTownSchools(slug, districtName, townName) : getDistrictSchools(slug, districtName)) : [];
  const gradeName = local?.grade.trim() ?? "";
  const level = gradeName.startsWith("고") ? "고등" : gradeName.startsWith("중") ? "중" : gradeName.startsWith("초") ? "초등" : gradeName.replace(/학교|\s.*/g, "");
  const schoolLevel = level === "고등" ? "high" : level === "중" ? "middle" : "elementary";
  const gradeGroup = representativeGroups.find(group => group.level === schoolLevel);
  const nearby: LocatedSchool[] = gradeGroup?.primary ?? [];
  const explicitSchool = schoolName && districtName ? getDistrictSchools(slug, districtName).find(school => school.name === schoolName) : undefined;
  const schools: LocatedSchool[] = schoolName && !nearby.some(school => school.name === schoolName)
    ? [{ name: schoolName, level: schoolLevel, town: explicitSchool?.town ?? "", district: explicitSchool ? districtName ?? "" : "" }, ...nearby].slice(0, 3)
    : nearby;
  const schoolLocation = (school: LocatedSchool, isLocal: boolean) => {
    const address = [school.district, school.town].filter(Boolean).join(" ");
    if (!address) return "학교 소재지 확인 필요";
    const distance = school.distanceMeters !== undefined ? ` · 중심에서 약 ${(school.distanceMeters / 1000).toFixed(1)}km` : "";
    return `${isLocal ? "" : "인근 · "}${address}${distance}`;
  };
  const localTitle = local ? [regionName, local.place, local.grade.replace(/학교/g, "").trim(), local.subject].filter(Boolean).join(" ") : "";
  const localPlans = local?.subject === "수학" ? [
    ["내신 범위는 어떻게 정리하나요?", "이번 학기 공지에서 교과서와 학교 프린트 범위를 확인하세요. 단원마다 개념을 설명한 뒤 대표 유형과 조건이 바뀐 문제를 차례로 풀어보세요."],
    ["수행평가는 어떻게 연습하나요?", "안내문에서 요구하는 산출물과 채점 기준을 먼저 확인하세요. 서술형은 식만 쓰지 말고 식을 세운 이유와 결론을 함께 적는 연습이 좋습니다."],
    ["오답 복습은 어떻게 이어가나요?", "오답을 개념 부족, 조건 누락, 계산 실수로 나눠 보세요. 수업이 없는 날 다시 풀고, 설명이 막힌 문제를 다음 수업에서 질문하세요."],
  ] : [
    ["학교 시험은 어디서 시작하나요?", `학교가 공지한 ${local?.subject ?? ""} 시험 범위와 사용하는 교재부터 확인하세요. 평가 범위에서 아직 설명하기 어려운 단원을 먼저 정리합니다.`],
    ["수행평가 준비는 어떻게 하나요?", "제출물 종류, 마감일과 채점 기준을 확인한 뒤 초안과 검토 날짜를 따로 정해 보세요."],
    ["수업이 없는 날에는 무엇을 하나요?", "수업에서 막혔던 내용을 짧게 복습한 뒤, 다시 확인할 질문을 한 가지 기록하세요."],
  ];
  return <>
        {guide && <section id="region-schools" aria-labelledby="region-schools-title" className="!bg-[#f7f4fc] scroll-mt-24 border-b border-[#e7dff4] px-5 py-16">
          <div className="mx-auto max-w-7xl">
            <h2 id="region-schools-title" className="text-3xl font-black">{local ? `${local.place} 교육 생활권과 ${level}학교 안내` : districtName ? `${[regionName, districtName, townName].filter(Boolean).join(" ")} 교육 생활권과 학교` : `${regionName} 교육 생활권과 학교`}</h2>
            <p className="mt-4 text-lg font-bold text-[#422376]">{local?.address ?? townName ?? (districtName ? [...new Set(districtSchools.map(school => school.town).filter(Boolean))].slice(0, 12).join(" · ") || districtName : guide.areas)}</p>
            <p className="mt-3 max-w-3xl leading-7 text-slate-800">{districtName ? `${[regionName, districtName, local?.place ?? townName].filter(Boolean).join(" ")} 교육 생활권의 학교를 확인하고, 통학 일정과 학교별 평가계획에 맞춰 공부 계획을 세워보세요.` : guide.description}</p>
            {local ? <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {schools.map((school, i) => <article key={school.name} className="rounded-2xl border border-[#e7dff4] bg-white p-5">
                <h3 className="font-black">{school.name}</h3>
                <p className="mt-1 text-sm font-bold text-[#6736c8]">{schoolLocation(school, gradeGroup?.inTown(school) ?? false)}</p>
                <p className="mt-3 text-sm leading-7">{[
                  `이번 학기 ${local.subject} 지필평가 범위와 교과서·학교 프린트를 확인하고 단원별 오답을 먼저 정리하세요.`,
                  `${local.subject} 수행평가 안내가 나오면 제출 형식과 채점 기준을 확인하고, 기준에 맞춰 풀이 또는 답안을 써보세요.`,
                  `시험 일정과 ${local.subject} 과제 마감일을 함께 기록하고, 최근 오답에서 다시 풀 문제를 골라 복습하세요.`,
                ][i]}</p>
              </article>)}
              {schools.length === 0 && <p className="text-sm leading-7">이 생활권에서 해당 학년의 학교를 확인하지 못했습니다. 학교명과 최신 교과별 평가계획은 학교알리미에서 확인할 수 있습니다.</p>}
            </div> : <div className="mt-7 grid gap-3 md:grid-cols-3">
              {representativeGroups.map(group => <article key={group.level} className="rounded-2xl border border-[#ddd1f2] bg-white p-5 sm:p-6">
                <h3 className="border-b border-[#e7dff4] pb-3 text-lg font-black text-[#5426a3]">{townName ? `${townName} 및 인근 ${group.label}` : `대표 ${group.label}`}</h3>
                {group.primary.length ? <ul className="mt-1 divide-y divide-[#e7dff4]">
                  {group.primary.map(school => <li key={`${school.name}-${school.district}`} className="py-3">
                    <p className="break-keep font-bold text-[#241638]">{school.name}</p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">{schoolLocation(school, group.inTown(school))}</p>
                  </li>)}
                </ul> : <p className="mt-4 text-sm text-slate-800">해당 학교급의 학교 정보를 확인하지 못했습니다.</p>}
                {districtName && group.local.length > group.primary.filter(group.inTown).length && <details className="mt-3 border-t border-[#e7dff4] pt-3">
                  <summary className="cursor-pointer text-sm font-bold text-[#5426a3]">{townName ? townName : districtName} {group.label} 전체 {group.local.length}곳 보기</summary>
                  <ul className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">{group.local.map(school => <li key={`${school.name}-${school.district}`} className="text-sm leading-6"><span className="font-bold">{school.name}</span><span className="ml-2 text-slate-700">{school.town}</span></li>)}</ul>
                </details>}
              </article>)}
            </div>}
            <p className="mt-4 text-sm leading-6 text-slate-700">학교 예시는 교육부 나이스 학교기본정보와 시트의 학교명을 참고했습니다. {(local || townName) && "인근 학교는 같은 시·군·구의 실제 학교 좌표로 확인했으며, 거리는 읍면동 중심 기준 직선거리입니다."}  실제 시험 범위와 수행평가 기준은 <a className="font-bold underline" href="https://www.schoolinfo.go.kr/ei/ss/pneiss_a05_s1.do">학교알리미</a> 또는 학교의 해당 학기 공지를 확인하세요.</p>
          </div>
        </section>}
        {studyPlan && showStudyPlan && <section className="!bg-white px-5 py-16" aria-labelledby="region-study-plan">
          <div className="mx-auto max-w-7xl">
            <h2 id="region-study-plan" className="text-3xl font-black">{local ? `${localTitle} 공부법` : `${headingName} 초·중·고 공부법`}</h2>
            {focus && <p className="mt-4 max-w-3xl leading-7 text-slate-800">{focus}</p>}
            <div className="mt-7 grid gap-4 md:grid-cols-3">
              {local ? localPlans.map(([question, answer]) => <article key={question} className="rounded-2xl border border-[#e7dff4] bg-white p-6">
                <h3 className="text-lg font-black text-[#422376]">{question}</h3>
                <p className="mt-3 break-keep leading-7 text-slate-800">{answer}</p>
              </article>) : studyPlan.map((answer, i) => <article key={answer} className="rounded-2xl border border-[#e7dff4] bg-white p-6">
                <h3 className="text-lg font-black text-[#422376]">{["초등학생은 어떤 습관부터 만들까요?", "중학생은 내신을 어떻게 준비할까요?", "고등학생은 취약점을 어떻게 찾을까요?"][i]}</h3>
                <p className="mt-3 break-keep leading-7 text-slate-800">{answer}</p>
              </article>)}
            </div>
          </div>
        </section>}
  </>;
}
