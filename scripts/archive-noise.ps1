$timestamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$archiveRoot = Join-Path $PSScriptRoot "..\archive\$timestamp-clean-start"
$archiveRoot = [System.IO.Path]::GetFullPath($archiveRoot)

$items = @(
  '.dbg',
  'debug-admin-login-panel.md',
  'debug-admin-login-stuck.md',
  'debug-admin-tabs-loading.md',
  'debug-app-loading-stuck.md',
  'debug-blank-screen-prod.md',
  'debug-blank-storefront-screen.md',
  'debug-bootstrap-no-mount.md',
  'debug-loading-stuck.md',
  'debug-mongo-p0-validation.md',
  'debug-preview-event-refused.md',
  'debug-react-no-mount.md',
  'debug-ui-loading-stuck.md',
  'client\build',
  'client\public\bootstrap-test.html',
  'client\public\bootstrap-test.js',
  'puppeteer-test.js'
)

New-Item -ItemType Directory -Path $archiveRoot -Force | Out-Null
$moved = @()

foreach ($relativePath in $items) {
  $source = Join-Path $PSScriptRoot "..\$relativePath"
  $source = [System.IO.Path]::GetFullPath($source)
  if (-not (Test-Path $source)) {
    continue
  }

  $destination = Join-Path $archiveRoot $relativePath
  $destinationDir = Split-Path -Parent $destination
  New-Item -ItemType Directory -Path $destinationDir -Force | Out-Null
  Move-Item -Path $source -Destination $destination -Force
  $moved += $relativePath
}

if ($moved.Count -eq 0) {
  Write-Output "No archive candidates found. Archive root: $archiveRoot"
} else {
  Write-Output "Archived items to: $archiveRoot"
  $moved | Sort-Object | ForEach-Object { Write-Output $_ }
}
