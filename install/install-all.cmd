@echo off
setlocal
chcp 65001 >nul
set "PROFILE=%~1"
if "%PROFILE%"=="" set "PROFILE=desktop"
echo 正在一键安装全部插件到 profile: %PROFILE%
node "%~dp0..\scripts\install.mjs" --profile "%PROFILE%" --all
if errorlevel 1 (
  echo.
  echo 安装失败，请查看上面的输出。
)
echo.
pause
