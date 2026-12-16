@echo off
setlocal
chcp 65001 >nul
set "PROFILE=%~1"
if "%PROFILE%"=="" set "PROFILE=desktop"
set "REPO=%~dp0.."
if not exist "%REPO%\scripts\install.mjs" set "REPO=%TEMP%\dsh-plugin-pack"
if not exist "%REPO%\scripts\install.mjs" (
  echo 首次运行，拉取安装器到 %REPO% ...
  git clone --depth 1 https://github.com/luzi2333/dsh-plugin-pack.git "%REPO%"
)
echo 正在安装 @wxg-prc-cpg/browser-skill-dsh-plugin 到 profile: %PROFILE%
node "%REPO%\scripts\install.mjs" --profile "%PROFILE%" --id "browser-skill-dsh-plugin"
if errorlevel 1 (
  echo.
  echo 安装失败，请查看上面的输出。
)
echo.
pause
