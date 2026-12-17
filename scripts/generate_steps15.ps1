$ErrorActionPreference = "Continue"
$copySrc = "C:\Users\USER\Documents\Default Project\presentation-site\source\1a PowerPoint FIRST FILE.ppt"
$workCopy = "C:\Users\USER\Documents\Default Project\presentation-site\work\copy15.ppt"
$outDir = "C:\Users\USER\Documents\Default Project\presentation-site\work\render\steps15"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
Copy-Item $copySrc $workCopy -Force

# Shape Ids on Deck1 slide 54 (15B), from timeline probe:
# label 68612 (always visible), title 41986, case 5, next 43011, bullets 7,8,9
$states = @(
    @(68612),
    @(68612, 41986),
    @(68612, 41986, 5),
    @(68612, 41986, 5, 43011)
)
$ppt = New-Object -ComObject PowerPoint.Application
for ($k = 0; $k -lt $states.Count; $k++) {
    $visible = $states[$k]
    $out = Join-Path $outDir ("step-{0}.png" -f $k)
    $pres = $ppt.Presentations.Open($workCopy, 0, 0, 0)
    $slide = $pres.Slides.Item(54)
    # collect indices to delete (descending so indices stay valid)
    $toDelete = @()
    for ($i = 1; $i -le $slide.Shapes.Count; $i++) {
        $sh = $slide.Shapes.Item($i)
        if ($visible -notcontains $sh.Id) { $toDelete += $i }
    }
    foreach ($i in ($toDelete | Sort-Object -Descending)) {
        $slide.Shapes.Item($i).Delete()
    }
    $slide.Export($out, "PNG", 1600, 1200)
    Write-Host "step $k -> $out (deleted idx: $($toDelete -join ','))"
    try { $pres.Saved = -1 } catch {}
    $pres.Close()
}
try { $ppt.Quit() } catch {}
Write-Host "DONE"
