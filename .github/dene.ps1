# Uygulamayı açar, 25 saniye bekler: kapandı mı, ne yazdı, ekranda ne var
param($exe, $ad)
New-Item -ItemType Directory -Force deneme | Out-Null
$env:RUST_BACKTRACE = '1'
$p = Start-Process $exe -PassThru -RedirectStandardError "deneme/$ad-hata.txt" -RedirectStandardOutput "deneme/$ad-cikti.txt"
Start-Sleep 25
$p.Refresh()
if ($p.HasExited) { "[$ad] KAPANDI, kod: {0} (0x{0:X8})" -f $p.ExitCode } else { "[$ad] çalışıyor, pencere başlığı: '$($p.MainWindowTitle)', pencere: $($p.MainWindowHandle)" }
Get-Content "deneme/$ad-hata.txt", "deneme/$ad-cikti.txt" -ErrorAction SilentlyContinue | Select-Object -First 60
Get-WinEvent -FilterHashtable @{LogName='Application'; Level=1,2; StartTime=(Get-Date).AddMinutes(-2)} -ErrorAction SilentlyContinue | Select-Object -First 5 | Format-List ProviderName, Message
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
$b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds
$r = New-Object System.Drawing.Bitmap $b.Width, $b.Height
[System.Drawing.Graphics]::FromImage($r).CopyFromScreen($b.Location, [System.Drawing.Point]::Empty, $b.Size)
$r.Save("$PWD/deneme/$ad.png")
if ($p.HasExited) { throw "$ad açılmadı" }
Stop-Process $p -Force
