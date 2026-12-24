(function () {
  "use strict";

  window.POPUP_BUREAU_FALLBACK = {
    meta: {
    "schemaVersion":  1,
    "appName":  "Pop-Up Bureau",
    "tagline":  "Votre barre flottante Windows, rapide, discrète et toujours à portée de main.",
    "description":  "Une barre flottante légère pour Windows (.exe autonome) avec lanceur d\u0027applications, widget musique SMTC détachable, déplaçable et épinglable, et mises à jour automatiques vérifiées par SHA-256.",
    "currentVersion":  "1.4.1",
    "channel":  "stable",
    "releaseDate":  "2026-12-24",
    "binary":  {
                   "fileName":  "PopUpBureau.exe",
                   "sizeBytes":  215040,
                   "sizeLabel":  "210,0 Ko",
                   "sha256":  "B21B07110CEB6DFE19C69C1C322324EFE4253E36D76A992A30F3C52E40A12280",
                   "builtAt":  "2026-12-24T17:57:10"
               },
    "links":  {
                  "downloadUrl":  "https://github.com/kost84/pop-up-bureau/releases/latest",
                  "localDownloadPath":  "downloads/PopUpBureau.exe",
                  "appRepo":  "https://github.com/kost84/pop-up-bureau",
                  "siteRepo":  "https://github.com/kost84/web-site-bureau",
                  "issuesUrl":  "https://github.com/kost84/pop-up-bureau/issues"
              },
    "requirements":  {
                         "os":  "Windows 10 / 11 (64 bits)",
                         "runtime":  ".NET Framework 4.x intégré à Windows (aucune installation requise)",
                         "footprint":  "Exécutable autonome d\u0027environ 129 Ko avec config.json portable",
                         "shortcuts":  [
                                           "Alt + Espace",
                                           "Ctrl + Maj + Espace"
                                       ]
                     },
    "architecture":  [
                         {
                             "path":  "src\\AppVersion.cs",
                             "role":  "Source unique de version d\u0027assemblage et applicative (1.1.0)"
                         },
                         {
                             "path":  "src\\Program.cs",
                             "role":  "Point d\u0027entrée, drapeaux CLI (--version, --update-url, --wait-pid), Mutex d\u0027instance unique et menu systray"
                         },
                         {
                             "path":  "src\\UpdateService.cs",
                             "role":  "Vérification distante/locale (site-meta.json, GitHub), validation PE/taille/SHA-256, remplacement atomique et redémarrage"
                         },
                         {
                             "path":  "src\\TopBarWindow.cs",
                             "role":  "Barre flottante en haut au milieu, mini-lecteur détachable (⬈), indicateur de mise à jour et raccourcis"
                         },
                         {
                             "path":  "src\\MusicWidgetWindow.cs",
                             "role":  "Widget musique autonome détachable, déplaçable librement à l\u0027écran, épinglable indépendamment (📌) et rattachable (↩)"
                         },
                         {
                             "path":  "src\\MediaController.cs",
                             "role":  "Intégration Windows SMTC partagée (pochette, métadonnées, timeline, multi-sources et contrôles lecture)"
                         },
                         {
                             "path":  "src\\ManageAppsDialog.cs",
                             "role":  "Fenêtre de configuration des applications, des options média/détachement/épinglage et de la source de mise à jour"
                         },
                         {
                             "path":  "src\\Models.cs",
                             "role":  "Modèles de données et persistance JSON rétrocompatible (config.json, UpdateSourceUrl, position et état du widget musique)"
                         },
                         {
                             "path":  "src\\IconHelper.cs",
                             "role":  "Extraction d\u0027icônes haute résolution (.exe, .lnk, shell:AppsFolder MSIX) et icône systray"
                         },
                         {
                             "path":  "src\\NativeMethods.cs",
                             "role":  "Appels Win32 (AttachConsole, RegisterHotKey, SHCreateItemFromParsingName, GetCursorPos, SetForegroundWindow)"
                         },
                         {
                             "path":  "app.manifest",
                             "role":  "Manifeste Windows avec version applicative et prise en charge DPI PerMonitorV2"
                         },
                         {
                             "path":  "build.ps1",
                             "role":  "Génération de l\u0027icône multi-tailles et compilation C# 5 / WPF vers dist\\PopUpBureau.exe"
                         }
                     ],
    "syncedAt":  "2026-12-24T17:57:35+01:00"
},
    changelog: {
    "schemaVersion":  1,
    "project":  "Pop-Up Bureau",
    "releases":  [
                     {
                         "version":  "1.4.1",
                         "date":  "2026-12-24",
                         "channel":  "stable",
                         "title":  "Confort mode latéral \u0026 finitions Board Mails",
                         "summary":  "Mode latéral élargi (304 px) avec retour à la ligne automatique pour éviter toute coupure des informations, poignée de déplacement plus intuitive sur le board Mails et libellé épuré dans les options.",
                         "binarySize":  "210,0 Ko",
                         "sha256":  "B21B07110CEB6DFE19C69C1C322324EFE4253E36D76A992A30F3C52E40A12280",
                         "added":  [

                                   ],
                         "improved":  [
                                          "Mode latéral (Gauche / Droite) élargi à 304 px avec retour à la ligne automatique sur les stats PC et les mini-infos.",
                                          "Curseur de déplacement (SizeAll) sur tout l\u0027en-tête du board Mails pour le glisser librement.",
                                          "Libellé Monitoring PC épuré dans les paramètres."
                                      ],
                         "fixed":  [

                                   ],
                         "technical":  [
                                           "Version portée à 1.4.1."
                                       ]
                     },
                     {
                         "version":  "1.4.0",
                         "date":  "2026-12-24",
                         "channel":  "stable",
                         "title":  "Contrôle vocal hors-ligne, Monitoring PC sans admin \u0026 Board Mails déplaçable",
                         "summary":  "Grosse mise à jour : contrôle vocal Windows hors-ligne (« Gemini », « Ouvre Spotify », « Mes mails »), monitoring PC compact et modulable sans droits administrateur (CPU, RAM, GPU °C/W, ventilateurs), board Mails librement déplaçable avec correctif d\u0027encodage des accents, et config.json déplacé proprement dans AppData.",
                         "binarySize":  "210,0 Ko",
                         "sha256":  "270D0C23CDBDE0F69B81EFD5CDCB12E756011C5EC89F6358524FB62D02A820F1",
                         "added":  [
                                       "Contrôle vocal hors-ligne via Windows Speech Recognition (activable dans ⚙ → Comportement) : dites « Gemini », « Pop-Up », « Ouvre \u003cApp\u003e », « Mes mails », « Lecture/Pause ».",
                                       "Monitoring PC compact et modulable sans droits administrateur (CPU %, RAM %, GPU °C, Puissance GPU W, Ventilateurs RPM/%) avec vue agrandie au clic et support optionnel LibreHardwareMonitor (port 8085).",
                                       "Board Mails librement déplaçable à la souris avec mémorisation automatique de la position."
                                   ],
                         "improved":  [
                                          "Stockage propre de config.json dans %APPDATA%\\PopUpBureau\\config.json (plus de fichier config.json créé à côté de PopUpBureau.exe, avec migration automatique si un ancien fichier existe)."
                                      ],
                         "fixed":  [
                                       "Décodage Quoted-Printable UTF-8 renforcé dans le lecteur de mails (accents =C3=A9 correctement affichés)."
                                   ],
                         "technical":  [
                                           "Ajout de src\\HardwareMonitorProvider.cs et src\\VoiceCommandService.cs (System.Speech), version portée à 1.4.0."
                                       ]
                     },
                     {
                         "version":  "1.3.1",
                         "date":  "2026-12-24",
                         "channel":  "stable",
                         "title":  "Lecture des e-mails directement dans le board",
                         "summary":  "Cliquer sur un e-mail dans le board affiche désormais son contenu complet directement dans Pop-Up Bureau (avec bouton Retour et raccourci Ouvrir dans Gmail).",
                         "binarySize":  "191,5 Ko",
                         "sha256":  "6EF2968CE8C55D370C50D621EE7AF073DD303E88FDCB971CAAAD75B357A0E5C1",
                         "added":  [
                                       "Lecteur d\u0027e-mails intégré dans MailBoardWindow : cliquez sur un mail pour lire son contenu directement sans ouvrir le navigateur.",
                                       "Décodage automatique texte/HTML, Quoted-Printable et Base64 via UID FETCH IMAP."
                                   ],
                         "improved":  [

                                      ],
                         "fixed":  [

                                   ],
                         "technical":  [
                                           "Ajout de FetchEmailBody dans src\\GmailImapClient.cs et du panneau de lecture dans src\\MailBoardWindow.cs (v1.3.1)."
                                       ]
                     },
                     {
                         "version":  "1.3.0",
                         "date":  "2026-12-24",
                         "channel":  "stable",
                         "title":  "Board Mails importants (Gmail) \u0026 Grande Horloge",
                         "summary":  "Ajout d\u0027un board latéral dédié aux e-mails importants Gmail avec grande horloge et date en français, filtrage automatique des pubs/newsletters et ouverture optionnelle au démarrage.",
                         "binarySize":  "186,0 Ko",
                         "sha256":  "109F93C7AA9F865DC6607AF490236E322555ED3929E7DF1C30DA250F661F0ECB",
                         "added":  [
                                       "Board latéral Mails importants + Grande Horloge accessible au démarrage ou via le bouton ✉ dans la barre.",
                                       "Connexion Gmail IMAP SSL sécurisée avec chiffrement AES local du mot de passe d\u0027application et filtre anti-pubs / newsletters.",
                                       "Nouvel onglet ✉ Mails dans les paramètres avec test de connexion intégré."
                                   ],
                         "improved":  [

                                      ],
                         "fixed":  [

                                   ],
                         "technical":  [
                                           "Ajout de src\\GmailImapClient.cs et src\\MailBoardWindow.cs, version portée à 1.3.0."
                                       ]
                     },
                     {
                         "version":  "1.2.1",
                         "date":  "2026-12-24",
                         "channel":  "stable",
                         "title":  "Options modulaires à onglets, mode latéral 2 colonnes \u0026 déclenchement indépendant",
                         "summary":  "Refonte complète de la fenêtre de configuration avec onglets en haut et toggle switches modernes, panneau latéral compact en grille 2 colonnes (Gauche/Droite), et possibilité d\u0027activer ou désactiver indépendamment le survol et le raccourci clavier.",
                         "binarySize":  "167,5 Ko",
                         "sha256":  "E0CA1884A8FB4580ADA4CE9C577E3334BEF55166FEDAE9648EEAEE8D8624063F",
                         "added":  [
                                       "Interrupteur indépendant pour activer ou désactiver le raccourci clavier global (EnableGlobalHotkey), permettant d\u0027utiliser uniquement le survol, uniquement le raccourci clavier, ou les deux.",
                                       "Nouvelle interface des paramètres avec onglets en haut (Comportement, Applications, Apparence, À propos), toggle switches modernes et pied de page fixe."
                                   ],
                         "improved":  [
                                          "Refonte du mode latéral (Gauche / Droite) en panneau compact (264 px) avec grille d\u0027applications à 2 colonnes, lecteur média bien cadré et boutons utilitaires alignés en bas."
                                      ],
                         "fixed":  [

                                   ],
                         "technical":  [
                                           "Version portée à 1.2.1 dans src\\AppVersion.cs et persistance de EnableGlobalHotkey dans config.json."
                                       ]
                     },
                     {
                         "version":  "1.2.0",
                         "date":  "2026-12-24",
                         "channel":  "stable",
                         "title":  "Thèmes, multi-écrans, Seek média \u0026 Personnalisation avancée",
                         "summary":  "Mise à jour majeure de personnalisation et de confort : thèmes Sombre/Clair/Acrylic, positionnement sur les 4 bords et multi-écrans, barre de progression média cliquable, raccourci clavier personnalisable, démarrage Windows, mode Ne pas déranger plein écran, mini-infos système et export/import de configuration.",
                         "binarySize":  "164,0 Ko",
                         "sha256":  "217B0225ABA66C120F27194EF4FB1DA6E1FDCCECC2BE64FAA72ACE21B61168B4",
                         "added":  [
                                       "Barre de progression média cliquable et glissable (Seek) dans la carte album et le widget détaché.",
                                       "Thèmes Sombre, Clair et Flou Windows 11 (Acrylic) avec réglage de la taille des icônes (28 à 56 px).",
                                       "Positionnement de la barre (Haut, Bas, Gauche, Droite) avec orientation adaptative et sélection d\u0027écran en multi-écrans.",
                                       "Enregistreur de raccourci clavier global personnalisable dans les paramètres.",
                                       "Option de lancement automatique au démarrage de Windows.",
                                       "Mode « Ne pas déranger » désactivant le déclenchement au survol pendant les jeux ou vidéos en plein écran.",
                                       "Mini-infos système optionnelles dans la barre : heure, batterie et volume/muet.",
                                       "Export et import de la configuration (config.json) depuis les paramètres."
                                   ],
                         "improved":  [
                                          "Modularisation du code source en composants dédiés (ThemeManager, MonitorHelper, HotkeyHelper, StartupManager, FullscreenDetector, SystemStatusProvider, TopBarWindow.Extensions)."
                                      ],
                         "fixed":  [

                                   ],
                         "technical":  [
                                           "Version portée à 1.2.0 dans src\\AppVersion.cs et persistance JSON rétrocompatible étendue dans src\\Models.cs."
                                       ]
                     },
                     {
                         "version":  "1.1.0",
                         "date":  "2026-12-15",
                         "channel":  "stable",
                         "title":  "Mise à jour automatique \u0026 Widget Musique détachable",
                         "summary":  "Évolution majeure de Pop-Up Bureau : vérification automatique des mises à jour avec validation SHA-256 et redémarrage atomique, et widget musique SMTC détachable, déplaçable librement et épinglable indépendamment de la barre.",
                         "binarySize":  "129,5 Ko",
                         "sha256":  "31C5EEA113C794C062DB35FE10EFB5BF054444DAC0282EB2026126386F1E14E3",
                         "added":  [
                                       "Vérification automatique des mises à jour au démarrage (site-meta.json du site web, GitHub Releases ou source locale via --update-url= / POPUP_BUREAU_UPDATE_URL / UpdateSourceUrl).",
                                       "Validation d\u0027intégrité du binaire pré-téléchargé (en-tête PE MZ, taille exacte et SHA-256) avant notification.",
                                       "Indicateur visuel « Redémarrer pour mettre à jour » dans TopBarWindow et dans le menu systray déclenchant le remplacement atomique et la relance sur l\u0027instance unique.",
                                       "Widget musique autonome détachable sur le côté (⬈), déplaçable librement sur tout l\u0027écran, épinglable indépendamment (📌) même lorsque la barre se masque, et rattachable à la demande (↩).",
                                       "Drapeaux CLI --version, --update-url=, --wait-pid= et --apply-update."
                                   ],
                         "improved":  [
                                          "Partage d\u0027une instance MediaController unique entre TopBarWindow et MusicWidgetWindow avec rafraîchissement SMTC actif lorsque seul le widget détaché est visible.",
                                          "Persistance JSON rétrocompatible dans config.json pour UpdateSourceUrl, MusicWidgetDetached, MusicWidgetPinned, HasMusicWidgetPosition, MusicWidgetX, MusicWidgetY et MusicWidgetExpanded.",
                                          "Réglages dédiés dans ManageAppsDialog et le menu systray pour la source de mise à jour et le widget musique détaché."
                                      ],
                         "fixed":  [
                                       "Démarrage silencieux et normal lorsque la source de mise à jour est inaccessible ou qu\u0027aucune version plus récente n\u0027est publiée.",
                                       "Maintien de la fenêtre du widget musique dans les bornes de l\u0027écran virtuel (VirtualScreen) lors du glisser-déposer et de la restauration."
                                   ],
                         "technical":  [
                                           "Ajout de src\\AppVersion.cs comme source unique de version (1.1.0) et mise à jour de app.manifest.",
                                           "Ajout de src\\UpdateService.cs (résolution de source, téléchargement en staging, contrôle PE/taille/SHA-256 et échange atomique).",
                                           "Ajout de src\\MusicWidgetWindow.cs et prise en charge de --version dans src\\NativeMethods.cs (AttachConsole)."
                                       ]
                     },
                     {
                         "version":  "1.0.0",
                         "date":  "2026-12-15",
                         "channel":  "stable",
                         "title":  "Lancement initial — Barre flottante \u0026 Widget Média SMTC",
                         "summary":  "Première version complète et autonome de Pop-Up Bureau pour Windows : lanceur d\u0027applications en pilule centrée en haut de l\u0027écran, widget musique universel et gestionnaire d\u0027icônes haute définition.",
                         "binarySize":  "77,5 Ko",
                         "sha256":  "95D4EC74DF95F5C8FD26695A65B8E4412A7CE9AD3C46AB6BC4B3B29DF9F49052",
                         "added":  [
                                       "Barre flottante sombre en haut au milieu de l\u0027écran avec ombre portée et animations fluides.",
                                       "Trois modes d\u0027apparition : raccourci global Alt + Espace (ou repli Ctrl + Maj + Espace), survol tout en haut au centre et icône dans la zone de notification.",
                                       "Widget Musique / Média Windows SMTC compatible Spotify, Edge, Chrome et VLC : mini-lecteur intégré et carte album dépliable avec grande pochette, barre de progression et sélecteur ⇄ Source.",
                                       "Détection automatique des applications populaires (Spotify, Edge, Chrome, Discord, VS Code, Explorateur, Bloc-notes, Calculatrice) et ajout d\u0027exécutables .exe, raccourcis .lnk ou protocoles URI.",
                                       "Extraction native des icônes haute définition, y compris pour les applications Microsoft Store / MSIX (shell:AppsFolder).",
                                       "Mode arrière-plan activable ou désactivable, bouton épingler (📌), indicateur coloré d\u0027application active et ouverture d\u0027une nouvelle instance via Shift + clic ou menu clic droit."
                                   ],
                         "improved":  [
                                          "Sauvegarde atomique de la configuration dans config.json à côté de l\u0027exécutable (ou dans AppData si le dossier est en lecture seule).",
                                          "Prise en charge native des écrans haute densité (DPI PerMonitorV2) via app.manifest."
                                      ],
                         "fixed":  [
                                       "Gestion d\u0027instance unique par Mutex Windows : relancer PopUpBureau.exe réveille proprement la barre existante au lieu d\u0027ouvrir un doublon."
                                   ],
                         "technical":  [
                                           "Compilation autonome C# / WPF sans dépendance externe via build.ps1 et le compilateur .NET Framework intégré à Windows.",
                                           "Génération programmatique de l\u0027icône multi-résolution assets\\app.ico (32x32 et 48x48)."
                                       ]
                     }
                 ]
}
  };
})();
