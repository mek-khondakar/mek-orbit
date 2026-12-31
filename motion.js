S.addEventListener("input", (e) => e.stopPropagation());
const classicWin = win;
win = function (n) {
  W.classList.remove("snap");
  classicWin(n);
  if (!flags[2] && animateMode > 0 && !demoing) animateApp(animateMode);
};
let demoing = false;
function animateApp(i) {
  let v = [
    "",
    "translateY(48vh) scale(.1,.02) skewX(28deg)",
    "rotateY(74deg)",
    "translateX(40vw) rotateY(-48deg)",
    "scale(.64)",
    "rotate(-15deg) translateY(22%)",
    "translateX(-36%) scale(.74)",
    "rotateY(92deg) translateZ(200px)",
    "translateZ(-550px)",
  ][i];
  W.getAnimations().forEach((a) => a.cancel());
  W.animate(
    [
      { transform: "translate(-50%,-50%) " + v, opacity: 0.1 },
      { transform: "translate(-50%,-50%)", opacity: 1 },
    ],
    { duration: values[7] * 1.8, easing: "ease-out" },
  );
}
const oldMotion = playMotion;
playMotion = function (i) {
  demoing = true;
  oldMotion(i);
  demoing = false;
  if (i === 6) {
    W.classList.add("snap");
    W.style.left = "25%";
  }
};
const oldPreview = preview;
preview = function (a) {
  if (a === "control4") D.classList.toggle("day", !toggles[4]);
  if (a === "event5") {
    download = 1;
    flags[5] = true;
  }
  if (a === "control13") $("#widgets").hidden = true;
  if (a === "web") {
    S.hidden = true;
    return win("Browser");
  }
  if (a === "control1" && toggles[1]) {
    toggles[1] = false;
    return toast("Bluetooth disconnected · Demo");
  }
  if (a === "mode7" || a === "mode5" || a === "mode0") {
    W.hidden = true;
    collapse();
  }
  if (a === "mode3") {
    W.hidden = true;
  }
  if (a === "theme10") toast("Local time · " + new Date().toLocaleTimeString());
  return oldPreview(a);
};
const oldAction = action;
action = function (a) {
  if (a === "resume") Q.hidden = false;
  if (a === "max") W.classList.remove("snap");
  if (a === "hide") Q.hidden = true;
  return oldAction(a);
};
const origWidgetText = widgetText;
widgetText = function (n) {
  if (n === 2 && mode === 3)
    return "<small>120 FPS · GPU 62%</small>" + origWidgetText(2);
  return origWidgetText(n);
};
const origShow = showMenu;
showMenu = function (a) {
  origShow(a);
  if (a === "5")
    S.insertAdjacentHTML(
      "beforeend",
      B("welcome", "Welcome animation") + " " + B("event0", "Charging glow"),
    );
  if (a === "1")
    S.insertAdjacentHTML("beforeend", B("clip", "Clipboard history"));
  if (a === "home")
    S.insertAdjacentHTML(
      "beforeend",
      "<p>MEK Orbit · Aurora Edition<br><small>Offline simulation　/　No system access</small></p>",
    );
};
D.addEventListener("pointermove", (e) => {
  if (e.pointerType === "mouse" && !$("#idle").hidden) wake();
});
let oldSky = theme;
setInterval(() => {
  R.setProperty("--download", download + "%");
  if (playing && !flags[2] && theme !== 7)
    wall.style.scale = 1 + 0.012 * Math.sin(elapsed * 1.7);
  else wall.style.scale = 1;
  if ($("#lyrics") && playing) $("#lyrics").style.color = accent;
}, 200);
setInterval(() => {
  if (theme === 10) scene();
}, 60000);
D.insertAdjacentHTML(
  "beforeend",
  '<div id="guideBtn">✦ Explore থেকে সব ডেমো দেখো</div>',
);
function clearGuide() {
  $("#guideBtn")?.remove();
}
setTimeout(clearGuide, 5200);
D.addEventListener("pointerdown", clearGuide, { once: true });
