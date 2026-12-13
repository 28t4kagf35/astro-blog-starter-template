// The site's page list: every address the front controller
// (src/pages/[...path].astro) builds, gathered from the clusters.
// A page type appears here only once it is registered in the front controller.
import type { WaterfallContent } from "../page-types/waterfall";
import type { MasterGuideContent } from "../page-types/master-guide";
import type { LearnArticleContent } from "../page-types/learn-article";
import { waterfallsClusterPages } from "../clusters/waterfalls";
import type { ExperienceArticleContent } from "../page-types/experience-article";
import type { CultureFeedContent } from "../page-types/culture-feed";
import type { ObserveFeedContent } from "../page-types/observe-feed";
import { learnPages, experiencePages, observePages } from "../clusters/nature";
import { cultureHistoryPages } from "../clusters/culture-history";
import type { ActivityContent } from "../page-types/activity";
import { activityPages } from "../clusters/activities";
import type { HomeContent } from "../page-types/home";
import { homePages } from "../clusters/home";
import type { CabinContent } from "../page-types/cabin";
import type { HomeV2Content } from "../page-types/home-v2";
import type { CultureFeedV2Content } from "../page-types/culture-feed-v2";
import type { CultureFeedV3Content } from "../page-types/culture-feed-v3";
import type { CultureFeedV4Content } from "../page-types/culture-feed-v4";
import type { CultureFeedV5Content } from "../page-types/culture-feed-v5";
import type { ObserveFeedV3Content } from "../page-types/observe-feed-v3";
import type { ObserveFeedV2Content } from "../page-types/observe-feed-v2";
import type { ActivityV2Content } from "../page-types/activity-v2";
import type { WaterfallV2Content } from "../page-types/waterfall-v2";
import type { LearnV2Content } from "../page-types/learn-article-v2";
import type { ExperienceV2Content } from "../page-types/experience-article-v2";
import type { LearnV3Content } from "../page-types/learn-article-v3";
import type { ExperienceV3Content } from "../page-types/experience-article-v3";
import type { CabinV2Content } from "../page-types/cabin-v2";
import { cabinPages } from "../clusters/cabin";
import type { ExploreHomeContent } from "../page-types/explore-home";
import { explorePages } from "../clusters/explore";
import type { ActivitiesHomeContent } from "../page-types/activities-home";
import { activitiesHomePages } from "../clusters/activities/home";

type Base = { path: string; title: string; description?: string; listLabel: string };

export type SitePage =
  | (Base & { type: "waterfall"; content: WaterfallContent })
  | (Base & { type: "masterGuide"; content: MasterGuideContent })
  | (Base & { type: "learnArticle"; content: LearnArticleContent })
  | (Base & { type: "experienceArticle"; content: ExperienceArticleContent })
  | (Base & { type: "cultureFeed"; content: CultureFeedContent })
  | (Base & { type: "observeFeed"; content: ObserveFeedContent })
  | (Base & { type: "activity"; content: ActivityContent })
  | (Base & { type: "home"; content: HomeContent })
  | (Base & { type: "cabin"; content: CabinContent })
  | (Base & { type: "homeV2"; content: HomeV2Content })
  | (Base & { type: "learnV2"; content: LearnV2Content })
  | (Base & { type: "learnV3"; content: LearnV3Content })
  | (Base & { type: "waterfallV2"; content: WaterfallV2Content })
  | (Base & { type: "cultureV2"; content: CultureFeedV2Content })
  | (Base & { type: "cultureV3"; content: CultureFeedV3Content })
  | (Base & { type: "cultureV4"; content: CultureFeedV4Content })
  | (Base & { type: "cultureV5"; content: CultureFeedV5Content })
  | (Base & { type: "observeV3"; content: ObserveFeedV3Content })
  | (Base & { type: "observeV2"; content: ObserveFeedV2Content })
  | (Base & { type: "activityV2"; content: ActivityV2Content })
  | (Base & { type: "experienceV2"; content: ExperienceV2Content })
  | (Base & { type: "experienceV3"; content: ExperienceV3Content })
  | (Base & { type: "cabinV2"; content: CabinV2Content })
  | (Base & { type: "exploreHome"; content: ExploreHomeContent })
  | (Base & { type: "activitiesHome"; content: ActivitiesHomeContent })
  | (Base & { type: "previewIndex"; content: { links: Array<{ href: string; label: string }> } });

export const PAGE_TYPES = ["waterfall", "masterGuide", "learnArticle", "experienceArticle", "cultureFeed", "observeFeed", "activity", "home", "cabin", "homeV2", "cabinV2", "learnV2", "learnV3", "waterfallV2", "experienceV2", "experienceV3", "cultureV2", "cultureV3", "cultureV4", "cultureV5", "observeV2", "observeV3", "activityV2", "exploreHome", "activitiesHome", "previewIndex"] as const;

// PREVIEW ONLY (/experience-v3): trial chapter titles for "Cold Water, Warm Birch", so the chapter look can be judged.
// They are not in Sanity; the live article is unchanged. Remove when the chapter question is settled.
function withTrialChapters(path: string, c: ExperienceV3Content): ExperienceV3Content {
  if (!path.endsWith("/cold-water-warm-birch") || c.body.some((b) => b.kind === "heading") || c.body.length < 8) return c;
  const body = [...c.body];
  body.splice(6, 0, { kind: "heading", text: "Warm birch" });
  body.splice(1, 0, { kind: "heading", text: "Cold water" });
  return { ...c, body };
}

