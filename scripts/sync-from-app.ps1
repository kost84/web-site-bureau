[CmdletBinding()]
param(
    [string]$AppRepoPath = "..\pop-up-bureau",
    [switch]$CopyBinary,
    [switch]$AddRelease,
    [string]$Version,
    [string]$Channel = "stable",
    [string]$Title,
    [string]$Summary = "",
    [string[]]$Added = @(),
    [string[]]$Improved = @(),
    [string[]]$Fixed = @(),
    [string[]]$Technical = @(),
    [switch]$CheckOnly
)

$ErrorActionPreference = "Stop"

$siteRoot = Split-Path -Parent $PSScriptRoot
if ([System.IO.Path]::IsPathRooted($AppRepoPath)) {
    $resolvedAppRepo = [System.IO.Path]::GetFullPath($AppRepoPath)
} else {
    $resolvedAppRepo = [System.IO.Path]::GetFullPath((Join-Path $siteRoot $AppRepoPath))
}
if (Test-Path $AppRepoPath) {
    $resolvedAppRepo = (Resolve-Path $AppRepoPath).Path
}

$metaPath = Join-Path $siteRoot "data\site-meta.json"
$changelogPath = Join-Path $siteRoot "data\changelog.json"
$fallbackPath = Join-Path $siteRoot "js\fallback-data.js"
$exePath = Join-Path $resolvedAppRepo "dist\PopUpBureau.exe"
$appChangelogPath = Join-Path $resolvedAppRepo "CHANGELOG.json"

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

function Read-JsonFile([string]$Path) {
    $raw = [System.IO.File]::ReadAllText($Path, $utf8NoBom)
    return $raw | ConvertFrom-Json
}

function Write-JsonFile([string]$Path, $Object) {
    $json = ($Object | ConvertTo-Json -Depth 12) -replace "`r`n", "`n"
    [System.IO.File]::WriteAllText($Path, $json + "`n", $utf8NoBom)
}

function ConvertTo-StringArray($Value) {
    if ($null -eq $Value) {
        return ,@()
    }
    $list = New-Object System.Collections.Generic.List[string]
    foreach ($item in @($Value)) {
        if ($null -ne $item) {
            $text = [string]$item
            if (-not [string]::IsNullOrWhiteSpace($text)) {
                $list.Add($text.Trim())
            }
        }
    }
    return ,($list.ToArray())
}

if (-not (Test-Path $metaPath)) {
    throw "Fichier introuvable : $metaPath"
}
if (-not (Test-Path $changelogPath)) {
    throw "Fichier introuvable : $changelogPath"
}

$meta = Read-JsonFile $metaPath
$changelog = Read-JsonFile $changelogPath

if (-not (Test-Path $exePath)) {
    throw "Exécutable introuvable dans le dépôt app : $exePath"
}

$exeItem = Get-Item $exePath
$exeHash = (Get-FileHash -Path $exePath -Algorithm SHA256).Hash.ToUpperInvariant()
$sizeKb = ([Math]::Round($exeItem.Length / 1024.0, 1)).ToString("0.0", [System.Globalization.CultureInfo]::GetCultureInfo("fr-FR")) + " Ko"
$builtAt = $exeItem.LastWriteTime.ToString("yyyy-MM-ddTHH:mm:ss")

Write-Host "=== Synchronisation Pop-Up Bureau -> web-site-bureau ==="
Write-Host "App repo  : $resolvedAppRepo"
Write-Host "Binaire   : $($exeItem.Name) ($sizeKb, $($exeItem.Length) octets)"
Write-Host "SHA-256   : $exeHash"
Write-Host "Compilé   : $builtAt"

# Mettre à jour les métadonnées du binaire
$meta.binary.fileName = $exeItem.Name
$meta.binary.sizeBytes = [int64]$exeItem.Length
$meta.binary.sizeLabel = $sizeKb
$meta.binary.sha256 = $exeHash
$meta.binary.builtAt = $builtAt
$meta.syncedAt = [DateTimeOffset]::Now.ToString("yyyy-MM-ddTHH:mm:sszzz")

if ($CopyBinary) {
    $downloadsDir = Join-Path $siteRoot "downloads"
    $destExe = Join-Path $downloadsDir $exeItem.Name
    if (-not $CheckOnly) {
        New-Item -ItemType Directory -Force -Path $downloadsDir | Out-Null
        Copy-Item -Path $exePath -Destination $destExe -Force
    }
    $meta.links.localDownloadPath = "downloads/$($exeItem.Name)"
    Write-Host "Copie binaire : $destExe"
}

