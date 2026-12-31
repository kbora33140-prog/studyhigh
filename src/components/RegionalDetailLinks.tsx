import Link from "next/link";
import { organizeRegionalDetailLinks, type RegionalDetailLink } from "@/lib/regionalDetailLinks";

type NamedLink = ReturnType<typeof organizeRegionalDetailLinks>[number];

function DetailLinks({ links }: { links: NamedLink[] }) {
  return <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
    {links.map(({ href, label }) => <li key={href}>
      <Link href={href} prefetch={false} className="block rounded-lg px-3 py-2 font-bold text-[#5426a3] underline decoration-violet-200 underline-offset-4 hover:bg-violet-50 focus-visible:outline-2 focus-visible:outline-violet-700">{label}</Link>
    </li>)}
  </ul>;
}

export function RegionalDetailLinks({ title, links }: { title: string; links: readonly RegionalDetailLink[] }) {
  const entries = organizeRegionalDetailLinks(links);
  if (entries.length === 0) return null;
  const featured = entries.slice(0, 3);
  const remaining = entries.slice(featured.length);

  return <section data-regional-detail-links className="px-5">
    <div className="mx-auto max-w-7xl">
      <h2>{title}</h2>
      <div className="mt-5 rounded-2xl border border-violet-200 bg-white p-4 sm:p-5">
        <DetailLinks links={featured} />
        {remaining.length > 0 && <details className="mt-3 border-t border-violet-100 pt-3">
          <summary className="cursor-pointer px-3 py-2 font-bold text-[#412278]">
            나머지 상세 안내 {remaining.length}개 펼치기 <span className="text-sm font-normal">(전체 {entries.length}개)</span>
          </summary>
          <div className="mt-4 grid gap-4">
            {[...Map.groupBy(remaining, link => link.town)].map(([town, townLinks]) => <div key={town} className="rounded-xl bg-violet-50/70 p-4">
              <h3 className="text-lg font-bold text-[#412278]">{town}</h3>
              {[...Map.groupBy(townLinks, link => link.grade)].map(([grade, gradeLinks]) => <div key={grade} className="mt-3 border-t border-violet-100 pt-3">
                <h4 className="font-bold">{grade || "학년 공통"}</h4>
                {[...Map.groupBy(gradeLinks, link => link.subject)].map(([subject, subjectLinks]) => <div key={subject} className="mt-2">
                  <p className="px-3 text-sm font-semibold text-slate-700">{subject}</p>
                  <DetailLinks links={subjectLinks} />
                </div>)}
              </div>)}
            </div>)}
          </div>
        </details>}
      </div>
    </div>
  </section>;
}
