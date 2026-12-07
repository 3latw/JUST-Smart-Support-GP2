@echo off
setlocal
title JUST Smart Support
pushd "%~dp0" || exit /b 1
node --env-file-if-exists=.env server/start-local.js %*
set "START_JUST_RESULT=%ERRORLEVEL%"
popd
if not "%START_JUST_RESULT%"=="0" pause
exit /b %START_JUST_RESULT%
