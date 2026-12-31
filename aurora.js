D.insertAdjacentHTML(
  "afterbegin",
  '<canvas id="sky"></canvas><div id="widgets"></div><div id="tools" class="flex"></div><aside class="glass" id="sheet" hidden></aside><div id="event" class="glass" hidden></div><div id="veil"></div><div id="idle" hidden></div><div id="keys" class="glass" hidden></div><div id="visual" class="glass" hidden></div>',
);
$("#wall").after($("#sky"));
const S = $("#sheet"),
  sky = $("#sky"),
  wall = $("#wall"),
  Q = $("#widgets"),
  ev = $("#event"),
  R = document.documentElement.style;
let theme = 0,
  mode = 0,
  lang = false,
  edit = false,
  custom = null,
  chosen = [0, 1, 2],
  positions = {},
  scaleMap = {},
  order = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  ripple = true,
  trail = false,
  auto = false,
  side = false,
  animateMode = 0,
  activeMenu = "",
  timerId,
  inactive = Date.now(),
  idleAfter = 30,
  watchStart = 0,
  tasks = [],
  historyList = [],
  clip = [],
  night = false,
  bright = 95,
  live = true,
  sequence = 0;
const themes = [
    "Moonlight",
    "Galaxy",
    "Ocean",
    "Rainy Night",
    "Mountain",
    "Sakura",
    "Aurora",
    "Liquid Glass",
    "Solar System",
    "AMOLED",
    "Time of day",
  ],
  modes = [
    "Everyday",
    "Coding",
    "Study",
    "Gaming",
    "Music",
    "Cinema",
    "Night",
    "Battery Saver",
    "Focus",
  ],
  widgets = [
    "Clock",
    "Weather",
    "Performance",
    "Analog clock",
    "Calendar",
    "Network",
    "Battery",
    "Music",
    "Sticky note",
    "Tasks",
    "Gmail",
    "GitHub",
    "Codeforces",
    "Study",
    "Moon phase",
    "Countdown",
    "Temperature",
    "Storage",
  ],
  events = [
    "Charging",
    "Headphones",
    "Gmail",
    "Messenger",
    "WhatsApp",
    "Download",
    "Clipboard",
    "Microphone",
    "Camera",
    "Volume",
    "Brightness",
    "USB device",
    "Weather",
    "Notifications",
    "Smart update",
  ],
  motions = [
    "Spring",
    "Genie",
    "Flip 3D",
    "Cover Flow",
    "Scale & Fade",
    "Card Stack",
    "Smooth Snap",
    "Desktop Cube",
    "Depth",
  ],
  menu = [
    "Control Center",
    "Island demos",
    "Wallpapers",
    "Widgets",
    "Desktop modes",
    "Animation lab",
    "Music studio",
    "Keys & mouse",
    "Spotlight",
    "Customize",
    "Setup & welcome",
    "Guide",
  ];
let seed = 5;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
let dots = Array.from({ length: 150 }, () => [rand(), rand(), rand()]),
  pal = [
    ["#070f30", "#435c9a", "#ffa58c"],
    ["#080520", "#4f277a", "#fb96ba"],
    ["#043061", "#17adc3", "#ffdaaf"],
    ["#06132d", "#2f527a", "#677493"],
    ["#1e4076", "#74b7cd", "#ffe7a0"],
    ["#5d4482", "#ed91b8", "#ffd7bc"],
    ["#05182c", "#146072", "#67e6ab"],
    [],
    ["#050a22", "#19154b", "#442970"],
    ["#000", "#020207", "#070711"],
  ];
