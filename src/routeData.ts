import {defineRouteMiddleware} from "@astrojs/starlight/route-data";
import {readFileSync, existsSync} from "node:fs";
import {resolve} from "node:path";
import {parse} from "yaml";
import {endpointAnchor} from "./utils/resource-anchors";
import resourceLists from "./data/operations/resource-lists.json";
import berries from "./data/operations/berries.json";
import contests from "./data/operations/contests.json";
import encounters from "./data/operations/encounters.json";
import evolution from "./data/operations/evolution.json";
import games from "./data/operations/games.json";
import items from "./data/operations/items.json";
import locations from "./data/operations/locations.json";
import machines from "./data/operations/machines.json";
import moves from "./data/operations/moves.json";
import pokemon from "./data/operations/pokemon.json";
import utility from "./data/operations/utility.json";
import { getOpenAPIDictionaries } from "./utils/openapi-dictionaries";

const tocMapping: Record<string, any[]> = {
  "listas-de-recursos-e-paginação-grupo": resourceLists,
  "frutas-grupo": berries,
  "concursos-grupo": contests,
  "encontros-grupo": encounters,
  "evolução-grupo": evolution,
  "jogos-grupo": games,
  "itens-grupo": items,
  "locais-grupo": locations,
  "máquinas-grupo": machines,
  "golpes-grupo": moves,
  "pokémon-grupo": pokemon,
  "utilitários-grupo": utility,
  "resource-listspagination-group": resourceLists,
  "berries-group": berries,
  "contests-group": contests,
  "encounters-group": encounters,
  "evolution-group": evolution,
  "games-group": games,
  "items-group": items,
  "locations-group": locations,
  "machines-group": machines,
  "moves-group": moves,
  "pokemon-group": pokemon,
  "utility-group": utility,
};

// starlight-openapi names its sidebar groups after the schema tags, which stay in English to keep URLs stable.
function translateTag(tag: string, labels: Record<string, string>) {
  return labels[tag.charAt(0).toUpperCase() + tag.slice(1)] ?? tag;
}

function translateTagGroups(entries: any[], labels: Record<string, string>) {
  for (const entry of entries) {
    if (entry.type !== "group") continue;
    entry.label = translateTag(entry.label, labels);
    translateTagGroups(entry.entries, labels);
  }
}

function flattenLinks(entries: any[]): any[] {
  return entries.flatMap((entry) => (entry.type === "group" ? flattenLinks(entry.entries) : [entry]));
}

// The sidebar holds one OpenAPI group per locale, so previous/next can point into another language.
function keepPaginationInLocale(route: any) {
  const links = flattenLinks(route.sidebar);
  const isForeign = (href: string) => {
    const match = href.match(/(?:\/([a-z]{2}-[a-z]{2}))?\/v2\/openapi(?:\/|$)/);
    return match !== null && match[1] !== route.locale;
  };

  for (const [direction, step] of [
    ["prev", -1],
    ["next", 1],
  ] as const) {
    const link = route.pagination[direction];
    if (!link || !isForeign(link.href)) continue;
    let index = links.findIndex((entry) => entry.href === link.href);
    while (links[index] && isForeign(links[index].href)) index += step;
    route.pagination[direction] = links[index];
  }
}

const PageCategory = {
  OPENAPI: "openapi",
  GUIDES: "guides",
  API_V2: "api-v2",
  DOCUMENTATION: "documentation",
} as const;

type PageCategoryType = typeof PageCategory[keyof typeof PageCategory];

const CATEGORY_KEYWORDS: Record<PageCategoryType, string[]> = {
  [PageCategory.OPENAPI]: ["openapi", "swagger", "schema", "endpoints", "developer", "reference"],
  [PageCategory.GUIDES]: ["guide", "tutorial", "how-to", "integration", "examples"],
  [PageCategory.API_V2]: ["explorer", "console", "RESTful", "resource", "endpoints"],
  [PageCategory.DOCUMENTATION]: ["documentation", "RESTful", "web service"],
};

function stripMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^\s()]+(?:\([^\s)]+\))?[^\s()]*\)/g, "$1") // Strip links (handles nested parens)
    .replace(/[\*_]{1,3}/g, "") // Strip bold/italic markup
    .replace(/`([^`]+)`/g, "$1") // Strip inline code blocks
    .replace(/<[^>]*>/g, "") // Strip raw HTML tags
    .replace(/\s*\r?\n\s*/g, " ") // Clean newlines to spaces
    .trim();
}

const openapiDescriptions: Record<string, string> = {};
const openapiDescriptionSources: Record<string, string> = {};
const openapiTagDescriptions: Record<string, string> = {};
const openapiTagDescriptionSources: Record<string, string> = {};
let openapiInfoDescription = "";
let openapiInfoDescriptionSource = "";

try {
  const schemaPath = resolve("./public/openapi.yml");
  if (existsSync(schemaPath)) {
    const schemaFile = readFileSync(schemaPath, "utf-8");
    const schema = parse(schemaFile);
    if (schema) {
      if (schema.info && schema.info.description) {
        openapiInfoDescriptionSource = schema.info.description;
        openapiInfoDescription = stripMarkdown(schema.info.description);
      }
      
      if (schema.tags && Array.isArray(schema.tags)) {
        for (const tagObj of schema.tags) {
          if (tagObj && typeof tagObj === "object" && "name" in tagObj && "description" in tagObj) {
            let tagDesc = tagObj.description || "";
            openapiTagDescriptionSources[tagObj.name.toLowerCase()] = tagDesc;
            if (tagObj.externalDocs && typeof tagObj.externalDocs === "object" && tagObj.externalDocs.description) {
              tagDesc += " " + tagObj.externalDocs.description;
            }
            openapiTagDescriptions[tagObj.name.toLowerCase()] = stripMarkdown(tagDesc);
          }
        }
      }

      if (schema.paths) {
        for (const [pathKey, pathItem] of Object.entries(schema.paths)) {
          if (pathItem && typeof pathItem === "object" && pathItem !== null) {
            for (const [method, operation] of Object.entries(pathItem)) {
              if (operation && typeof operation === "object" && operation !== null && "operationId" in operation) {
                const op = operation as any;
                const descriptionText = op.description || op.summary || "";
                if (descriptionText) {
                  openapiDescriptionSources[op.operationId] = descriptionText;
                  openapiDescriptions[op.operationId] = stripMarkdown(descriptionText);
                }
              }
            }
          }
        }
      }
    }
  }
} catch (e) {
  console.warn("[routeData.ts] Failed to parse openapi.yml:", e);
}

export const onRequest = defineRouteMiddleware(async (context, next) => {
  const { starlightRoute } = context.locals;

  const routeId = starlightRoute.id || "";
  const { labels, translations } = getOpenAPIDictionaries(starlightRoute.locale);
  const localePrefix = starlightRoute.locale ? `${starlightRoute.locale}/` : "";
  const normalizedRouteId = routeId.startsWith(localePrefix) ? routeId.slice(localePrefix.length) : routeId;
  let calculatedCategory: PageCategoryType = PageCategory.DOCUMENTATION;
  if (normalizedRouteId.startsWith("v2/openapi")) {
    calculatedCategory = PageCategory.OPENAPI;
  } else if (normalizedRouteId.startsWith("how-tos")) {
    calculatedCategory = PageCategory.GUIDES;
  } else if (normalizedRouteId.startsWith("v2")) {
    calculatedCategory = PageCategory.API_V2;
  }

  // starlight-openapi fills its sidebar groups in a later middleware.
  await next();
  keepPaginationInLocale(starlightRoute);

  if (labels) {
    translateTagGroups(starlightRoute.sidebar, labels);

    // Previous/next links copy the schema-based sidebar labels before the sidebar component translates them.
    const { prev, next: following } = starlightRoute.pagination;
    for (const link of [prev, following]) {
      if (link?.href.includes("/v2/openapi/")) {
        link.label = labels[link.label] ?? link.label;
      }
    }

    if (normalizedRouteId.startsWith("v2/openapi/operations/tags/")) {
      const tagName = normalizedRouteId.split("/").filter(Boolean).pop() ?? "";
      const data = (starlightRoute.entry as any)?.data;
      if (tagName && data) data.title = translateTag(tagName, labels);
    }
  }

  const entryData = (starlightRoute.entry as any)?.data || {};
  const category = entryData.category || calculatedCategory;

  let description = entryData.description;
  if (!description) {
    if (normalizedRouteId.startsWith("v2/openapi")) {
      let schemaDesc = "";
      if (normalizedRouteId === "v2/openapi" || normalizedRouteId === "v2/openapi/") {
        const localizedInfoDescription = translations?.[openapiInfoDescriptionSource];
        schemaDesc = stripMarkdown(
          localizedInfoDescription ||
            openapiInfoDescription ||
            "Full developer API schemas and interactive endpoint specifications for PokéAPI."
        );
      } else if (normalizedRouteId.startsWith("v2/openapi/operations/tags/")) {
        const tagName = normalizedRouteId.replace("v2/openapi/operations/tags/", "").replace(/\/$/, "").toLowerCase();
        const localizedTagDescription = translations?.[openapiTagDescriptionSources[tagName]];
        schemaDesc = stripMarkdown(
          localizedTagDescription ||
            openapiTagDescriptions[tagName] ||
            `API reference lists for all endpoints tagged under ${tagName}.`
        );
      } else if (normalizedRouteId.startsWith("v2/openapi/operations/")) {
        const operationId = normalizedRouteId.replace("v2/openapi/operations/", "").replace(/\/$/, "");
        const sourceDescription = openapiDescriptionSources[operationId];
        const localizedDescription = translations?.[sourceDescription];
        schemaDesc = stripMarkdown(localizedDescription || openapiDescriptions[operationId] || "");
      }
      
      const endpointName = starlightRoute.title || "this resource";
      description = schemaDesc || `Interactive API documentation for PokéAPI's ${endpointName} endpoint. View specifications, request schemas, parameters, and code samples.`;
    } else if (routeId.startsWith("how-tos")) {
      description = `Learn how to integrate and use PokéAPI with different libraries, frameworks, and patterns.`;
    } else {
      description = `The RESTful Pokémon API.`;
    }
    
    if (starlightRoute.entry?.data) {
      starlightRoute.entry.data.description = description;
    }
  }

  const baseKeywords = ["pokeapi", "pokemon", "api"];
  const categorySpecific = CATEGORY_KEYWORDS[calculatedCategory];
  
  let customKeywords: string[] = [];
  if (entryData.keywords) {
    customKeywords = Array.isArray(entryData.keywords)
      ? entryData.keywords
      : entryData.keywords.split(",").map((k: string) => k.trim());
  }

  const mergedKeywords = Array.from(new Set([...baseKeywords, ...categorySpecific, ...customKeywords]));
  const keywordsStr = mergedKeywords.join(", ");

  starlightRoute.head.push(
    {
      tag: "meta",
      attrs: {name: "theme-color", content: "#ef4444", media: "(prefers-color-scheme: light)"},
    },
    {
      tag: "meta",
      attrs: {name: "theme-color", content: "#2563eb", media: "(prefers-color-scheme: dark)"},
    },
    {
      tag: "meta",
      attrs: {name: "category", content: category},
    },
    {
      tag: "meta",
      attrs: {name: "keywords", content: keywordsStr},
    },
    {
      tag: "meta",
      attrs: {name: "robots", content: routeId === "404" ? "noindex, follow" : "index, follow"},
    },
  );

  const hasDescTag = starlightRoute.head.some((tag: any) => tag.attrs?.name === "description");
  if (!hasDescTag && description) {
    starlightRoute.head.push({
      tag: "meta",
      attrs: {name: "description", content: description},
    });
  }

  if (/^v2(\/index)?$/.test(normalizedRouteId)) {
    if (starlightRoute.toc && starlightRoute.toc.items) {
      starlightRoute.toc.items = starlightRoute.toc.items.map((item) => {
        const endpoints = tocMapping[item.slug];
 
        if (endpoints) {
          const children = endpoints.map((endpoint) => ({
            depth: 3,
            slug: endpointAnchor(endpoint),
            text: labels?.[endpoint.name] ?? endpoint.name,
            children: [],
          }));

          return {
            ...item,
            children: [...item.children, ...children],
          };
        }

        return item;
      });
    }
  }
});
