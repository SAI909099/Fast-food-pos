@echo off
:: Fast Food POS - Chrome App Mode Launcher
:: Downloaded from: http://YOUR_SERVER_IP:4173/StartPOS-AppMode.bat
:: Edit YOUR_SERVER_IP below to your server's IP address
set SERVER_IP=192.168.1.128

:: Close any existing Chrome instances
taskkill /IM chrome.exe /F 2>nul
timeout /t 2 /nobreak >nul

:: Launch Chrome in App Mode
start chrome --app=http://%SERVER_IP%:4173 --window-size=1920,1080 --disable-infobars --no-first-run --no-default-browser-check
exit
