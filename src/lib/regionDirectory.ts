// Additional city and district links. Existing routes remain in regions.ts.
export const additionalAreas: Record<string, string> = {
  seoul: "종로구:jongno 중구:jung 용산구:yongsan 성동구:seongdong 광진구:gwangjin 동대문구:dongdaemun 중랑구:jungnang 성북구:seongbuk 강북구:gangbuk 도봉구:dobong 은평구:eunpyeong 서대문구:seodaemun 마포구:mapo 구로구:guro 금천구:geumcheon 영등포구:yeongdeungpo 동작구:dongjak 관악구:gwanak 강동구:gangdong",
  gyeonggi: "용인시:yongin 화성시:hwaseong 부천시:bucheon 남양주시:namyangju 안산시:ansan 평택시:pyeongtaek 안양시:anyang 시흥시:siheung 파주시:paju 김포시:gimpo 의정부시:uijeongbu 광주시:gwangju 하남시:hanam 광명시:gwangmyeong 군포시:gunpo 양주시:yangju 오산시:osan 이천시:icheon 구리시:guri 안성시:anseong 의왕시:uiwang 포천시:pocheon 여주시:yeoju 동두천시:dongducheon 과천시:gwacheon",
  incheon: "제물포구:jemulpo 영종구:yeongjong 검단구:geomdan 미추홀구:michuhol 남동구:namdong 계양구:gyeyang",
  busan: "중구:jung 서구:seo 동구:dong 영도구:yeongdo 부산진구:busanjin 남구:nam 북구:buk 사하구:saha 금정구:geumjeong 강서구:gangseo 연제구:yeonje 사상구:sasang",
  daegu: "중구:jung 동구:dong 서구:seo 남구:nam 북구:buk",
  gwangju: "동구:dong 남구:nam 북구:buk",
  ulsan: "동구:dong 북구:buk",
  chungbuk: "제천시:jecheon",
  chungnam: "서산시:seosan 공주시:gongju 보령시:boryeong 논산시:nonsan 계룡시:gyeryong 당진시:dangjin",
  jeonbuk: "군산시:gunsan 정읍시:jeongeup 남원시:namwon 김제시:gimje",
  jeonnam: "여수시:yeosu 나주시:naju 광양시:gwangyang",
  gyeongbuk: "경주시:gyeongju 김천시:gimcheon 안동시:andong 영주시:yeongju 영천시:yeongcheon 상주시:sangju 문경시:mungyeong 경산시:gyeongsan",
  gyeongnam: "진주시:jinju 통영시:tongyeong 사천시:sacheon 밀양시:miryang 거제시:geoje 양산시:yangsan",
  gangwon: "강릉시:gangneung 동해시:donghae 태백시:taebaek 속초시:sokcho 삼척시:samcheok",
};

export const sejongNeighborhoods = [
  "고운동", "나성동", "다정동", "대평동", "도담동", "반곡동", "보람동", "새롬동",
  "소담동", "아름동", "어진동", "종촌동", "집현동", "한솔동", "해밀동",
];

const cityRegions = new Set(["gyeonggi", "chungbuk", "chungnam", "jeonbuk", "jeonnam", "gyeongbuk", "gyeongnam", "gangwon", "jeju"]);

export function regionAreaUnit(slug: string) {
  return slug === "sejong" ? "동" : cityRegions.has(slug) ? "시" : "구";
}

export function getAdditionalAreas(slug: string) {
  return (additionalAreas[slug] ?? "").split(" ").filter(Boolean).map((entry) => {
    const [name, areaSlug] = entry.split(":");
    return { name, slug: areaSlug, dongs: [] as string[] };
  });
}
