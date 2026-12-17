$ErrorActionPreference = "Continue"
$srcDir = "C:\Users\USER\Documents\Default Project\presentation-site\source"
$renderRoot = "C:\Users\USER\Documents\Default Project\presentation-site\work\render"
$deckMap = @{
    "1a PowerPoint FIRST FILE.ppt" = "deck1"
    "2 PowerPoint SECOND FILE.pptx" = "deck2"
    "3 PowerPoint THIRD FILE with MY CHOICES.ppt" = "deck3"
    "4 How to PRESENT your PPT....ppt" = "deck4"
}
$ppt = New-Object -ComObject PowerPoint.Application
foreach ($name in $deckMap.Keys) {
    $code = $deckMap[$name]
    $path = Join-Path $srcDir $name
    $outDir = Join-Path $renderRoot $code
    New-Item -ItemType Directory -Force -Path $outDir | Out-Null
    Write-Host "=== $code : $name ==="
    $pres = $ppt.Presentations.Open($path, -1, 0, 0)
    for ($i = 1; $i -le $pres.Slides.Count; $i++) {
        $out = Join-Path $outDir ("slide-{0:D3}.png" -f $i)
        if (-not (Test-Path $out)) {
            $pres.Slides.Item($i).Export($out, "PNG", 1600, 1200)
        }
        Write-Host "  slide $i -> $out"
    }
    $pres.Close()
}
try { $ppt.Quit() } catch {}
Write-Host "DONE"
