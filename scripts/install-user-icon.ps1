Add-Type -AssemblyName System.Drawing

$source = "C:\Users\ASUS\.grok\agent-host-daemon\projects\C-Users-ASUS-Desktop-pixel-perfect-screenshot\assets\NearKaam_Jobs_Near_You_Icon-e46829c9-566d-491a-a0cb-c8d10499c7de.jpg"
$public = "C:\Users\ASUS\Desktop\pixel-perfect-screenshot\public"
$src = [System.Drawing.Bitmap]::FromFile($source)

function Fill-BlackCorners([System.Drawing.Bitmap]$bmp) {
  $navy = [System.Drawing.Color]::FromArgb(255, 0, 31, 98)
  for ($y = 0; $y -lt $bmp.Height; $y++) {
    for ($x = 0; $x -lt $bmp.Width; $x++) {
      $c = $bmp.GetPixel($x, $y)
      if ($c.R -lt 16 -and $c.G -lt 16 -and $c.B -lt 16) {
        $bmp.SetPixel($x, $y, $navy)
      }
    }
  }
}

function Save-Size([System.Drawing.Bitmap]$srcBmp, [int]$size, [string]$path) {
  $dest = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($dest)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.DrawImage($srcBmp, 0, 0, $size, $size)
  $dest.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose()
  $dest.Dispose()
}

$master = New-Object System.Drawing.Bitmap $src.Width, $src.Height
$g = [System.Drawing.Graphics]::FromImage($master)
$g.DrawImage($src, 0, 0, $src.Width, $src.Height)
$g.Dispose()
Fill-BlackCorners $master

Save-Size $master 1024 (Join-Path $public "icon-1024.png")
Save-Size $master 512 (Join-Path $public "icon-512.png")
Save-Size $master 192 (Join-Path $public "icon-192.png")
Save-Size $master 180 (Join-Path $public "apple-touch-icon.png")
Save-Size $master 32 (Join-Path $public "favicon-32.png")
$master.Save((Join-Path $public "icon.png"), [System.Drawing.Imaging.ImageFormat]::Png)

$master.Dispose()
$src.Dispose()
Write-Output "user icon installed"
