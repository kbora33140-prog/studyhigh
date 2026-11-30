"use client";

import { useRef } from "react";

const scenarios = [
  ["초등 · 수학", "문장제에서 숫자만 보고 식을 써요.", "구해야 할 것에 밑줄을 긋고, 조건을 그림으로 옮겨요."],
  ["초등 · 국어", "글을 읽고 나면 중심 내용을 말하기 어려워요.", "문단마다 중요한 문장 하나를 골라 자기 말로 바꿔요."],
  ["초등 · 영어", "단어는 아는데 문장으로 만나면 읽기가 막혀요.", "익숙한 단어를 짧은 문장에 넣어 소리 내어 읽어요."],
  ["중등 · 수학", "해설을 보면 알겠는데 혼자 다시 풀면 막혀요.", "처음 막힌 풀이 줄에 표시하고 조건을 바꾼 문제를 풀어요."],
  ["중등 · 영어", "긴 문장에서 해석을 어디서 끊어야 할지 몰라요.", "주어와 동사를 찾은 뒤 의미 단위로 나눠 읽어요."],
  ["중등 · 과학", "실험 결과는 외웠는데 그래프가 바뀌면 틀려요.", "실험에서 바뀐 조건과 고정한 조건부터 구분해요."],
  ["중등 · 사회", "표에서 큰 숫자만 보고 답을 골라요.", "제목과 단위를 확인하고 비교 기준을 먼저 적어요."],
  ["고등 · 국어", "긴 지문을 읽고도 선택지 근거를 못 찾아요.", "문단의 역할을 표시하고 선택지의 근거를 지문에서 찾아요."],
  ["고등 · 수학", "심화 문제에서 비슷한 실수를 반복해요.", "오답을 발상, 조건 해석, 계산으로 나눠 필요한 유형을 다시 풀어요."],
  ["중·고등 · 학습관리", "하루 계획이 밀리면 남은 공부도 미루게 돼요.", "오늘 마칠 과제를 하나 정하고 남은 분량은 다음 날에 나눠요."],
];

export function RegionalLearningScenarios({ regionName }: { regionName: string }) {
  const track = useRef<HTMLUListElement>(null);
  const order = [0, 4, 7, 2, 5, 8, 1, 6, 9, 3];
  const parentCases = new Set([0, 2, 5, 6, 9]);
  function move(direction: number) {
    const list = track.current;
    const card = list?.firstElementChild;
    if (!list || !card) return;
    list.scrollBy({
      left: direction * (card.getBoundingClientRect().width + 16),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }

  return <section id="reviews" className="sh-reviews !bg-white" aria-labelledby="regional-review-title">
    <div className="sh-early-wrap">
      <header className="sh-centered-intro">
        <p className="sh-early-eyebrow">LEARNING REVIEWS</p>
        <h2 id="regional-review-title">{regionName}과외, 수업 후 달라진 점</h2>
        <p className="sh-centered-lead">학부모와 학생의 관점으로 구성한 학습 시나리오 10건</p>
      </header>
      <div className="sh-review-head">
        <h3>{regionName} 학습 고민과 수업 방향</h3>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => move(-1)} aria-label="이전 카드">←</button>
          <button type="button" onClick={() => move(1)} aria-label="다음 카드">→</button>
        </div>
      </div>
      <ul ref={track} className="sh-review-track" tabIndex={0} aria-label={`${regionName} 학습 카드 10건`}>
        {order.map(index => {
          const [title, before, after] = scenarios[index];
          const [grade, subject] = title.split(" · ");
          const parent = parentCases.has(index);
          return <li key={title}>
            <h4>{regionName} · {grade} · {parent ? "학부모" : "학생"} · {subject}</h4>
            <p><b>Before · 수업 전</b><br />{parent ? "아이의 고민이에요. " : ""}{before}</p>
            <p><b>After · 수업 후</b><br />{parent ? "이렇게 연습하도록 도와줘요. " : ""}{after}</p>
          </li>;
        })}
      </ul>
    </div>
  </section>;
}
