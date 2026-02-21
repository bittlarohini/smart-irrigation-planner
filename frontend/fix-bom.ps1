# fix-bom.ps1 - Run this to remove BOM from all JS files
Write-Host "?? Fixing BOM characters in all JS files..." -ForegroundColor Yellow

$files = Get-ChildItem -Path src -Recurse -Include *.js

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    # Remove BOM if present (first 3 bytes are EF BB BF for UTF-8 BOM)
    if ($content[0] -eq 0xFEFF) {
        $content = $content.Substring(1)
        [System.IO.File]::WriteAllText($file.FullName, $content, [System.Text.UTF8Encoding]::new($false))
        Write-Host "? Fixed: $($file.FullName)" -ForegroundColor Green
    }
}

Write-Host "? All files fixed!" -ForegroundColor Green