function scene() {
  if (custom) {
    wall.hidden = true;
    return;
  }
  wall.hidden = false;
  let h = new Date().getHours(),
    k =
      theme === 10
        ? h < 6 || h > 19
          ? 0
          : h < 11
            ? 4
            : h < 17
              ? 2
              : 5
        : theme;
  if (k === 7) {
    wallpaper();
    return;
  }
  let w = D.clientWidth,
    H = D.clientHeight,
    r = Math.min(devicePixelRatio, 2);
  wall.width = w * r;
  wall.height = H * r;
  let g = wall.getContext("2d");
  g.scale(r, r);
  let grad = g.createLinearGradient(0, 0, 0, H * 0.82);
  pal[k].forEach((v, i) => grad.addColorStop(i * 0.5, v));
  g.fillStyle = grad;
  g.fillRect(0, 0, w, H);
  if (k === 9 || k === 8) return;
  let x = w * 0.72,
    y = H * 0.425,
    a = Math.min(w, H) * 0.075;
  let glow = g.createRadialGradient(x, y, a * 0.4, x, y, a * 5);
  glow.addColorStop(0, "#fff3de99");
  glow.addColorStop(1, "#ffd5ff00");
  g.fillStyle = glow;
  g.fillRect(0, 0, w, H);
  g.fillStyle = "#fff4dd";
  g.beginPath();
  g.arc(x, y, a, 0, 7);
  g.fill();
  if (k === 1) return;
  seed = 8;
  for (let i = 0; i < 5; i++) {
    g.beginPath();
    g.moveTo(0, H);
    for (let j = 0; j <= w + 2; j += 2) {
      let p = j / w;
      let v =
        0.55 +
        i * 0.055 +
        (0.11 - i * 0.015) * Math.sin(6 * p + i * 1.2) +
        0.035 * Math.sin(p * 19 + i * 4) +
        0.013 * Math.cos(p * 47 + i) +
        0.007 * rand();
      g.lineTo(
        j,
        H * (k === 2 ? 0.72 + i * 0.02 + 0.014 * Math.sin(j / 85 + i) : v),
      );
    }
    g.lineTo(w, H);
    g.fillStyle = ["#74608c88", "#574e80aa", "#353b69db", "#172751", "#0b1535"][
      i
    ];
    g.fill();
  }
  let lake = g.createLinearGradient(0, H * 0.77, 0, H);
  lake.addColorStop(0, k === 2 ? "#1c879c" : "#354975");
  lake.addColorStop(1, "#060c24");
  g.fillStyle = lake;
  g.fillRect(0, H * 0.77, w, H * 0.23);
  for (let i = 0; i < 950; i++) {
    let p = rand(),
      l = rand();
    g.fillStyle =
      Math.abs(l - 0.72) < 0.02 + p * 0.11 ? "#ffd5b34d" : "#bfdafa16";
    g.fillRect(w * l, H * (0.77 + p * 0.23), rand() * w * 0.042, rand() * 1.6);
  }
}
let lastFrame = 0;
function draw(t) {
  requestAnimationFrame(draw);
  if (t - lastFrame < (flags[2] || mode === 7 ? 900 : 40)) return;
  lastFrame = t;
  let w = D.clientWidth,
    h = D.clientHeight;
  if (sky.width !== w || sky.height !== h) {
    sky.width = w;
    sky.height = h;
  }
  let g = sky.getContext("2d");
  g.clearRect(0, 0, w, h);
  if (custom || theme === 9) return;
  let z = flags[2] || mode === 7 ? 0 : t / 1000;
  if (theme === 6) {
    for (let j = 0; j < 110; j++) {
      g.strokeStyle = "rgba(90,255,191," + (0.016 + j * 0.0002) + ")";
      g.beginPath();
      for (let x = 0; x < w; x += 4)
        g.lineTo(
          x,
          h *
            (0.26 +
              0.11 * Math.sin((x / w) * 6 + z * 0.5 + j * 0.012) +
              j * 0.002),
        );
      g.stroke();
    }
  }
  if (theme === 8) {
    for (let i = 0; i < 7; i++) {
      let r = Math.min(w, h) * (0.07 + i * 0.058);
      g.strokeStyle = "#ffffff25";
      g.beginPath();
      g.ellipse(w / 2, h / 2, r, r * 0.62, -0.24, 0, 7);
      g.stroke();
      let u = z / (1 + i) + i * 4;
      g.fillStyle = ["#ffdc83", "#fd9669", "#b4c8ff"][i % 3];
      g.beginPath();
      g.arc(
        w / 2 + r * (Math.cos(u) * 0.97 + 0.148 * Math.sin(u)),
        h / 2 + r * (Math.sin(u) * 0.6 - 0.238 * Math.cos(u)),
        5 + i,
        0,
        7,
      );
      g.fill();
    }
  }
  for (let [a, b, c] of dots) {
    g.fillStyle =
      "rgba(235,248,255," + (0.4 + 0.34 * Math.sin(z * c * 3 + a * 35)) + ")";
    let x = a * w,
      y = b * h;
    if (theme === 3) {
      g.fillRect(x, (y + z * 420) % h, 1, 12 + c * 13);
    } else if (theme === 5) {
      g.fillStyle = "#ffcfdfaa";
      g.beginPath();
      g.ellipse(
        x + Math.sin(z + b * 35) * 28,
        (y + z * (20 + 34 * c)) % h,
        2 + c * 3,
        2,
        z + a * 4,
        0,
        7,
      );
      g.fill();
    } else if (theme === 2) {
      g.fillRect((x + z * c * 35) % w, h * 0.78 + y * 0.21, 4 + c * 20, 1);
    } else if (theme === 7) {
      wall.style.transform = "scale(" + (1.04 + 0.04 * Math.sin(z)) + ")";
      break;
    } else if (b < 0.39 || [1, 8].includes(theme))
      g.fillRect(
        x,
        (y + z * c * 2) % (theme === 1 ? h : h * 0.47),
        1.8 * c + 0.3,
        1.8 * c + 0.3,
      );
  }
  if (theme === 1) {
    let p = z % 6;
    if (p < 1) {
      g.strokeStyle = "#ffffff99";
      g.beginPath();
      g.moveTo(w * p, h * p * 0.53);
      g.lineTo(w * p - 90, h * p * 0.53 - 42);
      g.stroke();
    }
  }
}
const origDock = dock;
dock = function () {
  origDock();
  let d = $("#dock");
  d.innerHTML =
    order
      .map((i) =>
        btn(
          "a" + i,
          tile(i),
          opened.includes(apps[i]) ? "running" : "",
          apps[i],
        ),
      )
      .join("") + "<time></time>";
  d.className = "glass" + (auto ? " auto" : "") + (side ? " left" : "");
  clock();
};
function tools() {
  $("#tools").innerHTML =
    btn("!8", icon(12), "", "Spotlight") +
    btn("!home", lang ? "✦  সব ফিচার" : "✦  Explore") +
    btn("!0", "☷", "", "Control Center");
}
function widgetText(n) {
  let d = new Date(),
    bars =
      '<div class="miniChart">' +
      samples
        .slice(-22)
        .map((v) => '<span style="height:' + v * 2 + '%"></span>')
        .join("") +
      "</div>";
  return [
    '<div class="kicker">' +
      d.toLocaleDateString(lang ? "bn-BD" : "en-US", {
        weekday: "long",
        day: "numeric",
        month: "short",
      }) +
      '</div><div class="digits">' +
      pad(d.getHours()) +
      ":" +
      pad(d.getMinutes()) +
      "</div><div>" +
      (lang
        ? "স্বাগতম, ইমরান"
        : "Good " +
          (d.getHours() < 12
            ? "morning"
            : d.getHours() < 17
              ? "afternoon"
              : "evening") +
          ", Emran") +
      "</div>",
    "<small>DHAKA　 ·　 DEMO</small><h2>⛅　26°</h2>Partly cloudy",
    "<small>CPU　" +
      Math.round(samples[59]) +
      "%</small>" +
      bars +
      "<small>RAM 46% · GPU 23%</small>",
    '<h2 style="text-align:center;font-size:47px">' +
      String.fromCodePoint(128336 + ((d.getHours() + 11) % 12)) +
      "</h2>" +
      d.toLocaleTimeString(),
    "<small>" +
      d.toLocaleDateString("en", { month: "long" }) +
      "</small><h2>" +
      d.getDate() +
      "</h2>" +
      d.toLocaleDateString("en", { weekday: "long" }),
    "↓ 18.6 Mbps<br>↑ 4.2 Mbps",
    "76%　⚡<p>Health 94%</p>",
    tracks[song] +
      "<p>" +
      (playing ? "Ⅱ" : "▷") +
      "　" +
      duration(elapsed) +
      "</p>",
    escapeText(notes.slice(0, 55)) || "Tap to write",
    tasks.length + " tasks",
    "3 unread messages",
    bars + "12 contributions",
    "Rating 824 · 2 solved",
    "Study 65 / 120 min",
    "◐　Moon · 52% ",
    end
      ? duration(Math.max(0, Math.ceil((end - Date.now()) / 1000)))
      : "Start focus timer",
    "CPU 48°C · GPU 43°C",
    "SSD · 190 GB free",
  ][n];
}
function escapeText(s) {
  let p = document.createElement("div");
  p.textContent = s;
  return p.innerHTML;
}
function widgetsUI() {
  Q.innerHTML = "";
  let w = innerWidth,
    h = innerHeight,
    small = w < 701,
    short = h < 651;
  chosen.forEach((n, i) => {
    if (
      !edit &&
      i < 3 &&
      mode === 0 &&
      !positions[n] &&
      ((short && w < 780 && n === 2) ||
        (short && w < 560 && n === 1) ||
        (!short && h < 730 && small && n === 2))
    )
      return;
    let e = document.createElement("div");
    e.className = "glass pop" + (n === 0 ? " heroClock" : "");
    e.dataset.widget = n;
    let slot = chosen.slice(0, i).filter((k) => k !== 0).length;
    let xy =
      positions[n] ||
      (n === 0
        ? [w / 2, short ? 54 : small ? 70 : h * 0.135]
        : [
            w - (small ? 169 : 227),
            short
              ? 59 + slot * 102
              : small
                ? 219 + slot * 131
                : 94 + slot * 141,
          ]);
    e.style.width =
      n === 0 ? (small ? "265px" : "350px") : small ? "158px" : "204px";
    e.innerHTML =
      "<section>" +
      widgetText(n) +
      "</section>" +
      (edit
        ? btn("!grow" + n, "＋") +
          btn("!shrink" + n, "−") +
          btn("!widget" + n, "×")
        : "");
    Q.append(e);
    e.style.left =
      Math.max(
        0,
        Math.min(w - e.offsetWidth + (n === 0 ? e.offsetWidth / 2 : 0), xy[0]),
      ) + "px";
    e.style.top = Math.max(0, Math.min(h - e.offsetHeight - 115, xy[1])) + "px";
    e.style.scale = scaleMap[n] || 1;
  });
}
const bnMenu = [
  "কন্ট্রোল সেন্টার",
  "আইল্যান্ড ডেমো",
  "ওয়ালপেপার",
  "উইজেট",
  "ডেস্কটপ মোড",
  "অ্যানিমেশন",
  "মিউজিক",
  "কিবোর্ড ও মাউস",
  "অনুসন্ধান",
  "কাস্টমাইজ",
  "সেটআপ",
  "ব্যবহারবিধি",
];
let names = [
    "Transparency",
    "Blur",
    "Corner radius",
    "Glow",
    "Shadow",
    "Icon size",
    "Island width",
    "Motion speed",
  ],
  maxes = [90, 45, 34, 55, 100, 53, 310, 95],
  mins = [5, 0, 2, 0, 0, 26, 180, 10],
  values = [27, 24, 22, 10, 45, 42, 218, 38],
  accent = "#94ffe3",
  font = "system-ui",
  toggles = {},
  snap = 0;
