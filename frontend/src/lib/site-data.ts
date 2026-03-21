import { extractLeadingSectionHeading, extractRichTextSections, richTextToPlainText } from "./rich-text";

export const STORYBLOK_VERSION = import.meta.env.DEV ? "draft" : "published";

export const SITE_TITLE = "Zelfplukken.nl";
export const SITE_DESCRIPTION = "Zelfplukken - Vers, gezond en erg lekker";

type Story = {
  name?: string;
  full_slug?: string;
  slug?: string;
  content?: any;
  published_at?: string;
};

type NavGroupDefinition = {
  id: string;
  title: string;
  slugs: string[];
};

const NAV_GROUP_DEFINITIONS: NavGroupDefinition[] = [
  { id: "visit", title: "Bezoek", slugs: ["openingstijden-contact", "faciliteiten", "plattegrond"] },
  { id: "experience", title: "Beleven", slugs: ["zelfplukken", "terras", "foto-s"] },
  { id: "products", title: "Producten", slugs: ["seizoensproducten", "winkel"] },
  { id: "about", title: "Over", slugs: ["over-ons", "veelgestelde-vragen"] },
];

const FEATURED_SLUGS = ["zelfplukken", "openingstijden-contact", "seizoensproducten", "terras"];
const DISCOVER_SLUGS = ["winkel", "faciliteiten", "foto-s", "over-ons"];
const UTILITY_SLUGS = ["openingstijden-contact", "plattegrond", "english"];

type PageEntry = {
  slug: string;
  href: string;
  title: string;
  description: string;
  summary: string;
  subtitle: string;
  image: string;
  accent: string;
  publishedAt?: string;
  sections?: string[];
  story?: Story;
};

function withTrailingSlash(path: string) {
  return path.endsWith("/") ? path : `${path}/`;
}

export function normalizeLink(slug: string | undefined | null) {
  if (!slug) {
    return "/";
  }

  if (slug === "index") {
    return "/";
  }

  if (slug.startsWith("http")) {
    return slug;
  }

  return withTrailingSlash(`/${slug.replace(/^\/+|\/+$/g, "")}`);
}

export function getStoryLink(story: Story) {
  return normalizeLink(story.full_slug ?? story.slug ?? "");
}

export function getStoryHeader(story: Story) {
  return story.content?.body?.find((blok: any) => blok.component === "pagina_header");
}

export function getStoryParagraphs(story: Story) {
  return (story.content?.body || []).filter((blok: any) => blok.component === "paragraaf");
}

export function getStoryTitle(story: Story) {
  return getStoryHeader(story)?.titel || story.name || SITE_TITLE;
}

export function getStoryDescription(story: Story) {
  const header = getStoryHeader(story);
  const firstParagraph = getStoryParagraphs(story)[0];

  return (
    richTextToPlainText(header?.sub_titel) ||
    richTextToPlainText(firstParagraph?.inhoud) ||
    SITE_DESCRIPTION
  );
}

export function summarizeText(text: string, maxLength = 180) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) {
    return clean;
  }

  return `${clean.slice(0, maxLength).trimEnd()}...`;
}

export function extractCurrentSlug(pathname: string) {
  const trimmed = pathname.replace(/^\/+|\/+$/g, "");
  return trimmed || "index";
}

export function isUtilitySlug(slug: string) {
  return slug === "english" || slug === "plattegrond";
}

export function buildSiteData(stories: Story[]) {
  const indexStory = stories.find((story) => story.full_slug === "index");
  const headerStory = stories.find((story) => story.full_slug === "website-header");
  const pageStories = stories.filter((story) => story.content?.component === "page");

  const menuItems = (indexStory?.content?.menu || []) as any[];
  const menuPairs = menuItems.reduce((items: any[], item: any, index: number) => {
    if (!item?.link?.cached_url) {
      return items;
    }

    const pairedImage = menuItems[index + 1]?.afbeelding?.filename || "";

    items.push({
      title: item.titel,
      slug: item.link.cached_url,
      href: normalizeLink(item.link.cached_url),
      accent: item.kleur || "#51872E",
      image: pairedImage,
    });

    return items;
  }, []);

  const pageLookup: Record<string, PageEntry> = Object.fromEntries(
    pageStories.map((story) => {
      const slug = story.full_slug || story.slug || "";
      const paragraphs = getStoryParagraphs(story);
      const firstParagraph = paragraphs[0];
      const menuMatch = menuPairs.find((item: any) => item.slug === slug);
      const sections = paragraphs
        .map((blok: any) => extractLeadingSectionHeading(blok.inhoud).heading)
        .filter(Boolean);

      const entry = {
        slug,
        href: getStoryLink(story),
        title: getStoryTitle(story),
        description: summarizeText(getStoryDescription(story)),
        summary: summarizeText(richTextToPlainText(firstParagraph?.inhoud) || getStoryDescription(story), 220),
        subtitle: richTextToPlainText(getStoryHeader(story)?.sub_titel),
        image: menuMatch?.image || "",
        accent: menuMatch?.accent || "#51872E",
        publishedAt: story.published_at,
        sections,
        story,
      };

      return [slug, entry];
    }),
  );

  const staticPages: Record<string, PageEntry> = {
    plattegrond: {
      slug: "plattegrond",
      href: "/plattegrond/",
      title: "Plattegrond",
      description: "Bekijk de plattegrond van de pluktuin en vind snel je weg.",
      summary: "Gebruik de plattegrond om snel je weg te vinden op het erf en in de pluktuin.",
      subtitle: "Vind snel je weg op het erf en in de pluktuin.",
      image: "/images/plattegrond.webp",
      accent: "#731519",
    },
  };

  const lookup: Record<string, PageEntry> = {
    ...pageLookup,
    ...staticPages,
  };

  const navGroups = NAV_GROUP_DEFINITIONS.map((group) => ({
    ...group,
    links: group.slugs.map((slug) => lookup[slug]).filter(Boolean),
  })).filter((group) => group.links.length > 0);

  const groupBySlug = Object.fromEntries(
    navGroups.flatMap((group) => group.links.map((link: any) => [link.slug, group])),
  );

  const utilityLinks = UTILITY_SLUGS.map((slug) => lookup[slug]).filter(Boolean);
  const featuredCards = FEATURED_SLUGS.map((slug) => lookup[slug]).filter(Boolean);
  const discoverCards = DISCOVER_SLUGS.map((slug) => lookup[slug]).filter(Boolean);
  const pageCards = menuPairs
    .filter((item: any) => lookup[item.slug])
    .map((item: any) => ({
      ...lookup[item.slug],
      image: item.image || lookup[item.slug].image,
      accent: item.accent || lookup[item.slug].accent,
    }));

  const openingStory = pageLookup["openingstijden-contact"]?.story;
  const openingParagraph = getStoryParagraphs(openingStory || {})[0];
  const contactSections = extractRichTextSections(openingParagraph?.inhoud);

  return {
    stories,
    headerMessage: richTextToPlainText(headerStory?.content?.info),
    headerImage: headerStory?.content?.header_foto?.filename || "",
    indexStory,
    pageLookup: lookup,
    pageCards,
    navGroups,
    groupBySlug,
    utilityLinks,
    featuredCards,
    discoverCards,
    contactSections,
  };
}
