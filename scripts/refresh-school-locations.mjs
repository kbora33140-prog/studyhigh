import { readFile, writeFile } from "node:fs/promises";

const base = "https://portal.esrikr.com/arcgis/rest/services/Hosted/";
const regions = {
  "11": "seoul", "26": "busan", "27": "daegu", "28": "incheon", "29": "gwangju", "30": "daejeon", "31": "ulsan", "36": "sejong", "41": "gyeonggi", "42": "gangwon", "51": "gangwon", "43": "chungbuk", "44": "chungnam", "45": "jeonbuk", "52": "jeonbuk", "46": "jeonnam", "47": "gyeongbuk", "48": "gyeongnam", "50": "jeju",
};
const provinceNames = {
  서울특별시: "seoul", 부산광역시: "busan", 대구광역시: "daegu", 인천광역시: "incheon", 광주광역시: "gwangju", 대전광역시: "daejeon", 울산광역시: "ulsan", 세종특별자치시: "sejong", 경기도: "gyeonggi", 강원도: "gangwon", 강원특별자치도: "gangwon", 충청북도: "chungbuk", 충청남도: "chungnam", 전라북도: "jeonbuk", 전북특별자치도: "jeonbuk", 전라남도: "jeonnam", 경상북도: "gyeongbuk", 경상남도: "gyeongnam", 제주특별자치도: "jeju", 제주도: "jeju",
};

async function fetchFeatures(service, layer, parameters) {
  const features = [];
  const pageSize = 2000;
  let resultOffset = 0;
  while (true) {
    const url = `${base}${service}/FeatureServer/${layer}/query?${new URLSearchParams({ f: "json", where: "1=1", orderByFields: "objectid", outSR: "5179", resultOffset, resultRecordCount: pageSize, ...parameters })}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
    if (!response.ok) throw new Error(`${service}: HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.features) || data.error) throw new Error(`${service}: ${JSON.stringify(data.error)}`);
    features.push(...data.features);
    resultOffset += data.features.length;
    if (!data.exceededTransferLimit || !data.features.length) break;
  }
  console.log(`${service}/${layer}: ${features.length} records`);
  return features;
}

const [legalTowns, administrativeTowns, ...schoolLayers] = await Promise.all([
  fetchFeatures("EMD_view", 0, { outFields: "emd_cd,emd_kor_nm,ctprvn_cd,sig_kor_nm", returnCentroid: "true", returnGeometry: "false" }),
  fetchFeatures("GEMD_view", 0, { outFields: "emd_cd,emd_kor_nm,ctprvn_cd,sig_kor_nm", returnCentroid: "true", returnGeometry: "false" }),
  ...[0, 1, 2].map(layer => fetchFeatures("KR_School_Info", layer, { outFields: "name,admin_code,ctp_name,address", returnGeometry: "true" })),
]);

const centers = {};
for (const feature of [...legalTowns, ...administrativeTowns]) {
  const { emd_kor_nm: town, ctprvn_cd: provinceCode, sig_kor_nm: district } = feature.attributes;
  const slug = provinceCode === "12" ? (["동구", "서구", "남구", "북구", "광산구"].includes(district) ? "gwangju" : "jeonnam") : regions[provinceCode];
  const point = feature.centroid;
  if (!slug || !town || !district || !point) continue;
  const province = centers[slug] ??= {};
  const towns = province[district] ??= {};
  towns[town] = [Math.round(point.x), Math.round(point.y)];
}

const directory = JSON.parse(await readFile(new URL("../src/data/districtSchoolDirectory.json", import.meta.url), "utf8"));
const pointsByName = new Map();
for (const [index, layer] of schoolLayers.entries()) {
  for (const feature of layer) {
    const { name, ctp_name: provinceName, address } = feature.attributes;
    const slug = provinceNames[provinceName];
    const point = feature.geometry;
    if (!slug || !name || !point) continue;
    const key = `${slug}|${["elementary", "middle", "high"][index]}|${name}`;
    const candidates = pointsByName.get(key) ?? [];
    candidates.push({ address, point: [Math.round(point.x), Math.round(point.y)] });
    pointsByName.set(key, candidates);
  }
}

const schools = {};
let matched = 0;
let total = 0;
for (const [slug, districts] of Object.entries(directory)) {
  const province = schools[slug] ??= {};
  for (const [district, records] of Object.entries(districts)) {
    const scoped = province[district] ??= {};
    for (const school of records) {
      total += 1;
      const candidates = pointsByName.get(`${slug}|${school.level}|${school.name}`) ?? [];
      const districtMatches = candidates.filter(item => item.address?.includes(` ${district} `));
      const match = districtMatches.length === 1 ? districtMatches[0] : candidates.length === 1 ? candidates[0] : undefined;
      if (!match) continue;
      scoped[school.name] = match.point;
      matched += 1;
    }
  }
}

const count = Object.values(centers).reduce((sum, districts) => sum + Object.values(districts).reduce((subtotal, towns) => subtotal + Object.keys(towns).length, 0), 0);
if (matched < total * 0.85 || count < 5000) throw new Error(`Unexpected location coverage: schools ${matched}/${total}, towns ${count}`);
await writeFile(new URL("../src/data/townSchoolLocations.json", import.meta.url), JSON.stringify({ source: "행정안전부 주소기반산업지원서비스 읍면동 경계 · 교육부 나이스 학교기본정보 (Esri Korea 재배포), EPSG:5179", centers, schools }) + "\n");
console.log(`Verified ${matched}/${total} school coordinates and ${count} town centers`);
