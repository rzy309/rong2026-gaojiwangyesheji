@echo off
chcp 936 >nul 2>nul
setlocal
title ���;�̬��ҳԪ��ʵ�� - ��Ŀ����

rem ���������ӵt | ѧ�ţ�24001010309 | ʱ�䣺2026-11-30 | ��ģ�ͣ�DeepSeek-V4.1-Flash
rem ˵����һ��������˷���3 ����Զ���ǰ����ҳ

cd /d "%~dp0backend"

echo ================================================
echo   ���;�̬��ҳԪ��ʵ��
echo   ���������ӵt    ѧ�ţ�24001010309
echo ================================================
echo.

if not exist "node_modules" (
  echo [1/3] δ��⵽��������ʼ��װ...
  call cnpm i
  if errorlevel 1 (
    echo cnpm ��װʧ�ܣ����� npm ��װ...
    call npm i
  )
) else (
  echo [1/3] �����Ѿ�����
)

echo.
echo [2/3] 3 ����Զ���ǰ����ҳ http://localhost:9309/
start "" /min cmd /c "timeout /t 3 /nobreak >nul & start http://localhost:9309/"

echo.
echo [3/3] ������˷��񣨶˿� 9309�����رձ����ڼ���ֹͣ����...
echo.
node server.js

echo.
echo ������ֹͣ��
pause
endlocal
