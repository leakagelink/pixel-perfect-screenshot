Add-Type -AssemblyName System.Drawing

$public = "C:\Users\ASUS\Desktop\pixel-perfect-screenshot\public"
$src = [System.Drawing.Bitmap]::FromFile((Join-Path $public "icon-1024.png"))

# Pin + orbit only. Measured teal bounds: 320,120 -> 725,477.
# Wordmark starts at y=478. Top-right decoration starts near x=730.
$srcX = 304
$srcY = 108
$srcW = 424
$srcH = 370
$pad = 44
$side = [Math]::Max($srcW, $srcH) + ($pad * 2)
$bg = [System.Drawing.Color]::FromArgb(255, 0, 31, 98)
$mark = New-Object System.Drawing.Bitmap $side, $side
$g = [System.Drawing.Graphics]::FromImage($mark)
$g.Clear($bg)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$destX = [int](($side - $srcW) / 2)
$destY = [int](($side - $srcH) / 2)
$g.DrawImage(
  $src,
  (New-Object System.Drawing.Rectangle $destX, $destY, $srcW, $srcH),
  (New-Object System.Drawing.Rectangle $srcX, $srcY, $srcW, $srcH),
  [System.Drawing.GraphicsUnit]::Pixel
)
$g.Dispose()

# Flatten the icon gradient so the padded square is one solid navy tile.
$flat = @"
using System;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;
public static class MarkFlat {
  public static void Apply(Bitmap bmp) {
    var rect = new Rectangle(0, 0, bmp.Width, bmp.Height);
    var data = bmp.LockBits(rect, ImageLockMode.ReadWrite, PixelFormat.Format32bppArgb);
    int stride = data.Stride;
    byte[] buf = new byte[Math.Abs(stride) * bmp.Height];
    Marshal.Copy(data.Scan0, buf, 0, buf.Length);
    for (int y = 0; y < bmp.Height; y++) {
      int row = y * stride;
      for (int x = 0; x < bmp.Width; x++) {
        int i = row + x * 4;
        int b = buf[i], gch = buf[i + 1], r = buf[i + 2];
        bool teal = gch > 90 && b > 70 && r < 140;
        bool bright = (r + gch + b) > 380;
        bool hole = r < 12 && gch < 28 && b < 70;
        if (!teal && !bright && !hole) {
          buf[i] = 98;
          buf[i + 1] = 31;
          buf[i + 2] = 0;
          buf[i + 3] = 255;
        }
      }
    }
    Marshal.Copy(buf, 0, data.Scan0, buf.Length);
    bmp.UnlockBits(data);
  }
}
"@
Add-Type -TypeDefinition $flat -ReferencedAssemblies System.Drawing
[MarkFlat]::Apply($mark)

function Save-Size([System.Drawing.Bitmap]$srcBmp, [int]$size, [string]$path) {
  $dest = New-Object System.Drawing.Bitmap $size, $size
  $g2 = [System.Drawing.Graphics]::FromImage($dest)
  $g2.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g2.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g2.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g2.DrawImage($srcBmp, 0, 0, $size, $size)
  $dest.Save($path, [System.Drawing.Imaging.ImageFormat]::Png)
  $g2.Dispose()
  $dest.Dispose()
}

Save-Size $mark 256 (Join-Path $public "icon-mark.png")
Save-Size $mark 64 (Join-Path $public "favicon-32.png")
$mark.Dispose()
$src.Dispose()
Write-Output "padded mark written"
