(function (global) {
  "use strict";

  const GROUP_CONFIG = [
    { key: "added", label: "Ajouté", className: "is-added" },
    { key: "improved", label: "Amélioré", className: "is-improved" },
    { key: "fixed", label: "Corrigé", className: "is-fixed" },
    { key: "technical", label: "Technique", className: "is-technical" }
  ];

  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatFrDate(isoDate) {
    if (!isoDate) {
      return "";
    }
    const parts = String(isoDate).split("T")[0].split("-");
    if (parts.length === 3) {
      return parts[2] + "/" + parts[1] + "/" + parts[0];
    }
    return isoDate;
  }

  function channelBadgeClass(channel) {
    const val = String(channel || "stable").toLowerCase();
    if (val === "beta") {
      return "badge badge-warning";
    }
    if (val === "alpha") {
      return "badge badge-violet";
    }
    return "badge badge-success";
  }

  function releaseMatches(release, query, filterKey) {
    if (filterKey !== "all") {
      const items = release[filterKey];
      if (!Array.isArray(items) || items.length === 0) {
        return false;
      }
    }

    if (!query) {
      return true;
    }

    const q = query.toLowerCase();
    const haystack = [
      release.version,
      release.title,
      release.summary,
      release.channel,
      release.date
    ]
      .concat(release.added || [])
      .concat(release.improved || [])
      .concat(release.fixed || [])
      .concat(release.technical || [])
      .join(" ")
      .toLowerCase();

    return haystack.includes(q);
  }

  function renderReleases(container, countEl, releases, query, filterKey, copyFn) {
    const filtered = releases.filter(function (rel) {
      return releaseMatches(rel, query, filterKey);
    });

    if (countEl) {
      const n = filtered.length;
      countEl.textContent = n + (n > 1 ? " versions affichées" : " version affichée");
    }

    if (filtered.length === 0) {
      container.innerHTML =
        '<div class="empty-state">Aucune note de version ne correspond à votre filtre actuel.</div>';
      return;
    }

    const html = filtered
      .map(function (rel) {
        const groupsHtml = GROUP_CONFIG.map(function (grp) {
          if (filterKey !== "all" && filterKey !== grp.key) {
            return "";
          }
          const entries = Array.isArray(rel[grp.key]) ? rel[grp.key] : [];
          if (entries.length === 0) {
            return "";
          }
          const listItems = entries
            .map(function (item) {
              return "<li>" + escapeHtml(item) + "</li>";
            })
            .join("");

          return (
            '<div class="release-group">' +
            '<div class="release-group-title ' +
            grp.className +
            '">' +
            escapeHtml(grp.label) +
            "</div>" +
            "<ul>" +
            listItems +
            "</ul>" +
            "</div>"
          );
        }).join("");

        const sha = rel.sha256 ? String(rel.sha256) : "";
        const shortSha = sha ? sha.slice(0, 12) + "…" : "";

        return (
          '<article class="release-card">' +
          '<div class="release-head">' +
          "<div>" +
          '<div class="release-version-row">' +
          '<span class="release-version">v' +
          escapeHtml(rel.version) +
          "</span>" +
          '<span class="' +
          channelBadgeClass(rel.channel) +
          '">' +
          escapeHtml(rel.channel || "stable") +
          "</span>" +
          '<span class="badge">' +
          escapeHtml(formatFrDate(rel.date)) +
          "</span>" +
          "</div>" +
          '<h3 class="release-title">' +
          escapeHtml(rel.title) +
          "</h3>" +
          "</div>" +
          '<div class="release-tech-meta">' +
          (rel.binarySize ? '<span class="badge">' + escapeHtml(rel.binarySize) + "</span>" : "") +
          (sha
            ? '<button type="button" class="sim-btn" data-copy-sha="' +
              escapeHtml(sha) +
              '">SHA-256 : ' +
              escapeHtml(shortSha) +
              "</button>"
            : "") +
          "</div>" +
          "</div>" +
          (rel.summary ? '<p class="release-summary">' + escapeHtml(rel.summary) + "</p>" : "") +
          (groupsHtml ? '<div class="release-groups">' + groupsHtml + "</div>" : "") +
          "</article>"
        );
      })
      .join("");

    container.innerHTML = html;

    container.querySelectorAll("[data-copy-sha]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const val = btn.getAttribute("data-copy-sha");
        if (copyFn && val) {
          copyFn(val, "Empreinte SHA-256 copiée !");
        }
      });
    });
  }

  function splitLines(value) {
    return String(value || "")
      .split(/\r?\n/)
      .map(function (line) {
        return line.trim();
      })
      .filter(Boolean);
  }

  function psQuote(text) {
    return '"' + String(text || "").replace(/"/g, '`"') + '"';
  }

  function psArrayArg(flag, items) {
    if (!items || items.length === 0) {
      return "";
    }
    return " `" + "\n  " + flag + " @(" + items.map(psQuote).join(", ") + ")";
  }

  function initComposer(meta, copyFn) {
    const modal = document.getElementById("composer-modal");
    const openBtn = document.getElementById("open-composer-btn");
    const closeBtn = document.getElementById("close-composer-btn");
    const form = document.getElementById("composer-form");

    const fVersion = document.getElementById("comp-version");
    const fChannel = document.getElementById("comp-channel");
    const fDate = document.getElementById("comp-date");
    const fTitle = document.getElementById("comp-title");
    const fSummary = document.getElementById("comp-summary");
    const fAdded = document.getElementById("comp-added");
    const fImproved = document.getElementById("comp-improved");
    const fFixed = document.getElementById("comp-fixed");
    const fTechnical = document.getElementById("comp-technical");

    const psOut = document.getElementById("generated-ps-output");
    const jsonOut = document.getElementById("generated-json-output");
    const copyPsBtn = document.getElementById("copy-generated-ps");
    const copyJsonBtn = document.getElementById("copy-generated-json");

    if (!modal || !openBtn || !form) {
      return;
    }

    if (fDate && !fDate.value) {
      fDate.value = (meta && meta.releaseDate) || new Date().toISOString().slice(0, 10);
    }

    function updatePreview() {
      const version = (fVersion.value || "1.2.0").trim();
      const channel = fChannel.value || "stable";
      const date = fDate.value || new Date().toISOString().slice(0, 10);
      const title = (fTitle.value || "Mise à jour").trim();
      const summary = (fSummary.value || "").trim();

      const added = splitLines(fAdded.value);
      const improved = splitLines(fImproved.value);
      const fixed = splitLines(fFixed.value);
      const technical = splitLines(fTechnical.value);

      const jsonObj = {
        version: version,
        date: date,
        channel: channel,
        title: title,
        summary: summary,
        binarySize: (meta && meta.binary && meta.binary.sizeLabel) || "128,5 Ko",
        sha256: (meta && meta.binary && meta.binary.sha256) || "",
        added: added,
        improved: improved,
        fixed: fixed,
        technical: technical
      };

      const psCmd =
        ".\\scripts\\sync-from-app.ps1 -AddRelease `" +
        "\n  -Version " +
        psQuote(version) +
        " `" +
        "\n  -Channel " +
        psQuote(channel) +
        " `" +
        "\n  -Title " +
        psQuote(title) +
        (summary ? " `" + "\n  -Summary " + psQuote(summary) : "") +
        psArrayArg("-Added", added) +
        psArrayArg("-Improved", improved) +
        psArrayArg("-Fixed", fixed) +
        psArrayArg("-Technical", technical);

      psOut.textContent = psCmd;
      jsonOut.textContent = JSON.stringify(jsonObj, null, 2);
    }

    openBtn.addEventListener("click", function () {
      modal.hidden = false;
      updatePreview();
      fVersion.focus();
    });

    closeBtn.addEventListener("click", function () {
      modal.hidden = true;
    });

    modal.addEventListener("click", function (event) {
      if (event.target === modal) {
        modal.hidden = true;
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !modal.hidden) {
        modal.hidden = true;
      }
    });

    form.addEventListener("input", updatePreview);

    copyPsBtn.addEventListener("click", function () {
      if (copyFn) {
        copyFn(psOut.textContent, "Commande PowerShell copiée !");
      }
    });

    copyJsonBtn.addEventListener("click", function () {
      if (copyFn) {
        copyFn(jsonOut.textContent, "Objet JSON copié !");
      }
    });

    updatePreview();
  }

  function initChangelogUI(data, copyFn) {
    const listEl = document.getElementById("changelog-list");
    const countEl = document.getElementById("changelog-count");
    const searchEl = document.getElementById("changelog-search");
    const filtersEl = document.getElementById("changelog-filters");
    const sourceBadge = document.getElementById("data-source-badge");

    if (!listEl) {
      return;
    }

    const releases = (data.changelog && Array.isArray(data.changelog.releases))
      ? data.changelog.releases
      : [];

    if (sourceBadge) {
      sourceBadge.textContent = data.source === "live-json"
        ? "data/changelog.json (direct)"
        : "fallback-data.js (mode fichier local)";
    }

    let currentQuery = "";
    let currentFilter = "all";

    function updateList() {
      renderReleases(listEl, countEl, releases, currentQuery, currentFilter, copyFn);
    }

    if (searchEl) {
      searchEl.addEventListener("input", function () {
        currentQuery = searchEl.value.trim();
        updateList();
      });
    }

    if (filtersEl) {
      filtersEl.querySelectorAll(".filter-pill").forEach(function (pill) {
        pill.addEventListener("click", function () {
          filtersEl.querySelectorAll(".filter-pill").forEach(function (other) {
            other.classList.remove("is-active");
          });
          pill.classList.add("is-active");
          currentFilter = pill.getAttribute("data-filter") || "all";
          updateList();
        });
      });
    }

    updateList();
    initComposer(data.meta, copyFn);
  }

  global.PopUpChangelogUI = {
    init: initChangelogUI,
    formatFrDate: formatFrDate
  };
})(window);
