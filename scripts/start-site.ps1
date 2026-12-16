[CmdletBinding()]
param(
    [int]$Port = 8080,
    [switch]$OpenBrowser
)

$ErrorActionPreference = "Stop"

$siteRoot = Split-Path -Parent $PSScriptRoot
$pythonCmd = Get-Command python -ErrorAction SilentlyContinue

if (-not $pythonCmd) {
    throw "Python est requis pour lancer le serveur HTTP local (python -m http.server)."
}

$url = "http://localhost:$Port"
Write-Host "Démarrage du site Pop-Up Bureau sur $url"
Write-Host "Répertoire servi : $siteRoot"
Write-Host "Appuyez sur Ctrl + C pour arrêter le serveur."

if ($OpenBrowser) {
    Start-Process $url | Out-Null
}

Push-Location $siteRoot
try {
    & python -m http.server $Port
}
finally {
    Pop-Location
}
