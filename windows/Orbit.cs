using Windows.Media.Control;
using Windows.Foundation;
using System;
using System.IO;
using System.Linq;
using System.Diagnostics;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Media.Animation;
using System.Windows.Threading;
using System.Windows.Interop;
using F=System.Windows.Forms;
using Microsoft.Win32;

[assembly:System.Runtime.Versioning.TargetFramework(".NETFramework,Version=v4.8")]

[assembly:System.Reflection.AssemblyTitle("MEK Orbit")]
partial class Orbit {
[DllImport("kernel32.dll")] static extern bool GetSystemTimes(out ulong idle,out ulong kernel,out ulong user);
[DllImport("kernel32.dll")] static extern bool GlobalMemoryStatusEx([In,Out]ulong[] data);
[DllImport("user32.dll")] static extern bool RegisterHotKey(IntPtr h,int id,uint mod,uint key);
[DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
[DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
[DllImport("user32.dll")] static extern bool ShowWindowAsync(IntPtr h,int mode);
[DllImport("user32.dll")] static extern void keybd_event(byte key,byte scan,uint flags,UIntPtr extra);
[DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
[DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h,out RECT r);
[StructLayout(LayoutKind.Sequential)]struct RECT{public int l,t,r,b;}
static string dir=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"MEK Orbit");
static string prefs=Path.Combine(dir,"preferences.txt");
HashSet<string> flags=new HashSet<string>();
Window top,dock;
Border shell;
StackPanel root,body,mini;
TextBlock clock,status,song,time,date;
F.NotifyIcon tray;
string mint="#63E6CD",lilac="#B6A5FF",gray="#ACB4D2",white="#F6F6FF";
int page=-1,screen=0;
bool hidden,pin,hot,covered;
double scale=1;
ulong last,free;
DateTime? finish;
string title="Media controls";
List<Action> refresh=new List<Action>();
Brush ink(string c){return new SolidColorBrush((Color)ColorConverter.ConvertFromString(c));}
StackPanel row(bool horizontal=true){return new StackPanel{Orientation=horizontal?Orientation.Horizontal:Orientation.Vertical,VerticalAlignment=VerticalAlignment.Center};}
TextBlock label(string s,double size=14,string color=null,double w=0){
var t=new TextBlock{Text=s,FontSize=size,Foreground=ink(color??white),VerticalAlignment=VerticalAlignment.Center,Margin=new Thickness(6,3,6,3),TextTrimming=TextTrimming.CharacterEllipsis};
if(w>0)t.Width=w;return t;}
Border card(UIElement e,double round=16,string color="#16FFFFFF",double pad=7){
return new Border{Child=e,Background=ink(color),CornerRadius=new CornerRadius(round),Padding=new Thickness(pad),Margin=new Thickness(3),BorderThickness=new Thickness(1),BorderBrush=ink("#20FFFFFF")};}
void animate(DependencyObject o,DependencyProperty p,double a,double b,int ms=250){
var d=new DoubleAnimation(a,b,TimeSpan.FromMilliseconds(flags.Contains("Reduce motion")?1:ms)){EasingFunction=new CubicEase{EasingMode=EasingMode.EaseOut}};
((System.Windows.Media.Animation.IAnimatable)o).BeginAnimation(p,d);}
Border button(string s,Action click,string tip="",bool selected=false,bool icon=false){
var t=label(s,icon?19:13,selected?mint:white);
if(icon)t.FontFamily=new FontFamily("Segoe MDL2 Assets");
var b=card(t,13,selected?"#3341EBC4":"#12FFFFFF",6);
if(tip!="")b.ToolTip=tip;
b.Cursor=System.Windows.Input.Cursors.Hand;
var tr=new ScaleTransform();b.RenderTransform=tr;b.RenderTransformOrigin=new Point(.5,.5);
var normal=b.Background;
Action<double> zoom=v=>{animate(tr,ScaleTransform.ScaleXProperty,tr.ScaleX,v,170);animate(tr,ScaleTransform.ScaleYProperty,tr.ScaleY,v,170);};
b.MouseEnter+=(x,y)=>{b.Background=ink("#493FCEC3");zoom(icon?1.14:1.04);};
b.MouseLeave+=(x,y)=>{b.Background=normal;zoom(1);};
b.MouseLeftButtonDown+=(x,y)=>{y.Handled=true;zoom(.94);};
b.MouseLeftButtonUp+=(x,y)=>{y.Handled=true;zoom(1);click();};return b;}
Window window(){
var w=new Window{WindowStyle=WindowStyle.None,AllowsTransparency=true,Background=Brushes.Transparent,Topmost=true,ShowInTaskbar=false,ShowActivated=false,ResizeMode=ResizeMode.NoResize,SizeToContent=SizeToContent.WidthAndHeight,FontFamily=new FontFamily("Segoe UI"),UseLayoutRounding=true};
w.PreviewKeyDown+=(x,y)=>{if(y.Key==System.Windows.Input.Key.Escape)open(-1);};
w.Closing+=(x,y)=>{if(!quitting){y.Cancel=true;toggle();}};return w;}
bool quitting;
Border glass(StackPanel p){
var b=card(p,24,"#FB101427",4);
b.Background=new LinearGradientBrush(Color.FromArgb(251,35,32,65),Color.FromArgb(251,12,20,34),36);
b.BorderBrush=ink("#526F80AC");return b;}
void position(){
var screens=F.Screen.AllScreens;if(screen>=screens.Length)screen=0;
var a=screens[screen].WorkingArea;
double dpi=PresentationSource.FromVisual(top).CompositionTarget.TransformToDevice.M11;
scale=Math.Min(1,Math.Min(a.Width/dpi/700,a.Height/dpi/560));
foreach(var w in new[]{top,dock}){
((Border)w.Content).LayoutTransform=new ScaleTransform(scale,scale);
var panel=(Border)w.Content;panel.Measure(new Size(double.PositiveInfinity,double.PositiveInfinity));w.UpdateLayout();
w.Left=(a.Left+a.Width*.5)/dpi-panel.DesiredSize.Width/2;
w.Top=w==top?a.Top/dpi+3:a.Bottom/dpi-panel.DesiredSize.Height-5;}}
void launch(string app){try{Process.Start(new ProcessStartInfo(app){UseShellExecute=true});open(-1);}catch{notify("Windows could not open "+app);}}
void notify(string s){tray.ShowBalloonTip(4000,"MEK Orbit",s,F.ToolTipIcon.Info);}
void key(byte k){keybd_event(k,0,1,UIntPtr.Zero);keybd_event(k,0,3,UIntPtr.Zero);}
void buildDock(){
var p=row();dock.Content=glass(p);
Action<string,string,Action> add=(i,n,a)=>p.Children.Add(button(i,a,n,false,true));
add("\uE771","Aurora workspace",workspace);
add("\uE80F","Dashboard",()=>show(0));
add("\uE8B7","Explorer",()=>launch("explorer.exe"));
add("\uE774","Default browser",()=>launch("https://www.bing.com"));
add("\uE70F","Notepad",()=>launch("notepad.exe"));
add("\uE7F4","Calculator",()=>launch("calc.exe"));
add("\uE7FC","Steam",()=>show(3));
add("\uE7C4","Downloads",()=>show(4));
add("\uE7F8","Audio",()=>show(1));
add("\uE7C5","Windows",()=>show(2));
add("\uE713","Orbit settings",()=>show(5));
p.Children.Add(clock=label("",15,mint,72));}
void show(int i){pin=true;open(i);}
void open(int i){
double prevWidth=shell.ActualWidth,prevHeight=shell.ActualHeight;page=i;refresh.Clear();root.Children.Clear();
if(i<0){pin=false;root.Children.Add(mini);}
else{
var nav=row();root.Children.Add(nav);
string[] names={"Today","Media","Windows","Steam","Files","Settings"};
for(int j=0;j<6;j++){int k=j;nav.Children.Add(button(names[j],()=>show(k),"",j==i));}
nav.Children.Add(button("×",()=>open(-1),"Collapse"));
body=row(false);body.Width=562;body.Margin=new Thickness(7);
root.Children.Add(body);
try{switch(i){case 0:home();break;case 1:media();break;case 2:windows();break;case 3:games();break;case 4:files();break;case 5:settings();break;}}
catch(Exception){body.Children.Add(label("This panel is unavailable. Check access in Windows."));}
var slide=new TranslateTransform();body.RenderTransform=slide;
animate(slide,TranslateTransform.YProperty,-14,0,320);animate(body,UIElement.OpacityProperty,0,1,290);}
position();
var z=new ScaleTransform();shell.RenderTransform=z;shell.RenderTransformOrigin=new Point(.5,0);
animate(z,ScaleTransform.ScaleXProperty,prevWidth>1?prevWidth/Math.Max(1,shell.ActualWidth):.88,1,340);
animate(z,ScaleTransform.ScaleYProperty,prevHeight>1?Math.Min(1.7,prevHeight/Math.Max(1,shell.ActualHeight)):.84,1,360);
tick();}
Queue<double> history=new Queue<double>();
void home(){
var line=row();var col=row(false);
col.Children.Add(time=label("",41,white,253));col.Children.Add(date=label("",15,lilac));
line.Children.Add(col);
var timer=row(false);var left=label("",16,mint);timer.Children.Add(left);refresh.Add(()=>left.Text=remaining());
var actions=row();foreach(int n in new[]{15,25,50})actions.Children.Add(button(n+" min",()=>{finish=DateTime.Now.AddMinutes(n);tick();}));
actions.Children.Add(button("End",()=>{finish=null;tick();}));timer.Children.Add(actions);line.Children.Add(card(timer));body.Children.Add(line);
var stats=row();body.Children.Add(stats);
foreach(string n in new[]{"CPU","Memory","System disk"}){
var box=row(false);box.Width=164;box.Children.Add(label(n,13,gray));var value=label("—",22);box.Children.Add(value);
var bar=card(null,3,n=="Memory"?lilac:mint,0);bar.Height=6;bar.HorizontalAlignment=HorizontalAlignment.Left;bar.Width=0;box.Children.Add(bar);stats.Children.Add(card(box));
refresh.Add(()=>{double v=n=="CPU"?cpu:n=="Memory"?ram:disk;value.Text=v<0?"—":v.ToString("0")+"%";animate(bar,FrameworkElement.WidthProperty,bar.Width,Math.Max(0,v)*1.54,500);});}
var plot=new Canvas{Height=38,Width=525,ClipToBounds=true};
var path=new System.Windows.Shapes.Polyline{Stroke=ink(mint),StrokeThickness=1.8,StrokeLineJoin=PenLineJoin.Round};
plot.Children.Add(path);plot.Children.Add(label("CPU   /   LIVE",10,lilac));body.Children.Add(card(plot,12,"#10000000",4));
refresh.Add(()=>{if(cpu<0)return;history.Enqueue(cpu);if(history.Count>60)history.Dequeue();
var points=new PointCollection();int k=60-history.Count;foreach(var sample in history)points.Add(new Point(8.85*k++,36-sample*.33));path.Points=points;});
var info=label("",14,gray);body.Children.Add(info);refresh.Add(()=>info.Text=detail);
var links=row();body.Children.Add(links);
links.Children.Add(button("Task Manager",()=>launch("taskmgr.exe")));
links.Children.Add(button("Weather ↗",()=>launch("https://www.msn.com/weather")));
links.Children.Add(button("Display",()=>launch("ms-settings:display")));
links.Children.Add(button("Power",()=>launch("ms-settings:powersleep")));
}
string remaining(){return finish.HasValue?"Focus   "+(finish.Value-DateTime.Now).ToString(@"mm\:ss"):"Focus timer";}
void media(){
body.Children.Add(song=label(title,21,mint,530));var p=row();body.Children.Add(p);
string[] words={"Previous","Play / pause","Next","Mute","Vol −","Vol +"};
byte[] codes={177,179,176,173,174,175};
for(int j=0;j<6;j++){byte k=codes[j];p.Children.Add(button(words[j],()=>key(k)));}
var q=row();body.Children.Add(q);
q.Children.Add(button("Sound settings",()=>launch("ms-settings:sound")));
q.Children.Add(button("Microphone privacy",()=>launch("ms-settings:privacy-microphone")));
q.Children.Add(button("Discord",()=>launch("discord://")));
body.Children.Add(label("Controls the active Windows media session and speaker volume.",13,gray));}
StackPanel list(string header){
body.Children.Add(label(header,18,lilac));var p=row(false);
body.Children.Add(new ScrollViewer{Content=p,MaxHeight=310,VerticalScrollBarVisibility=ScrollBarVisibility.Auto});return p;}
void entry(StackPanel p,string text,Action a){
var b=button(text,a,text);((TextBlock)b.Child).Width=476;p.Children.Add(b);}
void windows(){
var items=new List<Tuple<IntPtr,string,string>>();
foreach(var proc in Process.GetProcesses())using(proc)try{
IntPtr h=proc.MainWindowHandle;
if(h==IntPtr.Zero||proc.Id==Process.GetCurrentProcess().Id||proc.MainWindowTitle=="")continue;
items.Add(Tuple.Create(h,proc.ProcessName,proc.MainWindowTitle));
}catch{}
if(items.Count==0){body.Children.Add(label("No other windows found."));return;}
int index=0;
var scene=new Canvas{Height=166,Width=550,ClipToBounds=true,Background=Brushes.Transparent};body.Children.Add(scene);
var counter=label("",13,mint,116);
Action<int> move=null;
Action activate=()=>{var h=items[index].Item1;open(-1);if(IsIconic(h))ShowWindowAsync(h,9);if(!SetForegroundWindow(h))notify("Use Alt + Tab to switch to this window.");};
move=delta=>{
index=(index+delta+items.Count)%items.Count;
counter.Text="   "+(index+1)+"   /   "+items.Count;
scene.Children.Clear();
foreach(int slot in new[]{-1,1,0}){
if(slot!=0&&items.Count==1)continue;
int off=slot;
var item=items[(index+slot+items.Count)%items.Count];
var col=row(false);var name=label(item.Item2,19,white,208);
var heading=row();heading.Children.Add(label("◈",22,mint));heading.Children.Add(name);col.Children.Add(heading);
var desc=label(item.Item3,13,"#DACFFB",240);desc.TextWrapping=TextWrapping.Wrap;desc.MaxHeight=42;col.Children.Add(desc);
col.Children.Add(label(slot==0?"Open window   ↗":"",12,mint));
var tile=card(col,20,slot==0?"#FF463777":"#FF252944",10);tile.Width=284;tile.Height=146;
tile.Cursor=System.Windows.Input.Cursors.Hand;tile.ToolTip=item.Item3;
tile.MouseLeftButtonUp+=(sender,e)=>{e.Handled=true;if(off==0)activate();else move(off);};
var group=new TransformGroup();var zoom=new ScaleTransform();var shift=new TranslateTransform();
group.Children.Add(zoom);group.Children.Add(new SkewTransform(0,slot*9));group.Children.Add(shift);
tile.RenderTransformOrigin=new Point(.5,.5);tile.RenderTransform=group;
Canvas.SetLeft(tile,130);Canvas.SetTop(tile,6);scene.Children.Add(tile);
double size=slot==0?1:.76;
animate(zoom,ScaleTransform.ScaleXProperty,slot+delta==0?1:.73,size,340);
animate(zoom,ScaleTransform.ScaleYProperty,slot+delta==0?1:.73,size,340);
animate(shift,TranslateTransform.XProperty,(slot+delta)*178,slot*178,370);
animate(tile,UIElement.OpacityProperty,.42,slot==0?1:.68,260);
}};
scene.MouseWheel+=(s,e)=>move(e.Delta>0?-1:1);
var bar=row();bar.HorizontalAlignment=HorizontalAlignment.Center;
bar.Children.Add(button("‹  Previous",()=>move(-1)));bar.Children.Add(counter);
bar.Children.Add(button("Next  ›",()=>move(1)));bar.Children.Add(button("Refresh",()=>show(2)));
body.Children.Add(bar);move(0);}
void games(){
body.Children.Add(button("Open Steam",()=>launch("steam://open/games")));
var p=list("Installed games");
string path=Registry.GetValue(@"HKEY_CURRENT_USER\Software\Valve\Steam","SteamPath","") as string;
if(!string.IsNullOrEmpty(path)){
var paths=new HashSet<string>{path};
string config=Path.Combine(path,"steamapps","libraryfolders.vdf");
if(File.Exists(config))foreach(var l in File.ReadLines(config)){var f=l.Split('"');if(f.Length>3&&f[1]=="path")paths.Add(f[3].Replace(@"\\",@"\"));}
foreach(var lib in paths)try{
foreach(var file in Directory.EnumerateFiles(Path.Combine(lib,"steamapps"),"appmanifest_*.acf")){
uint id;if(!uint.TryParse(Path.GetFileNameWithoutExtension(file).Substring(12),out id))continue;
string uri="steam://rungameid/"+id;
foreach(var l in File.ReadLines(file)){var f=l.Split('"');if(f.Length>3&&f[1]=="name"){entry(p,f[3],()=>launch(uri));break;}}}
}catch{}}
if(p.Children.Count==0)p.Children.Add(label("No local Steam games found.",14,gray));}
string downloads=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile),"Downloads");
void files(){
body.Children.Add(button("Open Downloads",()=>launch("shell:Downloads")));
var p=list("Recent downloads   /   Click a file to locate it");
foreach(var f in new DirectoryInfo(downloads).EnumerateFiles().OrderByDescending(x=>x.LastWriteTime).Take(18)){
string path=f.FullName;bool partial=f.Extension==".crdownload"||f.Extension==".part";
entry(p,(partial?"In progress   ·   ":"")+f.Name+"    "+(f.Length/1048576.0).ToString("0.0")+" MB",()=>{try{Process.Start("explorer.exe","/select,\""+path+"\"");}catch{notify("Unable to locate file.");}});}
if(p.Children.Count==0)p.Children.Add(label("Downloads is empty."));}
void settings(){
body.Children.Add(label("MEK  /  ORBIT     Aurora   •   "+Installed.ToString(3),17,mint));
var updates=row();body.Children.Add(updates);
updates.Children.Add(button("Check for updates",()=>checkUpdates(true)));
updates.Children.Add(updateLabel=label(updateMessage,13,mint));
var grid=new System.Windows.Controls.Primitives.UniformGrid{Columns=2};body.Children.Add(grid);
foreach(string option in new[]{"Hide floating dock","Click to expand only","Reduce motion","Hide media titles","Hide over full screen","Download alerts",NoAuto}){
bool on=flags.Contains(option);
grid.Children.Add(button((on?"●   ":"○   ")+option,()=>{if(on)flags.Remove(option);else flags.Add(option);
try{File.WriteAllLines(prefs,flags);}catch{notify("Settings could not be saved.");}
watch();visible();show(5);reportUpdate(updateMessage);},"",on));}
var line=row();body.Children.Add(line);
line.Children.Add(button("Next monitor",()=>{screen=(screen+1)%F.Screen.AllScreens.Length;position();}));
line.Children.Add(button("Hide to tray",toggle));line.Children.Add(button("Exit Orbit",quit));
body.Children.Add(label(hot?"Ctrl + Alt + Space    •    Toggle dashboard":"Shortcut unavailable. Use the tray icon.",14,gray));
body.Children.Add(label("Right-click the tray icon for quick controls.",13,gray));}
FileSystemWatcher watcher;
void watch(){
if(watcher!=null){watcher.Dispose();watcher=null;}
if(!flags.Contains("Download alerts"))return;
try{watcher=new FileSystemWatcher(downloads);watcher.Renamed+=(s,e)=>{
if(e.OldName.EndsWith(".crdownload")||e.OldName.EndsWith(".part"))
top.Dispatcher.BeginInvoke(new Action(()=>notify("Download finished: "+e.Name)));};watcher.EnableRaisingEvents=true;}catch{notify("Downloads folder unavailable.");}}
double cpu=-1,ram=-1,disk=-1;string detail="";
void stats(){
ulong idle,k,u;if(GetSystemTimes(out idle,out k,out u)){var total=k+u;if(last>0&&total>last)cpu=Math.Min(100,Math.Max(0,100-100.0*(idle-free)/(total-last)));last=total;free=idle;}
ulong[] m=new ulong[8];m[0]=64;
if(GlobalMemoryStatusEx(m)&&m[1]>0)ram=100-100.0*m[2]/m[1];
try{var drive=new DriveInfo(Path.GetPathRoot(Environment.SystemDirectory));disk=100-100.0*drive.AvailableFreeSpace/drive.TotalSize;
var power=F.SystemInformation.PowerStatus;
detail=String.Format("{0:0.0} GB RAM available    ·    {1:0} GB disk free    ·    {2}",m[2]/1073741824.0,drive.AvailableFreeSpace/1073741824.0,power.BatteryLifePercent<=1?power.BatteryLifePercent.ToString("P0")+" battery":"AC power");}catch{}}
bool busy;
GlobalSystemMediaTransportControlsSessionManager manager;
async Task<T> result<T>(IAsyncOperation<T> op){
for(int n=0;op.Status==AsyncStatus.Started&&n<80;n++)await Task.Delay(50);
if(op.Status!=AsyncStatus.Completed)throw new Exception();return op.GetResults();}
async void readMedia(){
if(busy)return;busy=true;
try{
if(manager==null)manager=await result(GlobalSystemMediaTransportControlsSessionManager.RequestAsync());
var s=manager.GetCurrentSession();title="Media controls";
if(s!=null){var v=await result(s.TryGetMediaPropertiesAsync());if(!String.IsNullOrWhiteSpace(v.Title))title=v.Title+(String.IsNullOrWhiteSpace(v.Artist)?"":"  ·  "+v.Artist);}
}catch{title="Media controls";}finally{busy=false;}}
void visible(){
if(hidden||covered){top.Hide();dock.Hide();return;}
if(!top.IsVisible)top.Show();
if(flags.Contains("Hide floating dock"))dock.Hide();else if(!dock.IsVisible)dock.Show();}
void toggle(){if(space!=null&&space.IsVisible){desktop();return;}hidden=!hidden;covered=false;visible();if(!hidden)show(0);}
void quit(){quitting=true;ready=false;if(view!=null)view.Dispose();tray.Dispose();if(watcher!=null)watcher.Dispose();Application.Current.Shutdown();}
int count;
void tick(){
if(finish.HasValue&&DateTime.Now>=finish.Value){finish=null;notify("Focus complete. Take a break.");System.Media.SystemSounds.Asterisk.Play();}
if(space!=null&&space.IsVisible&&ready){
 if(!flags.Contains("Hide media titles")&&count++%4==0)readMedia();
 sendMetrics();
}
if(hidden)return;
if(page<0&&flags.Contains("Hide over full screen")){
RECT r;var a=F.Screen.AllScreens[Math.Min(screen,F.Screen.AllScreens.Length-1)].Bounds;
var h=GetForegroundWindow();bool full=GetWindowRect(h,out r)&&r.l<=a.Left&&r.r>=a.Right&&r.t<=a.Top&&r.b>=a.Bottom&&h!=GetShellWindow()&&h!=GetDesktopWindow();
if(covered!=full){covered=full;visible();}if(full)return;}
if(!flags.Contains("Hide media titles")&&count++%4==0)readMedia();
string track=flags.Contains("Hide media titles")?"Media controls":title;
var now=DateTime.Now;clock.Text=now.ToString("HH:mm");
status.Text=finish.HasValue?remaining():(track=="Media controls"?"MEK   /   ORBIT":track);
if(page==0){stats();time.Text=now.ToString("HH:mm:ss");date.Text=now.ToString("dddd, dd MMMM");}
if(page==1)song.Text=track;
foreach(var a in refresh)a();}
[DllImport("user32.dll")]static extern IntPtr GetShellWindow();
[DllImport("user32.dll")]static extern IntPtr GetDesktopWindow();
void dashboard(){if(space!=null&&space.IsVisible){desktop(0);return;}hidden=covered=false;visible();if(page>=0&&pin)open(-1);else show(0);}
void start(){
Directory.CreateDirectory(dir);if(File.Exists(prefs))flags.UnionWith(File.ReadAllLines(prefs));
tray=new F.NotifyIcon{Text="MEK Orbit",Icon=System.Drawing.Icon.ExtractAssociatedIcon(System.Reflection.Assembly.GetExecutingAssembly().Location),Visible=true};
var menu=new F.ContextMenuStrip();menu.Items.Add("Aurora workspace",null,(s,e)=>workspace());menu.Items.Add("Dashboard",null,(s,e)=>dashboard());menu.Items.Add("Show / hide",null,(s,e)=>toggle());menu.Items.Add("Settings",null,(s,e)=>{hidden=covered=false;visible();show(5);});menu.Items.Add("Check for updates",null,(s,e)=>checkUpdates(true));menu.Items.Add("Exit",null,(s,e)=>quit());tray.ContextMenuStrip=menu;tray.DoubleClick+=(s,e)=>dashboard();
top=window();dock=window();buildDock();root=row(false);top.Content=shell=glass(root);
mini=row();mini.Children.Add(label("◉",17,mint));mini.Children.Add(status=label("MEK   /   ORBIT",13,white,144));mini.Children.Add(label("⌄",15,lilac));
mini.MouseLeftButtonUp+=(s,e)=>show(0);
var hover=new DispatcherTimer{Interval=TimeSpan.FromMilliseconds(280)};
hover.Tick+=(s,e)=>{hover.Stop();if(top.IsMouseOver&&page<0&&!flags.Contains("Click to expand only"))open(0);else if(!top.IsMouseOver&&!pin&&page>=0)open(-1);};
top.MouseEnter+=(s,e)=>{hover.Stop();hover.Start();};top.MouseLeave+=(s,e)=>{hover.Stop();hover.Start();};
visible();var src=(HwndSource)PresentationSource.FromVisual(top);hot=RegisterHotKey(src.Handle,1,0x4003,32);
src.AddHook((IntPtr hwnd,int msg,IntPtr w,IntPtr l,ref bool handled)=>{if(msg==0x312)dashboard();if(msg==0x7E||msg==0x1A)top.Dispatcher.BeginInvoke(new Action(position));return IntPtr.Zero;});
watch();stats();show(0);startUpdates();
top.Dispatcher.BeginInvoke(new Action(workspace));
var timer=new DispatcherTimer{Interval=TimeSpan.FromSeconds(1)};timer.Tick+=(s,e)=>tick();timer.Start();}
[STAThread]static void Main(string[] args){
if(args.Contains("--self-test")){
 AppDomain.CurrentDomain.UnhandledException+=(s,e)=>{trace(e.ExceptionObject.ToString());Environment.Exit(5);};
 trace("Starting native application");
}
bool first;using(var mutex=new System.Threading.Mutex(true,@"Local\MEKOrbit09",out first)){
if(!first){if(args.Contains("--self-test"))Environment.Exit(3);MessageBox.Show("Orbit is already running. Check the tray or press Ctrl + Alt + Space.");return;}
var app=new Application{ShutdownMode=ShutdownMode.OnExplicitShutdown};
try{var o=new Orbit();o.testing=args.Contains("--self-test");
if(o.testing){app.DispatcherUnhandledException+=(s,e)=>{trace(e.Exception.ToString());Environment.Exit(4);};var limit=new DispatcherTimer{Interval=TimeSpan.FromSeconds(50)};limit.Tick+=(s,e)=>o.stopCheck(2);limit.Start();}
if(o.testing)o.testUpdate();o.start();if(o.testing)trace("Native ready");app.Run();}catch(Exception e){if(args.Contains("--self-test")){trace(e.ToString());Environment.Exit(1);}MessageBox.Show(e.Message,"Orbit startup error");}}}
}
