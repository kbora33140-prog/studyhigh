import directory from "@/data/districtSchoolDirectory.json";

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