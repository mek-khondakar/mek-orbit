Unicode true
Name "MEK Orbit 0.9 Preview"
OutFile "MEK-Orbit-Setup.exe"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\MEK Orbit"
Icon "Orbit.ico"
UninstallIcon "Orbit.ico"
!include MUI2.nsh
!define MUI_ICON "Orbit.ico"
!define MUI_UNICON "Orbit.ico"
!define MUI_WELCOMEPAGE_TEXT "An animated dashboard and floating dock for Windows 11.$\r$\n$\r$\nClose any running copy of Orbit before installation. This preview installs only for your account. Your Windows taskbar stays in place."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\Orbit.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!define key "Software\Microsoft\Windows\CurrentVersion\Uninstall\MEKOrbit09"
Section
 SetOutPath "$INSTDIR"
 File "Orbit.exe"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 CreateShortcut "$DESKTOP\MEK Orbit.lnk" "$INSTDIR\Orbit.exe"
 CreateShortcut "$SMPROGRAMS\MEK Orbit.lnk" "$INSTDIR\Orbit.exe"
 WriteRegStr HKCU "${key}" "DisplayName" "MEK Orbit"
 WriteRegStr HKCU "${key}" "DisplayIcon" "$INSTDIR\Orbit.exe"
 WriteRegStr HKCU "${key}" "DisplayVersion" "0.9.0"
 WriteRegStr HKCU "${key}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
SectionEnd
Section "Uninstall"
 ClearErrors
 Delete "$INSTDIR\Orbit.exe"
 IfErrors 0 +3
 MessageBox MB_OK "Exit Orbit from the system tray and try again."
 Abort
 Delete "$DESKTOP\MEK Orbit.lnk"
 Delete "$SMPROGRAMS\MEK Orbit.lnk"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
 DeleteRegKey HKCU "${key}"
SectionEnd
