# PC diagnostics for VibeLearn work: what the screen, the GPUs and the apps are doing right now.
# Run by pc-diag.bat (double-click). Writes E:\Projects\VibeLearn\_scratch_review\diag\<time>\ :
#   shots\NNN.png      the whole desktop every 0.5 s (default 40 shots = 20 s), to catch glitches you can't screenshot
#   report.txt         GPUs, drivers, per-process GPU use, GPU memory, display-driver resets, overlays, GPU
#                      preferences per app, recent Chromium/Electron GPU errors in app logs
# Nothing leaves the PC; nothing is changed. Usage: pc-diag.bat [shots] [interval-ms]   or   pc-diag.bat watch <minutes>
# (watch: a look a second, keeping only frames where near-black pixels jump: for glitches that come and go)
param([int]$Shots = 40, [int]$IntervalMs = 500, [int]$DelaySec = 8, [int]$WatchMin = 0)
$ErrorActionPreference = 'Continue'
$root = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$out = Join-Path $root ("_scratch_review\diag\" + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Force -Path (Join-Path $out 'shots') | Out-Null
$rep = Join-Path $out 'report.txt'
function W($t) { Add-Content -Path $rep -Value $t -Encoding UTF8 }
function Section($t) { W ''; W ('=' * 8 + ' ' + $t + ' ' + '=' * 8) }
W ("VibeLearn PC diagnostics  " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + "  shots=$Shots interval=${IntervalMs}ms")

# 1. screen burst first (the glitch may be brief); a few seconds' grace to bring the app in question to the front
Start-Sleep -Seconds $DelaySec
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
Add-Type @'
using System; using System.Runtime.InteropServices;
public class DpiAware { [DllImport("user32.dll")] public static extern bool SetProcessDPIAware(); }
'@
[DpiAware]::SetProcessDPIAware() | Out-Null
$vs = [System.Windows.Forms.SystemInformation]::VirtualScreen
function DarkPct($bmp) { $n = 0; $t = 0; for ($y = 0; $y -lt $bmp.Height; $y += 12) { for ($x = 0; $x -lt $bmp.Width; $x += 12) { $c = $bmp.GetPixel($x, $y); $t++; if ($c.R -lt 10 -and $c.G -lt 10 -and $c.B -lt 10) { $n++ } } }; return [math]::Round(100.0 * $n / $t, 2) }
function Grab() { $b = New-Object System.Drawing.Bitmap $vs.Width, $vs.Height; $g = [System.Drawing.Graphics]::FromImage($b); $g.CopyFromScreen($vs.Left, $vs.Top, 0, 0, $b.Size); $g.Dispose(); return $b }
if ($WatchMin -gt 0) {
  # watch mode: one look a second for $WatchMin minutes; keep a frame (and the one before it) only when the share of
  # near-black pixels jumps, so a glitch that lasts a moment is caught without filling the disk
  $end = (Get-Date).AddMinutes($WatchMin); $prev = $null; $prevPct = -1; $kept = 0; $log = @(); $i = 0
  while ((Get-Date) -lt $end -and $kept -lt 60) {
    $b = Grab; $pct = DarkPct $b; $log += $pct
    if (($prevPct -ge 0 -and ($pct - $prevPct) -ge 0.4) -or ($pct -ge 1.0 -and $i % 30 -eq 0)) {
      if ($prev) { $prev.Save((Join-Path $out ('shots\{0:D4}-before.png' -f $i)), [System.Drawing.Imaging.ImageFormat]::Png) }
      $b.Save((Join-Path $out ('shots\{0:D4}-glitch-{1}.png' -f $i, $pct)), [System.Drawing.Imaging.ImageFormat]::Png); $kept++
    }
    if ($prev) { $prev.Dispose() }; $prev = $b; $prevPct = $pct; $i++
    Start-Sleep -Milliseconds 1000
  }
  if ($prev) { $prev.Save((Join-Path $out 'shots\last.png'), [System.Drawing.Imaging.ImageFormat]::Png); $prev.Dispose() }
  Section "Watch: near-black % once a second for $WatchMin min ($i looks, $kept jumps kept)"
  W ($log -join ' ')
} else {
  $dark = @()
  for ($i = 0; $i -lt $Shots; $i++) {
    $bmp = New-Object System.Drawing.Bitmap $vs.Width, $vs.Height
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.CopyFromScreen($vs.Left, $vs.Top, 0, 0, $bmp.Size)
    # count near-black pixels on a coarse grid (a black-rectangle glitch shows up as a jump)
    $n = 0; $t = 0
    for ($y = 0; $y -lt $bmp.Height; $y += 16) { for ($x = 0; $x -lt $bmp.Width; $x += 16) { $c = $bmp.GetPixel($x, $y); $t++; if ($c.R -lt 8 -and $c.G -lt 8 -and $c.B -lt 8) { $n++ } } }
    $dark += [math]::Round(100.0 * $n / $t, 1)
    $bmp.Save((Join-Path $out ('shots\{0:D3}.png' -f $i)), [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose(); $bmp.Dispose()
    Start-Sleep -Milliseconds $IntervalMs
  }
  Section 'Near-black pixels per shot (% of a 16px grid)'
  W ($dark -join ' ')
}

Section 'Foreground and visible windows'
Get-Process | Where-Object { $_.MainWindowTitle } | Sort-Object ProcessName | ForEach-Object { W ("{0,-28} pid {1,-7} {2}" -f $_.ProcessName, $_.Id, $_.MainWindowTitle) }

Section 'Display adapters'
Get-CimInstance Win32_VideoController | ForEach-Object { W ("{0} | driver {1} ({2}) | {3}x{4} @{5}Hz | status {6}" -f $_.Name, $_.DriverVersion, $_.DriverDate, $_.CurrentHorizontalResolution, $_.CurrentVerticalResolution, $_.CurrentRefreshRate, $_.Status) }

Section 'NVIDIA (nvidia-smi)'
$smi = Get-Command nvidia-smi -ErrorAction SilentlyContinue
if ($smi) {
  W (& nvidia-smi --query-gpu=name,driver_version,temperature.gpu,utilization.gpu,memory.used,memory.total,power.draw,pstate,clocks_throttle_reasons.active --format=csv 2>&1 | Out-String)
  W (& nvidia-smi 2>&1 | Out-String)
} else { W 'nvidia-smi not found' }

Section 'GPU use per process (Windows GPU engine counters, all GPUs, 3 samples)'
try {
  $c = Get-Counter '\GPU Engine(*)\Utilization Percentage' -SampleInterval 1 -MaxSamples 3 -ErrorAction Stop
  $agg = @{}
  foreach ($s in $c.CounterSamples) {
    if ($s.InstanceName -match 'pid_(\d+).*luid_(0x[0-9a-f]+_0x[0-9a-f]+).*engtype_(\w+)') {
      $k = "$($matches[1])|$($matches[2])|$($matches[3])"; if (-not $agg[$k]) { $agg[$k] = 0 }; $agg[$k] += $s.CookedValue / 3
    }
  }
  $agg.GetEnumerator() | Where-Object { $_.Value -gt 0.5 } | Sort-Object Value -Descending | Select-Object -First 25 | ForEach-Object {
    $p = $_.Key.Split('|'); $name = (Get-Process -Id ([int]$p[0]) -ErrorAction SilentlyContinue).ProcessName
    W ("{0,6:N1}%  {1,-24} pid {2,-7} gpu {3}  {4}" -f $_.Value, $name, $p[0], $p[1], $p[2])
  }
} catch { W ("counters failed: " + $_) }
try {
  $m = Get-Counter '\GPU Process Memory(*)\Dedicated Usage' -ErrorAction Stop
  W ''; W 'Dedicated GPU memory per process (MB, top 12):'
  $m.CounterSamples | Where-Object { $_.CookedValue -gt 20MB } | Sort-Object CookedValue -Descending | Select-Object -First 12 | ForEach-Object {
    if ($_.InstanceName -match 'pid_(\d+).*luid_(0x[0-9a-f]+_0x[0-9a-f]+)') { $name = (Get-Process -Id ([int]$matches[1]) -ErrorAction SilentlyContinue).ProcessName; W ("{0,8:N0}  {1,-24} pid {2} gpu {3}" -f ($_.CookedValue / 1MB), $name, $matches[1], $matches[2]) } }
} catch { W ("memory counters failed: " + $_) }

Section 'Display-driver resets and GPU errors in the last 48 h (System log)'
try {
  Get-WinEvent -FilterHashtable @{ LogName = 'System'; StartTime = (Get-Date).AddHours(-48) } -ErrorAction Stop |
    Where-Object { $_.ProviderName -match 'nvlddmkm|Display|igfx|dxgkrnl|LiveKernelEvent' -or $_.Id -in 4101, 153, 13, 14 } |
    Select-Object -First 40 | ForEach-Object { W ("{0}  {1}  id {2}  {3}" -f $_.TimeCreated, $_.ProviderName, $_.Id, (($_.Message -split "`n")[0])) }
} catch { W ("event log: " + $_) }

Section 'Overlays, capture and download hooks running'
Get-Process | Where-Object { $_.ProcessName -match 'overlay|nvcontainer|NVIDIA|IDMan|IEMonitor|GameBar|Xbox|Discord|Steam|RTSS|MSIAfterburner|obs|ShareX|Killer' } | Sort-Object ProcessName -Unique | ForEach-Object { W ("{0,-28} pid {1}" -f $_.ProcessName, $_.Id) }

Section 'Per-app GPU preference (Windows Graphics settings)'
$k = 'HKCU:\Software\Microsoft\DirectX\UserGpuPreferences'
if (Test-Path $k) { (Get-ItemProperty $k).PSObject.Properties | Where-Object { $_.Name -notmatch '^PS' } | ForEach-Object { W ("{0} = {1}" -f $_.Name, $_.Value) } } else { W 'none set' }

Section 'Recent GPU lines in the Claude app and Chrome logs (log folders only)'
$logDirs = @("$env:APPDATA\Claude\logs", "$env:LOCALAPPDATA\Google\Chrome\User Data\chrome_debug.log")
foreach ($d in $logDirs) {
  if (Test-Path $d) {
    Get-ChildItem $d -File -ErrorAction SilentlyContinue | Where-Object { $_.Extension -eq '.log' } | Sort-Object LastWriteTime -Descending | Select-Object -First 6 | ForEach-Object {
      $f = $_.FullName
      $hits = Select-String -Path $f -Pattern 'gpu|GPU|context lost|ContextLost|D3D|ANGLE|DXGI|device lost|GPU process|crash' -ErrorAction SilentlyContinue | Select-Object -Last 15
      if ($hits) { W ("-- " + $f); $hits | ForEach-Object { W ("   " + $_.Line.Substring(0, [math]::Min(220, $_.Line.Length))) } }
    }
  } else { W ("(no " + $d + ")") }
}
W ''; W ("done: " + $out)
