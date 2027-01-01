(function () {
  "use strict";

  // Set to true to show numeric bounds and character limits in OpenAPI docs.
  var showOpenAPILimits = true;

  var content = document.querySelector(".sl-markdown-content");
  if (!content || !content.querySelector(".sl-openapi-section, sl-openapi-snippet-picker, .sl-openapi-keys")) return;

  var findWithin = function (root, selector) {
    var matches = Array.from(root.querySelectorAll(selector));
    if (root.matches(selector)) matches.unshift(root);
    return matches;
  };

  var themeOpenAPIBadges = function (root) {
    if (!showOpenAPILimits) {
      findWithin(root, ".sl-openapi-tag").forEach(function (tag) {
        if (/^(?:>=?|<=?)\s*-?\d+(?:\.\d+)?(?: characters)?$/.test(tag.textContent.trim())) {
          tag.style.setProperty("display", "none", "important");
          var group = tag.closest(".sl-openapi-tags");
          if (
            group &&
            Array.from(group.querySelectorAll(".sl-openapi-tag")).every(function (item) {
              return item.style.display === "none";
            })
          ) {
            group.style.setProperty("display", "none", "important");
          }
        }
      });
    }

    var types = findWithin(root, ".sl-openapi-type");
    var validTypes = ["integer", "number", "string", "boolean", "object", "array"];

    types.forEach(function (el) {
      if (el.dataset.themed) return;
      el.dataset.themed = "true";
      var txt = el.textContent.trim().toLowerCase();
      var typeParts = txt.split("|").map(function (part) {
        return part.trim();
      });
      var nullable = typeParts.includes("null");
      if (nullable) {
        txt = typeParts
          .filter(function (part) {
            return part !== "null";
          })
          .join(" | ");
      }

      if (txt === "array<object>") {
        txt = "array";
      }

      if (validTypes.includes(txt)) {
        el.innerHTML =
          '\n          <span class="type-badge type-badge--' +
          txt +
          '">\n            <span class="type-badge-icon type-badge-icon--' +
          txt +
          '"></span>\n            <span>' +
          txt +
          (nullable ? "?" : "") +
          "</span>\n          </span>\n        ";
        el.style.color = "inherit";
        el.style.fontWeight = "inherit";
        el.style.marginInlineEnd = "0";
      } else if (nullable) {
        el.textContent = txt + "?";
      }
    });

    findWithin(root, ".sl-openapi-schema-objects").forEach(function (heading) {
      var tabs = heading.nextElementSibling;
      if (tabs?.tagName !== "STARLIGHT-TABS") return;

      var labels = Array.from(tabs.querySelectorAll('[role="tab"]')).map(function (tab) {
        return tab.textContent.trim().toLowerCase();
      });
      if (labels.length !== 2 || !labels.includes("object") || !labels.includes("null")) return;

      if (tabs.querySelector('[role="tabpanel"] > :not(details):not(div:has(> .sl-openapi-type))')) return;

      var objectPanel = tabs.querySelector('[role="tabpanel"]:not([hidden])');
      var objectDetails = objectPanel?.querySelector(":scope > details");
      if (!objectDetails) return;

      var typeLabel = objectDetails.querySelector("summary .type-badge > span:last-child");
      if (typeLabel && !typeLabel.textContent.endsWith("?")) typeLabel.append("?");
      tabs.parentElement.insertBefore(objectDetails, tabs);
      heading.remove();
      tabs.remove();
    });

    findWithin(root, "sl-openapi-snippet-picker").forEach(function (picker) {
      if (picker.dataset.customized) return;

      var select = picker.querySelector("select");
      if (!select) return;
      picker.dataset.customized = "true";

      var label = picker.querySelector("label");
      if (label) {
        label.style.display = "none";
      }

      var wrapper = document.createElement("div");
      wrapper.className = "custom-select-dropdown";

      var button = document.createElement("button");
      button.className = "custom-select-trigger";
      button.type = "button";

      var getSelectedText = function () {
        var activeOpt = select.options[select.selectedIndex];
        return activeOpt ? activeOpt.text : "Select Language";
      };

      button.innerHTML =
        '\n        <span class="trigger-label">' +
        getSelectedText() +
        '</span>\n        <svg class="trigger-caret" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>\n      ';

      var menu = document.createElement("div");
      menu.className = "custom-select-menu";

      var createOption = function (opt) {
        var item = document.createElement("button");
        item.className = "custom-select-item";
        item.type = "button";
        item.dataset.value = opt.value;
        item.textContent = opt.text;

        if (opt.selected) {
          item.classList.add("is-active");
        }

        item.addEventListener("click", function (e) {
          e.stopPropagation();
          select.value = opt.value;
          select.dispatchEvent(new Event("change", {bubbles: true}));

          wrapper.querySelectorAll(".custom-select-item").forEach(function (i) {
            i.classList.remove("is-active");
          });
          item.classList.add("is-active");
          button.querySelector(".trigger-label").textContent = opt.text;

          menu.classList.remove("is-open");
        });

        return item;
      };

      var groups = select.querySelectorAll("optgroup");
      if (groups.length > 0) {
        groups.forEach(function (group) {
          var section = document.createElement("div");
          section.className = "custom-select-group";
          section.setAttribute("role", "group");
          section.setAttribute("aria-label", group.label);
          var groupTitle = document.createElement("div");
          groupTitle.className = "custom-select-group-title";
          groupTitle.textContent = group.label;
          section.appendChild(groupTitle);

          group.querySelectorAll("option").forEach(function (opt) {
            section.appendChild(createOption(opt));
          });
          menu.appendChild(section);
        });
      } else {
        select.querySelectorAll("option").forEach(function (opt) {
          menu.appendChild(createOption(opt));
        });
      }

      button.addEventListener("click", function (e) {
        e.stopPropagation();
        var isOpen = menu.classList.contains("is-open");
        document.querySelectorAll(".custom-select-menu").forEach(function (m) {
          m.classList.remove("is-open");
        });
        if (!isOpen) {
          menu.classList.add("is-open");
        }
      });

      document.addEventListener("click", function () {
        menu.classList.remove("is-open");
      });

      wrapper.appendChild(button);
      wrapper.appendChild(menu);
      picker.appendChild(wrapper);
    });

    findWithin(root, ".sl-openapi-key-description").forEach(function (description) {
      if (!description.closest(".sl-openapi-key-description .sl-openapi-keys")) return;
      if (description.querySelector(":scope > .sl-openapi-key-meta")) return;
      var metadata = Array.from(description.children).filter(function (child) {
        return child.matches(".sl-openapi-markdown, .sl-openapi-tags, div:has(> .sl-openapi-type)");
      });
      if (metadata.length < 2 || !description.querySelector(":scope > details")) return;
      var meta = document.createElement("div");
      meta.className = "sl-openapi-key-meta";
      description.insertBefore(meta, metadata[0]);
      metadata.forEach(function (child) {
        meta.appendChild(child);
      });
    });

    findWithin(root, ".sl-openapi-keys").forEach(function (keysContainer) {
      if (keysContainer.closest(".sl-openapi-key-description")) return;
      if (keysContainer.querySelector(".sl-openapi-key-header")) return;

      var section = keysContainer.closest(".sl-openapi-section");
      var heading = section?.querySelector(":scope > .sl-heading-wrapper > .sl-openapi-heading");
      var isParameters = /^(Path|Query|Header|Cookie) Parameters$/.test(heading?.textContent.trim() || "");
      if (isParameters) keysContainer.classList.add("sl-openapi-parameter-keys");
      else keysContainer.classList.add("sl-openapi-response-keys");

      var header = document.createElement("div");
      header.className = "sl-openapi-key-header";
      header.innerHTML = isParameters
        ? '\n        <div class="sl-openapi-key-header-name">Field / Parameter</div>\n        <div class="sl-openapi-key-header-description"><span class="mobile-type-label">Type & </span>Description</div>\n        <div class="sl-openapi-key-header-type">Type</div>\n      '
        : '\n        <div class="sl-openapi-key-header-name">Field</div>\n        <div class="sl-openapi-key-header-description">Description</div>\n        <div class="sl-openapi-key-header-type">Type</div>\n      ';
      keysContainer.prepend(header);
    });
  };

  themeOpenAPIBadges(content);
  var observer = new MutationObserver(function (records) {
    records.forEach(function (record) {
      record.addedNodes.forEach(function (node) {
        if (node instanceof Element) themeOpenAPIBadges(node);
      });
    });
  });
  observer.observe(content, {
    childList: true,
    subtree: true,
  });
})();

