<#
  aquarius / pulsar: Windows installer
  One line (PowerShell):
    irm https://aquariuslab.org/install.ps1 | iex
#>
[CmdletBinding()]
param(
  [string]$InstallDir = ''
)
$ErrorActionPreference = 'Stop'
if (-not $InstallDir) {
  $LocalRoot = if ($env:LOCALAPPDATA) { $env:LOCALAPPDATA } else { Join-Path $HOME 'AppData\Local' }
  $InstallDir = Join-Path $LocalRoot 'pulsar'
}
$RepoUrl = 'https://git.colony.technology/pulsar.git'
if (Test-Path (Join-Path $InstallDir '.git')) {
  git -C $InstallDir pull --ff-only origin main
} else {
  git clone --depth 1 $RepoUrl $InstallDir
}
node (Join-Path $InstallDir 'bin\pulsar.mjs') verify --scale 100
