const $ = (s) => document.querySelector(s),
  D = $("#desk"),
  C = $("#content"),
  W = $("#window"),
  I = $("#island"),
  M = $("#mini"),
  A = $("#inside"),
  work = $("#work");
let page = -1,
  app = "",
  index = 0,
  monitor = 0,
  playing = false,
  song = 0,
  volume = 60,
  muted = false,
  elapsed = 0,
  end = 0,
  download = 0,
  notes = "",
  calc = "",
  msgTimer,
  hoverTimer,
  flags = [false, false, false, false, false, false],
  opened = ["Explorer", "Code", "Browser"],
  memory = 46;

const paths = [
  "M3 10 12 3l9 7v11h-6v-7H9v7H3Z",
  "M2 6V4h8l3 3h9v13H2ZM2 10h20",
  "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
  "M4 20l5-1L21 7l-4-4L5 15ZM14 6l4 4",
  "M5 2h14v20H5ZM8 6h8M9 11h1m4 0h1m-6 4h1m4 0h1M9 18h1m4 0h1",
  "M7 6h10q3 0 4 6l1 6q-1 4-6-2H8q-5 6-6 2l1-6q1-6 4-6ZM6 11h5M8.5 8.5v5M16 10h.3m2 3h.3",
  "M12 3v13m-6-6 6 6 6-6M3 17v4h18v-4",
  "M9 18V5l12-2v13M9 18a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M21 16a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0",
  "M3 3h13v12H3ZM8 18v3h13V8h-2",
  "M12 5a7 7 0 1 1-.01 0M12 9a3 3 0 1 1-.01 0M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2",
  "M3 4h18v13H3ZM7 21h10m-5-4v4",
  "M9 6l-6 6 6 6M15 6l6 6-6 6",
  "M15 15l6 6M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0",
  "M2 8q10-9 20 0M5 12q7-6 14 0M9 16q3-3 6 0M12 20h.1",
  "M3 7h17v10H3ZM22 10v4M6 10v4m3-4v4m3-4v4m3-4v4",
  "M12 2a10 10 0 1 1-.01 0M12 6v6l4 2",
];
const icon = (n) =>
  '<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[n] +
  '"/></svg>';
const btn = (a, t, c = "", tip = "") =>
  '<button data-a="' +
  a +
  '" class="' +
  c +
  '" title="' +
  tip +
  '" aria-label="' +
  (tip || a) +
  '">' +
  t +
  "</button>";
const apps = [
    "Orbit",
    "Explorer",
    "Browser",
    "Notepad",
    "Calculator",
    "Steam",
    "Downloads",
    "Music",
    "Windows",
    "Settings",
    "This PC",
    "Code",
    "Search",
    "Network",
    "Battery",
    "Clock",
  ],
  colors = [
    "#39cbbd",
    "#ffb82e",
    "#1cd3cb",
    "#fa759e",
    "#7292ff",
    "#4965c9",
    "#a48bff",
    "#f15c85",
    "#43abe7",
    "#9d96bf",
    "#39acff",
    "#228df3",
    "#47bbff",
    "#46b7df",
    "#48c480",
    "#af84ff",
  ];
const tile = (i) =>
    '<span class="tile" style="--c:' + colors[i] + '">' + icon(i) + "</span>",
  shortcut = (i) => btn("a" + i, tile(i) + apps[i]);
$("#icons").innerHTML = [10, 1, 2, 11, 3, 5, 6, 7].map(shortcut).join("");
const tabs = ["Today", "Media", "Windows", "Steam", "Files", "Settings"],
  tracks = ["Paper Skies", "Afterglow", "Midnight Drift"],
  settings = [
    "Hide floating dock",
    "Click to expand only",
    "Reduce motion",
    "Hide media titles",
    "Hide over full screen",
    "Download alerts",
  ];
