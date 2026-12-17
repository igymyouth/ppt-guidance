$ErrorActionPreference = "Continue"
$srcDir = "C:\Users\USER\Documents\Default Project\presentation-site\source"
$outDir = "C:\Users\USER\Documents\Default Project\presentation-site\work\inventory"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

function Get-ShapeTexts($shapes, $prefix) {
    $results = @()
    foreach ($shape in $shapes) {
        try {
            # Group shapes: recurse
            if ($shape.Type -eq 6) {
                $results += Get-ShapeTexts $shape.GroupItems $prefix
                continue
            }
            $txt = $null
            if ($shape.HasTextFrame -eq -1) {
                try { $txt = $shape.TextFrame.TextRange.Text } catch { $txt = $null }
            }
            if ($txt -and $txt.Trim().Length -gt 0) {
                $results += [ordered]@{
                    name = $shape.Name
                    type = [int]$shape.Type
                    text = $txt
                    left = [math]::Round($shape.Left, 1)
                    top  = [math]::Round($shape.Top, 1)
                    width  = [math]::Round($shape.Width, 1)
                    height = [math]::Round($shape.Height, 1)
                }
            }
            if ($shape.HasTable -eq -1) {
                $tblTexts = @()
                $tbl = $shape.Table
                for ($r = 1; $r -le $tbl.Rows.Count; $r++) {
                    for ($c = 1; $c -le $tbl.Columns.Count; $c++) {
                        try {
                            $cellText = $tbl.Cell($r, $c).Shape.TextFrame.TextRange.Text
                            if ($cellText -and $cellText.Trim().Length -gt 0) {
                                $tblTexts += "R${r}C${c}: $cellText"
                            }
                        } catch {}
                    }
                }
                if ($tblTexts.Count -gt 0) {
                    $results += [ordered]@{ name = $shape.Name; type = "table"; text = ($tblTexts -join "`n"); left = [math]::Round($shape.Left,1); top = [math]::Round($shape.Top,1); width = [math]::Round($shape.Width,1); height = [math]::Round($shape.Height,1) }
                }
            }
        } catch {
            # shape not readable, skip
        }
    }
    return $results
}

$ppt = New-Object -ComObject PowerPoint.Application
$files = Get-ChildItem -Path "$srcDir\*" -Include *.ppt, *.pptx -File | Sort-Object Name
Write-Host "Files found: $($files.Count)"
foreach ($ff in $files) { Write-Host " - $($ff.FullName)" }
$inventory = @()

foreach ($f in $files) {
    Write-Host "=== Opening: $($f.Name) ==="
    $pres = $null
    try {
        # ReadOnly=-1 (msoTrue), Untitled=0, WithWindow=0
        $pres = $ppt.Presentations.Open($f.FullName, -1, 0, 0)
        $deck = [ordered]@{
            file = $f.Name
            path = $f.FullName
            sizeBytes = $f.Length
            slideCount = $pres.Slides.Count
            slideWidthPt = $pres.PageSetup.SlideWidth
            slideHeightPt = $pres.PageSetup.SlideHeight
            slides = @()
        }
        Write-Host "  slides=$($pres.Slides.Count) size=$($pres.PageSetup.SlideWidth)x$($pres.PageSetup.SlideHeight)pt"
        for ($i = 1; $i -le $pres.Slides.Count; $i++) {
            $slide = $pres.Slides.Item($i)
            $texts = Get-ShapeTexts $slide.Shapes ""
            $notesText = ""
            try {
                if ($slide.HasNotesSlide -eq -1) {
                    $notesText = $slide.NotesSlide.Placeholders.Item(2).TextFrame.TextRange.Text
                }
            } catch {}
            $slideInfo = [ordered]@{
                index = $i
                slideId = $slide.SlideID
                name = $slide.Name
                shapeCount = $slide.Shapes.Count
                texts = @($texts)
                notesText = $notesText
                backgroundFillType = $null
            }
            try { $slideInfo.backgroundFillType = [int]$slide.Background.Fill.Type } catch {}
            $deck.slides += $slideInfo
            Write-Host "  slide $i : shapes=$($slide.Shapes.Count) textShapes=$(@($texts).Count) notesLen=$($notesText.Length)"
        }
        $inventory += $deck
    } catch {
        Write-Host "  ERROR: $($_.Exception.Message)"
        $inventory += [ordered]@{ file = $f.Name; error = $_.Exception.Message }
    } finally {
        if ($pres) { try { $pres.Close() } catch {} }
    }
}

# Close PowerPoint
try { $ppt.Quit() } catch {}
[System.Runtime.InteropServices.Marshal]::ReleaseComObject($ppt) | Out-Null

$jsonPath = Join-Path $outDir "inventory.json"
$inventory | ConvertTo-Json -Depth 8 | Out-File -Encoding utf8 $jsonPath
Write-Host "Wrote $jsonPath"
