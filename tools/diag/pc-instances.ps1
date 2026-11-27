# Is the game running on this PC, and where? Prints a short answer (and writes it to _scratch_review\diag\instances.txt).
#   pc-diag.bat instances
# A game instance draws every frame, so it shows as steady 3D load on a GPU. Windows titled "Bellweather" are counted
# too; the claude.ai artifact runs inside the Claude app or a browser tab, so it is found by its GPU load.
$ErrorActionPreference = 'SilentlyContinue'
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$lines = @()
$gpu = @{}
$c = Get-Counter '\GPU Engine(*)\Utilization Percentage' -SampleInterval 1 -MaxSamples 3
foreach ($s in $c.CounterSamples) { if ($s.InstanceName -match 'pid_(\d+).*engtype_3D') { $gpu[[int]$matches[1]] += $s.CookedValue / 3 } }
$procs = Get-CimInstance Win32_Process | Where-Object { $_.Name -match '^(chrome|msedge|firefox|claude|msedgewebview2|brave|node)\.exe$' }
$windows = Get-Process | Where-Object { $_.MainWindowTitle -match 'Bellweather|First Words' -and $_.ProcessName -ne 'node' -and $_.MainWindowTitle -notmatch 'server' }
$lines += "Game windows titled Bellweather (browser windows, active tab only): $(@($windows).Count)"
foreach ($w in $windows) { $lines += ("  {0} pid {1}: {2}" -f $w.ProcessName, $w.Id, $w.MainWindowTitle) }
$lines += ''
$lines += 'Browser and app GPU processes (3D load over 3 s; a running game is usually above 5%):'
$busy = 0
foreach ($p in $procs | Where-Object { $_.CommandLine -match '--type=gpu-process' }) {
  $load = [math]::Round(($gpu[[int]$p.ProcessId]), 1)
  $prof = if ($p.CommandLine -match '--user-data-dir="?([^"]+?)"?( |$)') { Split-Path -Leaf $matches[1] } else { '' }
  $crash = if ($p.CommandLine -match 'gpu-recent-crash-count=(\d+)') { $matches[1] } else { '?' }
  $onRtx = if ($p.CommandLine -match 'force_high_performance_gpu') { 'RTX (forced)' } else { 'default GPU' }
  if ($load -gt 5) { $busy++ }
  $lines += ("  {0,-20} pid {1,-6} 3D {2,5}%  {3,-13} profile {4}  recent GPU crashes {5}" -f $p.Name, $p.ProcessId, $load, $onRtx, $prof, $crash)
}
$srv = $procs | Where-Object { $_.Name -eq 'node.exe' -and $_.CommandLine -match 'play-local' }
$lines += ''
$lines += ("Local game server (play-local.mjs): " + $(if ($srv) { "running, pid " + ($srv.ProcessId -join ',') + " (serves files only; not a game)" } else { 'not running' }))
$pw = $procs | Where-Object { $_.CommandLine -match 'ms-playwright|playwright' -and $_.Name -ne 'node.exe' }
$lines += ("Playwright test browsers: " + @($pw).Count)
$lines += ''
$lines += ("Likely game instances drawing right now: {0}" -f [math]::Max(@($windows).Count, $busy))
$out = Join-Path $root '_scratch_review\diag'; New-Item -ItemType Directory -Force -Path $out | Out-Null
$lines | Set-Content -Path (Join-Path $out 'instances.txt') -Encoding UTF8
$lines | ForEach-Object { Write-Output $_ }
