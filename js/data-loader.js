(function (global) {
  "use strict";

  async function fetchJson(url) {
    const response = await fetch(url, { cache: "no-cache" });
    if (!response.ok) {
      throw new Error("HTTP " + response.status + " sur " + url);
    }
    return response.json();
  }

  async function loadSiteData() {
    const fallback = global.POPUP_BUREAU_FALLBACK || { meta: {}, changelog: { releases: [] } };

    try {
      const results = await Promise.all([
        fetchJson("data/site-meta.json"),
        fetchJson("data/changelog.json")
      ]);

      return {
        meta: results[0],
        changelog: results[1],
        source: "live-json"
      };
    } catch (error) {
      return {
        meta: fallback.meta,
        changelog: fallback.changelog,
        source: "fallback",
        error: error
      };
    }
  }

  global.PopUpDataLoader = {
    loadSiteData: loadSiteData
  };
})(window);
