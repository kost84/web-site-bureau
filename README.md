# Pop-Up Bureau — Site Web Officiel

Site web dynamique de présentation, documentation et suivi des versions pour **[Pop-Up Bureau](https://github.com/kost84/pop-up-bureau)** (barre flottante Windows C# / WPF).

## Fonctionnalités du site

- **Simulateur interactif** reproduisant la barre flottante en haut au milieu de l'écran : survol de la zone chaude, raccourci `Alt + Espace`, épinglage (`📌`), indicateurs d'applis actives, `Shift + clic`, réglages rapides (`⚙`), simulation de mise à jour (`↻ Redémarrer pour mettre à jour`) et widget musique détachable (`⬈`), déplaçable librement, épinglable indépendamment (`📌`) et rattachable (`↩`).
- **Changelog dynamique** alimenté par `data/changelog.json` avec recherche en temps réel, filtres par catégorie (`Ajouté`, `Amélioré`, `Corrigé`, `Technique`), copie de l'empreinte SHA-256 et **compositeur de note de version**.
- **Métadonnées synchronisées** depuis `pop-up-bureau/dist/PopUpBureau.exe` via `data/site-meta.json` (version, taille exacte, date de build, SHA-256, architecture source).
- **Double compatibilité** : fonctionne via serveur HTTP (`http://localhost:8080`) ou en ouverture directe de `index.html` grâce à `js/fallback-data.js`.

## Structure du projet

- `index.html` — Page principale sémantique
- `assets/logo.svg` — Logo vectoriel fidèle à `assets/app.ico`
- `css/tokens.css`, `css/base.css`, `css/components.css`, `css/responsive.css` — Système CSS modulaire
- `data/site-meta.json` & `data/changelog.json` — Données dynamiques du logiciel et des versions
- `js/data-loader.js`, `js/demo-pill.js`, `js/changelog-ui.js`, `js/main.js`, `js/fallback-data.js` — Logique interactive
- `scripts/sync-from-app.ps1` — Script de synchronisation avec `..\pop-up-bureau`
- `scripts/start-site.ps1` — Serveur local Python sur le port `8080`
- `COOPERATION.md` — Protocole de coopération entre `pop-up-bureau` et `web-site-bureau`

## Démarrage rapide

```powershell
# Lancer le site en local et ouvrir le navigateur
.\scripts\start-site.ps1 -OpenBrowser

# Synchroniser avec ..\pop-up-bureau après un build
.\scripts\sync-from-app.ps1
```
