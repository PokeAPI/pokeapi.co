import {defineConfig} from "astro/config";
import starlight from "@astrojs/starlight";
import starlightOpenAPI, {createOpenAPISidebarGroup, openAPISidebarGroups} from "starlight-openapi";
import tailwindcss from "@tailwindcss/vite";
import {parse, stringify} from "yaml";
import {bundle} from "@readme/openapi-parser";
import {mkdir, readFile, writeFile} from "node:fs/promises";
import {existsSync} from "node:fs";
import {resolve} from "node:path";
import {
  getMissingOpenAPITranslations,
  injectOpenAPIExamples,
  translateOpenAPISchema,
} from "./src/utils/openapi-schema.mjs";
import {editorThemeCss} from "./src/utils/editor-theme.mjs";
import {openAPILocales} from "./src/data/openapi-locales.mjs";

async function processOpenAPISchema(schemaUrl) {
  const publicDir = resolve("./public");
  const localSchemaPath = resolve(publicDir, "openapi.yml");
  let schema;
  try {
    schema = await bundle(schemaUrl);
    await injectOpenAPIExamples(schema);

    await mkdir(publicDir, {recursive: true});
    await writeFile(localSchemaPath, stringify(schema), "utf-8");
  } catch (err) {
    if (existsSync(localSchemaPath)) {
      schema = parse(await readFile(localSchemaPath, "utf-8"));
    } else {
      throw err;
    }
  }

  await mkdir(resolve("./.astro"), {recursive: true});
  const localized = {};
  for (const locale of openAPILocales) {
    const descriptions = JSON.parse(
      await readFile(resolve(`./src/i18n/${locale.directory}/openapi-operations.json`), "utf-8")
    );
    const summaries = JSON.parse(
      await readFile(resolve(`./src/i18n/${locale.directory}/openapi-resources.json`), "utf-8")
    );
    const missing = getMissingOpenAPITranslations(schema, descriptions, summaries);
    // Untranslated text stays in English, so a change in the upstream schema never breaks the build.
    const untranslated = [...missing.summaries, ...missing.descriptions];
    if (untranslated.length) {
      console.warn(
        `Missing OpenAPI translations for ${locale.lang} (shown in English): ${missing.summaries.length} summaries and ${missing.descriptions.length} descriptions.\n` +
          untranslated.map((text) => `  - ${JSON.stringify(text)}`).join("\n")
      );
    }
    const localizedSchemaPath = resolve(`./.astro/openapi.${locale.directory}.yml`);
    await writeFile(localizedSchemaPath, stringify(translateOpenAPISchema(schema, descriptions, summaries)), "utf-8");
    localized[locale.directory] = `./.astro/openapi.${locale.directory}.yml`;
  }

  return {english: "./public/openapi.yml", localized};
}

const openAPILocaleSidebarGroups = Object.fromEntries(
  openAPILocales.map((locale) => [locale.directory, createOpenAPISidebarGroup()])
);
const openAPISchemas = await processOpenAPISchema(
  "https://raw.githubusercontent.com/PokeAPI/pokeapi/master/openapi.yml"
);
const openAPISnippets = {
  operation: {
    clients: {
      go: ["nethttp"],
      java: ["okhttp", "nethttp"],
      javascript: ["fetch", "axios"],
      rust: ["reqwest"],
      shell: ["curl", "wget"],
    },
    default: {
      target: "javascript",
      client: "fetch",
    },
  },
};

console.log("SITE_URL:", process.env.SITE_URL);
console.log("BASE_URL:", process.env.BASE_URL);

export default defineConfig({
  site: process.env.SITE_URL || "https://pokeapi.co",
  base: process.env.BASE_URL || "/",
  trailingSlash: "always",
  integrations: [
    starlight({
      title: "PokéAPI",
      defaultLocale: "root",
      locales: {
        root: {label: "English", lang: "en"},
        "pt-br": {label: "Português (Brasil)", lang: "pt-BR"},
      },
      favicon: "/favicon.svg",
      tableOfContents: {
        maxHeadingLevel: 4,
      },
      routeMiddleware: "./src/routeData.ts",
      lastUpdated: true,
      editLink: {baseUrl: "https://github.com/PokeAPI/pokeapi.co/edit/master/"},
      components: {
        Hero: "./src/components/hero/Hero.astro",
        PageTitle: "./src/components/markdown/DocPageTitle.astro",
        Sidebar: "./src/components/header/PokeSidebar.astro",
        Footer: "./src/components/footer/PokePageFrame.astro",
        PageFrame: "./src/components/footer/PokePageFrame.astro",
        Header: "./src/components/header/PokeHeader.astro",
        SocialIcons: "./src/components/header/SocialIcons.astro",
        ThemeSelect: "./src/components/header/ThemeToggle.astro",
        MarkdownContent: "./src/components/markdown/PokeMarkdownContent.astro",
      },
      head: [
        {
          tag: "link",
          attrs: {
            rel: "preload",
            href: "/Inter.woff2",
            as: "font",
            type: "font/woff2",
            crossorigin: true,
          },
        },
        {
          tag: "link",
          attrs: {
            rel: "preload",
            href: "/pokemon-solid-subset.woff2",
            as: "font",
            type: "font/woff2",
            crossorigin: true,
          },
        },
        {tag: "style", content: editorThemeCss},
      ],
      customCss: ["./src/styles/global.css"],
      logo: {
        src: "./public/pokeapi_256.png",
        replacesTitle: true,
      },
      social: [
        {
          icon: "discord",
          label: "Discord",
          href: "https://discord.gg/BpjJcKK4TC",
        },
        {
          icon: "github",
          label: "Github",
          href: "https://github.com/pokeapi/pokeapi",
        },
      ],
      plugins: [
        starlightOpenAPI([
          {
            base: `/v2/openapi`,
            schema: openAPISchemas.english,
            sidebar: {label: "__openapi_root__", tags: {sort: "alphabetical"}},
            snippets: openAPISnippets,
          },
          ...openAPILocales.map((locale) => ({
            base: `/${locale.directory}/v2/openapi`,
            schema: openAPISchemas.localized[locale.directory],
            sidebar: {
              group: openAPILocaleSidebarGroups[locale.directory],
              label: `__openapi_${locale.directory}__`,
              tags: {sort: "alphabetical"},
            },
            snippets: openAPISnippets,
          })),
        ]),
      ],
      sidebar: [
        {
          label: "About",
          translations: {"pt-BR": "Sobre"},
          link: "about",
        },
        {
          label: "API",
          translations: {"pt-BR": "API"},
          items: [
            {
              label: "V2",
              translations: {"pt-BR": "V2"},
              link: "v2",
            },
            ...openAPISidebarGroups,
            ...Object.values(openAPILocaleSidebarGroups),
          ],
        },
        {
          label: "GraphQL",
          translations: {"pt-BR": "GraphQL"},
          link: "graphql",
          badge: {text: "v1beta", variant: "default", class: "api-version-badge"},
        },
        {
          label: "Sprites",
          translations: {"pt-BR": "Sprites"},
          link: "sprites",
        },
        {
          label: "How-To Guides",
          translations: {"pt-BR": "Guias"},
          collapsed: true,
          items: [{autogenerate: {directory: "how-tos"}}],
        },
      ],
    }),
  ],
  vite: {plugins: [tailwindcss()]},
});
