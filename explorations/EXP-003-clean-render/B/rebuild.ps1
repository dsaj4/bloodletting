param(
    [string]$Blender = 'C:/Program Files/Blender Foundation/Blender 4.5/blender.exe',
    [string]$FFmpeg = 'C:/Users/Administrator/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-8.1.1-full_build/bin/ffmpeg.exe',
    [switch]$EncodeOnly
)
$ErrorActionPreference = 'Stop'
$dir = $PSScriptRoot
$env:TMP=$dir
$env:TEMP=$dir
if (-not $EncodeOnly) {
    & $Blender --factory-startup -b -t 5 --python-exit-code 2 --python "$dir/changed.py" -- (1..144)
    if ($LASTEXITCODE -ne 0) { throw "Blender failed." }
}
foreach ($i in 1..144) {
    $path = Join-Path $dir ('C{0:D3}.png' -f $i)
    if (!(Test-Path -LiteralPath $path)) { throw "Missing $path" }
}
$filters = "format=gbrp,split[base][light];[light]lutrgb=r='max(0,val-97)*1.5':g='max(0,val-91)*1.5':b='max(0,val-94)*1.5',gblur=sigma=14:steps=3[glow];[base][glow]blend=all_mode=screen:all_opacity=0.64,curves=r='0/.012 .12/.094 .45/.489 .74/.788 1/.994':g='0/.029 .23/.219 .7/.729 1/.989':b='0/.055 .25/.272 .7/.698 1/.941',format=yuv444p,atadenoise=s=5:0a=0.076:0b=0.149:1a=0.048:1b=0.093:2a=0.049:2b=0.092,vignette=angle=PI/6.5,eq=saturation=0.879,format=yuv420p"
& $FFmpeg -v error -y -threads 2 -filter_complex_threads 3 -framerate 24 -start_number 1 -i "$dir/C%03d.png" -filter_complex $filters -an -frames:v 144 -c:v libx264 -threads 4 -crf 13 -preset slow -pix_fmt yuv420p -movflags +faststart "$dir/changed.mp4"
if ($LASTEXITCODE -ne 0) { throw "Encoding failed." }

& python "$dir/pixel.py" "$FFmpeg"
if ($LASTEXITCODE -ne 0) { throw "Pixel encoding failed." }
