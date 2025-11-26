# ================================================================
# FIX MIGRATION FILE ORDER - PowerShell Script
# ================================================================
# Purpose: Rename migration files with wrong timestamps
# Run in: backend/migrations folder
# ================================================================

Write-Host "🔧 Fixing Migration File Order..." -ForegroundColor Cyan
Write-Host ""

# Navigate to migrations folder
Set-Location "C:\xampp\htdocs\ujikom_event - Copy\backend\migrations"

# List of files to rename (2024 → 2025)
# Format: @{Old='old-name'; New='new-name'}
$migrations = @(
    @{Old='20240903-add-status-to-eventregistrations.js'; New='20250820-add-status-to-eventregistrations.js'},
    @{Old='20241120-add-payment-id-to-registrations.js'; New='20250821-add-payment-id-to-registrations.js'},
    @{Old='20241120-add-xendit-fields-to-payments.js'; New='20250822-add-xendit-fields-to-payments.js'},
    @{Old='20241120-create-invoices.js'; New='20250823-create-invoices.js'},
    @{Old='20241120-create-payments.js'; New='20250824-create-payments.js'},
    @{Old='20241126-add-username-to-users.js'; New='20250825-add-username-to-users.js'},
    @{Old='20241126-update-event-kategori-enum.js'; New='20250826-update-event-kategori-enum.js'}
)

Write-Host "📋 Files to rename:" -ForegroundColor Yellow
$migrations | ForEach-Object {
    Write-Host "  • $($_.Old) → $($_.New)" -ForegroundColor Gray
}
Write-Host ""

# Rename files
$renamed = 0
$skipped = 0

foreach ($migration in $migrations) {
    $oldFile = $migration.Old
    $newFile = $migration.New
    
    if (Test-Path $oldFile) {
        try {
            Rename-Item -Path $oldFile -NewName $newFile -ErrorAction Stop
            Write-Host "✅ Renamed: $oldFile" -ForegroundColor Green
            $renamed++
        }
        catch {
            Write-Host "❌ Error renaming $oldFile : $_" -ForegroundColor Red
        }
    }
    else {
        Write-Host "⏭️  Skipped (not found): $oldFile" -ForegroundColor DarkGray
        $skipped++
    }
}

Write-Host ""
Write-Host "================================" -ForegroundColor Cyan
Write-Host "✅ Renamed: $renamed files" -ForegroundColor Green
Write-Host "⏭️  Skipped: $skipped files" -ForegroundColor Yellow
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "🎯 Next Steps:" -ForegroundColor Yellow
Write-Host "1. Reset database (DROP TABLE SequelizeMeta)" -ForegroundColor White
Write-Host "2. Run: npx sequelize-cli db:migrate" -ForegroundColor White
Write-Host ""
