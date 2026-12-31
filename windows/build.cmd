@echo off
setlocal
cd /d "%~dp0"
python version.py || exit /b 1
python pack.py || exit /b 1
python packages.py || exit /b 1
set "web=packages\Microsoft.Web.WebView2"
set "r=%ProgramFiles(x86)%\Reference Assemblies\Microsoft\Framework\.NETFramework\v4.8"
set "s=packages\Microsoft.Windows.SDK.Contracts\ref\netstandard2.0"
copy /y "%web%\lib\net462\Microsoft.Web.WebView2.Core.dll" . || exit /b 1
copy /y "%web%\lib\net462\Microsoft.Web.WebView2.Wpf.dll" . || exit /b 1
copy /y "%web%\runtimes\win-x64\native\WebView2Loader.dll" . || exit /b 1
copy /y "%web%\LICENSE.txt" WebView2-LICENSE.txt || exit /b 1
copy /y "%web%\NOTICE.txt" WebView2-NOTICE.txt || exit /b 1
csc /noconfig /nostdlib /platform:x64 /optimize+ /target:winexe /win32manifest:app.manifest /win32icon:Orbit.ico /resource:Aurora.html,Aurora.html /lib:"%r%" /r:mscorlib.dll,System.dll,System.Core.dll,System.Xaml.dll,WindowsBase.dll,PresentationCore.dll,PresentationFramework.dll,System.Windows.Forms.dll,System.Drawing.dll,System.Xml.dll,System.Web.Extensions.dll,System.Net.Http.dll /r:"%r%\Facades\System.Runtime.dll" /r:"%r%\Facades\System.Runtime.InteropServices.WindowsRuntime.dll" /r:"%s%\Windows.Foundation.FoundationContract.winmd","%s%\Windows.Foundation.UniversalApiContract.winmd" /r:Microsoft.Web.WebView2.Core.dll,Microsoft.Web.WebView2.Wpf.dll /out:Orbit.exe Orbit.cs Workspace.cs Update.cs Version.cs
if errorlevel 1 exit /b 1
"%ProgramFiles(x86)%\NSIS\makensis.exe" Orbit.nsi
if errorlevel 1 exit /b 1
python manifest.py
