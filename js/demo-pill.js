(function (global) {
  "use strict";

  const TRACKS = [
    {
      source: "Spotify",
      title: "Midnight Horizon",
      artist: "Lofi Studio — Late Night Focus",
      duration: 198,
      position: 84,
      gradient: "linear-gradient(135deg, #1DB954 0%, #165E9A 100%)",
      badgeColor: "#9BF0B8"
    },
    {
      source: "Microsoft Edge",
      title: "Synthwave Coding Session",
      artist: "YouTube • Chill Mix",
      duration: 245,
      position: 112,
      gradient: "linear-gradient(135deg, #4F8CFF 0%, #7C3AED 100%)",
      badgeColor: "#9EC0FF"
    },
    {
      source: "VLC",
      title: "Ambient Rain & Piano",
      artist: "Local Playlist — Bureau",
      duration: 176,
      position: 42,
      gradient: "linear-gradient(135deg, #F59E0B 0%, #B45309 100%)",
      badgeColor: "#FDE68A"
    }
  ];

  function formatTime(totalSeconds) {
    const safe = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  }

  function initDemoPill(notify) {
    const shell = document.getElementById("simulator-shell");
    const stage = document.getElementById("sim-stage");
    const hotzone = document.getElementById("sim-hotzone");
    const wrapper = document.getElementById("pill-wrapper");
    const statusText = document.getElementById("sim-status-text");
    const trayBtn = document.getElementById("sim-tray-btn");

    const toggleBarBtn = document.getElementById("sim-toggle-bar");
    const pinToolbarBtn = document.getElementById("sim-pin-btn");
    const mediaToolbarBtn = document.getElementById("sim-media-btn");
    const detachToolbarBtn = document.getElementById("sim-detach-btn");
    const bgToolbarBtn = document.getElementById("sim-bg-btn");
    const updateToolbarBtn = document.getElementById("sim-update-btn");

    const pillUpdateBtn = document.getElementById("pill-update-btn");
    const pillDetachBtn = document.getElementById("pill-detach-btn");
    const pillPinBtn = document.getElementById("pill-pin-btn");
    const pillAddBtn = document.getElementById("pill-add-btn");
    const pillSettingsBtn = document.getElementById("pill-settings-btn");
    const pillCloseBtn = document.getElementById("pill-close-btn");

    const mediaStrip = document.getElementById("pill-media-strip");
    const mediaExpandBtn = document.getElementById("pill-media-expand");
    const albumCard = document.getElementById("album-card");
    const settingsPopover = document.getElementById("sim-settings-popover");

    const popBgToggle = document.getElementById("pop-bg-toggle");
    const popMediaToggle = document.getElementById("pop-media-toggle");
    const popDetachToggle = document.getElementById("pop-detach-toggle");
    const popWidgetPinToggle = document.getElementById("pop-widget-pin-toggle");
    const popPinToggle = document.getElementById("pop-pin-toggle");

    const coverMini = document.getElementById("media-cover-mini");
    const titleMini = document.getElementById("media-title-mini");
    const artistMini = document.getElementById("media-artist-mini");

    const coverLarge = document.getElementById("album-cover-large");
    const albumSource = document.getElementById("album-source");
    const albumTitle = document.getElementById("album-title");
    const albumArtist = document.getElementById("album-artist");
    const progressFill = document.getElementById("album-progress-fill");
    const posTime = document.getElementById("album-pos-time");
    const durTime = document.getElementById("album-dur-time");

    const musicWidget = document.getElementById("sim-music-widget");
    const widgetDragHandle = document.getElementById("sim-widget-drag");
    const widgetPinBtn = document.getElementById("widget-pin-btn");
    const widgetExpandBtn = document.getElementById("widget-expand-btn");
    const widgetDockBtn = document.getElementById("widget-dock-btn");
    const widgetDetails = document.getElementById("widget-details");
    const widgetCover = document.getElementById("widget-cover");
    const widgetTitle = document.getElementById("widget-title");
    const widgetArtist = document.getElementById("widget-artist");
    const widgetSource = document.getElementById("widget-source");
    const widgetProgressFill = document.getElementById("widget-progress-fill");
    const widgetPosTime = document.getElementById("widget-pos-time");
    const widgetDurTime = document.getElementById("widget-dur-time");
    const widgetPosLabel = document.getElementById("widget-pos-label");
    const widgetSwitchSourceBtn = document.getElementById("widget-switch-source");
    const widgetOpenPlayerBtn = document.getElementById("widget-open-player");

    const playBtns = [
      document.getElementById("pill-play-btn"),
      document.getElementById("card-play-btn"),
      document.getElementById("widget-play-btn")
    ];
    const prevBtns = [
      document.getElementById("pill-prev-btn"),
      document.getElementById("card-prev-btn"),
      document.getElementById("widget-prev-btn")
    ];
    const nextBtns = [
      document.getElementById("pill-next-btn"),
      document.getElementById("card-next-btn"),
      document.getElementById("widget-next-btn")
    ];

    const switchSourceBtn = document.getElementById("album-switch-source");
    const openPlayerBtn = document.getElementById("album-open-player");

    if (!shell || !wrapper) {
      return;
    }

    const state = {
      visible: true,
      pinned: false,
      showMedia: true,
      mediaDetached: false,
      widgetPinned: false,
      widgetExpanded: false,
      widgetPos: null,
      runInBackground: true,
      updateReady: false,
      updateRestarting: false,
      albumExpanded: false,
      settingsOpen: false,
      playing: true,
      trackIndex: 0
    };

    function setStatus(message) {
      if (statusText) {
        statusText.textContent = message;
      }
    }

    function applyWidgetPosition() {
      if (!musicWidget) {
        return;
      }
      if (state.widgetPos) {
        musicWidget.style.left = Math.round(state.widgetPos.x) + "px";
        musicWidget.style.top = Math.round(state.widgetPos.y) + "px";
        musicWidget.style.right = "auto";
        if (widgetPosLabel) {
          widgetPosLabel.textContent =
            "Position (" + Math.round(state.widgetPos.x) + ", " + Math.round(state.widgetPos.y) + ")";
        }
      } else {
        musicWidget.style.left = "";
        musicWidget.style.top = "";
        musicWidget.style.right = "";
        if (widgetPosLabel) {
          widgetPosLabel.textContent = "Position côté droit";
        }
      }
    }

    function renderTrack() {
      const track = TRACKS[state.trackIndex];
      const pct = Math.min(100, Math.round((track.position / track.duration) * 100));
      const shortArtist = track.artist.split("—")[0].trim() + " • " + track.source;

      coverMini.style.background = track.gradient;
      titleMini.textContent = track.title;
      artistMini.textContent = shortArtist;

      coverLarge.style.background = track.gradient;
      albumSource.textContent = track.source;
      albumSource.style.color = track.badgeColor;
      albumTitle.textContent = track.title;
      albumArtist.textContent = track.artist;
      progressFill.style.width = pct + "%";
      posTime.textContent = formatTime(track.position);
      durTime.textContent = formatTime(track.duration);

      if (musicWidget) {
        widgetCover.style.background = track.gradient;
        widgetTitle.textContent = track.title;
        widgetArtist.textContent = shortArtist;
        widgetSource.textContent = track.source;
        widgetSource.style.color = track.badgeColor;
        widgetProgressFill.style.width = pct + "%";
        widgetPosTime.textContent = formatTime(track.position);
        widgetDurTime.textContent = formatTime(track.duration);
      }

      const icon = state.playing ? "⏸" : "▶";
      playBtns.forEach(function (btn) {
        if (btn) {
          btn.textContent = icon;
        }
      });
    }

    function renderState() {
      wrapper.classList.toggle("is-hidden", !state.visible || state.updateRestarting);
      toggleBarBtn.setAttribute("aria-pressed", String(state.visible));

      pinToolbarBtn.setAttribute("aria-pressed", String(state.pinned));
      pillPinBtn.setAttribute("aria-pressed", String(state.pinned));
      pillPinBtn.classList.toggle("is-active", state.pinned);
      popPinToggle.setAttribute("aria-pressed", String(state.pinned));
      popPinToggle.textContent = state.pinned ? "Oui" : "Non";

      mediaStrip.classList.toggle("is-off", !state.showMedia || state.mediaDetached);
      mediaToolbarBtn.setAttribute("aria-pressed", String(state.showMedia));
      popMediaToggle.setAttribute("aria-pressed", String(state.showMedia));
      popMediaToggle.textContent = state.showMedia ? "Activé" : "Désactivé";

      if (detachToolbarBtn) {
        detachToolbarBtn.setAttribute("aria-pressed", String(state.mediaDetached));
      }
      if (popDetachToggle) {
        popDetachToggle.setAttribute("aria-pressed", String(state.mediaDetached));
        popDetachToggle.textContent = state.mediaDetached ? "Oui" : "Non";
      }
      if (popWidgetPinToggle) {
        popWidgetPinToggle.setAttribute("aria-pressed", String(state.widgetPinned));
        popWidgetPinToggle.textContent = state.widgetPinned ? "Oui" : "Non";
      }

      if (!state.showMedia || state.mediaDetached) {
        state.albumExpanded = false;
      }

      albumCard.classList.toggle("is-collapsed", !state.albumExpanded || !state.visible);

      if (musicWidget) {
        const showDetachedWidget =
          state.showMedia && state.mediaDetached && (state.visible || state.widgetPinned);
        musicWidget.hidden = !showDetachedWidget;
        musicWidget.classList.toggle("is-pinned", state.widgetPinned);
        if (widgetPinBtn) {
          widgetPinBtn.setAttribute("aria-pressed", String(state.widgetPinned));
          widgetPinBtn.classList.toggle("is-active", state.widgetPinned);
        }
        if (widgetExpandBtn) {
          widgetExpandBtn.setAttribute("aria-expanded", String(state.widgetExpanded));
          widgetExpandBtn.textContent = state.widgetExpanded ? "⌃" : "⌄";
        }
        if (widgetDetails) {
          widgetDetails.hidden = !state.widgetExpanded;
        }
        applyWidgetPosition();
      }

      if (updateToolbarBtn) {
        updateToolbarBtn.setAttribute("aria-pressed", String(state.updateReady));
      }
      if (pillUpdateBtn) {
        pillUpdateBtn.hidden = !state.updateReady;
      }

      bgToolbarBtn.setAttribute("aria-pressed", String(state.runInBackground));
      bgToolbarBtn.textContent = "⚙ Arrière-plan : " + (state.runInBackground ? "Actif" : "Inactif");
      popBgToggle.setAttribute("aria-pressed", String(state.runInBackground));
      popBgToggle.textContent = state.runInBackground ? "Activé" : "Désactivé";
      trayBtn.classList.toggle("is-off", !state.runInBackground);

      settingsPopover.hidden = !state.settingsOpen || !state.visible;
      pillSettingsBtn.setAttribute("aria-expanded", String(state.settingsOpen));
    }

    function showBar(reason) {
      state.visible = true;
      renderState();
      if (reason) {
        setStatus(reason);
      }
    }

    function hideBar(reason) {
      if (state.pinned) {
        setStatus("La barre est épinglée (📌) : impossible de la masquer automatiquement.");
        return;
      }
      state.visible = false;
      state.settingsOpen = false;
      renderState();
      if (state.showMedia && state.mediaDetached && state.widgetPinned) {
        setStatus(
          "Barre masquée — le widget musique détaché reste visible car il est épinglé indépendamment (📌)."
        );
        return;
      }
      if (reason) {
        setStatus(reason);
      }
    }

    function toggleBar() {
      if (state.visible) {
        hideBar("Barre masquée — appuyez sur Alt + Espace ou survolez le haut pour la rouvrir.");
      } else {
        showBar("Barre affichée via raccourci ou zone de notification.");
      }
    }

    function togglePin() {
      state.pinned = !state.pinned;
      if (state.pinned && !state.visible) {
        state.visible = true;
      }
      renderState();
      setStatus(state.pinned ? "Barre épinglée en permanence (📌)." : "Épinglage de la barre retiré.");
    }

    function toggleMedia() {
      state.showMedia = !state.showMedia;
      renderState();
      setStatus(state.showMedia ? "Widget Musique / Média activé." : "Widget Musique / Média masqué.");
    }

    function detachMedia() {
      state.showMedia = true;
      state.mediaDetached = true;
      state.albumExpanded = false;
      state.settingsOpen = false;
      renderState();
      setStatus(
        "Widget musique détaché sur le côté (⬈) : glissez son en-tête pour le placer librement, ou épinglez-le (📌)."
      );
    }

    function dockMedia() {
      state.mediaDetached = false;
      state.widgetExpanded = false;
      if (!state.visible) {
        state.visible = true;
      }
      renderState();
      setStatus("Widget musique replacé dans la barre principale (↩).");
    }

    function toggleDetach() {
      if (state.mediaDetached) {
        dockMedia();
      } else {
        detachMedia();
      }
    }

    function toggleWidgetPin() {
      state.widgetPinned = !state.widgetPinned;
      if (state.widgetPinned && !state.mediaDetached) {
        state.showMedia = true;
        state.mediaDetached = true;
      }
      renderState();
      setStatus(
        state.widgetPinned
          ? "Widget musique épinglé indépendamment (📌) : il reste visible même si la barre est masquée."
          : "Épinglage indépendant du widget musique retiré."
      );
    }

    function toggleUpdateSimulation() {
      state.updateReady = !state.updateReady;
      if (state.updateReady) {
        state.visible = true;
        renderState();
        setStatus(
          "Mise à jour vérifiée (PE + taille + SHA-256) : cliquez sur « Redémarrer pour mettre à jour » dans la barre."
        );
      } else {
        renderState();
        setStatus("Simulation de mise à jour annulée : aucun redémarrage en attente.");
      }
    }

    function applySimulatedUpdate() {
      if (!state.updateReady || state.updateRestarting) {
        return;
      }
      state.updateRestarting = true;
      state.settingsOpen = false;
      renderState();
      setStatus("Remplacement atomique de PopUpBureau.exe et redémarrage en cours…");
      global.setTimeout(function () {
        state.updateReady = false;
        state.updateRestarting = false;
        state.visible = true;
        renderState();
        setStatus("Application redémarrée sur la version mise à jour (vérification SHA-256 OK).");
        if (notify) {
          notify("Mise à jour appliquée et redémarrage simulé !");
        }
      }, 360);
    }

    function toggleBackground() {
      state.runInBackground = !state.runInBackground;
      if (!state.runInBackground && !state.visible) {
        state.visible = true;
      }
      renderState();
      setStatus(
        state.runInBackground
          ? "Mode arrière-plan activé : l'icône reste dans la zone de notification."
          : "Mode arrière-plan désactivé : ✕ fermerait directement l'application."
      );
    }

    function switchTrack(delta) {
      state.trackIndex = (state.trackIndex + delta + TRACKS.length) % TRACKS.length;
      renderTrack();
      setStatus("Source média active : " + TRACKS[state.trackIndex].source + " — " + TRACKS[state.trackIndex].title);
    }

    // Glisser-déposer libre du widget musique détaché dans #sim-stage
    if (musicWidget && widgetDragHandle && stage) {
      let dragState = null;

      widgetDragHandle.addEventListener("pointerdown", function (event) {
        if (event.button !== 0 || event.target.closest("button")) {
          return;
        }
        const stageRect = stage.getBoundingClientRect();
        const widgetRect = musicWidget.getBoundingClientRect();
        dragState = {
          pointerId: event.pointerId,
          offsetX: event.clientX - widgetRect.left,
          offsetY: event.clientY - widgetRect.top,
          stageRect: stageRect,
          widgetWidth: widgetRect.width,
          widgetHeight: widgetRect.height
        };
        musicWidget.classList.add("is-dragging");
        if (widgetDragHandle.setPointerCapture) {
          widgetDragHandle.setPointerCapture(event.pointerId);
        }
      });

      widgetDragHandle.addEventListener("pointermove", function (event) {
        if (!dragState || event.pointerId !== dragState.pointerId) {
          return;
        }
        const taskbarEl = stage.querySelector(".sim-taskbar");
        const taskbarHeight = taskbarEl ? taskbarEl.getBoundingClientRect().height : 40;
        const maxX = Math.max(8, dragState.stageRect.width - dragState.widgetWidth - 8);
        const maxY = Math.max(8, dragState.stageRect.height - taskbarHeight - dragState.widgetHeight - 8);
        const rawX = event.clientX - dragState.stageRect.left - dragState.offsetX;
        const rawY = event.clientY - dragState.stageRect.top - dragState.offsetY;
        const clampedX = Math.min(maxX, Math.max(8, rawX));
        const clampedY = Math.min(maxY, Math.max(8, rawY));
        state.widgetPos = { x: clampedX, y: clampedY };
        applyWidgetPosition();
      });

      function endDrag(event) {
        if (!dragState || (event.pointerId !== undefined && event.pointerId !== dragState.pointerId)) {
          return;
        }
        musicWidget.classList.remove("is-dragging");
        if (state.widgetPos) {
          setStatus(
            "Position du widget musique enregistrée (" +
              Math.round(state.widgetPos.x) +
              ", " +
              Math.round(state.widgetPos.y) +
              ")."
          );
        }
        dragState = null;
      }

      widgetDragHandle.addEventListener("pointerup", endDrag);
      widgetDragHandle.addEventListener("pointercancel", endDrag);
    }

    // Événements du simulateur
    toggleBarBtn.addEventListener("click", toggleBar);
    trayBtn.addEventListener("click", toggleBar);
    hotzone.addEventListener("mouseenter", function () {
      if (!state.visible) {
        showBar("Barre glissée vers le bas suite au survol en haut au milieu.");
      }
    });
    hotzone.addEventListener("click", function () {
      showBar("Barre déclenchée depuis la zone de survol en haut au milieu.");
    });

    pinToolbarBtn.addEventListener("click", togglePin);
    pillPinBtn.addEventListener("click", togglePin);
    popPinToggle.addEventListener("click", togglePin);

    mediaToolbarBtn.addEventListener("click", toggleMedia);
    popMediaToggle.addEventListener("click", toggleMedia);

    if (pillDetachBtn) {
      pillDetachBtn.addEventListener("click", detachMedia);
    }
    if (detachToolbarBtn) {
      detachToolbarBtn.addEventListener("click", toggleDetach);
    }
    if (popDetachToggle) {
      popDetachToggle.addEventListener("click", toggleDetach);
    }
    if (widgetDockBtn) {
      widgetDockBtn.addEventListener("click", dockMedia);
    }
    if (widgetPinBtn) {
      widgetPinBtn.addEventListener("click", toggleWidgetPin);
    }
    if (popWidgetPinToggle) {
      popWidgetPinToggle.addEventListener("click", toggleWidgetPin);
    }
    if (widgetExpandBtn) {
      widgetExpandBtn.addEventListener("click", function () {
        state.widgetExpanded = !state.widgetExpanded;
        renderState();
        setStatus(
          state.widgetExpanded
            ? "Détails du widget musique détaché dépliés."
            : "Détails du widget musique détaché repliés."
        );
      });
    }

    if (updateToolbarBtn) {
      updateToolbarBtn.addEventListener("click", toggleUpdateSimulation);
    }
    if (pillUpdateBtn) {
      pillUpdateBtn.addEventListener("click", applySimulatedUpdate);
    }

    bgToolbarBtn.addEventListener("click", toggleBackground);
    popBgToggle.addEventListener("click", toggleBackground);

    pillSettingsBtn.addEventListener("click", function () {
      state.settingsOpen = !state.settingsOpen;
      if (state.settingsOpen) {
        state.albumExpanded = false;
      }
      renderState();
    });

    pillCloseBtn.addEventListener("click", function () {
      if (state.runInBackground) {
        state.pinned = false;
        hideBar("Barre masquée dans la zone de notification (mode arrière-plan actif).");
      } else {
        setStatus("Mode arrière-plan désactivé : sur Windows, ce clic ferme complètement PopUpBureau.exe.");
        if (notify) {
          notify("En mode arrière-plan désactivé, ✕ ferme le programme.");
        }
      }
    });

    pillAddBtn.addEventListener("click", function () {
      setStatus("Ouverture de ManageAppsDialog : ajout rapide (.exe, .lnk ou URI) avec aperçu des logos HD.");
      if (notify) {
        notify("Simulation : boîte « Gérer les applications »");
      }
    });

    mediaExpandBtn.addEventListener("click", function () {
      state.albumExpanded = !state.albumExpanded;
      if (state.albumExpanded) {
        state.settingsOpen = false;
      }
      renderState();
      setStatus(state.albumExpanded ? "Vue album agrandie ouverte." : "Vue album agrandie repliée.");
    });

    playBtns.forEach(function (btn) {
      if (btn) {
        btn.addEventListener("click", function () {
          state.playing = !state.playing;
          renderTrack();
          setStatus(state.playing ? "Lecture reprise via Windows SMTC." : "Lecture mise en pause.");
        });
      }
    });

    prevBtns.forEach(function (btn) {
      if (btn) {
        btn.addEventListener("click", function () {
          switchTrack(-1);
        });
      }
    });

    nextBtns.forEach(function (btn) {
      if (btn) {
        btn.addEventListener("click", function () {
          switchTrack(1);
        });
      }
    });

    switchSourceBtn.addEventListener("click", function () {
      switchTrack(1);
    });
    if (widgetSwitchSourceBtn) {
      widgetSwitchSourceBtn.addEventListener("click", function () {
        switchTrack(1);
      });
    }

    openPlayerBtn.addEventListener("click", function () {
      const current = TRACKS[state.trackIndex];
      setStatus("Mise au premier plan du lecteur : " + current.source + ".");
    });
    if (widgetOpenPlayerBtn) {
      widgetOpenPlayerBtn.addEventListener("click", function () {
        const current = TRACKS[state.trackIndex];
        setStatus("Mise au premier plan du lecteur : " + current.source + ".");
      });
    }

    // Clic sur les icônes d'application
    const appButtons = shell.querySelectorAll(".pill-app-btn");
    appButtons.forEach(function (btn) {
      btn.addEventListener("click", function (event) {
        const appName = btn.getAttribute("data-app");
        const isRunning = btn.classList.contains("is-running");
        if (event.shiftKey) {
          btn.classList.add("is-running");
          setStatus("Shift + clic sur " + appName + " : ouverture d'une nouvelle fenêtre.");
          return;
        }
        if (isRunning) {
          setStatus(appName + " est déjà en cours d'exécution : fenêtre ramenée au premier plan.");
        } else {
          btn.classList.add("is-running");
          setStatus("Lancement de " + appName + " (indicateur actif allumé).");
        }
      });
    });

    // Raccourci Alt+Espace quand le simulateur a le focus
    shell.addEventListener("keydown", function (event) {
      if (event.altKey && event.code === "Space") {
        event.preventDefault();
        toggleBar();
      } else if (event.key === "Escape" && state.visible && !state.pinned) {
        hideBar("Barre masquée via la touche Échap.");
      }
    });

    // Progression simulée chaque seconde
    global.setInterval(function () {
      if (!state.playing) {
        return;
      }
      const track = TRACKS[state.trackIndex];
      track.position += 1;
      if (track.position >= track.duration) {
        track.position = 0;
        state.trackIndex = (state.trackIndex + 1) % TRACKS.length;
      }
      renderTrack();
    }, 1000);

    renderTrack();
    renderState();
  }

  global.PopUpDemoPill = {
    init: initDemoPill
  };
})(window);
