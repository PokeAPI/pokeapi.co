import {getExampleResponse} from "./api-examples.mjs";

// Supply complete response examples before Starlight tries to synthesize partial ones.
export async function injectOpenAPIExamples(schema, loadExample = getExampleResponse) {
  await Promise.all(
    Object.entries(schema.paths ?? {}).map(async ([path, item]) => {
      const media = item.get?.responses?.["200"]?.content?.["application/json"];
      if (!media || media.example !== undefined || media.examples !== undefined) return;

      const hasParameters = /\{[^}]+\}/.test(path);
      const exampleUrl = new URL(path.replace(/\{[^}]+\}/g, "1"), "https://pokeapi.co");
      if (!hasParameters && path !== "/api/v2/meta/") exampleUrl.searchParams.set("limit", "2");
      media.example = await loadExample(exampleUrl.href);
    })
  );
}

export function translateOpenAPISchema(schema, descriptions, summaries) {
  const translated = structuredClone(schema);

  function visit(value) {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== "object") return;

    for (const [key, child] of Object.entries(value)) {
      if (key === "example" || key === "examples") continue;
      if (typeof child === "string" && key === "description") {
        value[key] = descriptions[child] ?? child;
      } else if (typeof child === "string" && key === "summary") {
        value[key] = summaries[child] ?? child;
      } else {
        visit(child);
      }
    }
  }

  visit(translated);
  return translated;
}

export function getMissingOpenAPITranslations(schema, descriptions, summaries) {
  const missingDescriptions = new Set();
  const missingSummaries = new Set();

  function visit(value) {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== "object") return;

    for (const [key, child] of Object.entries(value)) {
      if (key === "example" || key === "examples") continue;
      if (key === "description" && typeof child === "string" && child.trim() && !descriptions[child]) {
        missingDescriptions.add(child);
      } else if (key === "summary" && typeof child === "string" && child.trim() && !summaries[child]) {
        missingSummaries.add(child);
      }
      visit(child);
    }
  }

  visit(schema);
  return {
    descriptions: [...missingDescriptions],
    summaries: [...missingSummaries],
  };
}
