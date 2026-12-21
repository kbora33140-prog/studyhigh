import type { DistrictSchool } from "@/lib/districtSchools";

export function districtMathEditorial(place: string, towns: string[], schools: DistrictSchool[]) {
  const examples = towns.slice(0, 4).join("·");
  const schoolGroups = ["elementary", "middle", "high"].map(level =>
    schools.filter(school => school.level === level));
  const localSchools = schoolGroups.map(group => group[0]?.name).filter(Boolean).join("·");
  const coverage = schoolGroups.map((group, index) => `${["초등학교", "중학교", "고등학교"][index]} ${group.length}곳`).join(", ");
  return [
    `${place} 수학과외를 알아볼 때는 학생이 실제로 공부하는 학교와 학년, 최근 오답을 먼저 살펴보는 것이 좋습니다. ${examples ? examples + " 등 생활권마다 통학과 방과 후 일정이 다르므로" : "학교와 가정의 일정을 고려해"} 수업 시간과 복습 시간을 함께 계획해 보세요. ${localSchools ? localSchools + " 등 지역 학교 안내(" + coverage + ")를 참고해 학교에서 사용하는 교재와 평가 일정을 확인할 수 있습니다." : "학교에서 공지한 교재와 평가 일정을 확인해 학습 범위를 정하세요."}`,
    `초등학생은 연산의 원리를 이해하고 문장제의 조건을 설명하는 연습부터 시작합니다. 중학생은 ${place} 학교의 교과서와 프린트를 기준으로 개념, 유형, 서술형 순서로 복습하세요. 고등학생은 내신과 모의고사의 오답을 구분하고, 조건 해석과 풀이 과정에서 막힌 지점을 기록하면 심화 문제에도 접근할 수 있습니다.`,
    `수학은 수업을 듣는 시간만큼 혼자 다시 풀어보는 과정이 중요합니다. 방문수업과 화상수업 모두 학생의 질문 방식과 이해 속도에 맞춰 수업하고, 비수업일에는 과제와 오답 복습을 관리합니다. ${place} 수학과외 상담을 신청할 때는 최근 시험지와 틀린 문제, 희망 수업 요일을 준비해 주세요. 체험수업에서 설명이 이해되는지 확인하고 다음 주에 실천할 목표를 구체적으로 정할 수 있습니다.`,
  ];
}