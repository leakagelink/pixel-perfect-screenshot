Add-Type -AssemblyName System.Drawing

function New-RoundedRect([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = [Math]::Max(1, $r * 2)
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function Draw-Pin([System.Drawing.Graphics]$g, [float]$cx, [float]$top, [float]$height) {
  $width = $height * 0.72
  $r = $width / 2
  $cy = $top + $r
  $tipY = $top + $height
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $path.AddArc($cx - $r, $top, $width, $width, 200, 140)
  $path.AddBezier(
    $cx + $r * 0.92, $cy + $r * 0.28,
    $cx + $r * 0.55, $cy + $r * 1.15,
    $cx + $r * 0.18, $tipY - $height * 0.12,
    $cx, $tipY
  )
  $path.AddBezier(
    $cx, $tipY,
    $cx - $r * 0.18, $tipY - $height * 0.12,
    $cx - $r * 0.55, $cy + $r * 1.15,
    $cx - $r * 0.92, $cy + $r * 0.28
  )
  $path.CloseFigure()
  $g.FillPath([System.Drawing.Brushes]::White, $path)

  $inner = $r * 0.38
  $teal = New-Object System.Drawing.SolidBrush ([System.Drawing.ColorTranslator]::FromHtml("#14b8a6"))
  $g.FillEllipse($teal, $cx - $inner, $cy - $inner, $inner * 2, $inner * 2)
  $dot = $r * 0.16
  $g.FillEllipse([System.Drawing.Brushes]::White, $cx - $dot, $cy - $dot, $dot * 2, $dot * 2)
  $path.Dispose()
  $teal.Dispose()
}

function Render-Icon([int]$size, [string]$outPath, [bool]$withWordmark) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.Clear([System.Drawing.ColorTranslator]::FromHtml("#111c3a"))

  $rect = New-Object System.Drawing.Rectangle 0, 0, $size, $size
  $bg = New-Object System.Drawing.Drawing2D.LinearGradientBrush $rect, ([System.Drawing.ColorTranslator]::FromHtml("#3b82f6")), ([System.Drawing.ColorTranslator]::FromHtml("#0f766e")), 135
  $blend = New-Object System.Drawing.Drawing2D.ColorBlend 3
  $blend.Colors = @(
    [System.Drawing.ColorTranslator]::FromHtml("#3b82f6"),
    [System.Drawing.ColorTranslator]::FromHtml("#2563eb"),
    [System.Drawing.ColorTranslator]::FromHtml("#0f766e")
  )
  $blend.Positions = @(0.0, 0.5, 1.0)
  $bg.InterpolationColors = $blend
  $g.FillRectangle($bg, $rect)

  $wave = New-Object System.Drawing.Drawing2D.GraphicsPath
  $wave.AddBezier(0, $size * 0.20, $size * 0.30, $size * 0.06, $size * 0.58, $size * 0.24, $size, $size * 0.10)
  $wave.AddLine($size, 0, 0, 0)
  $wave.CloseFigure()
  $g.FillPath((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(38, 255, 255, 255))), $wave)

  $base = New-Object System.Drawing.Drawing2D.GraphicsPath
  $base.AddBezier(0, $size * 0.80, $size * 0.32, $size * 0.92, $size * 0.64, $size * 0.72, $size, $size * 0.86)
  $base.AddLine($size, $size, 0, $size)
  $base.CloseFigure()
  $g.FillPath((New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(50, 17, 28, 58))), $base)

  if ($withWordmark) {
    Draw-Pin $g ($size / 2) ($size * 0.10) ($size * 0.40)
    $titleFont = New-Object System.Drawing.Font "Segoe UI", ($size * 0.105), ([System.Drawing.FontStyle]::Bold)
    $title = "NearKaam"
    $titleSize = $g.MeasureString($title, $titleFont)
    $g.DrawString($title, $titleFont, [System.Drawing.Brushes]::White, ($size - $titleSize.Width) / 2, $size * 0.545)

    $pillW = $size * 0.50
    $pillH = $size * 0.085
    $pillX = ($size - $pillW) / 2
    $pillY = $size * 0.78
    $pill = New-RoundedRect $pillX $pillY $pillW $pillH ($pillH / 2)
    $g.FillPath([System.Drawing.Brushes]::White, $pill)
    $tagFont = New-Object System.Drawing.Font "Segoe UI", ($size * 0.038), ([System.Drawing.FontStyle]::Bold)
    $tag = "Jobs Near You"
    $tagSize = $g.MeasureString($tag, $tagFont)
    $navy = New-Object System.Drawing.SolidBrush ([System.Drawing.ColorTranslator]::FromHtml("#111c3a"))
    $g.DrawString($tag, $tagFont, $navy, ($size - $tagSize.Width) / 2, $pillY + ($pillH - $tagSize.Height) / 2 + $size * 0.004)
    $titleFont.Dispose(); $tagFont.Dispose(); $pill.Dispose(); $navy.Dispose()
  } else {
    Draw-Pin $g ($size / 2) ($size * 0.16) ($size * 0.68)
  }

  $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose(); $bg.Dispose(); $wave.Dispose(); $base.Dispose()
}

$root = Split-Path -Parent $PSScriptRoot
$public = Join-Path $root "public"
Render-Icon 1024 (Join-Path $public "icon-1024.png") $true
Render-Icon 512 (Join-Path $public "icon-512.png") $true
Render-Icon 180 (Join-Path $public "apple-touch-icon.png") $false
Render-Icon 32 (Join-Path $public "favicon-32.png") $false
Write-Output "icons written"
