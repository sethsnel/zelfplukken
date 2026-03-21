import rss from "@astrojs/rss";
import { useStoryblokApi } from "@storyblok/astro";
import { SITE_DESCRIPTION, SITE_TITLE } from "../consts";

const EXCLUDED_SLUGS = new Set(["index", "website-header"]);

function richTextToPlainText(node) {
  if (!node) {
    return "";
  }

  if (typeof node === "string") {
    return node;
  }

  if (Array.isArray(node)) {
    return node.map(richTextToPlainText).join(" ").trim();
  }

  const text = typeof node.text === "string" ? node.text : "";
  const content = Array.isArray(node.content) ? richTextToPlainText(node.content) : "";

  return [text, content].filter(Boolean).join(" ").trim();
}

function getStoryTitle(story) {
  const headerBlock = story.content?.body?.find((blok) => blok.component === "pagina_header");
  return headerBlock?.titel || story.name;
}

function getStoryDescription(story) {
  const headerBlock = story.content?.body?.find((blok) => blok.component === "pagina_header");
  const paragraphBlock = story.content?.body?.find((blok) => blok.component === "paragraaf");

  const description =
    richTextToPlainText(headerBlock?.sub_titel) ||
    richTextToPlainText(paragraphBlock?.inhoud);

  return description || SITE_DESCRIPTION;
}

function getStoryLink(story) {
  return story.full_slug === "index" ? "/" : `/${story.full_slug}/`;
}

export async function GET(context) {
  const storyblokApi = useStoryblokApi();
  const { data } = await storyblokApi.get("cdn/stories", {
    version: "published",
    per_page: 100,
    sort_by: "published_at:desc",
  });

  const stories = (data?.stories || []).filter((story) => {
    return !story.is_folder && !EXCLUDED_SLUGS.has(story.full_slug);
  });

  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: context.site,
    items: stories.map((story) => ({
      title: getStoryTitle(story),
      description: getStoryDescription(story),
      link: getStoryLink(story),
      pubDate: new Date(story.published_at || story.first_published_at || story.created_at),
    })),
  });
}
