(function (global) {
  "use strict";

  function showToast(message) {
    const region = document.getElementById("toast-region");
    if (!region) {
      return;
    }
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    region.appendChild(toast);

    global.setTimeout(function () {
      toast.remove();
    }, 2800);
  }

  async function copyToClipboard(text, successMessage) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
      }
      showToast(successMessage || "Copié dans le presse-papiers.");
    } catch (err) {
      showToast("Impossible de copier automatiquement.");
    }
  }

  function formatDateTimeFr(iso) {
    if (!iso) {
      return "";
    }
    const clean = String(iso).split("+")[0];
    const parts = clean.split("T");
    const dateParts = parts[0].split("-");
    if (dateParts.length !== 3) {
      return iso;
    }
    const frDate = dateParts[2] + "/" + dateParts[1] + "/" + dateParts[0];
    if (parts[1]) {
      return frDate + " " + parts[1].slice(0, 8);
    }
    return frDate;
  }

  function hydrateMetadata(meta) {
    if (!meta) {
      return;
    }

    const binary = meta.binary || {};
    const links = meta.links || {};
    const sizeBytesFormatted = typeof binary.sizeBytes === "number"
      ? binary.sizeBytes.toLocaleString("fr-FR") + " octets"
      : "";

    const values = {
      appName: meta.appName || "Pop-Up Bureau",
      description: meta.description || "",
      currentVersion: meta.currentVersion || "1.1.0",
      versionBadge: "v" + (meta.currentVersion || "1.1.0"),
      channelLabel: "Canal " + (meta.channel || "stable"),
      fileName: binary.fileName || "PopUpBureau.exe",
      sizeLabel: binary.sizeLabel || "128,5 Ko",
      sizeDetail: (binary.sizeLabel || "128,5 Ko") + (sizeBytesFormatted ? " (" + sizeBytesFormatted + ")" : ""),
      builtAtLabel: formatDateTimeFr(binary.builtAt),
      syncedAtLabel: formatDateTimeFr(meta.syncedAt).split(" ")[0],
      sha256: binary.sha256 || ""
    };

    document.querySelectorAll("[data-meta]").forEach(function (el) {
      const key = el.getAttribute("data-meta");
      if (Object.prototype.hasOwnProperty.call(values, key) && values[key]) {
        el.textContent = values[key];
      }
    });

    document.querySelectorAll("[data-meta-href]").forEach(function (el) {
      const key = el.getAttribute("data-meta-href");
      if (links[key]) {
        el.setAttribute("href", links[key]);
      }
    });

    const primaryDownload = document.getElementById("primary-download-link");
    if (primaryDownload) {
      if (links.localDownloadPath) {
        primaryDownload.setAttribute("href", links.localDownloadPath);
        primaryDownload.setAttribute("download", binary.fileName || "PopUpBureau.exe");
        primaryDownload.removeAttribute("target");
        primaryDownload.textContent = "Télécharger " + (binary.fileName || "PopUpBureau.exe");
      } else if (links.downloadUrl) {
        primaryDownload.setAttribute("href", links.downloadUrl);
      }
    }

    const copyShaBtn = document.getElementById("copy-sha-btn");
    if (copyShaBtn && binary.sha256) {
      copyShaBtn.addEventListener("click", function () {
        copyToClipboard(binary.sha256, "Empreinte SHA-256 copiée !");
      });
    }

    const tbody = document.getElementById("architecture-tbody");
    if (tbody && Array.isArray(meta.architecture)) {
      tbody.innerHTML = meta.architecture
        .map(function (entry) {
          const safePath = String(entry.path || "").replace(/</g, "&lt;");
          const safeRole = String(entry.role || "").replace(/</g, "&lt;");
          return "<tr><td><code>" + safePath + "</code></td><td>" + safeRole + "</td></tr>";
        })
        .join("");
    }
  }

  function initTabs() {
    const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
    const panels = Array.from(document.querySelectorAll('[role="tabpanel"]'));

    if (tabs.length === 0) {
      return;
    }

    function activateTab(tab) {
      tabs.forEach(function (t) {
        t.setAttribute("aria-selected", "false");
      });
      panels.forEach(function (p) {
        p.hidden = true;
      });
      tab.setAttribute("aria-selected", "true");
      const targetId = tab.getAttribute("aria-controls");
      const targetPanel = document.getElementById(targetId);
      if (targetPanel) {
        targetPanel.hidden = false;
      }
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener("click", function () {
        activateTab(tab);
      });
      tab.addEventListener("keydown", function (event) {
        if (event.key === "ArrowRight") {
          const next = tabs[(index + 1) % tabs.length];
          next.focus();
          activateTab(next);
        } else if (event.key === "ArrowLeft") {
          const prev = tabs[(index - 1 + tabs.length) % tabs.length];
          prev.focus();
          activateTab(prev);
        }
      });
    });
  }

  function initNavigation() {
    const toggle = document.getElementById("nav-toggle");
    const links = document.getElementById("nav-links");

    if (toggle && links) {
      toggle.addEventListener("click", function () {
        const isOpen = links.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(isOpen));
      });

      links.querySelectorAll("a").forEach(function (anchor) {
        anchor.addEventListener("click", function () {
          links.classList.remove("is-open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    }

    const navAnchors = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
    const sections = navAnchors
      .map(function (a) {
        return document.querySelector(a.getAttribute("href"));
      })
      .filter(Boolean);

    if ("IntersectionObserver" in global && sections.length > 0) {
      const spy = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) {
              return;
            }
            const id = "#" + entry.target.id;
            navAnchors.forEach(function (a) {
              a.classList.toggle("is-active", a.getAttribute("href") === id);
            });
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );

      sections.forEach(function (sec) {
        spy.observe(sec);
      });
    }
  }

  function initCopyButtons() {
    document.querySelectorAll("[data-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const text = btn.getAttribute("data-copy");
        if (text) {
          copyToClipboard(text, "Commande copiée !");
        }
      });
    });

    const configCopyBtn = document.getElementById("copy-config-sample");
    const configCode = document.getElementById("config-sample-code");
    if (configCopyBtn && configCode) {
      configCopyBtn.addEventListener("click", function () {
        copyToClipboard(configCode.textContent, "Exemple config.json copié !");
      });
    }
  }

  function initRevealAnimations() {
    const targets = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in global)) {
      targets.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );

    targets.forEach(function (el) {
      observer.observe(el);
    });
  }

  document.addEventListener("DOMContentLoaded", async function () {
    initTabs();
    initNavigation();
    initCopyButtons();
    initRevealAnimations();

    if (global.PopUpDemoPill) {
      global.PopUpDemoPill.init(showToast);
    }

    const data = global.PopUpDataLoader
      ? await global.PopUpDataLoader.loadSiteData()
      : { meta: {}, changelog: { releases: [] }, source: "fallback" };

    hydrateMetadata(data.meta);

    if (global.PopUpChangelogUI) {
      global.PopUpChangelogUI.init(data, copyToClipboard);
    }
  });
})(window);
