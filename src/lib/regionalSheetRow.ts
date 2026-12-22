import { getSearchableGradeRoute } from "@/lib/gradeLevels";
import { getLocalSeoArticle } from "@/lib/localSeoArticles";
import { getDistrict, getRegionBySlug, normalizeKoreanSlug, subjects } from "@/lib/regions";
import { searchRegions } from "@/lib/searchRegions";
import { subjectPrograms } from "@/lib/subjectPrograms";
import { getDistrictSchools, getTownSchools } from "@/lib/districtSchools";
import { approvedGradePreviewRows } from "@/data/approvedRegionalSample";

const provinceNames: Record<string, string> = {
  seoul: "서울특별시", gyeonggi: "경기도", incheon: "인천광역시", busan: "부산광역시", daegu: "대구광역시", daejeon: "대전광역시", gwangju: "광주광역시", ulsan: "울산광역시", sejong: "세종특별자치시", gangwon: "강원특별자치도", chungbuk: "충청북도", chungnam: "충청남도", jeonbuk: "전북특별자치도", jeonnam: "전라남도", gyeongbuk: "경상북도", gyeongnam: "경상남도", jeju: "제주특별자치도",
};

export type RegionalSheetParams = { slug: string; district: string; dong: string; grade?: string; subject: string };

export function regionalSheetRow(params: RegionalSheetParams): string[] | undefined {
  const { slug, district: districtSlug, subject: subjectSlug } = params;
  const region = getRegionBySlug(slug);
  const legalDistrict = searchRegions.find(item => item.slug === slug)?.districts.find(item => item.slug === districtSlug);
  const district = legalDistrict ?? getDistrict(slug, districtSlug);
  const dong = normalizeKoreanSlug(params.dong);
  const grade = params.grade ? getSearchableGradeRoute(params.grade) : undefined;
  const subject = subjects.find(item => item.slug === subjectSlug);
  if (!region || !district || !district.dongs.includes(dong) || !subject || (params.grade && !grade)) return;

  const path = `/regions/${slug}/${districtSlug}/${encodeURIComponent(dong)}/${grade ? grade.slug + "/" : ""}${subjectSlug}`;
  const approved = approvedGradePreviewRows.find(row => row[0] === path);
  if (approved) return approved;
  const address = `${provinceNames[slug]} ${district.name} ${dong}`;
  const name = [dong, grade?.name, subject.name + "과외"].filter(Boolean).join(" ");
  const group = grade?.slug.startsWith("high") ? "high" : grade?.slug ?? "middle";
  const plan = subjectPrograms[subjectSlug]?.sections.find(item => item.id === group);
  const method = plan?.description ?? "과목별 최근 시험과 과제를 확인하여 취약 단원과 복습 우선순위를 정합니다.";
  const points = plan?.points?.join("·") ?? "개념 이해·문제 풀이·복습 계획";
  const article = grade ? getLocalSeoArticle({ regionSlug: slug, districtSlug, dong, gradeSlug: grade.slug, subjectSlug }) : undefined;
  const schoolLevel = grade ? group : undefined;
  const localSchools = [...getTownSchools(slug, district.name, dong), ...getDistrictSchools(slug, district.name)]
    .filter(school => !schoolLevel || school.level === schoolLevel)
    .filter((school, index, all) => all.findIndex(item => school.name === item.name) === index).slice(0, 3);
  const schoolText = localSchools.length ? `${localSchools.map(school => school.name).join("·")} 등 ${district.name} 학교 생활권에서는 실제 재학 학교의 교과별 평가계획과 통학 시간을 함께 확인하세요.` : `${district.name} ${dong} 학생의 실제 재학 학교, 교재, 시험 일정과 가능한 자습 시간을 확인하세요.`;
  const lead = article?.lead ?? `${name}는 학생의 현재 수준과 학교 진도를 살피고, ${points}에서 부족한 부분을 확인해 1:1 수업 방향을 정합니다. ${method}`;
  const first = `${article?.sections[0]?.body ?? `${schoolText} ${method}`} ${article?.sections[1]?.body ?? `최근 시험지와 교재를 준비하고, ${subject.name} 과제 중 설명이 막힌 부분과 혼자 해결한 부분을 나눠 봅니다.`}`;
  const second = `${article?.sections.slice(2).map(item => item.body).join(" ") ?? `수업 시간에는 ${points}를 직접 설명하고 적용하는 연습을 합니다. 수업이 없는 날에는 오늘 마칠 과제와 다시 볼 오답을 정하고, 학생 일정에 맞춰 온라인 독서실을 활용할 수 있습니다.`} ${schoolText}`;
  const practice = `${method} ${points} 중 어려운 부분을 기록하고 다음 수업 전에 혼자 다시 시도해 보세요.`;
  return [path, "region", address, "", grade?.name ?? "", subject.name, name, `${name} | 내신·학습관리 1:1 맞춤 수업 | 스터디하이`, article?.metaDescription ?? `${address} ${grade?.name ?? "초중고"} ${subject.name} 1:1 과외. ${points}, 학교별 학습 계획과 비수업일 학습관리 상담.`, name, lead,
    article?.sections[0]?.heading ?? `${name}, 무엇부터 확인할까요?`, first,
    article?.sections[2]?.heading ?? `${name} 공부 계획과 학습관리`, second, practice,
    article?.faq[0]?.question ?? `${name}에서는 무엇을 먼저 공부하나요?`, article?.faq[0]?.answer ?? method,
    article?.faq[1]?.question ?? `${name}의 내신과 수행평가는 어떻게 준비하나요?`, article?.faq[1]?.answer ?? `${schoolText} 시험 범위의 핵심 개념과 실제 답안을 점검합니다.`,
  ];
}
