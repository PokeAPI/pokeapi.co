/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

declare namespace StarlightApp {
  type UIStrings = typeof import("./content/i18n/en.json");
  interface I18n extends UIStrings {}
}