function wallpaper() {
  let c = $("#wall"),
    w = D.clientWidth,
    h = D.clientHeight,
    r = Math.min(2, devicePixelRatio);
  c.width = w * r;
  c.height = h * r;
  c.style.width = w + "px";
  c.style.height = h + "px";
  let g = c.getContext("2d");
  g.scale((w * r) / 1000, (h * r) / 800);
  let bg = g.createRadialGradient(720, 380, 15, 500, 400, 750);
  bg.addColorStop(0, monitor ? "#088997" : "#6557c5");
  bg.addColorStop(0.65, monitor ? "#073652" : "#231d62");
  bg.addColorStop(1, "#080a23");
  g.fillStyle = bg;
  g.fillRect(0, 0, 1000, 800);
  for (let n = 0; n < 5; n++) {
    for (let j = 0; j < 110; j++) {
      let t = j / 110;
      g.beginPath();
      g.moveTo(-50, 320 + n * 68 + t * 160);
      g.bezierCurveTo(
        420,
        900 - n * 68 - t * 160,
        480,
        40 + n * 105 + t * 270,
        1050,
        170 + n * 89 + t * 170,
      );
      g.lineTo(1050, 900);
      g.lineTo(-50, 900);
      g.closePath();
      let a = g.createLinearGradient(0, 0, 980, 0),
        hue = (monitor ? 187 : 246) + n * 8;
      a.addColorStop(0, "hsl(" + hue + " 64% " + (40 - t * 23) + "%)");
      a.addColorStop(0.5, "hsl(" + (hue + 20) + " 79% " + (73 - t * 52) + "%)");
      a.addColorStop(1, "hsl(" + (hue + 39) + " 85% " + (70 - t * 44) + "%)");
      g.fillStyle = a;
      g.fill();
    }
  }
}
function dock() {
  $("#dock").innerHTML =
    apps
      .slice(0, 10)
      .map((v, i) =>
        btn(
          "a" + i,
          icon(i),
          opened.includes(v) ||
            ([0, 7, 8, 5, 6, 9].indexOf(i) >= 0 &&
              [0, 1, 2, 3, 4, 5][[0, 7, 8, 5, 6, 9].indexOf(i)] === page)
            ? "active"
            : "",
          v,
        ),
      )
      .join("") + "<time></time>";
  $("#dock").hidden =
    flags[0] || (flags[4] && W.classList.contains("max") && !W.hidden);
  $("footer").innerHTML =
    btn("weather", "⛅　26°C").replace("<button", '<button id="weather"') +
    btn(
      "Start",
      '<svg viewBox="0 0 24 24" fill="#4eb6ff"><path d="M1 1h10v10H1zm12 0h10v10H13zM1 13h10v10H1zm12 0h10v10H13z"/></svg>',
    ) +
    btn("a12", icon(12)) +
    [1, 2, 11, 0]
      .map((i) =>
        btn(
          opened.includes(apps[i]) ? "restore" + i : "a" + i,
          tile(i),
          opened.includes(apps[i]) ? "active" : "",
          apps[i],
        ),
      )
      .join("") +
    '<button id="tray" data-a="tray">' +
    icon(13) +
    icon(14) +
    "<span></span></button>";
  clock();
}
let pad = (n) => String(n).padStart(2, "0"),
  duration = (n) => pad(Math.floor(n / 60)) + ":" + pad(n % 60);
