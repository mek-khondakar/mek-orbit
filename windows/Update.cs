using System;
using System.Diagnostics;
using System.IO;
using System.Net.Http;
using System.Security.Cryptography;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Threading;

partial class Orbit {
    const string Releases="https://github.com/mek-khondakar/mek-orbit/releases/";
    const string Installer="MEK-Orbit-Setup-x64.exe";
    const string NoAuto="Disable daily update checks";
    const int Limit=32*1024*1024;
    static readonly Version Installed=typeof(Orbit).Assembly.GetName().Version;
    readonly string updateStamp=Path.Combine(dir,"last-update-check.txt");
    bool checking;
    string updateMessage="Check for updates";
    TextBlock updateLabel;
    class Release {
        public string version {get;set;}
        public string sha256 {get;set;}
        public int bytes {get;set;}
    }
    Release parseRelease(string data){
        var r=json.Deserialize<Release>(data.TrimStart('\uFEFF'));
        if(r==null||!Regex.IsMatch(r.version??"",@"\A[0-9]{1,4}\.[0-9]{1,4}\.[0-9]{1,5}\z")||
           !Regex.IsMatch(r.sha256??"",@"\A[0-9a-fA-F]{64}\z")||r.bytes<1024||r.bytes>Limit)
            throw new InvalidDataException();
        return r;
    }
    static bool validInstaller(Release r,byte[] payload){
        if(payload.Length!=r.bytes||payload[0]!=77||payload[1]!=90)return false;
        using(var hash=SHA256.Create())
            return string.Equals(BitConverter.ToString(hash.ComputeHash(payload)).Replace("-",""),r.sha256,StringComparison.OrdinalIgnoreCase);
    }
    static async Task<byte[]> requestAsset(string path,int limit){
        using(var http=new HttpClient()){
            http.Timeout=TimeSpan.FromSeconds(50);
            http.MaxResponseContentBufferSize=limit;
            http.DefaultRequestHeaders.UserAgent.ParseAdd("MEK-Orbit/1.1");
            using(var response=await http.GetAsync(Releases+path)){
                response.EnsureSuccessStatusCode();
                var uri=response.RequestMessage.RequestUri;
                if(uri.Scheme!="https"||(uri.Host!="github.com"&&uri.Host!="release-assets.githubusercontent.com"&&uri.Host!="objects.githubusercontent.com"))
                    throw new InvalidDataException();
                return await response.Content.ReadAsByteArrayAsync();
            }
        }
    }
    void reportUpdate(string msg){
        updateMessage=msg;
        if(updateLabel!=null)updateLabel.Text=msg;
        if(ready&&!quitting)send(new {type="update",status=msg,version=Installed.ToString(3),daily=!flags.Contains(NoAuto)});
    }
    void checkDaily(){
        if(testing||quitting||checking||flags.Contains(NoAuto))return;
        if(File.Exists(updateStamp)&&DateTime.UtcNow-File.GetLastWriteTimeUtc(updateStamp)<TimeSpan.FromHours(24))return;
        checkUpdates(false);
    }
    void startUpdates(){
        if(testing)return;
        var timer=new DispatcherTimer{Interval=TimeSpan.FromSeconds(12)};
        timer.Tick+=(s,e)=>{timer.Interval=TimeSpan.FromHours(1);checkDaily();};
        timer.Start();
    }
    async void checkUpdates(bool manual){
        if(testing||checking||quitting)return;
        checking=true;
        try{
            reportUpdate("Checking GitHub…");
            var r=parseRelease(System.Text.Encoding.UTF8.GetString(await requestAsset("latest/download/orbit.json",8192)));
            if(quitting)return;
            try{File.WriteAllText(updateStamp,r.version);}catch(IOException){}
            if(new Version(r.version)<=Installed){
                reportUpdate("Up to date · "+Installed.ToString(3));
                if(manual)notify(updateMessage);
                return;
            }
            reportUpdate("Update available · "+r.version);
            if(!manual){notify(updateMessage+" — select Check for updates in the tray menu.");return;}
            var answer=MessageBox.Show("Version "+r.version+" is available from mek-khondakar/mek-orbit on GitHub.\n\nDownload, verify and open the unsigned Windows installer? Orbit will close. Your saved preferences, notes and tasks stay in place. Finish the setup wizard to update.","MEK Orbit update",MessageBoxButton.YesNo,MessageBoxImage.Information,MessageBoxResult.No);
            if(answer!=MessageBoxResult.Yes||quitting)return;
            reportUpdate("Downloading "+r.version+"…");
            string path="download/v"+r.version+"/"+Installer;
            byte[] bytes=await requestAsset(path,r.bytes);
            if(quitting)return;
            if(!validInstaller(r,bytes))throw new InvalidDataException();
            string target=Path.Combine(dir,"Updates",Guid.NewGuid().ToString("N"));
            Directory.CreateDirectory(target);
            var file=Path.Combine(target,Installer);
            File.WriteAllBytes(file,bytes);
            File.WriteAllText(file+":Zone.Identifier","[ZoneTransfer]\r\nZoneId=3\r\nHostUrl="+Releases+path+"\r\n");
            if(!validInstaller(r,File.ReadAllBytes(file)))throw new InvalidDataException();
            if(ready&&space.IsVisible)await view.CoreWebView2.ExecuteScriptAsync("saveLayout()");
            if(quitting)return;
            if(Process.Start(new ProcessStartInfo(file){UseShellExecute=true,WorkingDirectory=target})==null)throw new IOException();
            quit();
        }catch(InvalidDataException){
            reportUpdate("Verification failed. Installer blocked.");notify(updateMessage);
        }catch(Exception){
            if(!quitting){reportUpdate("Update unavailable or cancelled. Retry later.");if(manual)notify(updateMessage);}
        }finally{checking=false;}
    }
    void testUpdate(){
        var r=parseRelease(File.ReadAllText("orbit.json"));
        var bytes=File.ReadAllBytes(Installer);
        if(!validInstaller(r,bytes)||Installed.ToString(3)!=r.version)throw new Exception("Version or checksum mismatch");
        bytes[1024]^=1;
        if(validInstaller(r,bytes))throw new Exception("Corrupt payload accepted");
        bool rejected=false;
        try{parseRelease("{\"version\":\"../bad\"}");}catch(InvalidDataException){rejected=true;}
        if(!rejected)throw new Exception("Malformed manifest accepted");
        trace("Update checks passed for "+r.version);
    }
}
