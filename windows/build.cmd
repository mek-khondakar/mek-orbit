@echo off
set "r=%ProgramFiles(x86)%\Reference Assemblies\Microsoft\Framework\.NETFramework\v4.8"
set "s=%ProgramFiles(x86)%\Windows Kits\10\UnionMetadata\10.0.19041.0"
csc /noconfig /nostdlib /target:winexe /win32icon:Orbit.ico /lib:"%r%" /r:mscorlib.dll,System.dll,System.Core.dll,System.Xaml.dll,WindowsBase.dll,PresentationCore.dll,PresentationFramework.dll,System.Windows.Forms.dll,System.Drawing.dll,System.Xml.dll /r:"%r%\Facades\System.Runtime.dll" /r:"%r%\Facades\System.Runtime.InteropServices.WindowsRuntime.dll" /r:"%s%\Windows.winmd" Orbit.cs
if errorlevel 1 exit /b 1
"%ProgramFiles(x86)%\NSIS\makensis.exe" Orbit.nsi