function applyStyle() {
  [
    "--alpha",
    "--blur",
    "--radius",
    "--glow",
    "--shade",
    "--size",
    "--pill",
    "--speed",
  ].forEach((v, i) =>
    R.setProperty(
      v,
      i === 0
        ? 1 - values[0] / 100
        : i === 7
          ? values[i] / 100 + "s"
          : values[i] + "px",
    ),
  );
  R.setProperty("--accent", accent);
  document.body.style.fontFamily = font;
}
const B = (a, t, on = false) => btn("!" + a, t, on ? "on" : ""),
  G = (arr, k = "", v = -1) =>
    '<div class="grid">' +
    arr
      .map((t, i) => B(k + i, t, Array.isArray(v) ? v.includes(i) : v === i))
      .join("") +
    "</div>",
  range = (id, n, min, max, v) =>
    "<label>" +
    n +
    '<input type="range" data-range="' +
    id +
    '" min="' +
    min +
    '" max="' +
    max +
    '" value="' +
    v +
    '"></label>';
function showMenu(a) {
  activeMenu = a;
  S.hidden = false;
  let num = Number(a),
    title = (lang ? bnMenu : menu)[num] || "MEK Orbit",
    html = "";
  switch (a) {
    case "home":
      html =
        "<p>" +
        (lang
          ? "ডেমো চালাতে একটি বিভাগ বেছে নাও।"
          : "Explore your desktop · Interactive demo") +
        "</p>" +
        G(
          (lang ? bnMenu : menu).map(
            (t, i) =>
              ["☷", "◉", "◒", "▦", "◈", "✦", "♫", "⌨", "⌕", "⚙", "↻", "?"][
                i
              ] +
              "　" +
              t,
          ),
        ) +
        B("lang", "বাংলা / English") +
        " " +
        B("idle", "Idle mode") +
        " " +
        B("full", "Full screen");
      break;
    case "0":
      html =
        G(
          [
            "Wi-Fi",
            "Bluetooth",
            "Night light",
            "Battery saver",
            "Light mode",
            "Screenshot",
            "Recording",
            "Calculator",
            "Files",
            "Lock",
            "Sleep",
            "Restart",
            "Shutdown",
            "Hide Orbit",
            "Check update",
            "Auto-hide dock",
          ],
          "control",
          Object.keys(toggles)
            .filter((k) => toggles[k])
            .map(Number),
        ) +
        range("vol", "Volume", 0, 100, volume) +
        range("light", "Brightness", 20, 100, bright) +
        "<small>Demo controls only · No recording or device changes</small>";
      break;
    case "1":
      html =
        G(events, "event") +
        group([
          ["p0", "Pomodoro"],
          ["p1", "Media"],
          ["!watch", "Stopwatch"],
          ["!idle", "Idle now"],
        ]) +
        "<h3>Notification history</h3>" +
        historyList.map((x) => '<div class="box">' + x + "</div>").join("");
      break;
    case "2":
      html =
        G(themes, "theme", theme) +
        '<p>Local photo or muted video</p><input id="upload" type="file" accept="image/*,video/*">' +
        B("rain", "Weather sync · rain demo");
      break;
    case "3":
      html =
        G(widgets, "widget", chosen) +
        B("edit", edit ? "Finish editing" : "Move / resize") +
        " " +
        B("resetpos", "Reset layout") +
        "<p>Drag cards to move them. Tap + or − in edit mode. Extra cards can overlap on small screens.</p>";
      break;
    case "4":
      html =
        G(modes, "mode", mode) +
        "<p>" +
        [
          "Daily workspace",
          "Editor, network & GitHub",
          "Timer, tasks & study progress",
          "FPS preview, load & temperature",
          "Vinyl, color & waveform",
          "Hide clutter · tap Explore to return",
          "Dimmed screen",
          "Reduced motion",
          "Only the essentials",
        ][mode] +
        "</p>";
      break;
    case "5":
      html =
        G(motions, "motion", animateMode) +
        B("idle", "Idle transition") +
        " " +
        B("welcome", "Startup") +
        range("idle", "Idle seconds", 10, 120, idleAfter) +
        "<p>Choose an animation to play it on a demo window. Swipe cards in Windows to switch apps.</p>";
      break;
    case "6":
      html =
        '<div class="box flex"><div class="vinyl" style="animation-play-state:' +
        (playing ? "running" : "paused") +
        '"></div><div><h2>' +
        tracks[song] +
        "</h2><small>Silent animation demo</small></div></div>" +
        group([
          ["!prev", "◀"],
          ["!play", playing ? "Ⅱ Pause" : "▷ Play"],
          ["!next", "▶"],
          ["!player", "Mini player"],
          ["p1", "Media"],
        ]) +
        range("vol", "Volume", 0, 100, volume) +
        '<div id="lyrics" class="box">Visual lyrics demo</div>';
      break;
    case "7":
      html =
        B("keys", "Toggle keyboard") +
        " " +
        B("ripple", "Click ripple", ripple) +
        " " +
        B("trail", "Cursor trail", trail) +
        "<p>Tap the virtual keys to preview RGB effects. No physical key logging.</p>" +
        B("mode3", "Gaming") +
        " " +
        B("control6", "Recording demo");
      break;
    case "8":
      html =
        '<input id="find" placeholder="Search apps, files, 7*8, 5 km, 10 USD…"><div id="results"></div><small>Sample exchange rate · 1 USD = 120 BDT</small>';
      break;
    case "9":
      html =
        B("lang", "বাংলা / English") +
        " " +
        B("left", "Dock side", side) +
        " " +
        B("control15", "Auto-hide", auto) +
        names
          .map((n, i) => range(i, n, mins[i], maxes[i], values[i]))
          .join("") +
        '<label>Accent<input type=color id="color" value="' +
        accent +
        '"></label>' +
        G(["System", "Serif", "Mono", "Rounded"], "font") +
        B("save", "Export JSON") +
        " " +
        B("reset", "Reset all") +
        '<input type=file id="import" accept=".json">' +
        btn("p5", "Orbit settings");
      break;
    case "10":
      html =
        "<h2>Welcome, Emran</h2><p>Preview the installation sequence and launch animation.</p>" +
        B("install", "▶ Install demo") +
        " " +
        B("welcome", "Replay welcome") +
        " " +
        B("event14", "Smart update");
      break;
    case "11":
      html =
        "<p>উপরের পিলে ট্যাপ করে ড্যাশবোর্ড খোলো। ডকের আইকন ধরে টেনে সাজাও। উইজেট সরাতে টেনে নাও। Windows প্যানেলে সোয়াইপ করো। ঘুমন্ত ডেস্কটপে ট্যাপ করলে ফিরে আসবে।</p><p>Explore → Island demos থেকে নোটিফিকেশন, Animation lab থেকে অ্যানিমেশন চালাও। ফোন আড়াআড়ি করলে জায়গা বেশি পাবে।</p><p>All files, notifications, statistics and device actions are simulations. Local media stays in your browser. Reload to reset.</p>";
      break;
    case "tasks":
      title = "Tasks";
      html =
        '<input id="task" placeholder="New task">' +
        B("add", "Add") +
        G(
          tasks.map((t) => "✓ " + escapeText(t)),
          "done",
        );
      break;
    case "watch":
      title = "Stopwatch";
      html =
        '<h2 id="watchtime">00:00</h2>' +
        B("startwatch", "Start / reset") +
        " " +
        B("stopwatch", "Stop");
      break;
    case "clip":
      title = "Clipboard demo";
      html =
        '<input id="clip" placeholder="Type a sample snippet">' +
        B("copy", "Add snippet") +
        G(clip.map(escapeText), "paste");
      break;
  }
  S.innerHTML =
    '<header class="row">' +
    B(a === "home" ? "x" : "home", a === "home" ? "◉" : "‹") +
    "<b>" +
    title +
    "</b>" +
    B("x", "×") +
    "</header>" +
    html;
  S.scrollTop = 0;
  S.getAnimations().forEach((x) => x.cancel());
  if (!flags[2])
    S.animate(
      [
        { opacity: 0.3, transform: "translateX(40px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 250 },
    );
  if (a === "8") {
    search("");
    $("#find").focus();
  }
}
function search(v) {
  let out = $("#results");
  let r = v.trim().toLowerCase(),
    match = r.match(/^([\d.]+)\s*([+*/-])\s*([\d.]+)$/),
    answer = "";
  if (match) {
    let x = +match[1],
      y = +match[3];
    answer = { "+": x + y, "-": x - y, "*": x * y, "/": x / y }[match[2]];
  }
  if (/^\d+(\.\d+)?\s*(km|usd)$/.test(r))
    answer = r.endsWith("km")
      ? (parseFloat(r) * 0.621371).toFixed(2) + " mi"
      : parseFloat(r) * 120 + " BDT";
  out.innerHTML =
    "<h2>" +
    answer +
    '</h2><div class="grid">' +
    apps
      .map((t, i) => (t.toLowerCase().includes(r) ? btn("a" + i, t) : ""))
      .join("") +
    ["Downloads", "Documents", "Pictures", "Display", "Power", "Sound"]
      .filter((t) => t.toLowerCase().includes(r))
      .map((t) => btn(t, t))
      .join("") +
    B("clip", "Clipboard") +
    B("web", "Google · Demo") +
    B("ai", "Assistant · Demo") +
    "</div>";
}
function eventDemo(n) {
  let txt = [
    "Battery 76% · Charging",
    "Bluetooth connected",
    "New mail · Project review",
    "Your mockup looks great!",
    "Team · Meeting at 5",
    "Orbit.zip · Downloading",
    "Preview snippets",
    "Mic in use · Demo",
    "Camera active · Demo",
    "Speakers " + volume + "%",
    "Display " + bright + "%",
    "Drive E: · Connected",
    "Dhaka · 26°C",
    "3 new messages",
    "Orbit preview · Up to date",
  ][n];
  historyList.unshift(events[n] + " · " + txt);
  historyList.length = Math.min(historyList.length, 6);
  clearTimeout(timerId);
  ev.hidden = false;
  ev.innerHTML =
    '<div class="row"><em>◉　' +
    events[n] +
    "</em>" +
    B("dismiss", "×") +
    "</div>" +
    txt +
    (n === 13
      ? historyList
          .slice(1, 4)
          .map((t) => '<div class="box">' + t + "</div>")
          .join("")
      : "") +
    (n === 6 ? B("clip", "Open") : "") +
    "<i><u></u></i>";
  ev.getAnimations().forEach((x) => x.cancel());
  if (!flags[2])
    ev.animate(
      [
        { opacity: 0.5, transform: "translateX(-50%) scale(.6,.4)" },
        { opacity: 1, transform: "translateX(-50%) scale(1)" },
      ],
      { duration: 400, easing: "cubic-bezier(.2,.9,.3,1.22)" },
    );
  ev.querySelector("u").animate(
    [
      { width: "0%" },
      {
        width:
          (n === 0 ? 76 : n === 9 ? volume : n === 10 ? bright : 100) + "%",
      },
    ],
    { duration: n === 5 ? 3200 : 700, fill: "forwards" },
  );
  if (n === 0)
    $("#veil").animate(
      [
        { boxShadow: "none" },
        { boxShadow: "inset 0 0 70px #63ffb5" },
        { boxShadow: "none" },
      ],
      1400,
    );
  timerId = setTimeout(() => (ev.hidden = true), 3650);
}
function playMotion(i) {
  animateMode = i;
  win("Browser");
  W.getAnimations().forEach((a) => a.cancel());
  let f = [
    "scale(.45)",
    "translateY(44vh) scale(.09,.03) skewX(23deg)",
    "rotateY(85deg) translateZ(130px)",
    "translateX(-65%) rotateY(56deg)",
    "scale(.5)",
    "translate(14%,24%) rotate(-22deg)",
    "translateX(-48%) scaleX(.46)",
    "rotateY(-98deg) translateZ(245px)",
    "translateZ(-720px) rotateX(34deg)",
  ][i];
  if (!flags[2])
    W.animate(
      [
        {
          transform: "translate(-50%,-50%) " + f,
          opacity: 0.18,
          filter: "blur(5px)",
        },
        { transform: "translate(-50%,-50%)", opacity: 1, filter: "none" },
      ],
      {
        duration: values[7] * 2.3,
        easing:
          i === 0
            ? "cubic-bezier(.2,1.45,.4,1)"
            : "cubic-bezier(.17,.86,.17,1)",
      },
    );
  toast(motions[i]);
}
function setTheme(n) {
  if (custom) {
    URL.revokeObjectURL(custom.src);
    custom.remove();
    custom = null;
  }
  theme = n;
  wall.style.transform = "";
  scene();
}
function sleep() {
  S.hidden = true;
  D.classList.add("sleep");
  $("#idle").hidden = false;
  $("#idle").innerHTML =
    '<div class="kicker">' +
    new Date().toLocaleDateString("en", { weekday: "long" }) +
    '</div><div class="digits">' +
    new Date().toTimeString().slice(0, 5) +
    "</div><p>Dhaka　⛅ 26°　 ·　 RAM 46%　 ·　 Battery 76%</p><p>Tap to return</p>";
  $("#keys").hidden = $("#visual").hidden = true;
}
function wake() {
  inactive = Date.now();
  D.classList.remove("sleep");
  $("#idle").hidden = true;
}
function player() {
  let v = $("#visual");
  v.hidden = false;
  v.innerHTML =
    '<div class="row"><div class="vinyl" style="width:43px;height:43px;animation-play-state:' +
    (playing ? "running" : "paused") +
    '"></div><b>' +
    tracks[song] +
    "</b>" +
    B("play", playing ? "Ⅱ" : "▷") +
    B("next", "▶") +
    B("hideplayer", "×") +
    '</div><div class="miniChart" id="spectrum"></div>';
  if (!flags[2]) v.animate([{ opacity: 0.2 }, { opacity: 1 }], 450);
}
function applyMode(n) {
  mode = n;
  chosen = [
    [0, 1, 2],
    [0, 5, 11],
    [0, 9, 13],
    [2, 16],
    [0, 7],
    [],
    [0, 14],
    [0, 6],
    [0, 15],
  ][n];
  positions = {};
  flags[2] = n === 7;
  D.classList.toggle("slow", flags[2]);
  flags[0] = n === 5 || n === 8;
  $("#icons").hidden = [4, 5, 8].includes(n);
  $("#visual").hidden = n !== 4;
  $("#keys").hidden = true;
  $("#veil").style.background = n === 6 ? "#190a2b66" : "";
  widgetsUI();
  dock();
  if (n === 4) {
    playing = true;
    player();
  }
  if (n === 1) win("Code");
  if (n === 3) toast("Gaming · 120 FPS demo");
  else toast(modes[n]);
}
function preview(a) {
  let n = Number(a.match(/\d+$/)?.[0] || 0);
  if (/^(home|[0-9]+|tasks|clip|watch)$/.test(a)) return showMenu(a);
  S.hidden = true;
  if (a.startsWith("event")) return eventDemo(n);
  if (a.startsWith("theme")) return setTheme(n);
  if (a.startsWith("mode")) return applyMode(n);
  if (a.startsWith("motion")) return playMotion(n);
  if (a.startsWith("widget")) {
    if (chosen.includes(n)) chosen = chosen.filter((v) => v !== n);
    else {
      chosen.push(n);
      positions[n] = [innerWidth * 0.25, innerHeight * 0.42];
    }
    widgetsUI();
    return;
  }
  if (a.startsWith("grow") || a.startsWith("shrink")) {
    scaleMap[n] = Math.min(
      1.45,
      Math.max(0.6, (scaleMap[n] || 1) + (a.startsWith("grow") ? 0.12 : -0.12)),
    );
    return widgetsUI();
  }
  if (a.startsWith("font")) {
    font = ["system-ui", "Georgia", "monospace", "Trebuchet MS"][n];
    applyStyle();
    return showMenu("9");
  }
  if (a.startsWith("control")) {
    toggles[n] = !toggles[n];
    if (n === 1) return eventDemo(1);
    if (n === 2) $("#veil").style.background = toggles[n] ? "#ff891523" : "";
    if (n === 3) return applyMode(toggles[n] ? 7 : 0);
    if (n === 4) {
      values[0] = toggles[n] ? 55 : 27;
      applyStyle();
      setTheme(toggles[n] ? 4 : 0);
    }
    if (n === 5) {
      D.animate([{ opacity: 0.15 }, { opacity: 1 }], 450);
      return toast("Screenshot animation only");
    }
    if (n === 6)
      return toast(
        toggles[n]
          ? "● Recording demo · Nothing captured"
          : "Recording demo ended",
      );
    if (n === 7 || n === 8) return action(n === 7 ? "a4" : "a1");
    if (n === 9 || n === 10) return sleep();
    if (n === 11) return preview("welcome");
    if (n === 12) return action("exit");
    if (n === 13) return action("hide");
    if (n === 14) return eventDemo(14);
    if (n === 15) {
      auto = !auto;
      dock();
      return;
    }
    return showMenu("0");
  }
  if (a.startsWith("done")) {
    tasks.splice(n, 1);
    return showMenu("tasks");
  }
  if (a.startsWith("paste")) {
    notes = clip[n];
    return win("Notepad");
  }
  switch (a) {
    case "dismiss":
      ev.hidden = true;
      break;
    case "idle":
      sleep();
      break;
    case "full":
      if (document.fullscreenElement) document.exitFullscreen();
      else D.requestFullscreen?.().catch(() => toast("Use landscape mode"));
      break;
    case "lang":
      lang = !lang;
      tools();
      widgetsUI();
      showMenu("home");
      break;
    case "resetpos":
      positions = {};
      scaleMap = {};
      chosen = [0, 1, 2];
      widgetsUI();
      break;
    case "edit":
      edit = !edit;
      widgetsUI();
      toast(edit ? "Drag · Resize with + and −" : "Layout ready");
      break;
    case "left":
      side = !side;
      dock();
      break;
    case "keys":
      $("#keys").hidden = !$("#keys").hidden;
      break;
    case "ripple":
      ripple = !ripple;
      showMenu("7");
      break;
    case "trail":
      trail = !trail;
      showMenu("7");
      break;
    case "rain":
      setTheme(3);
      eventDemo(12);
      break;
    case "watch":
      showMenu("watch");
      break;
    case "startwatch":
      watchStart = Date.now();
      showMenu("watch");
      break;
    case "stopwatch":
      let v = $("#watchtime").textContent;
      watchStart = 0;
      showMenu("watch");
      $("#watchtime").textContent = v;
      break;
    case "player":
      player();
      break;
    case "hideplayer":
      $("#visual").hidden = true;
      break;
    case "play":
    case "prev":
    case "next":
      let was = !$("#visual").hidden;
      if (a === "play") playing = !playing;
      else changeTrack(a === "prev" ? -1 : 1);
      accent = ["#94ffe3", "#ffadbc", "#c6aaff"][song];
      applyStyle();
      if (was) player();
      else showMenu("6");
      break;
    case "add":
      if ($("#task").value.trim()) tasks.push($("#task").value.trim());
      showMenu("tasks");
      break;
    case "copy":
      if ($("#clip").value) clip.push($("#clip").value);
      showMenu("clip");
      break;
    case "web":
    case "ai":
      toast("Offline demo · No requests sent");
      break;
    case "install":
    case "welcome":
      ev.hidden = false;
      clearTimeout(timerId);
      ev.innerHTML =
        "<center><h2>◉　MEK ORBIT</h2><p>" +
        (a === "install" ? "Installing · Simulation" : "Welcome, Emran") +
        "</p><i><u></u></i></center>";
      ev.querySelector("u").animate([{ width: "0%" }, { width: "100%" }], 1700);
      timerId = setTimeout(() => {
        ev.hidden = true;
        collapse();
        M.animate([{ opacity: 0 }, { opacity: 1 }], 500);
        toast("Ready to explore");
      }, 1800);
      break;
    case "save":
      let l = document.createElement("a");
      l.download = "Orbit-Theme.json";
      l.href =
        "data:application/json," +
        encodeURIComponent(
          JSON.stringify({ values, accent, theme, order, chosen }),
        );
      l.click();
      break;
    case "reset":
      location.reload();
      break;
    default:
      if (a.startsWith("rgb")) toast("Key · " + a.slice(3));
  }
}
$("#keys").innerHTML =
  ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"]
    .map((s) => [...s].map((k) => B("rgb" + k, k)).join(""))
    .join("<br>") +
  "<br>" +
  B("rgbCtrl", "Ctrl") +
  B("rgbAlt", "Alt") +
  B("rgbSpace", "⎵") +
  B("rgbLeft", "L") +
  B("rgbRight", "R") +
  B("keys", "×");
S.oninput = (e) => {
  let t = e.target,
    v = +t.value,
    k = t.dataset.range;
  if (t.id === "find") return search(t.value);
  if (t.id === "color") {
    accent = t.value;
    applyStyle();
  }
  if (k === "light") {
    bright = v;
    $("#veil").style.background = "rgba(0,0,0," + (100 - v) / 115 + ")";
  } else if (k === "vol") {
    volume = v;
    muted = false;
  } else if (k === "idle") idleAfter = v;
  else if (k !== undefined) {
    values[+k] = v;
    applyStyle();
  }
};
S.onchange = async (e) => {
  let f = e.target.files?.[0];
  if (!f) return;
  if (e.target.id === "upload") {
    if (!/^(video|image)\//.test(f.type)) return;
    setTheme(0);
    custom = document.createElement(
      f.type.startsWith("video") ? "video" : "img",
    );
    custom.id = "custom";
    custom.muted = true;
    custom.loop = true;
    custom.autoplay = true;
    custom.playsInline = true;
    custom.src = URL.createObjectURL(f);
    wall.after(custom);
    wall.hidden = true;
    S.hidden = true;
  } else
    try {
      let j = JSON.parse(await f.text()),
        ok = (a, l) =>
          Array.isArray(a) &&
          a.every((x) => Number.isInteger(x) && x >= 0 && x < l) &&
          new Set(a).size === a.length;
      if (
        !ok(j.order, 10) ||
        j.order.length !== 10 ||
        !ok(j.chosen, 18) ||
        !ok([j.theme], 11) ||
        !/^#[a-f0-9]{6}$/i.test(j.accent) ||
        !Array.isArray(j.values) ||
        j.values.length !== 8 ||
        !j.values.every(
          (x, i) => Number.isFinite(x) && x >= mins[i] && x <= maxes[i],
        )
      )
        throw 0;
      ({ order, chosen, values, accent } = j);
      setTheme(j.theme);
      applyStyle();
      dock();
      widgetsUI();
      S.hidden = true;
    } catch {
      toast("Invalid Orbit theme");
    }
};
let moveObj = null,
  suppress = 0;
function pulse(x, y) {
  let e = document.createElement("span");
  e.className = "ring";
  e.style.left = x - 13 + "px";
  e.style.top = y - 13 + "px";
  D.append(e);
  setTimeout(() => e.remove(), 620);
}
D.addEventListener(
  "pointerdown",
  (e) => {
    inactive = Date.now();
    if (ripple && !flags[2]) pulse(e.clientX, e.clientY);
    let o = e.target.closest("#icons button,#dock button,#widgets>div");
    if (!o || e.target.closest("#widgets button") || !S.hidden) return;
    moveObj = {
      o,
      x: e.clientX,
      y: e.clientY,
      l: o.offsetLeft,
      t: o.offsetTop,
      type: o.parentNode.id,
    };
    if (moveObj.type === "dock")
      moveObj.wait = setTimeout(() => {
        if (moveObj && !moveObj.moved)
          toast(
            o.title + " · " + (opened.includes(o.title) ? "Running" : "Launch"),
          );
      }, 520);
  },
  true,
);
D.addEventListener(
  "pointermove",
  (e) => {
    inactive = Date.now();
    if (trail && !flags[2] && Math.random() < 0.22) pulse(e.clientX, e.clientY);
    if (!moveObj) {
      if (e.pointerType === "mouse" && !flags[2] && theme !== 7)
        wall.style.transform =
          "translate(" +
          (e.clientX / innerWidth - 0.5) * 3 +
          "%," +
          (e.clientY / innerHeight - 0.5) * 3 +
          "%)";
      return;
    }
    let { o, x, y, l, t, type } = moveObj,
      dx = e.clientX - x,
      dy = e.clientY - y;
    if (Math.hypot(dx, dy) < 8) return;
    moveObj.moved = true;
    if (type === "widgets") {
      o.style.left = l + dx + "px";
      o.style.top = t + dy + "px";
    } else o.style.transform = "translate(" + dx + "px," + dy + "px)";
  },
  true,
);
D.addEventListener(
  "pointerup",
  (e) => {
    let m = moveObj;
    moveObj = null;
    if (!m) return;
    clearTimeout(m.wait);
    let { o, type } = m;
    if (!m.moved) return;
    suppress = performance.now() + 260;
    if (type === "widgets") {
      positions[+o.dataset.widget] = [o.offsetLeft, o.offsetTop];
      widgetsUI();
      return;
    }
    o.style.transform = "";
    let els = [...o.parentNode.querySelectorAll("button")],
      dist = (b) => {
        let r = b.getBoundingClientRect();
        return Math.hypot(
          r.left + r.width / 2 - e.clientX,
          r.top + r.height / 2 - e.clientY,
        );
      };
    let target = els
      .filter((b) => b !== o)
      .sort((a, b) => dist(a) - dist(b))[0];
    if (dist(target) > 95) return;
    if (type === "dock") {
      order.splice(els.indexOf(target), 0, order.splice(els.indexOf(o), 1)[0]);
      dock();
    } else target[els.indexOf(o) < els.indexOf(target) ? "after" : "before"](o);
  },
  true,
);
D.addEventListener(
  "pointercancel",
  () => {
    if (moveObj) {
      moveObj.o.style.transform = "";
      moveObj = null;
    }
  },
  true,
);
D.addEventListener(
  "click",
  (e) => {
    if (!$("#idle").hidden) {
      e.stopImmediatePropagation();
      return wake();
    }
    if (performance.now() < suppress) {
      e.stopImmediatePropagation();
      return;
    }
    let b = e.target.closest("button"),
      a = b?.dataset.a;
    if (a?.startsWith("!")) {
      e.stopImmediatePropagation();
      return preview(a.slice(1));
    }
    if (S.contains(e.target) && !b) {
      e.stopImmediatePropagation();
      return;
    }
    if (!S.hidden) {
      S.hidden = true;
      if (!S.contains(e.target) && !b) {
        e.stopImmediatePropagation();
        return;
      }
    }
    let w = e.target.closest("[data-widget]");
    if (w) {
      e.stopImmediatePropagation();
      let n = +w.dataset.widget;
      if (edit) return;
      let k = [
        "p0",
        "weather",
        "p0",
        "a15",
        "a15",
        "tray",
        "Power",
        "p1",
        "a3",
        "!tasks",
        "!event2",
        "Browser",
        "Browser",
        "p0",
        "!2",
        "p0",
        "p0",
        "a10",
      ][n];
      return k.startsWith("!") ? preview(k.slice(1)) : action(k);
    }
    if (b?.closest("#dock") && !flags[2]) {
      let tileCopy = b.querySelector(".tile").cloneNode(true),
        r = b.getBoundingClientRect();
      tileCopy.style.cssText +=
        ";position:absolute;left:" +
        r.left +
        "px;top:" +
        r.top +
        "px;z-index:8;pointer-events:none";
      D.append(tileCopy);
      tileCopy.animate(
        [
          { transform: "translateY(0)" },
          { transform: "translateY(-34px) scale(1.2)" },
          { opacity: 0 },
        ],
        440,
      );
      setTimeout(() => tileCopy.remove(), 450);
    }
    if (a === "monitor") setTimeout(() => setTheme(theme === 0 ? 4 : 0), 30);
    if (a === "min" && animateMode === 1 && !flags[2])
      W.animate(
        [
          { transform: "translate(-50%,-50%)" },
          { transform: "translate(-50%,40vh) scale(.07,.25) skewX(20deg)" },
        ],
        200,
      );
  },
  true,
);
addEventListener("keydown", (e) => {
  inactive = Date.now();
  wake();
  if (e.altKey && e.code === "Space") {
    e.preventDefault();
    showMenu("8");
  }
  if (e.key === "Escape") {
    S.hidden = true;
    ev.hidden = true;
  }
});
setInterval(() => {
  if (
    Date.now() - inactive > idleAfter * 1000 &&
    $("#idle").hidden &&
    page < 0 &&
    S.hidden &&
    W.hidden &&
    $("#keys").hidden &&
    !playing &&
    !D.querySelector("#standby:not([hidden])")
  )
    sleep();
  if ($("#watchtime") && watchStart)
    $("#watchtime").textContent = duration(
      Math.floor((Date.now() - watchStart) / 1000),
    );
  Q.querySelectorAll("[data-widget]").forEach(
    (e) =>
      (e.querySelector("section").innerHTML = widgetText(+e.dataset.widget)),
  );
  if ($("#lyrics"))
    $("#lyrics").textContent = [
      "Rain on the window",
      "Lights on the water",
      "One more quiet mile",
    ][Math.floor(elapsed / 5) % 3];
  if (!$("#idle").hidden)
    $("#idle .digits").textContent = new Date().toTimeString().slice(0, 5);
}, 1000);
setInterval(() => {
  if ($("#spectrum") && !$("#visual").hidden)
    $("#spectrum").innerHTML = Array.from(
      { length: 35 },
      () =>
        '<span style="height:' +
        (playing && !flags[2] ? Math.random() * 95 + 4 : 6) +
        '%"></span>',
    ).join("");
}, 280);
onresize = () => {
  scene();
  fit();
  W.style.left = "";
  W.style.top = "";
  widgetsUI();
};
tools();
applyStyle();
scene();
dock();
widgetsUI();
requestAnimationFrame(draw);
