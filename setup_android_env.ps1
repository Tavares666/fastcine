# Script para configurar variáveis de ambiente do Android SDK
# Execute como Administrador

Write-Host "Configurando variáveis de ambiente do Android SDK..." -ForegroundColor Green

# Caminhos comuns do Android SDK
$possiblePaths = @(
    "$env:LOCALAPPDATA\Android\Sdk",
    "$env:PROGRAMFILES\Android\Android Studio\sdk",
    "$env:PROGRAMFILES(X86)\Android\Android Studio\sdk",
    "C:\Android\Sdk"
)

$androidSdkPath = $null

# Procurar pelo Android SDK
foreach ($path in $possiblePaths) {
    if (Test-Path $path) {
        $androidSdkPath = $path
        Write-Host "Android SDK encontrado em: $androidSdkPath" -ForegroundColor Green
        break
    }
}

if (-not $androidSdkPath) {
    Write-Host "Android SDK não encontrado. Por favor, instale o Android Studio primeiro." -ForegroundColor Red
    Write-Host "Caminhos verificados:" -ForegroundColor Yellow
    foreach ($path in $possiblePaths) {
        Write-Host "  - $path" -ForegroundColor Yellow
    }
    exit 1
}

# Configurar variáveis de ambiente do usuário
try {
    [Environment]::SetEnvironmentVariable("ANDROID_HOME", $androidSdkPath, "User")
    [Environment]::SetEnvironmentVariable("ANDROID_SDK_ROOT", $androidSdkPath, "User")
    
    # Adicionar ao PATH
    $currentPath = [Environment]::GetEnvironmentVariable("PATH", "User")
    $newPaths = @(
        "$androidSdkPath\platform-tools",
        "$androidSdkPath\tools",
        "$androidSdkPath\tools\bin"
    )
    
    foreach ($newPath in $newPaths) {
        if ($currentPath -notlike "*$newPath*") {
            $currentPath += ";$newPath"
        }
    }
    
    [Environment]::SetEnvironmentVariable("PATH", $currentPath, "User")
    
    Write-Host "Variáveis de ambiente configuradas com sucesso!" -ForegroundColor Green
    Write-Host "ANDROID_HOME: $androidSdkPath" -ForegroundColor Cyan
    Write-Host "Reinicie o terminal para aplicar as mudanças." -ForegroundColor Yellow
    
} catch {
    Write-Host "Erro ao configurar variáveis de ambiente: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Tente executar este script como Administrador." -ForegroundColor Yellow
}

Write-Host "`nPróximos passos:" -ForegroundColor Magenta
Write-Host "1. Reinicie o terminal/PowerShell" -ForegroundColor White
Write-Host "2. Execute: adb version (para testar)" -ForegroundColor White
Write-Host "3. Execute: npx expo run:android" -ForegroundColor White
