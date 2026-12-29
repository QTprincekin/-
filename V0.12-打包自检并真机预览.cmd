@echo off
pushd "%~dp0" || exit /b 1
node build-preview-v12.cjs --device
set "result=%errorlevel%"
popd
pause
exit /b %result%
