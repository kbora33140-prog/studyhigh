import type { MetadataRoute } from "next";
import { searchableGradeRoutes } from "@/lib/gradeLevels";
import { getRegionDistrictDirectory, regions, slugifyKorean, subjects } from "@/lib/regions";
import { searchRegions } from "@/lib/searchRegions";
import { tutoringArticles } from "@/lib/tutoringArticles";
import { validatedTestSeoRecords } from "@/lib/testSeoManifest";
import { additionalTutoringRecords } from "@/lib/additionalTutoring";
import { consolidatedTutoringRecords } from "@/lib/consolidatedTutoring";
import { isNumericTutoringAlias } from "@/lib/regionNormalization";
import { nationalTutoringRecords } from "@/lib/nationalTutoring";
import schoolSeoSitemapPaths from "@/data/school-seo-sitemap.json";
import { sheetTutoringPaths } from "@/lib/sheetTutoringData";
import approvedSheetPaths from "../../data/manifests/sheet-published-paths.json";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://studyhigh.co.kr";
  const daejeonRegion = searchRegions.find((region) => region.slug === "daejeon");

  const entries: MetadataRoute.Sitemap = [
    ...approvedSheetPaths.map(path => ({ url: new URL(path, baseUrl).href })),
    ...regions.flatMap(region => getRegionDistrictDirectory(region.slug).map(district => ({ url: `${baseUrl}/regional-subjects/${region.slug}/${district.slug}/math`, changeFrequency: "monthly" as const, priority: 0.8 }))),
    ...regions.flatMap(region => getRegionDistrictDirectory(region.slug).flatMap(district => district.dongs.map(town => ({ url: `${baseUrl}/regional-subjects/${region.slug}/${district.slug}/${slugifyKorean(town)}/math`, changeFrequency: "monthly" as const, priority: 0.7 })))),
    ...sheetTutoringPaths.map(path => ({ url: baseUrl + path })),
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    ...[
      "/about",
      "/elementary",
      "/middle",
      "/high",
      "/learning-management",
      "/reviews",
      "/subjects/korean",
      "/subjects/english",
      "/subjects/math",
      "/subjects/science",
    ].map((path) => ({
      url: `${baseUrl}${path}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/faq`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${baseUrl}/ged`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/coding`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/regions`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.9,
    },
    ...tutoringArticles.map((article) => ({
      url: `${baseUrl}/tutoring/${article.city}/${article.dong}/${article.subject}`,
      lastModified: new Date("2026-08-12"),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
    ...validatedTestSeoRecords.filter((record) => !isNumericTutoringAlias(record.page.url)).map((record) => ({
      url: record.page.canonical,
      lastModified: new Date("2026-08-21"),
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...additionalTutoringRecords.filter((record) => !isNumericTutoringAlias(record.page.url)).map((record) => ({
      url: record.page.canonical,
      lastModified: new Date("2026-09-01"),
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...consolidatedTutoringRecords.map((record) => ({
      url: record.page.canonical,
      lastModified: new Date("2026-09-02"),
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...nationalTutoringRecords.map((record) => ({
      url: record.page.canonical,
      lastModified: new Date(record.createdAt),
      changeFrequency: "weekly" as const,
      priority: 0.85,
    })),
    ...schoolSeoSitemapPaths.map((path) => ({
      url: `${baseUrl}${path}`,
      lastModified: new Date("2026-10-18"),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...regions.map((region) => ({
      url: `${baseUrl}/regions/${region.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
    ...regions.flatMap((region) =>
      region.districts.flatMap((district) => [
        {
          url: `${baseUrl}/regions/${region.slug}/${district.slug}`,
          lastModified: new Date(),
          changeFrequency: "monthly" as const,
          priority: 0.65,
        },
        ...district.dongs.flatMap((dong) => [
          {
            url: `${baseUrl}/regions/${region.slug}/${district.slug}/${slugifyKorean(dong)}`,
            lastModified: new Date(),
            changeFrequency: "monthly" as const,
            priority: 0.6,
          },
          ...subjects.map((subject) => ({
            url: `${baseUrl}/regions/${region.slug}/${district.slug}/${slugifyKorean(dong)}/${subject.slug}`,
            lastModified: new Date(),
            changeFrequency: "monthly" as const,
            priority: 0.55,
          })),
        ]),
      ]),
    ),
    ...(daejeonRegion
      ? daejeonRegion.districts.flatMap((district) =>
          district.dongs.flatMap((dong) =>
            searchableGradeRoutes.flatMap((grade) =>
              subjects.map((subject) => ({
                url: `${baseUrl}/regions/${daejeonRegion.slug}/${district.slug}/${slugifyKorean(dong)}/${grade.slug}/${subject.slug}`,
                lastModified: new Date(),
                changeFrequency: "monthly" as const,
                priority: 0.58,
              })),
            ),
          ),
        )
      : []),
  ];
  const unique = new Map<string, MetadataRoute.Sitemap[number]>();
  for (const entry of entries) {
    if (!unique.has(entry.url)) unique.set(entry.url, entry);
  }
  return [...unique.values()];
}
