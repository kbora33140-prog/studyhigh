import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getRegionBySlug } from "@/lib/regions";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const region = getRegionBySlug(slug);
  if (!region) return new Response(null, { status: 404 });
  const font = await readFile(path.join(process.cwd(), "public/fonts/NotoSansKR-Bold.ttf"));

  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: "100%", height: "100%", padding: 88, background: "#261344", color: "#fff", fontFamily: "Noto Sans KR" }}>
      <div style={{ color: "#dfcaff", fontSize: 34, marginBottom: 28 }}>스터디하이</div>
      <div style={{ display: "flex", fontSize: 82 }}>{`${region.name} 1:1 맞춤 과외`}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 32 }}>
        <span style={{ fontSize: 34, color: "#e8daff" }}>방문수업 · 화상수업</span>
        <span style={{ background: "#e8d8ff", color: "#261344", borderRadius: 18, padding: "10px 22px", fontSize: 36 }}>학습 관리</span>
      </div>
    </div>,
    { width: 1200, height: 630, fonts: [{ name: "Noto Sans KR", data: font, weight: 700 }], headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
