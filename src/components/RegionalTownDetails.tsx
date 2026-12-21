import { renewalFaqs } from "@/data/renewalFaqs";

export function RegionalTownFaq({ place }: { place: string }) {
  return <section id="faq" className="bg-[#f7f4ff] px-5 py-16">
    <div className="mx-auto max-w-[960px]">
      <h2 className="text-center text-3xl font-black">{place} Q&A</h2>
      <details className="mt-4 rounded-2xl border border-violet-200 bg-white p-5">
        <summary className="cursor-pointer font-bold">{place}에서 방문수업이 가능한가요?</summary>
        <p className="mt-3 leading-7">수업받을 위치와 희망 요일을 알려주시면 방문 가능 여부를 확인합니다. 이동이나 시간 조율이 어려운 경우 화상수업도 상담할 수 있습니다.</p>
      </details>
      {renewalFaqs.map(([question, answer]) => <details key={question} className="mt-4 rounded-2xl border border-violet-200 bg-white p-5">
        <summary className="cursor-pointer font-bold">{question}</summary>
        <p className="mt-3 leading-7">{answer}</p>
      </details>)}
    </div>
  </section>;
}

export function RegionalTownEditorial({ place, district }: { place: string; district: string }) {
  return <section id="local-editorial" className="bg-white px-5 py-16">
    <div className="mx-auto max-w-[1180px] rounded-3xl border border-violet-200 bg-[#f7f4ff] p-7">
      <h2 className="text-2xl font-black">{place}과외를 알아볼 때</h2>
      <p className="mt-4 leading-8">{district} {place}에서 과외 일정을 정할 때는 먼저 하교 시간과 기존 일정 사이에 복습 시간을 확보할 수 있는지 살펴보세요. 초등학생은 풀이를 말로 설명하기, 중학생은 교과서와 학교 자료를 함께 읽고 서술형 근거를 쓰기, 고등학생은 내신과 모의고사 오답을 따로 정리하기부터 시작할 수 있습니다.</p>
      <p className="mt-4 leading-8">상담에는 최근 틀린 문제 두세 개와 실제 공부한 기록을 준비해 보세요. 문제를 이해하기 어려웠는지, 개념은 알지만 적용 순서가 헷갈렸는지, 시간이 부족했는지에 따라 수업 목표가 달라집니다. 체험수업에서는 학생이 막힌 지점을 직접 질문할 수 있는지, 설명을 듣고 비슷한 문제에 적용할 수 있는지 확인해 보세요. 수업을 시작하면 첫 주에는 확인할 목표를 한 가지로 좁히고, 복습한 내용과 남은 질문을 다음 수업에서 함께 점검하는 편이 좋습니다.</p>
    </div>
  </section>;
}
