# Protocole de coopération — `pop-up-bureau` ↔ `web-site-bureau`

Ce document définit comment le dépôt logiciel **`pop-up-bureau`** (`c:\Users\rache\Desktop\pop-up-bureau`) et le dépôt du site **`web-site-bureau`** (`c:\Users\rache\Desktop\web-site-bureau`) coopèrent pour garder les changelogs, les numéros de version et les métadonnées du binaire parfaitement synchronisés.

---

## 1. Sources de vérité partagées

| Fichier | Rôle |
| --- | --- |
| `data/site-meta.json` | Version courante, canal (`stable` / `beta` / `alpha`), taille exacte, date de compilation, empreinte SHA-256 de `PopUpBureau.exe`, liens GitHub et architecture source. |
| `data/changelog.json` | Historique chronologique des versions (tableau `releases`) affiché et filtré dynamiquement dans la section **Changelog**. |
| `js/fallback-data.js` | Copie JS générée automatiquement à partir des deux fichiers JSON pour que `index.html` fonctionne aussi en ouverture directe (`file://`). |

---

## 2. Synchroniser après un build dans `pop-up-bureau`

1. Compilez l'application dans `pop-up-bureau` :
   ```powershell
   .\build.ps1
   ```
2. Synchronisez les métadonnées du `.exe` vers le site (depuis `web-site-bureau`) :
   ```powershell
   .\scripts\sync-from-app.ps1
   ```
   Optionnel : ajoutez `-CopyBinary` pour copier `dist\PopUpBureau.exe` dans `downloads\PopUpBureau.exe` et activer le téléchargement direct local.

---

## 3. Publier une nouvelle version + note de changelog

Depuis `web-site-bureau` :

```powershell
.\scripts\sync-from-app.ps1 `
  -AddRelease `
  -Version "1.1.0" `
  -Channel "stable" `
  -Title "Raccourcis personnalisables & animations affinées" `
  -Summary "Cette version ajoute le choix du raccourci global et améliore la détection des fenêtres." `
  -Added @("Choix du raccourci global depuis les réglages") `
  -Improved @("Animation d'ouverture plus fluide sur écrans 144 Hz") `
  -Fixed @("Correction du focus après fermeture du dialogue")
```

Vous pouvez aussi utiliser le bouton **« + Composer une note de version »** directement sur le site web pour générer cette commande PowerShell ou l'objet JSON correspondant.

---

## 4. Option : piloter depuis un `CHANGELOG.json` dans `pop-up-bureau`

Si `pop-up-bureau\CHANGELOG.json` existe avec la même structure :

```json
{
  "schemaVersion": 1,
  "project": "Pop-Up Bureau",
  "releases": [
    {
      "version": "1.1.0",
      "date": "2026-12-20",
      "channel": "stable",
      "title": "Titre de la version",
      "summary": "Résumé court",
      "added": ["Nouvelle fonctionnalité"],
      "improved": [],
      "fixed": [],
      "technical": []
    }
  ]
}
```

L'exécution de `.\scripts\sync-from-app.ps1` importe automatiquement toute version absente de `data/changelog.json`.

---

## 5. Déploiement

Le site est statique côté serveur et dynamique côté client (HTML5 / CSS3 / ES6 + JSON) : il peut être publié directement sur **GitHub Pages** depuis le dépôt `https://github.com/kost84/web-site-bureau` sans étape de build Node.js ou PHP.
