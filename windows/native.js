// Loaded only in Orbit's local WebView2 workspace.
const host = window.chrome.webview;
const post = (msg) => host.postMessage(msg);
const initialLayout = {
  theme,
  order,
  chosen,
  positions,
  scaleMap,
  values,
  accent,
  lang,
  notes,
  tasks,
  side,
  auto,
  idleAfter,
};
let liveStats = null,
  lastSave = "",
  restored = false;
const percent = (v) => (v < 0 ? "—" : Math.round(v) + "%");
const baseWidget = widgetText;
widgetText = function (id) {
  const data = liveStats;
  if (id === 0 || id === 3 || id === 4 || id === 8 || id === 9 || id === 15)
    return baseWidget(id);
  if ([2, 5, 6, 7, 17].includes(id) && !data) return "Connecting…";
  switch (id) {
    case 2:
      return (
        "<small>CPU　" +
        percent(data.cpu) +
        '</small><div class="miniChart">' +
        samples
          .slice(-24)
          .map(
            (v) =>
              '<span style="height:' +
              Math.min(100, Math.max(2, v)) +
              '%"></span>',
          )
          .join("") +
        "</div><small>RAM " +
        percent(data.ram) +
        " · SSD " +
        percent(data.disk) +
        "</small>"
      );
    case 5:
      return (
        "<small>Network · Mbps</small><p>↓ " +
        data.down.toFixed(1) +
        "　↑ " +
        data.up.toFixed(1) +
        "</p>"
      );
    case 6:
      return (
        "<small>Power</small><h2>" +
        percent(data.battery) +
        "</h2>" +
        escapeText(data.power)
      );
    case 7:
      return (
        "<small>Windows Media</small><p>" +
        escapeText(data.track || "Media controls") +
        "</p>"
      );
    case 10:
    case 11:
    case 12:
      return "<small>Open in browser</small><h3>" + widgets[id] + "</h3>";
    case 17:
      return "<small>System drive</small><h2>" + percent(data.disk) + "</h2>";
    case 16:
      return "Temperature<br><small>Sensor unavailable</small>";
    default:
      return "<small>Example · </small>" + baseWidget(id);
  }
};
function updateLive() {
  const d = liveStats;
  if (!d) return;
  if (page === 0) {
    document.querySelectorAll("#content .stats .box").forEach((el, i) => {
      const v = [d.cpu, d.ram, d.disk][i];
      el.querySelector("b").textContent = percent(v);
      el.querySelector("u").style.width = Math.max(0, v) + "%";
    });
    const info = C.querySelector(":scope > small");
    if (info) info.textContent = d.detail;
    graph();
  }
  if (page === 1 && C.querySelector("em"))
    C.querySelector("em").textContent = d.track || "Media controls";
}
let updateInfo = null;
function displayUpdate() {
  const info = document.querySelector("#buildInfo");
  if (info)
    info.textContent = updateInfo
      ? "Aurora " + updateInfo.version + " · " + updateInfo.status
      : "Aurora for Windows";
  if (updateInfo?.status.startsWith("Update available"))
    toast(updateInfo.status + " · Open Settings");
}
const originalPanel = render;
render = function () {
  originalPanel();
  if (page === 5) {
    const box = document.createElement("div");
    box.className = "row box";
    box.innerHTML =
      '<small id="buildInfo"></small><button class="on" data-native="update">Check for updates</button>';
    C.querySelector("h3").textContent = "Workspace settings";
    C.lastElementChild.textContent =
      "Daily update checks can be switched off in Dock settings.";
    C.prepend(box);
    displayUpdate();
  }
  if (page === 1) {
    const input = C.querySelector("input");
    if (input) input.parentElement.remove();
    const bar = C.querySelector("i");
    if (bar) bar.remove();
    const statusLine = C.querySelector("#elapsed");
    if (statusLine) {
      statusLine.remove();
      for (const n of [...C.childNodes]) if (n.nodeType === 3) n.remove();
    }
    const play = C.querySelector("[data-a=play]");
    if (play) play.textContent = "Play / Pause";
  }
  if (page === 2 || page === 3 || page === 4)
    C.insertAdjacentHTML(
      "afterbegin",
      "<small>Workspace examples · Use Windows panel for running apps and installed games.</small>",
    );
  updateLive();
  fit();
};
const nativeActions = {
  a1: "explorer",
  a2: "browser",
  a4: "calculator",
  a5: "games",
  a6: "downloads",
  a8: "switch",
  a10: "pc",
  p2: "switch",
  p3: "games",
  p4: "files",
  "Task Manager": "tasks",
  Power: "power",
  Display: "display",
  Sound: "sound",
  Discord: "discord",
  Microphone: "mic",
  Downloads: "downloads",
  Pictures: "pictures",
  Documents: "documents",
  weather: "weather",
  prev: "prev",
  next: "next",
  play: "play",
  mute: "mute",
  "vol-": "vol-",
  "vol+": "vol+",
};
const fallbackAction = action;
action = function (a) {
  if (nativeActions[a]) return post(nativeActions[a]);
  if (a === "exit") return post("exit");
  return fallbackAction(a);
};
const nativeQuick = [
  "wifi",
  "bluetooth",
  "night",
  "power",
  null,
  "capture",
  "record",
  "calculator",
  "explorer",
];
const fallbackPreview = preview;
preview = function (a) {
  if (/^control\d+$/.test(a)) {
    const i = +a.slice(7);
    if (nativeQuick[i]) return post(nativeQuick[i]);
    if ([9, 10, 11, 12].includes(i)) return post("power");
    if (i === 13) return post("desktop");
    if (i === 14) {
      saveLayout();
      return post("update");
    }
  }
  if (a === "reset") {
    post("layout:{}");
    return post("reset");
  }
  return fallbackPreview(a);
};
const nativeMenu = showMenu;
showMenu = function (a) {
  nativeMenu(a);
  const replacements = {
    "!control0": "Wi-Fi settings",
    "!control1": "Bluetooth settings",
    "!control2": "Night light settings",
    "!control3": "Power settings",
    "!control6": "Capture settings",
    "!control14": "Check for updates",
    "!control13": "Windows desktop",
  };
  for (const k of Object.keys(replacements)) {
    let b = S.querySelector('[data-a="' + k + '"]');
    if (b) b.textContent = replacements[k];
  }
  S.querySelectorAll(
    '[data-a="!control9"],[data-a="!control10"],[data-a="!control11"],[data-a="!control12"]',
  ).forEach((b) => b.remove());
  if (a === "0") {
    const info = S.querySelector("small");
    if (info)
      info.textContent =
        "Windows controls open system settings. Brightness dims this workspace only.";
    const v = S.querySelector("[data-range=vol]");
    if (v) v.parentElement.remove();
    S.insertAdjacentHTML("beforeend", btn("Sound", "Windows sound"));
  }
  if (a === "home")
    S.insertAdjacentHTML(
      "afterbegin",
      '<div class="box">Aurora • Windows x64<br><small>Island demos, Music studio, mock windows and setup previews are simulations.</small></div>',
    );
};
const strip = document.createElement("div");
strip.id = "nativeStrip";
strip.innerHTML = [
  ["desktop", "Windows desktop"],
  ["dashboard", "Windows panel"],
  ["settings", "Dock settings"],
  ["sound", "Sound"],
  ["exit", "Exit Orbit"],
]
  .map(([k, v]) => '<button data-native="' + k + '">' + v + "</button>")
  .join("");
