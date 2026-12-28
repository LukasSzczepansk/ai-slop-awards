@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul || goto nodeerror
node -e "if (+process.versions.node.split('.')[0] < 22) process.exit(1)" || goto nodeerror
if not exist "node_modules\.bin\next.cmd" (
 echo Instalowanie zaleznosci...
 call npm ci --no-fund --no-audit
 if errorlevel 1 goto failed
)
echo Uruchamiam AI Slop Awards na http://127.0.0.1:3000
start "" /b powershell.exe -NoProfile -Command "for ($i=0; $i -lt 90; $i++) { try { $r=Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:3000' -TimeoutSec 6; if ($r.StatusCode -eq 200) { Start-Process 'http://127.0.0.1:3000'; break } } catch { Start-Sleep -Seconds 1 } }"
call npm run dev
if errorlevel 1 goto failed
exit /b
:nodeerror
echo Zainstaluj Node.js 24 LTS z https://nodejs.org/ i uruchom ponownie.
:failed
pause
exit /b 1
