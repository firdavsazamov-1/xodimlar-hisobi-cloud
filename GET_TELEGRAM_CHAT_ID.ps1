$ErrorActionPreference = 'Stop'
Write-Host ''
Write-Host 'Telegram bot chat ID aniqlash' -ForegroundColor Cyan
Write-Host 'Avval botga shaxsiy chatda /start yuboring yoki bot qo‘shilgan guruhga yangi xabar yozing.' -ForegroundColor Yellow
$secureToken = Read-Host 'BotFather bergan tokenni kiriting' -AsSecureString
$pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureToken)
try {
    $token = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
    $uri = "https://api.telegram.org/bot$token/getUpdates"
    $result = Invoke-RestMethod -Uri $uri -Method Get -TimeoutSec 20
    if (-not $result.ok) { throw 'Telegram API getUpdates so‘rovini qabul qilmadi.' }
    $found = @()
    foreach ($update in $result.result) {
        $message = $update.message
        if (-not $message) { $message = $update.channel_post }
        if (-not $message) { continue }
        if ($message.chat) {
            $found += [pscustomobject]@{
                ChatID = [string]$message.chat.id
                ChatType = [string]$message.chat.type
                Title = [string]($message.chat.title)
                Username = [string]($message.chat.username)
                LastText = [string]($message.text)
            }
        }
    }
    if ($found.Count -eq 0) {
        Write-Host 'Hozircha chat topilmadi. Botga /start yuboring yoki guruhda xabar yozing, so‘ng skriptni yana ishga tushiring.' -ForegroundColor Yellow
    } else {
        $found | Sort-Object ChatID -Unique | Format-Table -AutoSize
        Write-Host 'Kerakli ChatID qiymatini Netlify TELEGRAM_CHAT_ID maydoniga kiriting.' -ForegroundColor Green
    }
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Red
    Write-Host 'Agar botda webhook ulangan bo‘lsa, getUpdates javob bermasligi mumkin.' -ForegroundColor Yellow
} finally {
    if ($pointer -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer) }
    $token = $null
    $uri = $null
}