D.append(strip);
document.addEventListener(
  "click",
  (e) => {
    const b = e.target.closest("[data-native]");
    if (b) {
      e.stopImmediatePropagation();
      if (b.dataset.native === "update") saveLayout();
      post(b.dataset.native);
      return;
    }
    if (edit) return;
    let w = e.target.closest("[data-widget]");
    if (!w) return;
    const msg = {
      1: "weather",
      5: "wifi",
      6: "power",
      10: "gmail",
      11: "github",
      12: "codeforces",
      17: "pc",
    }[w.dataset.widget];
    if (msg) {
      e.stopImmediatePropagation();
      post(msg);
    }
  },
  true,
);
function saveLayout() {
  if (!restored) return;
  const raw = JSON.stringify({
    theme,
    order,
    chosen,
    positions,
    scaleMap,
    values,
    accent,
    lang,
    notes,
    tasks,
    side,
    auto,
    idleAfter,
  });
  if (raw !== lastSave && raw.length < 200000) {
    lastSave = raw;
    post("layout:" + raw);
  }
}
host.addEventListener("message", (e) => {
  const data = e.data;
  if (data.type === "update") {
    updateInfo = data;
    window.updateReady = true;
    displayUpdate();
  }
  if (data.type === "restore") {
    try {
      const v = JSON.parse(data.value || "{}");
      const valid = (x, k) =>
        Array.isArray(x) &&
        x.every((n) => Number.isInteger(n) && n >= 0 && n < k) &&
        new Set(x).size === x.length;
      if (
        valid(v.order, 10) &&
        v.order.length === 10 &&
        valid(v.chosen, 18) &&
        valid([v.theme], 11) &&
        /^#[0-9a-f]{6}$/i.test(v.accent) &&
        Array.isArray(v.values) &&
        v.values.length === 8 &&
        v.values.every(
          (x, i) => Number.isFinite(x) && x >= mins[i] && x <= maxes[i],
        )
      ) {
        ({ order, chosen, values, accent } = v);
        lang = !!v.lang;
        auto = !!v.auto;
        side = !!v.side;
        if (Number.isFinite(v.idleAfter)) idleAfter = Math.max(10, v.idleAfter);
        if (typeof v.notes === "string") notes = v.notes;
        if (Array.isArray(v.tasks))
          tasks = v.tasks.filter((t) => typeof t === "string");
        for (let i = 0; i < 18; i++) {
          if (
            Array.isArray(v.positions?.[i]) &&
            v.positions[i].length === 2 &&
            v.positions[i].every(Number.isFinite)
          )
            positions[i] = v.positions[i];
          if (Number.isFinite(v.scaleMap?.[i]))
            scaleMap[i] = Math.min(1.45, Math.max(0.6, v.scaleMap[i]));
        }
        setTheme(v.theme);
        applyStyle();
        tools();
        widgetsUI();
        dock();
      }
    } catch {
      toast("Using default layout");
    }
    restored = true;
  }
  if (data.type === "stats") {
    liveStats = data;
    window.hasMetrics = true;
    samples.push(Math.max(0, data.cpu));
    samples.shift();
    updateLive();
    if (data.changed)
      toast("Power · " + data.power + " " + percent(data.battery));
  }
});
setInterval(saveLayout, 1500);
document.addEventListener("visibilitychange", saveLayout);
window.orbitReady = true;
post("ready");
const oldNativeMenu = showMenu;
showMenu = function (i) {
  oldNativeMenu(i);
  if (i === "2")
    S.insertAdjacentHTML(
      "beforeend",
      '<p>Animated themes run inside Aurora. To change the Windows background separately:</p><button data-native="wallpaper">Windows background settings ↗</button>',
    );
  if (i === "home")
    S.insertAdjacentHTML(
      "beforeend",
      '<button data-native="desktop">Return to Windows</button> <button data-native="exit">Exit Orbit</button>',
    );
};
