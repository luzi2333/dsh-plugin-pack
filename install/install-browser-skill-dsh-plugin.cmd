@echo off
setlocal
chcp 65001 >nul
set "PROFILE=%~1"
if "%PROFILE%"=="" set "PROFILE=desktop"
echo 正在安装 @wxg-prc-cpg/browser-skill-dsh-plugin 到 profile: %PROFILE%
node "%~dp0..\scripts\install.mjs" --profile "%PROFILE%" --id "browser-skill-dsh-plugin"
if errorlevel 1 (
  echo.
  echo 安装失败，请查看上面的输出。
)
echo.
pause