export async function buildSitePages(): Promise<SitePage[]> {
  const pages: SitePage[] = [
    ...(await homePages()),
    ...(await waterfallsClusterPages()),
    ...(await learnPages()),
    ...(await experiencePages()),
    ...(await observePages()),
    ...(await cultureHistoryPages()),
    ...(await activityPages()),
    ...(await cabinPages()),
    ...(await explorePages()),
    ...(await activitiesHomePages()),
  ];

  // Working copies for side-by-side comparison (/home-v2, /cabin-v2): same
  // content as the originals, own page type. Remove when a v2 is approved
  // and swapped in.
  for (const p of [...pages]) {
    if (p.type === "home") pages.push({ ...p, path: "home-v2", type: "homeV2", title: `${p.title} (v2)`, listLabel: `${p.listLabel} (v2)`, content: p.content as HomeV2Content });
    if (p.type === "learnArticle" && !pages.some((x) => x.type === "learnV2")) pages.push({ ...p, path: "learn-v2", type: "learnV2", title: `${p.title} (v2)`, listLabel: `${p.listLabel} (v2)`, content: p.content as unknown as LearnV2Content });
    if (p.type === "learnArticle" && !pages.some((x) => x.type === "learnV3")) pages.push({ ...p, path: "learn-v3", type: "learnV3", title: `${p.title} (v3)`, listLabel: `${p.listLabel} (v3)`, content: p.content as unknown as LearnV3Content });
    if (p.type === "experienceArticle" && !pages.some((x) => x.type === "experienceV3")) pages.push({ ...p, path: "experience-v3", type: "experienceV3", title: `${p.title} (v3)`, listLabel: `${p.listLabel} (v3)`, content: withTrialChapters(p.path, p.content as unknown as ExperienceV3Content) });
    if (p.type === "experienceArticle" && !pages.some((x) => x.type === "experienceV2")) pages.push({ ...p, path: "experience-v2", type: "experienceV2", title: `${p.title} (v2)`, listLabel: `${p.listLabel} (v2)`, content: p.content as unknown as ExperienceV2Content });
    if (p.type === "cultureFeed" && !pages.some((x) => x.type === "cultureV2")) pages.push({ ...p, path: "culture-v2", type: "cultureV2", title: `${p.title} (v2)`, listLabel: `${p.listLabel} (v2)`, content: p.content as unknown as CultureFeedV2Content });
    if (p.type === "cultureFeed" && !pages.some((x) => x.type === "cultureV3")) pages.push({ ...p, path: "culture-v3", type: "cultureV3", title: `${p.title} (v3)`, listLabel: `${p.listLabel} (v3)`, content: p.content as unknown as CultureFeedV3Content });
    if (p.type === "cultureFeed" && !pages.some((x) => x.type === "cultureV4")) pages.push({ ...p, path: "culture-v4", type: "cultureV4", title: `${p.title} (v4)`, listLabel: `${p.listLabel} (v4)`, content: p.content as unknown as CultureFeedV4Content });
    if (p.type === "cultureFeed" && !pages.some((x) => x.type === "cultureV5")) pages.push({ ...p, path: "culture-v5", type: "cultureV5", title: `${p.title} (v5)`, listLabel: `${p.listLabel} (v5)`, content: p.content as unknown as CultureFeedV5Content });
    if (p.type === "observeFeed" && !pages.some((x) => x.type === "observeV3")) pages.push({ ...p, path: "observe-v3", type: "observeV3", title: `${p.title} (v3)`, listLabel: `${p.listLabel} (v3)`, content: p.content as unknown as ObserveFeedV3Content });
    if (p.type === "observeFeed" && !pages.some((x) => x.type === "observeV2")) pages.push({ ...p, path: "observe-v2", type: "observeV2", title: `${p.title} (v2)`, listLabel: `${p.listLabel} (v2)`, content: p.content as unknown as ObserveFeedV2Content });
    if (p.type === "activity" && !pages.some((x) => x.type === "activityV2")) pages.push({ ...p, path: "activity-v2", type: "activityV2", title: `${p.title} (v2)`, listLabel: `${p.listLabel} (v2)`, content: p.content as unknown as ActivityV2Content });
    if (p.type === "waterfall" && p.path.endsWith("tvindefossen")) pages.push({ ...p, path: "tvindefossen-v2", type: "waterfallV2", title: `${p.title} (v2)`, listLabel: `${p.listLabel} (v2)`, content: p.content as unknown as WaterfallV2Content });
    if (p.type === "cabin") pages.push({ ...p, path: "cabin-v2", type: "cabinV2", title: `${p.title} (v2)`, listLabel: `${p.listLabel} (v2)`, content: p.content as CabinV2Content });
  }

  // "/preview": a plain list of every page, for walking the site before the
  // menu and the links between pages exist.
  pages.push({
    path: "preview",
    type: "previewIndex",
    title: "Voss Waterfalls — preview",
    listLabel: "Preview index",
    content: { links: pages.map((p) => ({ href: `/${p.path}`, label: p.listLabel })) },
  });

  const seen = new Map<string, string>();
  for (const p of pages) {
    if (seen.has(p.path)) {
      throw new Error(`Two pages claim the address "/${p.path}": "${seen.get(p.path)}" and "${p.title}".`);
    }
    seen.set(p.path, p.title);
  }
  return pages;
}
