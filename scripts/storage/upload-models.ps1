# SUPERSEDED (GYM-266, issue 928 part A). Use scripts/storage/upload-models.mjs instead, or press Run workflow on
# "Upload exercise models" in GitHub Actions. The bucket now holds a small file per exercise (without the shared
# Studio clay body) for all 2,871 exercises, made and checked by that script; this one compared the whole model files
# with the manifest, which now lists the small files, so it would refuse every file. It stops here on purpose.
Write-Host 'This script is superseded. Run: node --experimental-strip-types --no-warnings scripts/storage/upload-models.mjs  (see its first lines), or use the "Upload exercise models" workflow in GitHub Actions.' -ForegroundColor Yellow
exit 1

<#
.SYNOPSIS
  Uploads the top 250 exercise models (glb) to the exercise-models bucket in Supabase Storage (GYM-241).

.DESCRIPTION
  Run on Ryan's PC from a checkout of the gym repo. It reads gymbro/src/data/model-manifest.json (made by
  gymbro/scripts/make-model-manifest.py), checks each exports/<slug>.glb against the manifest (size and SHA256),
  uploads it to <project>/storage/v1/object/exercise-models/<path> with upsert, then checks the public address answers
  with the right size. Every step is written to a log file. Safe to run again: a model already in the bucket with the
  right size is skipped unless -Force is given.

  The Supabase secret key (sb_secret_..., or the legacy service_role key) is asked for in a hidden prompt. It is kept
  only in memory while the script runs: never saved, never written to the log or the screen, never passed on the
  command line. The bucket itself is made by supabase/migrations/10700_exercise_models_bucket.sql (push that first).

.PARAMETER ProjectUrl
  The Supabase project address. Default: $env:SUPABASE_URL, else the dev project gymbro-dev.

.PARAMETER DryRun
  Checks the manifest and the local files and asks the public address which models are already there, without asking
  for the key and without uploading anything.

.PARAMETER Only
  Upload only these slugs (for example -Only push-up,pull-up).

.PARAMETER Force
  Upload even when the bucket already has the model with the right size.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\storage\upload-models.ps1 -DryRun

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File scripts\storage\upload-models.ps1
#>
[CmdletBinding()]
param(
  [string]$ProjectUrl = $(if ($env:SUPABASE_URL) { $env:SUPABASE_URL } else { 'https://nxoizixzlerzxqfoaosx.supabase.co' }),
  [string]$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path,
  [string]$ManifestPath = '',
  [string]$ExportsDir = '',
  [string]$LogPath = '',
  [string[]]$Only = @(),
  [switch]$DryRun,
  [switch]$Force
)

