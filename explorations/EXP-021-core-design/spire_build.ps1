# Only read assembly metadata. The two local directories need not be the same build.
param(
    [string]$Root = 'D:/Game/originals/Slay The Spire 2 v0.105.0',
    [string]$Recovered = 'D:/Game/analysis/Slay the Spire 2/recovered/SlayTheSpire2'
)
$ErrorActionPreference = 'Stop'
$manifest = Get-Content -LiteralPath (Join-Path $Root 'release_info.json') -Raw | ConvertFrom-Json
$dll = Join-Path $Root 'data_sts2_windows_x86_64/sts2.dll'
$sha = (Get-FileHash -LiteralPath $dll -Algorithm SHA256).Hash
if ($sha -ne '0f778f5a5321b4850545e27ab5828ee0f5d67b97f21c9d33245aee953c12c233' -or
    $manifest.version -ne 'v0.105.0' -or $manifest.commit -ne 'e4579d36') { throw 'Unexpected installation' }

# Independent check for selected integer constants in this fixed build only.
# The generated encounter counts include every normal, elite and boss entry.
$signatures = @{
    'Overgrowth.get_NumberOfWeakEncounters'='^19-2A$'
    'Underdocks.get_NumberOfWeakEncounters'='^19-2A$'
    'Overgrowth.get_BaseNumberOfRooms'='^1F-0F-2A$'
    'Underdocks.get_BaseNumberOfRooms'='^1F-0F-2A$'
    'Overgrowth.GenerateAllEncounters'='^1F-16-8D'
    'Underdocks.GenerateAllEncounters'='^1F-14-8D'
    'EncounterModel.get_MinGoldReward'='1F-0A-0B-2B-0C-1F-23-0B-2B-07-1F-64'
    'EncounterModel.get_MaxGoldReward'='1F-14-0B-2B-0C-1F-2D-0B-2B-07-1F-64'
    'Vantom.get_SlipperyAmt'='^1E-1F-09-1E-28'
    'Vantom.get_DismemberDamage'='^1F-09-1F-1E-1F-1A-28'
    'TerrorEel.get_ShriekAmount'='^1E-1F-4B-1F-46-28'
    'HealRestSiteOption.GetBaseHealAmount'='19-16-16-16-17-73'
}
$stream = [IO.File]::OpenRead($dll)
try {
    $reader = [Reflection.PortableExecutable.PEReader]::new($stream)
    $md = [Reflection.Metadata.PEReaderExtensions]::GetMetadataReader($reader)
    $types = $signatures.Keys | ForEach-Object { $_.Split('.')[0] }
    foreach ($handle in $md.TypeDefinitions) {
        $type = $md.GetTypeDefinition($handle)
        $name = $md.GetString($type.Name)
        if ($name -notin $types) { continue }
        foreach ($entry in $type.GetMethods()) {
            $method = $md.GetMethodDefinition($entry)
            $id = $name + '.' + $md.GetString($method.Name)
            if (-not $signatures.ContainsKey($id)) { continue }
            $body = [Reflection.Metadata.PEReaderExtensions]::GetMethodBody($reader,$method.RelativeVirtualAddress)
            if ([BitConverter]::ToString($body.GetILBytes()) -notmatch $signatures[$id]) { throw "Mismatch $id" }
            $signatures.Remove($id)
            Write-Output "OK $id"
        }
    }
    if ($signatures.Count -gt 0) { throw "Missing $($signatures.Keys)" }
} finally {
    if ($reader) { $reader.Dispose() }
    $stream.Dispose()
}

foreach ($act in 'Overgrowth','Underdocks') {
    $file = Join-Path $Recovered "src/Core/Models/Acts/$act.cs"
    $list = Select-String -LiteralPath $file -Pattern 'ModelDb\.Encounter<([A-Za-z0-9]+)>' |
        ForEach-Object { $_.Matches[0].Groups[1].Value } | Sort-Object -Unique
    Write-Output "$act recovered ($($list.Count))"
    Write-Output ($list -join ' ')
}
