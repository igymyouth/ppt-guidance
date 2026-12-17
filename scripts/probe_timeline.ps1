$ErrorActionPreference = "Continue"
$src = "C:\Users\USER\Documents\Default Project\presentation-site\source\1a PowerPoint FIRST FILE.ppt"
$src3 = "C:\Users\USER\Documents\Default Project\presentation-site\source\3 PowerPoint THIRD FILE with MY CHOICES.ppt"
$ppt = New-Object -ComObject PowerPoint.Application

function Probe($path, $slideNo, $label) {
    Write-Host "=== $label : $path slide $slideNo ==="
    $pres = $ppt.Presentations.Open($path, -1, 0, 0)
    $slide = $pres.Slides.Item($slideNo)
    Write-Host "-- shapes --"
    for ($i = 1; $i -le $slide.Shapes.Count; $i++) {
        $sh = $slide.Shapes.Item($i)
        $t = ""
        try { if ($sh.HasTextFrame -eq -1) { $t = $sh.TextFrame.TextRange.Text } } catch {}
        $t = ($t -replace "`r", " / " -replace "`n", " / ")
        if ($t.Length -gt 60) { $t = $t.Substring(0, 60) }
        Write-Host "  [$i] $($sh.Name) top=$([math]::Round($sh.Top,1)) left=$([math]::Round($sh.Left,1)) text='$t'"
    }
    try {
        $tl = $slide.Timeline
        $ms = $tl.MainSequence
        Write-Host "-- MainSequence count=$($ms.Count) --"
        for ($i = 1; $i -le $ms.Count; $i++) {
            $eff = $ms.Item($i)
            $shapeName = "?"
            try { $shapeName = $eff.Shape.Name } catch {}
            $et = "?"
            try { $et = $eff.EffectType } catch {}
            $trig = "?"
            try { $trig = $eff.Timing.TriggerType } catch {}
            Write-Host "  eff $i shape='$shapeName' effectType=$et triggerType=$trig"
        }
    } catch {
        Write-Host "  timeline error: $($_.Exception.Message)"
    }
    try { $pres.Close() } catch {}
}

Probe $src 54 "Deck1 15B"
Probe $src 53 "Deck1 15A"
Probe $src3 69 "Deck3 15B"
try { $ppt.Quit() } catch {}
Write-Host "DONE"