Set-StrictMode -Version 2.0
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'   # the progress bar makes Invoke-WebRequest very slow on Windows PowerShell
[Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

if (-not $ManifestPath) { $ManifestPath = Join-Path $RepoRoot 'gymbro\src\data\model-manifest.json' }
if (-not $ExportsDir) { $ExportsDir = Join-Path $RepoRoot 'exports' }
if (-not $LogPath) {
  $logDir = Join-Path $RepoRoot 'scripts\storage\logs'
  New-Item -ItemType Directory -Force -Path $logDir | Out-Null
  $LogPath = Join-Path $logDir ("upload-models-{0}.log" -f (Get-Date -Format 'yyyyMMdd-HHmmss'))
}
$ProjectUrl = $ProjectUrl.TrimEnd('/')

function Write-Log([string]$Text, [string]$Color = 'Gray') {
  $line = '{0}  {1}' -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $Text
  Add-Content -Path $LogPath -Value $line -Encoding UTF8
  Write-Host $line -ForegroundColor $Color
}

function Get-StatusCode($ErrorRecord) {
  $response = $ErrorRecord.Exception.Response
  if ($response -and $response.StatusCode) { return [int]$response.StatusCode }
  return 0
}

# The size the public address reports for a model, or -1 when it is not there (or cannot be reached).
function Get-PublicSize([string]$Path) {
  # A query string the CDN has not seen, so an older "not found" answer is never reused.
  $url = '{0}/storage/v1/object/public/{1}/{2}?check={3}' -f $ProjectUrl, $bucket, $Path, [DateTime]::UtcNow.Ticks
  try {
    $head = Invoke-WebRequest -Uri $url -Method Head -UseBasicParsing -TimeoutSec 60
    return [int64]($head.Headers['Content-Length'] | Select-Object -First 1)
  } catch {
    return -1
  }
}

if (-not (Test-Path $ManifestPath)) { throw "No manifest at $ManifestPath (run gymbro/scripts/make-model-manifest.py)." }
$manifest = Get-Content -Raw -Path $ManifestPath | ConvertFrom-Json
$bucket = $manifest.bucket
$models = @($manifest.models)
if ($Only.Count -gt 0) {
  $unknown = @($Only | Where-Object { $models.slug -notcontains $_ })
  if ($unknown.Count -gt 0) { throw "Not in the manifest: $($unknown -join ', ')" }
  $models = @($models | Where-Object { $Only -contains $_.slug })
}

Write-Log ("Upload models: manifest version {0}, {1} models, bucket {2}, project {3}{4}" -f $manifest.version, $models.Count, $bucket, $ProjectUrl, $(if ($DryRun) { ', DRY RUN' } else { '' })) 'Cyan'
Write-Log "Log file: $LogPath"

# 1. Every local file must match the manifest before anything is sent.
$bad = 0
foreach ($m in $models) {
  $file = Join-Path $ExportsDir ("{0}.glb" -f $m.slug)
  if (-not (Test-Path $file)) { Write-Log "MISSING  $($m.slug): no $file" 'Red'; $bad++; continue }
  $size = (Get-Item $file).Length
  $sha = (Get-FileHash -Algorithm SHA256 -Path $file).Hash.ToLowerInvariant()
  if ($size -ne [int64]$m.bytes -or $sha -ne $m.sha256) {
    Write-Log ("CHANGED  {0}: local file is {1} bytes, sha {2}; manifest says {3} bytes, sha {4}. Rebuild the manifest or check out the commit it was made from." -f $m.slug, $size, $sha.Substring(0, 12), $m.bytes, $m.sha256.Substring(0, 12)) 'Red'
    $bad++
  }
}
if ($bad -gt 0) {
  Write-Log "$bad local file(s) do not match the manifest. Nothing was uploaded." 'Red'
  exit 1
}
Write-Log "All $($models.Count) local files match the manifest (size and SHA256)." 'Green'

# 2. Dry run: report what is already in the bucket and stop.
if ($DryRun) {
  $there = 0
  foreach ($m in $models) {
    $size = Get-PublicSize $m.path
    if ($size -eq [int64]$m.bytes) { $there++; Write-Log "THERE    $($m.path)" }
    else { Write-Log ("WOULD UPLOAD  {0} ({1:N1} MB)" -f $m.path, ($m.bytes / 1MB)) }
  }
  Write-Log "Dry run done: $there already in the bucket, $($models.Count - $there) would be uploaded. No key asked, nothing sent." 'Cyan'
  exit 0
}

# 3. The key, in a hidden prompt, kept only in memory.
$secure = Read-Host -AsSecureString -Prompt 'Supabase secret key (hidden; not saved or logged)'
$key = [System.Net.NetworkCredential]::new('', $secure).Password
if ([string]::IsNullOrWhiteSpace($key)) { Write-Log 'No key typed. Nothing was uploaded.' 'Red'; exit 1 }
$headers = @{ 'apikey' = $key; 'x-upsert' = 'true'; 'cache-control' = 'max-age=31536000' }
# A legacy service_role key is a JWT and also goes in Authorization; a new secret key goes only in apikey.
if ($key.StartsWith('eyJ')) { $headers['Authorization'] = "Bearer $key" }

$uploaded = 0; $skipped = 0; $failed = 0
try {
  foreach ($m in $models) {
    $file = Join-Path $ExportsDir ("{0}.glb" -f $m.slug)
    if (-not $Force -and (Get-PublicSize $m.path) -eq [int64]$m.bytes) {
      Write-Log "SKIP     $($m.path) (already there with the right size)"
      $skipped++
      continue
    }
    $url = '{0}/storage/v1/object/{1}/{2}' -f $ProjectUrl, $bucket, $m.path
    $ok = $false
    for ($try = 1; $try -le 3 -and -not $ok; $try++) {
      try {
        Invoke-WebRequest -Uri $url -Method Post -Headers $headers -InFile $file -ContentType 'model/gltf-binary' -UseBasicParsing -TimeoutSec 300 | Out-Null
        $size = Get-PublicSize $m.path
        if ($size -eq [int64]$m.bytes) {
          Write-Log ("UPLOADED {0} ({1} bytes, checked)" -f $m.path, $m.bytes) 'Green'
          $ok = $true
        } else {
          Write-Log ("CHECK    {0}: public address reports {1} bytes, expected {2} (try {3} of 3)" -f $m.path, $size, $m.bytes, $try) 'Yellow'
          Start-Sleep -Seconds (2 * $try)
        }
      } catch {
        $status = Get-StatusCode $_
        # Never log the request itself: its headers hold the key. The status and Storage's short message are enough.
        $message = $_.Exception.Message
        if ($_.ErrorDetails -and $_.ErrorDetails.Message) { $message = $_.ErrorDetails.Message }
        if ($key) { $message = $message.Replace($key, '<key>') }
        Write-Log ("ERROR    {0}: HTTP {1}: {2} (try {3} of 3)" -f $m.path, $status, $message, $try) 'Yellow'
        if ($status -eq 401 -or $status -eq 403) { throw 'The key was refused (401 or 403). Check it is the secret key of this project.' }
        Start-Sleep -Seconds (2 * $try)
      }
    }
    if ($ok) { $uploaded++ } else { $failed++; Write-Log "FAILED   $($m.path)" 'Red' }
  }
} finally {
  # Drop the key from memory as soon as the uploads are done.
  $headers = $null; $key = $null; $secure = $null
  [GC]::Collect()
}

$color = if ($failed -gt 0) { 'Red' } else { 'Green' }
Write-Log "Done: $uploaded uploaded, $skipped already there, $failed failed, of $($models.Count)." $color
if ($failed -gt 0) { exit 1 }
