import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";

export async function GET(request: Request) {
  const title = new URL(request.url).searchParams.get("title")?.trim().slice(0, 70);
  if (!title) return new Response(null, { status: 400 });
  const font = await readFile(path.join(process.cwd(), "public/fonts/NotoSansKR-Bold.ttf"));
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: "100%", height: "100%", padding: 88, background: "#261344", color: "#fff", fontFamily: "Noto Sans KR" }}>
      <div style={{ color: "#dfcaff", fontSize: 34, marginBottom: 30 }}>스터디하이</div>
      <div style={{ display: "flex", fontSize: title.length > 26 ? 53 : 70 }}>{title}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 35 }}>
        <span style={{ color: "#efe6ff", fontSize: 34 }}>1:1 맞춤 수업</span>
        <span style={{ background: "#e8d8ff", color: "#261344", borderRadius: 18, padding: "10px 22px", fontSize: 36 }}>학습 관리</span>
      </div>
    </div>,
    { width: 1200, height: 630, fonts: [{ name: "Noto Sans KR", data: font, weight: 700 }], headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