function clock() {
  let d = new Date(),
    t = pad(d.getHours()) + ":" + pad(d.getMinutes());
  if (end && end <= Date.now()) {
    end = 0;
    toast("Focus complete · Take a break");
  }
  let f = end ? duration(Math.ceil((end - Date.now()) / 1000)) : "Focus timer";
  M.innerHTML =
    "<em>◉</em> " +
    (end
      ? "Focus " + f
      : playing && !flags[3]
        ? tracks[song]
        : "MEK　/　ORBIT") +
    "　⌄";
  $("#dock time").textContent = t;
  $("#tray span").innerHTML = t + "<br>" + d.toLocaleDateString("en-GB");
  if ($("#time")) $("#time").textContent = t + ":" + pad(d.getSeconds());
  if ($("#timer")) $("#timer").textContent = f;
  if ($("#progress")) {
    $("#progress").style.width = elapsed / 1.8 + "%";
    $("#elapsed").textContent = duration(elapsed);
  }
}
function toast(t) {
  let e = $("#msg");
  e.textContent = t;
  e.hidden = false;
  clearTimeout(msgTimer);
  msgTimer = setTimeout(() => (e.hidden = true), 2400);
}
function fit() {
  I.style.height = (page < 0 ? 43 : A.offsetHeight + 2) + "px";
}
function collapse() {
  page = -1;
  A.hidden = true;
  M.hidden = false;
  fit();
  I.classList.remove("open");
  dock();
}
function panel(n) {
  page = n;
  $("#hint").hidden = true;
  M.hidden = true;
  A.hidden = false;
  I.classList.add("open");
  $("nav").innerHTML =
    tabs.map((t, i) => btn("p" + i, t, i === n ? "on" : "")).join("") +
    btn("fold", "×");
  A.scrollTop = 0;
  C.classList.remove("pop");
  void C.offsetWidth;
  C.classList.add("pop");
  render();
  dock();
}
let samples = Array.from({ length: 60 }, () => Math.random() * 35 + 5);
function graph() {
  if (!$("#curve")) return;
  $("#curve").setAttribute(
    "points",
    samples.map((v, i) => i * 9 + "," + (40 - v * 0.55)).join(" "),
  );
  let v = Math.round(samples[59]);
  $("#cpu").textContent = v + "%";
  $("#cpubar").style.width = v + "%";
}
const group = (arr) =>
  '<div class="flex wrap">' + arr.map((a) => btn(...a)).join("") + "</div>";