# Normaliser les releases existantes
$releases = New-Object System.Collections.Generic.List[object]
foreach ($rel in @($changelog.releases)) {
    $releases.Add([PSCustomObject]@{
        version    = [string]$rel.version
        date       = [string]$rel.date
        channel    = [string]$rel.channel
        title      = [string]$rel.title
        summary    = [string]$rel.summary
        binarySize = [string]$rel.binarySize
        sha256     = [string]$rel.sha256
        added      = ConvertTo-StringArray $rel.added
        improved   = ConvertTo-StringArray $rel.improved
        fixed      = ConvertTo-StringArray $rel.fixed
        technical  = ConvertTo-StringArray $rel.technical
    })
}

# Fusionner un éventuel CHANGELOG.json côté pop-up-bureau
if (Test-Path $appChangelogPath) {
    $appChangelog = Read-JsonFile $appChangelogPath
    foreach ($extRel in @($appChangelog.releases)) {
        $exists = $releases | Where-Object { $_.version -eq $extRel.version }
        if (-not $exists) {
            $releases.Insert(0, [PSCustomObject]@{
                version    = [string]$extRel.version
                date       = [string]$extRel.date
                channel    = if ($extRel.channel) { [string]$extRel.channel } else { "stable" }
                title      = [string]$extRel.title
                summary    = [string]$extRel.summary
                binarySize = if ($extRel.binarySize) { [string]$extRel.binarySize } else { $sizeKb }
                sha256     = if ($extRel.sha256) { [string]$extRel.sha256 } else { $exeHash }
                added      = ConvertTo-StringArray $extRel.added
                improved   = ConvertTo-StringArray $extRel.improved
                fixed      = ConvertTo-StringArray $extRel.fixed
                technical  = ConvertTo-StringArray $extRel.technical
            })
            Write-Host "Version importée depuis pop-up-bureau/CHANGELOG.json : v$($extRel.version)"
        }
    }
}

# Ajouter ou mettre à jour une release via -AddRelease
if ($AddRelease) {
    if ([string]::IsNullOrWhiteSpace($Version)) {
        throw "Le paramètre -Version est requis avec -AddRelease."
    }
    if ([string]::IsNullOrWhiteSpace($Title)) {
        $Title = "Mise à jour v$Version"
    }

    $today = (Get-Date).ToString("yyyy-MM-dd")
    $newRelease = [PSCustomObject]@{
        version    = $Version.Trim()
        date       = $today
        channel    = $Channel.Trim()
        title      = $Title.Trim()
        summary    = $Summary.Trim()
        binarySize = $sizeKb
        sha256     = $exeHash
        added      = ConvertTo-StringArray $Added
        improved   = ConvertTo-StringArray $Improved
        fixed      = ConvertTo-StringArray $Fixed
        technical  = ConvertTo-StringArray $Technical
    }

    for ($i = $releases.Count - 1; $i -ge 0; $i--) {
        if ($releases[$i].version -eq $newRelease.version) {
            $releases.RemoveAt($i)
        }
    }
    $releases.Insert(0, $newRelease)

    $meta.currentVersion = $newRelease.version
    $meta.channel = $newRelease.channel
    $meta.releaseDate = $today
    Write-Host "Note de version ajoutée : v$($newRelease.version) — $($newRelease.title)"
}

$changelogOut = [PSCustomObject]@{
    schemaVersion = 1
    project       = "Pop-Up Bureau"
    releases      = $releases.ToArray()
}

if ($CheckOnly) {
    Write-Host "[CheckOnly] Aucune écriture effectuée."
    exit 0
}

Write-JsonFile $metaPath $meta
Write-JsonFile $changelogPath $changelogOut

# Régénérer js/fallback-data.js pour que file:// reste toujours synchrone
$metaJsonStr = ($meta | ConvertTo-Json -Depth 12) -replace "`r`n", "`n"
$changelogJsonStr = ($changelogOut | ConvertTo-Json -Depth 12) -replace "`r`n", "`n"

$fallbackContent = @"
(function () {
  "use strict";

  window.POPUP_BUREAU_FALLBACK = {
    meta: $metaJsonStr,
    changelog: $changelogJsonStr
  };
})();
"@ -replace "`r`n", "`n"

[System.IO.File]::WriteAllText($fallbackPath, $fallbackContent + "`n", $utf8NoBom)

Write-Host "Fichiers mis à jour :"
Write-Host " - $metaPath"
Write-Host " - $changelogPath"
Write-Host " - $fallbackPath"
