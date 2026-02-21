# fix-bom-simple.ps1
Write-Host "?? Fixing files..." -ForegroundColor Yellow

$files = Get-ChildItem -Path src -Recurse -Include *.js

foreach ($file in $files) {
    try {
        # Read file content
        $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
        
        # Check for BOM (EF BB BF)
        if ($bytes.Length -ge 3 -and $bytes[0] -eq 0xEF -and $bytes[1] -eq 0xBB -and $bytes[2] -eq 0xBF) {
            # Remove BOM by writing without first 3 bytes
            $newBytes = $bytes[3..($bytes.Length - 1)]
            [System.IO.File]::WriteAllBytes($file.FullName, $newBytes)
            Write-Host "? Fixed: $($file.Name)" -ForegroundColor Green
        }
    } catch {
        Write-Host "??  Could not process: $($file.Name) - $_" -ForegroundColor Yellow
    }
}

Write-Host "? Done!" -ForegroundColor Green