function render() {
  if (page === 0) {
    C.innerHTML =
      '<div class="row hero"><div><div style="font-size:39px" id="time"></div><span style="color:#c2acff">' +
      new Date().toLocaleDateString("en-GB", {
        weekday: "long",
        month: "long",
        day: "numeric",
      }) +
      '</span></div><div class="box"><em id="timer"></em>' +
      group([
        ["t15", "15 min"],
        ["t25", "25 min"],
        ["t50", "50 min"],
        ["t0", "End"],
      ]) +
      '</div></div><div class="grid stats">' +
      ["CPU", "Memory", "System disk"]
        .map(
          (v, i) =>
            '<div class="box"><small>' +
            v +
            "</small><b " +
            (!i ? 'id="cpu"' : "") +
            ">" +
            [18, 46, 62][i] +
            "%</b><i><u " +
            (!i ? 'id="cpubar"' : "") +
            ' style="width:' +
            [18, 46, 62][i] +
            '%"></u></i></div>',
        )
        .join("") +
      '</div><div class="box"><small>CPU　/　LIVE SIMULATION</small><svg style="width:100%;height:38px" viewBox="0 0 531 42" preserveAspectRatio="none"><polyline id="curve" fill="none" stroke="#70f4d5" stroke-width="2"/></svg></div><small style="display:block">8.6 GB RAM available　·　190 GB free　·　76% battery</small>' +
      group([
        ["Task Manager", "Task Manager"],
        ["weather", "Weather ↗"],
        ["Display", "Display"],
        ["Power", "Power"],
      ]);
    graph();
  }
  if (page === 1)
    C.innerHTML =
      '<div class="row"><h2><em>' +
      (flags[3] ? "Media controls" : tracks[song]) +
      '</em></h2><div class="wave ' +
      (playing ? "playing" : "") +
      '">' +
      Array.from(
        { length: 17 },
        (_, i) =>
          '<span style="animation-delay:-' +
          ((i * 37) % 19) / 14 +
          's"></span>',
      ).join("") +
      '</div></div><i><u id="progress"></u></i><small id="elapsed"></small> / 03:00　·　Silent demo' +
      group([
        ["prev", "Previous"],
        ["play", playing ? "Ⅱ Pause" : "▷ Play"],
        ["next", "Next"],
        ["mute", muted ? "Unmute" : "Mute"],
        ["vol-", "Vol −"],
        ["vol+", "Vol +"],
      ]) +
      '<div class="row">' +
      icon(7) +
      '<input aria-label="Volume" type="range" value="' +
      (muted ? 0 : volume) +
      '"><span id="vol">' +
      (muted ? 0 : volume) +
      "%</span></div>" +
      group([
        ["Sound", "Sound settings"],
        ["Microphone", "Microphone privacy"],
        ["Discord", "Discord"],
      ]);
  if (page === 2) {
    index %= Math.max(opened.length, 1);
    C.innerHTML =
      '<div id="flow">' +
      opened
        .map((t, i) =>
          btn(
            "pick" + i,
            "<strong>◈　" +
              t +
              "</strong><small>" +
              ({
                Code: "index.html — MEK Space",
                Explorer: "Documents",
                Browser: "New tab",
              }[t] || "Preview") +
              "</small><em>Open window ↗</em>",
            "slide",
          ),
        )
        .join("") +
      '</div><div class="flex" style="justify-content:center">' +
      btn("back", "‹ Previous") +
      '<em id="count"></em>' +
      btn("forward", "Next ›") +
      btn("refresh", "Refresh") +
      "</div>";
    flow();
  }
  if (page === 3)
    C.innerHTML =
      btn("Steam library", "Open Steam") +
      '<h3>Installed games</h3><div class="list">' +
      ["Ocean Drive", "Orbit Hills", "Night Shift"]
        .map((v, i) => btn("game" + i, icon(5) + v))
        .join("") +
      "</div><small>Sample Steam library</small>";
  if (page === 4)
    C.innerHTML =
      group([
        ["Downloads", "Open Downloads"],
        ["dl", "Simulate download"],
      ]) +
      '<h3>Recent downloads</h3><div class="list">' +
      ["MEK-Orbit-Setup.exe", "MEK-Orbit-Source.zip", "Wallpaper.png"]
        .map((t, i) => btn("file" + i, icon(6) + t))
        .join("") +
      '</div><div id="dlstat"></div>';
  if (page === 5)
    C.innerHTML =
      '<h3><em>MEK　/　ORBIT　 0.9</em>　·　Preview</h3><div class="grid">' +
      settings
        .map((t, i) =>
          btn("set" + i, (flags[i] ? "●　" : "○　") + t, flags[i] ? "on" : ""),
        )
        .join("") +
      "</div>" +
      group([
        ["monitor", "Next monitor"],
        ["hide", "Hide to tray"],
        ["exit", "Exit Orbit"],
      ]) +
      '<small style="display:block">Ctrl + Alt + Space　·　Toggle dashboard</small><small>Mobile simulation · No Windows settings are changed.</small>';
  clock();
  fit();
}
function flow() {
  if (!$("#flow")) return;
  let n = opened.length;
  $("#count").textContent = n ? index + 1 + " / " + n : "No windows";
  document.querySelectorAll(".slide").forEach((el, i) => {
    let k = (i - index + n) % n;
    if (k > n / 2) k -= n;
    el.style.transform =
      "translateX(" +
      k * 67 +
      "%) rotateY(" +
      -k * 32 +
      "deg) scale(" +
      (k ? 0.79 : 1) +
      ")";
    el.style.zIndex = 5 - Math.abs(k);
    el.style.opacity = Math.abs(k) > 1 ? 0 : k ? 0.65 : 1;
    el.style.pointerEvents = Math.abs(k) > 1 ? "none" : "auto";
  });
}
function win(name) {
  collapse();
  app = name;
  W.hidden = false;
  W.classList.remove("max");
  W.style.left = "50%";
  W.style.top = "46%";
  $("#appname").textContent = name;
  $("#hint").hidden = true;
  if (
    !opened.includes(name) &&
    !["Start", "Quick settings", "Search"].includes(name)
  )
    opened.push(name);
  let grid =
    '<div class="grid" style="grid-template-columns:repeat(3,1fr)">' +
    [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 15].map(shortcut).join("") +
    "</div>";
  let contents = {
    Start: "<h3>Pinned</h3>" + grid,
    Search: '<input placeholder="Find an app" id="search">' + grid,
    Explorer:
      "<small>This PC　›　Home</small><h2>Quick access</h2>" +
      group([
        ["Documents", "Documents"],
        ["Downloads", "Downloads"],
        ["Pictures", "Pictures"],
        ["a10", "This PC"],
      ]),
    Downloads:
      '<small>Explorer　/　Downloads</small><div class="list">' +
      ["MEK-Orbit-Setup.exe", "MEK-Orbit-Source.zip", "Wallpaper.png"]
        .map((v, i) => btn("details" + i, icon(6) + v))
        .join("") +
      "</div>",
    Documents: btn("a3", "Notes.txt"),
    Pictures: btn("monitor", "Preview next wallpaper"),
    "This PC":
      '<h3>Devices and drives</h3><div class="box">Windows (C:)<p><i><u style="width:62%"></u></i></p>190 GB free of 500 GB</div>' +
      btn("a1", "Open Explorer"),
    Browser:
      '<div class="box">◉　New tab　　/　Offline preview</div><h2 style="text-align:center;padding:15px">MEK Space</h2>' +
      group([
        ["a12", "Search apps"],
        ["weather", "Weather"],
        ["a11", "Code"],
      ]),
    Code:
      '<small>index.html　×</small><pre style="color:#a4ebdf;white-space:pre-wrap">&lt;main class="orbit"&gt;\n    &lt;h1&gt;MEK Space&lt;/h1&gt;\n&lt;/main&gt;</pre>' +
      btn("a2", "Preview in browser"),
    Notepad:
      '<textarea placeholder="Write a note…"></textarea><small>Kept until this page closes</small>',
    Calculator:
      '<h2 class="box" id="answer">' +
      (calc || 0) +
      '</h2><div class="grid" style="grid-template-columns:repeat(4,1fr)">' +
      [..."789/456*123-0.=+", "C"].map((k) => btn("key" + k, k)).join("") +
      "</div>",
    Clock:
      "<h2>" + new Date().toLocaleString() + "</h2>" + btn("p0", "Focus timer"),
    Weather:
      '<small>Dhaka　/　Sample forecast</small><h2>⛅　26°C</h2><p>Partly cloudy</p><div class="box row">16:00　25°<span>18:00　23°</span>20:00　21°</div>',
    "Task Manager":
      "<h3>Processes　·　Sample data</h3>" +
      opened
        .slice(0, 8)
        .map(
          (t, i) =>
            '<div class="box row">' +
            t +
            "<em>" +
            (12 - i) +
            "% CPU</em></div>",
        )
        .join(""),
    Display:
      "<h2>Display " +
      (monitor + 1) +
      "</h2>" +
      btn("monitor", "Switch display") +
      btn("set2", "Reduce motion " + (flags[2] ? "On" : "Off")),
    Power:
      '<h2>Battery　76%</h2><i><u style="width:76%"></u></i>' +
      btn("sleep", "Sleep preview"),
    Sound:
      '<h2>Speakers</h2><input aria-label="Volume" type="range" value="' +
      volume +
      '"><span id="vol">' +
      volume +
      "%</span>" +
      btn("p1", "Media player"),
    Microphone:
      "<h2>Microphone privacy</h2><p>No microphone access requested in this demo.</p>" +
      btn("p1", "Back to Media"),
    Discord:
      "<h2>Discord　/　Preview</h2><p>Voice disconnected</p>" +
      btn("p1", "Back to Media"),
    "Steam library": "<h2>Steam</h2>" + btn("p3", "Show installed games"),
    "Quick settings":
      group([
        ["wifi", "Wi-Fi"],
        ["bt", "Bluetooth"],
        ["Power", "Battery 76%"],
        ["Sound", "Volume"],
        ["resume", "Show Orbit"],
        ["p5", "Orbit settings"],
      ]) + "<p>Desktop simulation</p>",
  };
  work.innerHTML =
    contents[name] ||
    "<h2>" +
      name +
      "</h2><p>Demo launch only · No apps or files are opened on your device.</p>" +
      btn("p2", "Switch windows");
  if (name === "Notepad") $("textarea").value = notes;
  work.scrollTop = 0;
  dock();
  if (!flags[2])
    W.animate(
      [
        { opacity: 0, transform: "translate(-50%,-34%) scale(.8)" },
        { opacity: 1, transform: "translate(-50%,-50%) scale(1)" },
      ],
      { duration: 320, easing: "ease-out" },
    );
}
function hideWindow(close) {
  if (close) opened = opened.filter((v) => v !== app);
  if (flags[2]) W.hidden = true;
  else {
    let a = W.animate(
      [
        { opacity: 1 },
        {
          opacity: 0,
          transform: close
            ? "translate(-50%,-50%) scale(.86)"
            : "translate(-50%,40vh) scale(.15)",
        },
      ],
      { duration: 210 },
    );
    a.onfinish = () => {
      if (!W.getAnimations().length) W.hidden = true;
      dock();
    };
  }
  dock();
}
function changeTrack(d) {
  song = (song + 3 + d) % 3;
  elapsed = 0;
  if (page === 1) render();
}
function changeSlide(dir) {
  if (!opened.length) return toast("No windows open");
  index = (index + dir + opened.length) % opened.length;
  flow();
}
function action(a) {
  $("#hint").hidden = true;
  clearTimeout(hoverTimer);
  let n = Number(a.match(/\d+$/)?.[0] || 0);
  if (/^p\d/.test(a)) {
    I.hidden = false;
    return panel(n);
  }
  if (/^a\d/.test(a)) {
    let p = [0, -1, -1, -1, -1, 3, 4, 1, 2, 5][n];
    return p >= 0 ? action("p" + p) : win(apps[n]);
  }
  if (a.startsWith("restore")) return win(apps[n]);
  if (/^t\d/.test(a)) {
    end = n ? Date.now() + 60000 * n : 0;
    clock();
    return toast(n ? "Focus started · " + n + " min" : "Timer cleared");
  }
  if (a.startsWith("pick")) {
    if (index === n) return win(opened[n]);
    index = n;
    return flow();
  }
  if (a.startsWith("game"))
    return win(["Ocean Drive", "Orbit Hills", "Night Shift"][n]);
  if (a.startsWith("file")) {
    win("Downloads");
    let e = work.querySelectorAll("button")[n];
    e.classList.add("on");
    e.scrollIntoView({ block: "nearest" });
    return;
  }
  if (a.startsWith("details"))
    return toast(
      [
        "Installer · 217 KB · Demo only",
        "Source archive · Demo only",
        "Wallpaper preview",
      ][n],
    );
  if (a.startsWith("set")) {
    flags[n] = !flags[n];
    D.classList.toggle("slow", flags[2]);
    dock();
    if (page === 5) render();
    else win("Display");
    return toast(settings[n] + (flags[n] ? " · On" : " · Off"));
  }
  if (a.startsWith("key")) {
    let k = a.slice(3);
    if (k === "C") calc = "";
    else if (k === "=") {
      let m = calc.match(/^([\d.]+)([+*\/-])([\d.]+)$/);
      if (m) {
        let x = +m[1],
          y = +m[3],
          v = { "+": x + y, "-": x - y, "*": x * y, "/": x / y }[m[2]];
        calc = Number.isFinite(v) ? String(+v.toFixed(8)) : "";
      } else toast("Use one operation, e.g. 7 × 8");
    } else if (calc.length < 22) calc += k;
    $("#answer").textContent = calc || 0;
    return;
  }
  switch (a) {
    case "fold":
      return collapse();
    case "back":
      return changeSlide(-1);
    case "forward":
      return changeSlide(1);
    case "refresh":
      panel(2);
      return toast("Window list refreshed");
    case "prev":
      return changeTrack(-1);
    case "next":
      return changeTrack(1);
    case "play":
      playing = !playing;
      break;
    case "mute":
      muted = !muted;
      break;
    case "vol-":
    case "vol+":
      muted = false;
      volume = Math.min(100, Math.max(0, volume + (a === "vol+" ? 5 : -5)));
      break;
    case "dl":
      if (download > 0 && download < 100) return toast("Download in progress");
      download = 1;
      return toast("Demo download started");
    case "monitor":
      monitor = 1 - monitor;
      wallpaper();
      if (app === "Display" && page < 0) win("Display");
      return toast("Display " + (monitor + 1) + " · Simulated");
    case "hide":
      collapse();
      I.hidden = true;
      $("#dock").hidden = true;
      return toast("Tap the taskbar clock → Show Orbit");
    case "exit":
    case "sleep":
      $("#standby").hidden = false;
      return;
    case "resume":
      $("#standby").hidden = true;
      W.hidden = true;
      I.hidden = false;
      return panel(0);
    case "min":
      return hideWindow(false);
    case "close":
      return hideWindow(true);
    case "max":
      W.classList.toggle("max");
      W.style.left = "50%";
      W.style.top = "";
      dock();
      return;
    case "weather":
      return win("Weather");
    case "tray":
      return win("Quick settings");
    case "wifi":
    case "bt": {
      let e = $('[data-a="' + a + '"]');
      e.classList.toggle("on");
      return toast("Demo · " + (e.classList.contains("on") ? "On" : "Off"));
    }
    default:
      return win(a);
  }
  render();
}
let skip = false;
D.addEventListener("click", (e) => {
  if (skip) {
    skip = false;
    return;
  }
  let b = e.target.closest("button");
  if (b) action(b.dataset.a);
  else if (!I.contains(e.target) && page >= 0) collapse();
});
D.oninput = (e) => {
  let t = e.target;
  if (t.type === "range") {
    volume = +t.value;
    muted = false;
    $("#vol").textContent = volume + "%";
  }
  if (t.id === "search")
    work
      .querySelectorAll("button")
      .forEach(
        (b) =>
          (b.hidden = !b.innerText
            .toLowerCase()
            .includes(t.value.toLowerCase())),
      );
  if (t.tagName === "TEXTAREA") notes = t.value;
};
let drag = null,
  swipe = null;
