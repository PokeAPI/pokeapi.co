// One folder of OpenAPI dictionaries per translated locale: src/i18n/<locale>/.
const dictionaries = import.meta.glob<Record<string, string>>("../i18n/*/openapi-{resources,operations}.json", {
  eager: true,
  import: "default",
});

export function getOpenAPIDictionaries(locale: string | undefined) {
  return {
    labels: dictionaries[`../i18n/${locale}/openapi-resources.json`],
    translations: dictionaries[`../i18n/${locale}/openapi-operations.json`],
  };
}
