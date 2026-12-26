param(
 [string]$Zig='C:/Temp/BLStudy-20261212-03/support/ziglang/zig.exe',
 [string]$FFmpeg='C:/Users/Administrator/AppData/Local/Microsoft/WinGet/Packages/Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe/ffmpeg-8.1.1-full_build/bin/ffmpeg.exe',
 [string]$Output='changed.mp4'
)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
$env:ZIG_GLOBAL_CACHE_DIR=Join-Path $PSScriptRoot 'cache'
$env:ZIG_LOCAL_CACHE_DIR=Join-Path $PSScriptRoot 'local'
$env:TEMP=$PSScriptRoot
$env:TMP=$PSScriptRoot
$exe=Join-Path $PSScriptRoot 'revision.exe'
& $Zig c++ -O3 -nostdlib++ (Join-Path $PSScriptRoot 'revision.cpp') -lopengl32 -luser32 -lgdi32 -o $exe
if($LASTEXITCODE){throw "compile $LASTEXITCODE"}
$env:Path=(Split-Path $FFmpeg -Parent)+';'+$env:Path
$encoder=(Split-Path $FFmpeg -Leaf)
& $exe 0 "$encoder -v error -y -threads 2 -filter_threads 2 -f rawvideo -pixel_format rgb24 -video_size 960x540 -framerate 24 -i pipe:0 -an -vf vflip,scale=out_color_matrix=bt709,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -threads 5 -crf 14 -preset fast -movflags +faststart $Output"
if($LASTEXITCODE){throw "render $LASTEXITCODE"}
& $exe p0 "$encoder -v error -y -threads 2 -filter_threads 2 -f rawvideo -pixel_format rgb24 -video_size 320x180 -framerate 24 -i pipe:0 -an -vf vflip,scale=960:540:flags=neighbor,format=rgb24,scale=out_color_matrix=bt709,format=yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -threads 5 -crf 10 -preset fast -movflags +faststart pixel.mp4"
if($LASTEXITCODE){throw "pixel $LASTEXITCODE"}


