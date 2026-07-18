@echo off
:: Fast Food POS - Chrome Kiosk Mode Launcher
:: Downloaded from: http://YOUR_SERVER_IP:4173/StartPOS-KioskMode.bat
:: Edit YOUR_SERVER_IP below to your server's IP address
set SERVER_IP=192.168.1.128

:: Close any existing Chrome instances
taskkill /IM chrome.exe /F 2>nul
timeout /t 2 /nobreak >nul

:: Launch Chrome in Fullscreen Kiosk Mode
start chrome --kiosk http://%SERVER_IP%:4173 --disable-infobars --no-first-run --no-default-browser-check
exit
