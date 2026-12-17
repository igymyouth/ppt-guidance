$ErrorActionPreference = "Continue"
$src = "C:\Users\USER\Documents\Default Project\presentation-site\source\1a PowerPoint FIRST FILE.ppt"
$ppt = New-Object -ComObject PowerPoint.Application
$pres = $ppt.Presentations.Open($src, -1, 0, 0)
$slide = $pres.Slides.Item(54)
Write-Host "-- shapes by id --"
for ($i = 1; $i -le $slide.Shapes.Count; $i++) {
    $sh = $slide.Shapes.Item($i)
    $t = ""
    try { if ($sh.HasTextFrame -eq -1) { $t = $sh.TextFrame.TextRange.Text } } catch {}
    $t = ($t -replace "`r", " / " -replace "`n", " / ")
    if ($t.Length -gt 45) { $t = $t.Substring(0, 45) }
    Write-Host "  idx=$i id=$($sh.Id) name='$($sh.Name)' top=$([math]::Round($sh.Top,1)) text='$t'"
}
Write-Host "-- effects --"
$ms = $slide.TimeLine.MainSequence
for ($i = 1; $i -le $ms.Count; $i++) {
    $eff = $ms.Item($i)
    $sh = $eff.Shape
    Write-Host "  eff $i shapeId=$($sh.Id) name='$($sh.Name)' top=$([math]::Round($sh.Top,1)) effectType=$($eff.EffectType) trigger=$($eff.Timing.TriggerType)"
}
$pres.Close()
try { $ppt.Quit() } catch {}
Write-Host "DONE"
