# PowerShell 7. 只读元数据，公开战报 ZIP 仅在内存展开。
param([switch]$PublicRuns, [string]$Root='D:/Game/originals/Slay The Spire 2 v0.105.0')
$ErrorActionPreference='Stop'
$release = Get-Content -LiteralPath "$Root/release_info.json" -Raw | ConvertFrom-Json
$dll = "$Root/data_sts2_windows_x86_64/sts2.dll"
if ($release.commit -ne 'e4579d36' -or (Get-FileHash -LiteralPath $dll).Hash -ne '0f778f5a5321b4850545e27ab5828ee0f5d67b97f21c9d33245aee953c12c233') { throw '二代版本不符' }
$stream=[IO.File]::OpenRead($dll)
$pe=[System.Reflection.PortableExecutable.PEReader]::new($stream)
try {
  $m=[System.Reflection.Metadata.PEReaderExtensions]::GetMetadataReader($pe)
  foreach ($h in $m.TypeDefinitions) {
    $td=$m.GetTypeDefinition($h)
    $name=$m.GetString($td.Name)
    if ($name -notin 'Overgrowth','Underdocks','Hive','Glory','Ironclad','HealRestSiteOption') {continue}
    foreach ($f in $td.GetMethods()) {
      $md=$m.GetMethodDefinition($f)
      $label=$m.GetString($md.Name)
      if ($label -notin 'get_NumberOfWeakEncounters','get_BaseNumberOfRooms','get_StartingHp','get_StartingGold','GetBaseHealAmount') {continue}
      $body=[System.Reflection.Metadata.PEReaderExtensions]::GetMethodBody($pe,$md.RelativeVirtualAddress)
      "$name $label $([Convert]::ToHexString($body.GetILBytes()))"
    }
  }
} finally { $pe.Dispose(); $stream.Dispose() }
if (!$PublicRuns) { return }
$rev='097aaf3564c2247835162d267cbc7c55d2c9039e'
$client=[Net.Http.HttpClient]::new()
try {
  $data=$client.GetByteArrayAsync("https://codeload.github.com/MaT1g3R/Slay-the-Spire-data/zip/$rev").GetAwaiter().GetResult()
  $zip=[IO.Compression.ZipArchive]::new([IO.MemoryStream]::new($data))
  $runs=foreach ($entry in $zip.Entries) {
    if ($entry.FullName -notlike '*/runs/200-rotating-sample/IRONCLAD/*.run') { continue }
    $reader=[IO.StreamReader]::new($entry.Open())
    $j=ConvertFrom-Json -AsHashtable -InputObject $reader.ReadToEnd()
    $reader.Dispose()
    if ($j.ascension_level -ne 20 -or $j.is_trial -or $j.is_daily -or $j.chose_seed) {continue}
    $j['file']=$entry.Name
    $j
  }
} finally { if ($zip) {$zip.Dispose()}; $client.Dispose() }
# 一代 A20 第三幕双首领都计入。横跨幕间的空层不计。
foreach ($j in $runs) {
  foreach ($a in 1..3) {
    $lo=($a-1)*17+1
    $hi=$lo+15+[int]($a -eq 3)
    if ($j.floor_reached -lt $lo) {continue}
    $route=''
    $stats=foreach ($i in $lo..[Math]::Min($hi,[int]$j.floor_reached)) {
      $k=$j.path_per_floor[$i-1]
      if (!$k) {continue}
      $route+=$k
      $d=$j.damage_taken | Where-Object floor -eq $i
      $camp=($j.campfire_choices | Where-Object floor -eq $i).key
      $c=$j.card_choices | Where-Object floor -eq $i
      $gold=$j.gold_per_floor[$i-1]
      $pre=if ($i -gt 1) {$j.gold_per_floor[$i-2]} else {$null}
      [ordered]@{i=$i;k=$k;card=@($c | ForEach-Object picked);camp=$camp;max=$j.max_hp_per_floor[$i-1]
        hp=$j.current_hp_per_floor[$i-1];damage=$d.damage;enemy=$d.enemies;gold=$gold;pre=$pre}
    }
    [ordered]@{file=$j.file;version=$j.build_version;act=$a;path=$route;end=$j.floor_reached;won=$j.victory;stats=@($stats)} | ConvertTo-Json -Depth 6 -Compress
  }
}
