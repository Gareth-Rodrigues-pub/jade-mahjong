@echo off
rem Rebuilds JadeMahjong.apk after changes to the www folder.
set "JAVA_HOME=C:\JadeMahjong-tools\jdk\jdk-21.0.13.1+2"
set "ANDROID_HOME=C:\JadeMahjong-tools\sdk"
if not exist C:\JadeMahjong-tools\tmp mkdir C:\JadeMahjong-tools\tmp
set "JAVA_TOOL_OPTIONS=-Djdk.net.unixdomain.tmpdir=C:/JadeMahjong-tools/tmp -Djava.io.tmpdir=C:/JadeMahjong-tools/tmp"
cd /d "%~dp0"
call npx cap sync android || exit /b 1
cd android
call gradlew.bat assembleDebug --console=plain || exit /b 1
copy /y app\build\outputs\apk\debug\app-debug.apk ..\JadeMahjong.apk
echo.
echo Done: %~dp0JadeMahjong.apk
