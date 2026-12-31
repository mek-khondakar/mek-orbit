from pathlib import Path
root=Path('..')
s=(root/'index.html').read_text(encoding='utf-8')
css=(root/'orbit.css').read_text(encoding='utf-8')
s=s.replace('<link rel="stylesheet" href="orbit.css" />','''<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src blob: data:; media-src blob:; base-uri 'none'; form-action 'none'"><style>'''+css+'''
#nativeStrip{display:flex;position:absolute;bottom:123px;left:50%;transform:translateX(-50%);background:#11182ad9;border:1px solid #ffffff36;border-radius:19px;padding:4px;gap:5px;white-space:nowrap;z-index:2;font-size:12px}
.sleep #nativeStrip,#desk:has(#window:not([hidden])) #nativeStrip,#desk:has(#visual:not([hidden])) #nativeStrip{display:none}
@media(max-width:750px),(max-height:560px){#nativeStrip{bottom:98px;max-width:95vw;overflow:auto}}
</style>''')
for name in ('desktop','aurora','motion','native'):
 p=(Path('.') if name=='native' else root)/(name+'.js')
 js=p.read_text(encoding='utf-8')
 js=js.replace('samples.push(6 + Math.random() * 40);','').replace('samples.shift();','') if name=='desktop' else js
 js=js.replace('Array.from({ length: 60 }, () => Math.random() * 35 + 5)','Array(60).fill(0)').replace('CPU　/　LIVE SIMULATION','CPU　/　WINDOWS').replace('Offline simulation　/　No system access','Local workspace · Windows integration').replace('All files, notifications, statistics and device actions are simulations. Local media stays in your browser. Reload to reset.','The workspace combines Windows controls with labelled demonstrations. Layout, tasks and notes are stored locally.')
 tag='<script src="'+name+'.js"></script>'
 if name=='native':s=s.replace('</body>',tag+'</body>')
 assert tag in s and '</script>' not in js
 s=s.replace(tag,'<script>'+js+'</script>')
Path('Aurora.html').write_text(s,encoding='utf-8')
