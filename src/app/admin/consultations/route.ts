import { timingSafeEqual } from "node:crypto";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex, nofollow",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
};

function escapeHtml(value: string) {
  const entities: Record<string, string> = {
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  };
  return value.replace(/[&<>"']/g, (character) => entities[character]);
}

export async function GET(request: Request) {
  const password = process.env.CONSULTATION_ADMIN_PASSWORD;
  const key = process.env.CONSULTATION_READ_KEY;
  const script = process.env.GOOGLE_SCRIPT_URL || process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL;
  if (!password || !key || !script) {
    return new Response("상담 관리자 연결 설정이 필요합니다.", { status: 503, headers });
  }

  const expected = Buffer.from(`Basic ${Buffer.from(`admin:${password}`).toString("base64")}`);
  const credential = Buffer.from(request.headers.get("authorization") ?? "");
  if (credential.length !== expected.length || !timingSafeEqual(credential, expected)) {
    return new Response("운영자 로그인이 필요합니다.", {
      status: 401,
      headers: { ...headers, "WWW-Authenticate": 'Basic realm="StudyHigh", charset="UTF-8"' },
    });
  }

  try {
    const response = await fetch(script, {
      method: "POST",
      body: new URLSearchParams({ action: "list", key }),
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    const data = await response.json();
    if (!response.ok || data.ok !== true || !Array.isArray(data.rows) || !Number.isSafeInteger(data.total)) {
      throw new Error("Invalid consultation response");
    }

    const cards = (data.rows as string[][]).map((row) => {
      const [date, name, phone, region, school, grade, subject, method, lesson, message] =
        row.map((value) => escapeHtml(String(value)));
      return `<article><time>${date}</time><h2>${name} <span>${subject}</span></h2>
        <dl><dt>연락처</dt><dd>${phone || "—"}</dd><dt>지역 · 학교</dt><dd>${[region, school].filter(Boolean).join(" · ") || "—"}</dd>
        <dt>학년</dt><dd>${grade || "—"}</dd><dt>희망 수업</dt><dd>${[method, lesson].filter(Boolean).join(" · ") || "—"}</dd></dl>
        ${message ? `<p class="message">${message}</p>` : ""}</article>`;
    }).join("");

    return new Response(`<!doctype html><html lang="ko"><head><meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1"><title>스터디하이 상담 목록</title>
      <style>
        *{box-sizing:border-box} body{margin:0;background:#f6f3fb;color:#211632;font:16px/1.6 system-ui,sans-serif}
        main{max-width:800px;margin:auto;padding:32px 18px 56px} header{background:#2b125c;color:white;border-radius:20px;padding:24px}
        h1,h2,p{margin:0} h1{font-size:clamp(24px,5vw,34px)} header p{margin-top:8px}
        article,.empty{margin-top:14px;padding:18px;background:white;border:1px solid #dfd5ef;border-radius:16px;overflow-wrap:anywhere}
        time{color:#503678;font-size:14px} h2{font-size:20px} h2 span{font-size:15px;color:#5228a1}
        dl{display:grid;grid-template-columns:6em 1fr;gap:4px 8px;margin:10px 0 0} dt{font-weight:650} dd{margin:0}
        .message{white-space:pre-wrap;margin-top:12px;padding-top:12px;border-top:1px solid #dfd5ef}
      </style></head><body><main><header><h1>무료 상담 신청 목록</h1>
      <p>전체 ${data.total}건 · 최근 ${data.rows.length}건 · 최신순</p></header>
      ${cards || '<p class="empty">아직 접수된 상담이 없습니다.</p>'}</main></body></html>`,
    { headers: { ...headers, "Content-Type": "text/html; charset=utf-8" } });
  } catch {
    return new Response("지금 상담 목록을 불러올 수 없습니다. 잠시 후 다시 열어 주세요.", { status: 502, headers });
  }
}
