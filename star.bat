@echo off
chcp 65001 >nul
setlocal EnableExtensions EnableDelayedExpansion

title HUST Nihongo - Local Server
cd /d "%~dp0"

echo ========================================================
echo   HUST Nihongo - Khoi dong he thong Local
echo   Thu muc: %CD%
echo ========================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [LOI] Khong tim thay Node.js! Hay cai dat Node.js v20+ roi thu lai.
    pause
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    echo [LOI] Khong tim thay npm! Hay kiem tra lai cai dat Node.js.
    pause
    exit /b 1
)

set "APP_PORT=5000"
if exist ".env" (
    for /f "usebackq tokens=1,* delims==" %%A in (".env") do (
        if /i "%%A"=="PORT" (
            if not "%%B"=="" set "APP_PORT=%%B"
        )
    )
)
set "APP_PORT=!APP_PORT: =!"

if not exist "node_modules" (
    echo [1/3] Chua thay node_modules. Dang cai dat thu vien...
    call npm install
    if errorlevel 1 (
        echo [LOI] Cai dat thu vien that bai!
        pause
        exit /b 1
    )
)

if not exist "hust_nihongo.db" (
    echo [2/3] Chua thay co so du lieu. Dang khoi tao va seed du lieu N5-N1...
    call npm run seed
    if errorlevel 1 (
        echo [LOI] Seed co so du lieu that bai!
        pause
        exit /b 1
    )
)

netstat -ano | findstr /r /c:":%APP_PORT% .*LISTENING" >nul 2>&1
if not errorlevel 1 (
    echo [THONG BAO] Server HUST Nihongo dang chay san tai http://localhost:%APP_PORT%
    echo Dang mo trinh duyet...
    start "" "http://localhost:%APP_PORT%"
    pause
    exit /b 0
)

echo [3/3] Dang khoi dong HUST Nihongo tai http://localhost:%APP_PORT% ...
echo       Nhan Ctrl + C de dung server.
echo.

start "" /b cmd /c "ping 127.0.0.1 -n 4 >nul & start http://localhost:%APP_PORT%"

call npm run dev

echo.
echo Server da dung.
pause
endlocal
