<#
  aquarius computer: Windows desktop installer

  One line (PowerShell):
    irm https://aquariuslab.org/install.ps1 | iex

  From a checkout:
    powershell -ExecutionPolicy Bypass -File .\install.ps1 [-Uninstall] [-Source <app dir>] [-NoShortcut] [-Preview]

  Installs the offline-first computer UI (terminals, Pass H / softerspace runtime, colony suite,
  water / sapphire visualizer) to %LOCALAPPDATA%\aquarius-computer and adds a Start Menu shortcut
  that opens it as a frameless app window in Edge, Chrome, Brave, or Chromium (--app= mode).
  Requires Node.js 20+. Writes nothing outside %LOCALAPPDATA% and the user Start Menu; no admin rights.

  When piped into iex, set options with environment variables instead of parameters:
    $env:AQUARIUS_UNINSTALL = '1'; $env:AQUARIUS_DESKTOP_SOURCE = 'C:\path\to\app'
#>
[CmdletBinding()]
param(
  [switch]$Uninstall,
  [string]$Source = '',
  [switch]$NoShortcut,
  [switch]$Preview
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version 2.0

if (-not $Uninstall -and $env:AQUARIUS_UNINSTALL -eq '1') { $Uninstall = $true }
if (-not $Source -and $env:AQUARIUS_DESKTOP_SOURCE) { $Source = $env:AQUARIUS_DESKTOP_SOURCE }

$RepoUrl     = 'https://git.aquariuslab.org/aquariuslab/computer.git'
$ZipUrl      = 'https://codeload.github.com/aquariuslab/computer/zip/refs/heads/main'
$LocalRoot   = if ($env:LOCALAPPDATA) { $env:LOCALAPPDATA } else { Join-Path $HOME 'AppData\Local' }
$InstallDir  = Join-Path $LocalRoot 'aquarius-computer'
$AppDir      = Join-Path $InstallDir 'app'
$LaunchPs1   = Join-Path $InstallDir 'launch.ps1'
$LaunchCmd   = Join-Path $InstallDir 'aquarius-computer.cmd'
$StartMenu   = if ($env:APPDATA) { Join-Path $env:APPDATA 'Microsoft\Windows\Start Menu\Programs' } else { Join-Path $HOME 'AppData\Roaming\Microsoft\Windows\Start Menu\Programs' }
$ShortcutLnk = Join-Path $StartMenu 'Aquarius Computer.lnk'

function Write-Step([string]$Label, [string]$Value) {
  Write-Host ('  {0,-13} {1}' -f ($Label + ':'), $Value)
}

function Test-AppDir([string]$Dir) {
  return (Test-Path (Join-Path $Dir 'aquarius-computer.mjs')) -and
         (Test-Path (Join-Path $Dir 'web\index.html')) -and
         (Test-Path (Join-Path $Dir 'web\sw.js'))
}

function Get-NodeExe {
  $cmd = Get-Command node -ErrorAction SilentlyContinue
  if (-not $cmd) { return $null }
  $ver = (& $cmd.Source -v) -replace '^v', ''
  $major = [int]($ver.Split('.')[0])
  if ($major -lt 20) { return $null }
  return $cmd.Source
}

function Get-AppSource([string]$Scratch) {
  if ($Source) {
    if (-not (Test-AppDir $Source)) { throw "$Source is not a complete desktop app directory" }
    return (Resolve-Path $Source).Path
  }
  if ($PSScriptRoot) {
    $local = Join-Path $PSScriptRoot 'app'
    if (Test-AppDir $local) { return $local }
  }
  $git = Get-Command git -ErrorAction SilentlyContinue
  if ($git) {
    $clone = Join-Path $Scratch 'src'
    & $git.Source clone --quiet --depth 1 --filter=blob:none --sparse $RepoUrl $clone 2>$null | Out-Null
    if ($LASTEXITCODE -eq 0) {
      & $git.Source -C $clone sparse-checkout set app 2>$null | Out-Null
      $app = Join-Path $clone 'app'
      if (Test-AppDir $app) { return $app }
    }
  }
  $zip = Join-Path $Scratch 'computer.zip'
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  Invoke-WebRequest -UseBasicParsing -Uri $ZipUrl -OutFile $zip
  Expand-Archive -Path $zip -DestinationPath (Join-Path $Scratch 'x') -Force
  $app = Join-Path $Scratch 'x\computer-main\app'
  if (-not (Test-AppDir $app)) { throw 'downloaded archive has no complete app/ directory' }
  return $app
}

function Remove-Desktop {
  Write-Host 'aquarius computer uninstall:'
  if ($Preview) {
    Write-Step 'would remove' $InstallDir
    Write-Step 'would remove' $ShortcutLnk
    return
  }
  if (Test-Path $ShortcutLnk) { Remove-Item -Force $ShortcutLnk }
  if (Test-Path $InstallDir) { Remove-Item -Recurse -Force $InstallDir }
  Write-Step 'removed' $InstallDir
  Write-Step 'removed' $ShortcutLnk
}

function Install-Desktop {
  Write-Host 'aquarius computer desktop app:'
  if ($Preview) {
    Write-Step 'app-dir' $AppDir
    Write-Step 'launcher' $LaunchCmd
    Write-Step 'shortcut' $ShortcutLnk
    Write-Step 'mode' 'preview (no files modified)'
    return
  }

  $node = Get-NodeExe
  if (-not $node) {
    throw 'Node.js 20+ is required. Install it with: winget install OpenJS.NodeJS.LTS'
  }

  $scratch = Join-Path ([IO.Path]::GetTempPath()) ('aquarius-desktop-' + [Guid]::NewGuid().ToString('N'))
  New-Item -ItemType Directory -Force -Path $scratch | Out-Null
  try {
    $src = Get-AppSource $scratch
    New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
    $stage = Join-Path $InstallDir ('.stage-' + $PID)
    if (Test-Path $stage) { Remove-Item -Recurse -Force $stage }
    Copy-Item -Recurse -Force -Path $src -Destination $stage
    if (Test-Path (Join-Path $stage 'node_modules')) { Remove-Item -Recurse -Force (Join-Path $stage 'node_modules') }
    $previous = Join-Path $InstallDir 'app.previous'
    if (Test-Path $previous) { Remove-Item -Recurse -Force $previous }
    if (Test-Path $AppDir) { Move-Item -Path $AppDir -Destination $previous }
    Move-Item -Path $stage -Destination $AppDir
    if (Test-Path $previous) { Remove-Item -Recurse -Force $previous }
  } finally {
    Remove-Item -Recurse -Force $scratch -ErrorAction SilentlyContinue
  }

  $mjs = Join-Path $AppDir 'aquarius-computer.mjs'
  $version = (& $node $mjs --version) | Select-Object -First 1
  Write-Step 'app-dir' "$AppDir ($version)"

  # Hidden launcher for the shortcut: the node server opens the --app window and exits with it.
  $launch = @"
`$ErrorActionPreference = 'Stop'
`$node = '$node'
if (-not (Test-Path `$node)) { `$node = (Get-Command node).Source }
& `$node '$mjs' @args
"@
  Set-Content -Path $LaunchPs1 -Value $launch -Encoding UTF8

  $cmd = "@echo off`r`n`"$node`" `"$mjs`" %*`r`n"
  Set-Content -Path $LaunchCmd -Value $cmd -Encoding ASCII
  Write-Step 'launcher' $LaunchCmd

  if (-not $NoShortcut) {
    New-Item -ItemType Directory -Force -Path $StartMenu | Out-Null
    $shell = New-Object -ComObject WScript.Shell
    $lnk = $shell.CreateShortcut($ShortcutLnk)
    $lnk.TargetPath = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
    $lnk.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$LaunchPs1`""
    $lnk.WorkingDirectory = $InstallDir
    $lnk.Description = 'aquarius computer: offline-first softspace computer'
    $icon = Join-Path $AppDir 'web\favicon.ico'
    if (Test-Path $icon) { $lnk.IconLocation = $icon }
    $lnk.WindowStyle = 7
    $lnk.Save()
    Write-Step 'shortcut' $ShortcutLnk
  }

  & $node $mjs --self-test | Out-Null
  if ($LASTEXITCODE -ne 0) { throw "self-test failed: run `"$LaunchCmd`" --self-test" }
  Write-Step 'self-test' 'PASS (aquarius-computer --self-test)'
  Write-Step 'open' 'Start Menu > Aquarius Computer'
}

if ($Uninstall) { Remove-Desktop } else { Install-Desktop }
