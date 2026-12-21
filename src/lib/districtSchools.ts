import directory from "@/data/districtSchoolDirectory.json";

export type DistrictSchool = { name: string; level: string; town: string };

const schoolsByRegion: Record<string, Record<string, DistrictSchool[]>> = directory;

export function getDistrictSchools(regionSlug: string, districtName: string) {
  const districts = schoolsByRegion[regionSlug] ?? {};
  return Object.entries(districts)
    .filter(([name]) => name === districtName || name.startsWith(districtName + " ") || regionSlug === "sejong")
    .flatMap(([, schools]) => schools);
}