// starlight-openapi has no translation option for its own labels, so translate them here.
(function () {
  "use strict";
  if (document.documentElement.lang !== "pt-BR" || !/\/v2\/openapi(\/|$)/.test(window.location.pathname)) return;

  var labels = {
    Operations: "Operações",
    Information: "Informações",
    Authentication: "Autenticação",
    Authorizations: "Autorizações",
    Parameters: "Parâmetros",
    "Path Parameters": "Parâmetros de caminho",
    "Query Parameters": "Parâmetros de consulta",
    "Header Parameters": "Parâmetros de cabeçalho",
    "Cookie Parameters": "Parâmetros de cookie",
    "Request Body": "Corpo da requisição",
    Responses: "Respostas",
    Headers: "Cabeçalhos",
    Example: "Exemplo",
    Examples: "Exemplos",
    Deprecated: "Obsoleto",
    None: "Nenhuma",
    "Any of": "Qualquer um de",
    "Any of:": "Qualquer um de:",
    "One of": "Um de",
    "One of:": "Um de:",
    "Select code sample": "Selecionar exemplo de código",
    "Code sample:": "Exemplo de código:",
    "OpenAPI version:": "Versão do OpenAPI:",
    Overview: "Visão geral",
    "Field / Parameter": "Campo / Parâmetro",
    Field: "Campo",
    Type: "Tipo",
    "Type &": "Tipo e",
    Description: "Descrição",
    "Media type": "Tipo de mídia",
    "More information": "Mais informações",
    "additional properties": "propriedades adicionais",
  };

  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  var node;
  while ((node = walker.nextNode())) {
    if (node.parentElement.closest("pre, code, script, style")) continue;
    var text = node.nodeValue.trim();
    var limit = text.match(/^(.*\d) characters$/);
    if (text === "required" && node.parentElement.closest('[class*="required"]')) {
      node.nodeValue = node.nodeValue.replace(text, "obrigatório");
    } else if (limit) {
      node.nodeValue = node.nodeValue.replace(text, limit[1] + " caracteres");
    } else if (Object.prototype.hasOwnProperty.call(labels, text)) {
      node.nodeValue = node.nodeValue.replace(text, labels[text]);
    } else {
      var heading = text.match(/^Section titled [“"](.+)[”"]$|^Seção intitulada “(.+)”$/);
      var title = heading && (heading[1] || heading[2]);
      if (title && labels[title]) node.nodeValue = node.nodeValue.replace(title, labels[title]);
    }
  }

  document.querySelectorAll('[aria-label="Toggle operation URLs"]').forEach(function (element) {
    element.setAttribute("aria-label", "Mostrar ou ocultar URLs da operação");
  });
})();
