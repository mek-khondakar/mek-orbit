using System;
using System.IO;
using System.Linq;
using System.Text;
using System.Windows;
using System.Windows.Interop;
using System.Windows.Threading;
using System.Net.NetworkInformation;
using System.Web.Script.Serialization;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.Wpf;
using F=System.Windows.Forms;

partial class Orbit {
    static void trace(string s){File.AppendAllText(Path.Combine(Path.GetTempPath(),"orbit-check.txt"),s+Environment.NewLine);}
    Window space;
    WebView2 view;
    bool ready, testing;
    long rx,tx;
    DateTime sampled;
    string powerLine="";
    readonly JavaScriptSerializer json=new JavaScriptSerializer {MaxJsonLength=262144};
    string layoutFile=Path.Combine(dir,"aurora-layout.json");
    string dataRoot=Path.Combine(dir,"WebView");
    string restore="";

    void desktop(int tab=-1) {
        if(space!=null)space.Hide();
        hidden=covered=false;
        visible();open(tab);pin=tab>=0;
    }
    async void workspace() {
        if(quitting)return;
        hidden=true;visible();
        if(space!=null){
            space.Show();space.WindowState=WindowState.Maximized;space.Activate();
            if(ready){sendMetrics();}
            return;
        }
        try{
            view=new WebView2();
            space=new Window {Title="MEK Orbit   /   Aurora", Width=1100,Height=720,
                Background=ink("#111630"),Content=view,WindowState=WindowState.Maximized,
                WindowStartupLocation=WindowStartupLocation.CenterScreen};
            space.Closing+=(s,e)=>{if(!quitting){e.Cancel=true;desktop();}};
            space.StateChanged+=(s,e)=>{if(!quitting&&space.WindowState==WindowState.Minimized)desktop();};
            space.Show();if(testing)trace("Opening WebView");
            var environment=await CoreWebView2Environment.CreateAsync(null,dataRoot);
            await view.EnsureCoreWebView2Async(environment);
            var web=view.CoreWebView2;
            if(testing){trace("WebView ready");web.NavigationCompleted+= (s,e)=>trace("Document loaded "+e.IsSuccess+" "+e.WebErrorStatus);}
            web.Settings.AreDefaultContextMenusEnabled=false;
            web.Settings.AreDevToolsEnabled=false;
            web.Settings.AreHostObjectsAllowed=false;
            web.Settings.IsWebMessageEnabled=true;
            web.Settings.AreBrowserAcceleratorKeysEnabled=false;
            web.PermissionRequested+=(s,e)=>e.State=CoreWebView2PermissionState.Deny;
            web.NewWindowRequested+=(s,e)=>e.Handled=true;
            const string localUri="https://aurora.invalid/index.html";
            web.AddWebResourceRequestedFilter("*",CoreWebView2WebResourceContext.All);
            web.WebResourceRequested+=(s,e)=>{
                if(e.Request.Uri==localUri && e.ResourceContext==CoreWebView2WebResourceContext.Document){
                    var stream=typeof(Orbit).Assembly.GetManifestResourceStream("Aurora.html");
                    e.Response=environment.CreateWebResourceResponse(stream,200,"OK","Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store");
                }else if(e.Request.Uri.StartsWith("https:",StringComparison.OrdinalIgnoreCase)||e.Request.Uri.StartsWith("http:",StringComparison.OrdinalIgnoreCase)){
                    e.Response=environment.CreateWebResourceResponse(null,403,"Forbidden","");
                }
            };
            web.NavigationStarting+=(s,e)=>{if(e.Uri!=localUri)e.Cancel=true;};
            web.WebMessageReceived+=(s,e)=>{
                if(testing)trace("Message from "+e.Source.Substring(0,Math.Min(e.Source.Length,32)));
                if(e.Source!=localUri||web.Source!=localUri)return;
                try{command(e.TryGetWebMessageAsString());}catch(Exception error){if(testing)fail(error);else notify("This control is unavailable.");}
            };
            web.ProcessFailed+=(s,e)=>{if(!quitting){ready=false;desktop();notify("Restart Orbit to reload the workspace.");}};
            web.Navigate(localUri);
        }catch(Exception e){
            if(testing){fail(e);return;}
            if(view!=null)view.Dispose();if(space!=null)space.Hide();space=null;view=null;
            desktop(0);MessageBox.Show("Aurora requires Microsoft Edge WebView2 Runtime. The native dock remains available.\n\n"+e.Message,"MEK Orbit");
        }
    }
    void send(object data){
        if(ready&&view!=null)view.CoreWebView2.PostWebMessageAsJson(json.Serialize(data));
    }
    void sendMetrics(){
        try{
            stats();
            long down=0,up=0;
            foreach(var nic in NetworkInterface.GetAllNetworkInterfaces()){
                if(nic.NetworkInterfaceType==NetworkInterfaceType.Loopback||nic.OperationalStatus!=OperationalStatus.Up)continue;
                try {var counters=nic.GetIPStatistics();down+=counters.BytesReceived;up+=counters.BytesSent;}catch{}
            }
            var now=DateTime.UtcNow;double dt=(now-sampled).TotalSeconds;
            double rate=dt<.2||dt>10?0:8e-6/dt;
            var p=F.SystemInformation.PowerStatus;
            string line=p.PowerLineStatus.ToString();
            send(new {type="stats",cpu,ram,disk,detail,
                battery=p.BatteryLifePercent<=1?p.BatteryLifePercent*100:-1,
                power=line,changed=powerLine!=""&&line!=powerLine,
                down=Math.Max(0,down-rx)*rate,up=Math.Max(0,up-tx)*rate,
                track=flags.Contains("Hide media titles")?"":title});
            powerLine=line;rx=down;tx=up;sampled=now;
        }catch(Exception ex){if(testing)fail(ex);}
    }
    // Only fixed actions are accepted. No shell arguments, file paths or
    // executable names are accepted from the web content.
    void command(string text){
        if(string.IsNullOrEmpty(text))return;
        if(text=="ready"){
            ready=true;
            if(!testing&&File.Exists(layoutFile)&&new FileInfo(layoutFile).Length<250000)restore=File.ReadAllText(layoutFile);
            send(new {type="restore",value=restore});sendMetrics();
            reportUpdate(updateMessage);if(testing)checkWorkspace();
            return;
        }
        if(testing||!ready)return;
        if(text.StartsWith("layout:")&&text.Length<240000){
            string value=text.Substring(7);
            if(value!=restore){File.WriteAllText(layoutFile,value);restore=value;}return;
        }
        switch(text){
            case "update":checkUpdates(true);break;
            case "reset":restore="";File.WriteAllText(layoutFile,"{}");ready=false;view.CoreWebView2.Reload();break;
            case "desktop":desktop();break;
            case "dashboard":desktop(0);break;
            case "switch":desktop(2);break;
            case "games":desktop(3);break;
            case "files":desktop(4);break;
            case "settings":desktop(5);break;
            case "explorer":launch("explorer.exe");break;
            case "pc":launch("shell:MyComputerFolder");break;
            case "downloads":launch("shell:Downloads");break;
            case "pictures":launch("shell:My Pictures");break;
            case "documents":launch("shell:Personal");break;
            case "notepad":launch("notepad.exe");break;
            case "calculator":launch("calc.exe");break;
            case "browser":launch("https://www.bing.com/");break;
            case "weather":launch("https://www.msn.com/weather");break;
            case "tasks":launch("taskmgr.exe");break;
            case "display":launch("ms-settings:display");break;
            case "wallpaper":launch("ms-settings:personalization-background");break;
            case "sound":launch("ms-settings:sound");break;
            case "wifi":launch("ms-settings:network-wifi");break;
            case "bluetooth":launch("ms-settings:bluetooth");break;
            case "power":launch("ms-settings:powersleep");break;
            case "mic":launch("ms-settings:privacy-microphone");break;
            case "night":launch("ms-settings:nightlight");break;
            case "capture":launch("ms-screenclip:");break;
            case "record":launch("ms-settings:gaming-gamedvr");break;
            case "discord":launch("discord://");break;
            case "github":launch("https://github.com/mek-khondakar/mek-orbit");break;
            case "gmail":launch("https://mail.google.com/");break;
            case "codeforces":launch("https://codeforces.com/profile/mek.emran");break;
            case "prev":key(177);break;
            case "next":key(176);break;
            case "play":key(179);break;
            case "mute":key(173);break;
            case "vol-":key(174);break;
            case "vol+":key(175);break;
            case "exit":quit();break;
        }
    }
    void stopCheck(int code){ready=false;if(view!=null)view.Dispose();Environment.Exit(code);}
    void fail(Exception e){trace(e.ToString());stopCheck(1);}
    async void checkWorkspace(){
        try{
            await System.Threading.Tasks.Task.Delay(1200);
            var result=await view.CoreWebView2.ExecuteScriptAsync("Boolean(window.orbitReady && document.querySelector('#tools') && document.querySelector('#mini') && window.hasMetrics && window.updateReady)");
            if(result!="true"||cpu<0||ram<0||disk<0)throw new Exception("Desktop bridge failed: "+result);
            trace("Verified metrics and WebView2");desktop(0);open(1);open(2);open(5);open(-1);trace("Native panels ready");stopCheck(0);
        }catch(Exception e){fail(e);}
    }
}
