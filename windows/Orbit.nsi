Unicode true
!include "version.nsh"
Name "MEK Orbit Aurora ${VERSION} (x64)"
OutFile "MEK-Orbit-Setup-x64.exe"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\MEK Orbit"
Icon "Orbit.ico"
UninstallIcon "Orbit.ico"
!include MUI2.nsh
!define MUI_ICON "Orbit.ico"
!define MUI_UNICON "Orbit.ico"
!define MUI_WELCOMEPAGE_TEXT "Aurora workspace and native dock for Windows 11 x64. Requires Edge WebView2 Runtime. Exit from the tray before uninstalling.$\r$\n$\r$\nClose any running copy of Orbit before installation. This preview installs only for your account. Your Windows taskbar stays in place."
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\Orbit.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!define key "Software\Microsoft\Windows\CurrentVersion\Uninstall\MEKOrbit09"
Function .onInit
 System::Call 'kernel32::OpenMutexW(i 0x100000, i 0, w "Local\MEKOrbit09") p.r0'
 ${If} $0 != 0
  System::Call 'kernel32::WaitForSingleObject(p r0, i 6000) i.r1'
  System::Call 'kernel32::CloseHandle(p r0)'
  ${If} $1 == 0
  ${OrIf} $1 == 128
    Return
  ${EndIf}
  MessageBox MB_OK "Exit MEK Orbit using the tray menu before updating."
  Abort
 ${EndIf}
FunctionEnd
Section
 SetOutPath "$INSTDIR"
 File "Orbit.exe"
 File "Microsoft.Web.WebView2.Core.dll"
 File "Microsoft.Web.WebView2.Wpf.dll"
 File "WebView2Loader.dll"
 File "WebView2-LICENSE.txt"
 File "WebView2-NOTICE.txt"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 CreateShortcut "$DESKTOP\MEK Orbit.lnk" "$INSTDIR\Orbit.exe"
 CreateShortcut "$SMPROGRAMS\MEK Orbit.lnk" "$INSTDIR\Orbit.exe"
 WriteRegStr HKCU "${key}" "DisplayName" "MEK Orbit"
 WriteRegStr HKCU "${key}" "DisplayIcon" "$INSTDIR\Orbit.exe"
 WriteRegStr HKCU "${key}" "DisplayVersion" "${VERSION}"
 WriteRegStr HKCU "${key}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
SectionEnd
Section "Uninstall"
 ClearErrors
 Delete "$INSTDIR\Orbit.exe"
 IfErrors 0 +3
 MessageBox MB_OK "Exit Orbit from the system tray and try again."
 Abort
 Delete "$INSTDIR\Microsoft.Web.WebView2.Core.dll"
 Delete "$INSTDIR\Microsoft.Web.WebView2.Wpf.dll"
 Delete "$INSTDIR\WebView2Loader.dll"
 Delete "$INSTDIR\WebView2-LICENSE.txt"
 Delete "$INSTDIR\WebView2-NOTICE.txt"
 Delete "$DESKTOP\MEK Orbit.lnk"
 Delete "$SMPROGRAMS\MEK Orbit.lnk"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
 DeleteRegKey HKCU "${key}"
SectionEnd