D.onpointerdown = (e) => {
  if (e.target.closest("#flow")) swipe = e.clientX;
  if (
    e.target.closest("header") &&
    !e.target.closest("button") &&
    !W.classList.contains("max")
  ) {
    let r = W.getBoundingClientRect();
    drag = [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2];
    D.setPointerCapture(e.pointerId);
  }
};
D.onpointermove = (e) => {
  if (drag) {
    let x = W.offsetWidth / 2,
      y = W.offsetHeight / 2;
    W.style.left =
      Math.max(x, Math.min(innerWidth - x, e.clientX - drag[0])) + "px";
    W.style.top =
      Math.max(y, Math.min(innerHeight - y - 45, e.clientY - drag[1])) + "px";
  }
};
D.onpointerup = (e) => {
  drag = null;
  if (swipe !== null && Math.abs(e.clientX - swipe) > 32) {
    changeSlide(e.clientX < swipe ? 1 : -1);
    skip = true;
    setTimeout(() => (skip = false), 250);
  }
  swipe = null;
};
D.onpointercancel = () => {
  drag = swipe = null;
};
I.onpointerenter = (e) => {
  if (e.pointerType === "mouse" && !flags[1] && page < 0)
    hoverTimer = setTimeout(() => panel(0), 320);
};
I.onpointerleave = () => clearTimeout(hoverTimer);
onkeydown = (e) => {
  if (e.key === "Escape") collapse();
  if (e.ctrlKey && e.altKey && e.code === "Space") {
    e.preventDefault();
    page < 0 ? action("p0") : collapse();
  }
  if (page === 2 && e.key.startsWith("Arrow"))
    changeSlide(e.key === "ArrowLeft" ? -1 : 1);
};
onresize = () => {
  wallpaper();
  fit();
  W.style.left = "";
  W.style.top = "";
};
new ResizeObserver(fit).observe(A);
setInterval(() => {
  if (playing && ++elapsed >= 180) changeTrack(1);
  samples.push(6 + Math.random() * 40);
  samples.shift();
  graph();
  clock();
}, 1000);
setInterval(() => {
  if (!download) return;
  if (download < 100) {
    download = Math.min(100, download + 3);
    if (download === 100 && flags[5]) toast("Download finished · Orbit.zip");
  }
  if (page === 4 && $("#dlstat")) {
    $("#dlstat").innerHTML =
      "Orbit.zip　" +
      download +
      '%<i><u style="width:' +
      download +
      '%"></u></i>';
  }
}, 180);
wallpaper();
dock();
setTimeout(() => ($("#hint").hidden = true), 6500);
