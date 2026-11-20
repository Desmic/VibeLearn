# gpu-watch: writes what is using the graphics cards and the processor, every few seconds, to a text file that
# Claude (or anyone) can read from the repo without clicking through Task Manager.
#   latest snapshot : <repo>\_scratch_review\gpu-usage.txt
#   one line a beat : <repo>\_scratch_review\gpu-usage.log   (kept to about the last 2000 lines)
# Start it with tools\gpu-watch.cmd (double-click). It stops by itself after -Hours (default 8), or close its window.
# Windows only (PowerShell 5.1+). Reads performance counters and, when present, nvidia-smi. Changes nothing.
param([double]$Hours = 8, [int]$Every = 3)

$repo = Resolve-Path (Join-Path $PSScriptRoot '..\..\..')
$dir = Join-Path $repo '_scratch_review'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$txt = Join-Path $dir 'gpu-usage.txt'
$log = Join-Path $dir 'gpu-usage.log'
$smi = (Get-Command nvidia-smi -ErrorAction SilentlyContinue).Source
if (-not $smi -and (Test-Path 'C:\Windows\System32\nvidia-smi.exe')) { $smi = 'C:\Windows\System32\nvidia-smi.exe' }
$cores = [Environment]::ProcessorCount
$until = (Get-Date).AddHours($Hours)
$names = @{}
function NameOf($procId) {
  if (-not $names.ContainsKey($procId)) {
    $p = Get-CimInstance Win32_Process -Filter "ProcessId=$procId" -ErrorAction SilentlyContinue
    $n = if ($p) { $p.Name } else { '?' }
    if ($p -and $p.CommandLine) {
      $cl = $p.CommandLine
      if ($cl -match '--type=(\S+)') { $n += " [$($Matches[1])]" }
      if ($cl -match '--remote-debugging-port=(\d+)') { $n += " [debug port $($Matches[1]): test browser]" }
      if ($cl -match '--force_high_performance_gpu') { $n += ' [fast-card switch]' }
    }
    $names[$procId] = $n
  }
  $names[$procId]
}

while ((Get-Date) -lt $until) {
  $t = Get-Date -Format 'yyyy-MM-dd HH:mm:ss'
  $c = Get-Counter -Counter '\GPU Engine(*engtype_3D)\Utilization Percentage', '\GPU Adapter Memory(*)\Dedicated Usage', '\Process(*)\% Processor Time', '\Processor(_Total)\% Processor Time' -ErrorAction SilentlyContinue
  $byPid = @{}; $byLuid = @{}; $ded = @{}; $cpu = @{}; $cpuTotal = 0
  foreach ($s in $c.CounterSamples) {
    $p = $s.Path; $v = $s.CookedValue
    if ($p -match 'gpu engine\(pid_(\d+)_luid_(0x[0-9a-f]+_0x[0-9a-f]+)_') {
      $byPid[[int]$Matches[1]] += $v; $byLuid[$Matches[2]] += $v
    } elseif ($p -match 'gpu adapter memory\(luid_(0x[0-9a-f]+_0x[0-9a-f]+)') {
      $ded[$Matches[1]] += $v
    } elseif ($p -match 'processor\(_total\)') { $cpuTotal = $v
    } elseif ($p -match '\\process\(([^)]+)\)' -and $Matches[1] -notin @('_total', 'idle')) { $cpu[$Matches[1]] += $v / $cores }
  }
  $lines = @("gpu-watch $t  (every $Every s; stops $($until.ToString('HH:mm')))", '')
  $lines += 'Graphics adapters (3D engine use, summed over processes; "dedicated" memory in use marks the separate card):'
  foreach ($k in ($byLuid.Keys | Sort-Object)) {
    $mb = [math]::Round(($ded[$k]) / 1MB)
    $kind = if ($mb -gt 64) { 'separate card (dedicated memory in use)' } else { 'integrated or idle' }
    $lines += ('  luid {0}: {1,5:N1}% 3D   dedicated {2} MB   {3}' -f $k, [math]::Min(100, $byLuid[$k]), $mb, $kind)
  }
  $nv = ''
  if ($smi) {
    $q = & $smi --query-gpu=name,utilization.gpu,clocks.gr,clocks.max.gr,power.draw,pstate,temperature.gpu,clocks_throttle_reasons.active --format=csv,noheader 2>$null
    if ($q) { $lines += "  nvidia-smi: $q"; $nv = ($q -split ',')[1].Trim() }
  }
  $lines += ''; $lines += 'Top processes by graphics use (3D engine %):'
  $top = $byPid.GetEnumerator() | Where-Object { $_.Value -ge 0.5 } | Sort-Object Value -Descending | Select-Object -First 10
  foreach ($e in $top) { $lines += ('  {0,5:N1}%  pid {1,-6} {2}' -f $e.Value, $e.Key, (NameOf $e.Key)) }
  $lines += ''; $lines += ('Processor: {0:N0}% total. Top processes:' -f $cpuTotal)
  foreach ($e in ($cpu.GetEnumerator() | Sort-Object Value -Descending | Select-Object -First 8)) { $lines += ('  {0,5:N1}%  {1}' -f $e.Value, $e.Key) }
  $lines += ''; $lines += ('Chrome processes running with the fast-card switch or a debug port (test browsers): {0}' -f @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe'" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -match '--remote-debugging-port|--force_high_performance_gpu' -and $_.CommandLine -notmatch '--type=' }).Count)
  Set-Content -Path $txt -Value $lines -Encoding UTF8
  $topOne = ($top | Select-Object -First 3 | ForEach-Object { '{0}={1:N0}%' -f (NameOf $_.Key), $_.Value }) -join '; '
  Add-Content -Path $log -Value ("$t cpu {0:N0}% nvidia {1} | {2}" -f $cpuTotal, $nv, $topOne) -Encoding UTF8
  if ((Get-Item $log).Length -gt 400KB) { Get-Content $log -Tail 2000 | Set-Content "$log.tmp" -Encoding UTF8; Move-Item -Force "$log.tmp" $log }
  Start-Sleep -Seconds $Every
}
