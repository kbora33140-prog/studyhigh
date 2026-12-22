import { NextResponse } from "next/server";

const fields = [
  "이름", "연락처", "지역", "학교명", "학년", "희망 과목",
  "수업 방식", "요청 수업", "상담 내용", "유입페이지",
];
const required = ["이름", "연락처", "지역", "학년", "희망 과목"];

export async function POST(request: Request) {
  const endpoint = process.env.GOOGLE_SCRIPT_URL || process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL;
  if (!endpoint) return NextResponse.json({ ok: false }, { status: 503 });
  try {
    const input = new URLSearchParams(await request.text());
    if (input.get("website") || input.get("개인정보 수집 이용 동의") !== "동의" ||
      !required.every(field => input.get(field)?.trim())) {
      return NextResponse.json({ ok: false }, { status: 400 });
    }
    const body = new URLSearchParams();
    for (const field of fields) body.set(field, input.get(field)?.trim().slice(0, 2000) ?? "");
    body.set("신청일시", new Date().toLocaleString("ko-KR", { timeZone: "Asia/Seoul" }));
    body.set("개인정보 수집 이용 동의", "동의");

    const response = await fetch(endpoint, {
      method: "POST", body, cache: "no-store", signal: AbortSignal.timeout(20000),
    });
    const result = await response.json();
    if (!response.ok || result.ok !== true) {
      return NextResponse.json({ ok: false }, { status: 502 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}