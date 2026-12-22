import directory from "@/data/districtSchoolDirectory.json";
import locations from "@/data/townSchoolLocations.json";

export type DistrictSchool = { name: string; level: string; town: string; administrativeTown?: string };

const schoolsByRegion: Record<string, Record<string, DistrictSchool[]>> = directory;

export function getDistrictSchools(regionSlug: string, districtName: string) {
  const districts = schoolsByRegion[regionSlug] ?? {};
  return Object.entries(districts)
    .filter(([name]) => name === districtName || name.startsWith(districtName + " ") || regionSlug === "sejong")
    .flatMap(([, schools]) => schools);
}
export function getTownSchools(regionSlug: string, districtName: string, townName: string) {
  return getDistrictSchools(regionSlug, districtName).filter(school =>
    school.town === townName || school.administrativeTown === townName);
}

export type LocatedSchool = DistrictSchool & { district: string; distanceMeters?: number };
const coordinates: Record<string, Record<string, Record<string, number[]>>> = locations.centers;
const schoolCoordinates: Record<string, Record<string, Record<string, number[]>>> = locations.schools;

const schoolLevels = [
  ["elementary", "초등학교"], ["middle", "중학교"], ["high", "고등학교"],
] as const;

// Major education areas and representative schools selected from the official school directory.
const schoolPriorities: Record<string, string[]> = {
  daejeon: ["한밭초등학교", "대전둔산초등학교", "대전전민초등학교", "대전문정중학교", "대전삼천중학교", "대전전민중학교", "충남고등학교", "대전고등학교", "대덕고등학교"],
  "daejeon/서구": ["한밭초등학교", "대전둔산초등학교", "대전탄방초등학교", "대전문정중학교", "대전삼천중학교", "대전탄방중학교", "충남고등학교", "대전둔산여자고등학교", "대전대신고등학교"],
  "daejeon/유성구": ["대전전민초등학교", "대전관평초등학교", "대전어은초등학교", "대전전민중학교", "대전관평중학교", "대전어은중학교", "대덕고등학교", "대전전민고등학교", "중일고등학교"],
  "daejeon/유성구/관평동": ["대전관평초등학교", "대전동화초등학교", "대전배울초등학교", "대전관평중학교", "대전동화중학교", "중일고등학교", "대전용산고등학교", "대전전민고등학교"],
  seoul: ["서울대치초등학교", "서울목운초등학교", "서울불암초등학교", "대청중학교", "목운중학교", "을지중학교", "휘문고등학교", "양정고등학교", "대진여자고등학교"],
  "seoul/강남구": ["서울대치초등학교", "서울대곡초등학교", "서울도곡초등학교", "대청중학교", "휘문중학교", "도곡중학교", "휘문고등학교", "숙명여자고등학교", "중앙대학교사범대학부속고등학교"],
};

const townBase = (value: string) => value.replace(/\d+(?=동$)/, "").replace(/동\d+가$/, "동");
const inTown = (school: DistrictSchool, area: string) => [school.town, school.administrativeTown].some(town => town && (town === area || (!/\d/.test(area) && townBase(town) === townBase(area))));

export function getRepresentativeSchoolGroups(regionSlug: string, educationAreas: string[], districtName?: string, townName?: string) {
  const allSchools: LocatedSchool[] = Object.entries(schoolsByRegion[regionSlug] ?? {}).flatMap(([district, schools]) => schools.map(school => ({ ...school, district })));
  const scope = districtName ? allSchools.filter(school => school.district === districtName || school.district.startsWith(districtName + " ") || regionSlug === "sejong") : allSchools;
  if (townName && districtName) {
    const centerMatches = Object.entries(coordinates[regionSlug] ?? {})
      .filter(([name]) => name === districtName || name.startsWith(districtName + " ") || regionSlug === "sejong")
      .map(([, towns]) => towns[townName])
      .filter(Boolean);
    const center = centerMatches.length === 1 ? centerMatches[0] : undefined;
    const located = scope.map(school => {
      const point = schoolCoordinates[regionSlug]?.[school.district]?.[school.name];
      const distanceMeters = center && point ? Math.hypot(point[0] - center[0], point[1] - center[1]) : undefined;
      return { ...school, distanceMeters };
    });
    const byDistance = (a: LocatedSchool, b: LocatedSchool) =>
      (a.distanceMeters ?? Infinity) - (b.distanceMeters ?? Infinity);
    return schoolLevels.map(([level, label]) => {
      const available = located.filter(school => school.level === level && !school.name.includes("개교예정"));
      const local = available.filter(school => inTown(school, townName)).sort(byDistance);
      const radius = /[읍면]$/.test(townName) ? 5000 : level === "high" ? 3000 : 2000;
      const nearby = available.filter(school => !inTown(school, townName) && school.distanceMeters !== undefined && school.distanceMeters <= radius).sort(byDistance);
      const primary = [...local, ...nearby].filter((school, index, all) => all.findIndex(item => item.name === school.name) === index).slice(0, 3);
      return { level, label, primary, local, inTown: (school: LocatedSchool) => inTown(school, townName) };
    });
  }
  const priorities = [
    ...(schoolPriorities[[regionSlug, districtName, townName].filter(Boolean).join("/")] ?? []),
    ...(districtName ? schoolPriorities[`${regionSlug}/${districtName}`] ?? [] : []),
    ...(schoolPriorities[regionSlug] ?? []),
  ];
  const areas = townName ? [townName] : educationAreas;
  const townCounts = new Map<string, number>();
  for (const school of scope) townCounts.set(school.town, (townCounts.get(school.town) ?? 0) + 1);

  return schoolLevels.map(([level, label]) => {
    const available = scope.filter(school => school.level === level && !school.name.includes("개교예정"));
    const local = townName ? available.filter(school => inTown(school, townName)) : available;
    const primary: LocatedSchool[] = [];
    const add = (school?: LocatedSchool) => {
      if (school && primary.length < 3 && !primary.some(item => item.name === school.name)) primary.push(school);
    };
    for (const schoolName of priorities) add(local.find(school => school.name === schoolName));
    for (const area of areas) {
      const candidates = local.filter(school => inTown(school, area) && !primary.some(item => item.name === school.name));
      add(candidates.find(school => school.name.includes(townBase(area).replace(/[동읍면]$/, ""))) ?? candidates[0]);
    }
    const ordered = [...local].sort((a, b) => (townCounts.get(b.town) ?? 0) - (townCounts.get(a.town) ?? 0));
    for (const school of ordered) add(school);

    return { level, label, primary, local, inTown: (school: LocatedSchool) => !townName || inTown(school, townName) };
  });
}
