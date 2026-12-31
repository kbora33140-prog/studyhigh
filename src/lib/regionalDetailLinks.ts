export type RegionalDetailLink = {
  href: string;
  town: string;
  grade: string;
  subject: string;
  school?: string;
};

const koreanOrder = new Intl.Collator("ko", { numeric: true });
const gradeOrder = ["초등", "중등", "고등"];
const gradeStage = (grade: string) => {
  const index = gradeOrder.findIndex(stage => grade.startsWith(stage));
  return index === -1 ? gradeOrder.length : index;
};

export function sheetDetailLinks(rows: readonly string[][]): RegionalDetailLink[] {
  return rows.map(([href, type, address, school, grade, subject]) => ({
    href,
    town: address.trim().split(/\s+/).at(-1) ?? "",
    grade: grade.replace(/^초등학교$/, "초등").replace(/^중학교$/, "중등").replace(/^고등학교$/, "고등"),
    subject,
    school: type === "school" ? school : undefined,
  }));
}

export function organizeRegionalDetailLinks(links: readonly RegionalDetailLink[]) {
  const unique = new Map(links.map(link => [link.href, link]));
  const entries = [...unique.values()].sort((a, b) =>
    koreanOrder.compare(a.town, b.town)
    || gradeStage(a.grade) - gradeStage(b.grade)
    || koreanOrder.compare(a.grade, b.grade)
    || koreanOrder.compare(a.subject, b.subject)
    || koreanOrder.compare(a.school ?? "", b.school ?? "")
    || a.href.localeCompare(b.href)
  );
  const names = entries.map(link => [link.school || link.town, link.grade, link.subject + "과외"].filter(Boolean).join(" "));
  const occurrences = new Map<string, number>();
  for (const name of names) occurrences.set(name, (occurrences.get(name) ?? 0) + 1);
  const labels = new Set<string>();
  return entries.map((link, index) => {
    const name = names[index];
    const base = occurrences.get(name) === 1 ? name : `${name} · ${link.school ? link.town : "상세 안내"}`;
    let label = base;
    for (let number = 2; labels.has(label); number++) label = `${base} ${number}`;
    labels.add(label);
    return { ...link, label };
  });
}
