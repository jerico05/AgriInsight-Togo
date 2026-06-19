# Arrete toutes les instances uvicorn puis relance l'API
$ErrorActionPreference = 'SilentlyContinue'

function Stop-UvicornProcesses {
    Get-CimInstance Win32_Process -Filter "name='python.exe'" |
        Where-Object { $_.CommandLine -like '*uvicorn*main:app*' } |
        ForEach-Object {
            Write-Host "Arret uvicorn PID $($_.ProcessId)..."
            Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue
        }
}

function Stop-PortListener([int]$Port) {
    1..5 | ForEach-Object {
        $pids = Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue |
            Select-Object -ExpandProperty OwningProcess -Unique |
            Where-Object { $_ -gt 0 }
        foreach ($procId in $pids) {
            Write-Host "Arret processus $procId (port $Port)..."
            taskkill /F /PID $procId 2>$null | Out-Null
        }
        if (-not $pids) { break }
        Start-Sleep -Seconds 1
    }
}

function Test-BackendFresh([int]$Port) {
    try {
        $openapi = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/openapi.json" -TimeoutSec 3
        return ($openapi.paths.PSObject.Properties.Name -contains '/api/reports/national')
    } catch {
        return $true
    }
}

Stop-UvicornProcesses
Stop-PortListener -Port 8000
Stop-PortListener -Port 8010
Start-Sleep -Seconds 2

$Port = 8000
if (-not (Test-BackendFresh -Port 8000)) {
    Write-Host "ATTENTION: port 8000 sert une ancienne version de l'API. Bascule sur 8010."
    $Port = 8010
}

Set-Location $PSScriptRoot
$Port | Out-File -FilePath ".dev-port" -Encoding ascii -NoNewline
Write-Host "Backend sur http://127.0.0.1:$Port"
python -m uvicorn main:app --reload --port $Port
