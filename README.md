# MEK Orbit · Aurora Edition

[Explore the desktop](https://mek-khondakar.github.io/mek-orbit/) · [Developer portfolio](https://mek-khondakar.github.io/Emran-portfolio/)

![Aurora desktop with a floating dock and mountain wallpaper](screenshots/orbit-1.jpg)

MEK Orbit brings two desktop experiments together. The browser demo lets you explore the interaction design on a phone or computer. The Windows folder contains the separate, earlier 0.9 WPF prototype.

## Try the web demo

- Tap the island above the clock for a focus timer, simulated performance graphs and a window carousel.
- Open **Explore** to switch wallpapers, edit widgets, preview notifications and try the animation lab.
- Drag the dock icons to reorder them. Try landscape mode on mobile.
- Export a theme from **Customize** before reloading. Notes and tasks stay in the current session.

| Dashboard | Explore |
| --- | --- |
| ![Dashboard](screenshots/orbit-2.jpg) | ![Explore menu](screenshots/orbit-3.jpg) |

Open index.html with its sibling files present. No package installation or backend is required. The interface uses HTML, CSS, Canvas and JavaScript. The clock uses local time. Hardware readings, weather, account activity, downloads, installation and device controls are simulated. The music visualizer is silent.

## Windows prototype

The [Windows source](windows/) uses C# and WPF. It includes a desktop overlay, dock, system metrics, focus timer, Windows media controls and a window selector. Aurora's web-only themes and simulations are separate.

To build on Windows, use a Visual Studio Developer Command Prompt with the .NET Framework 4.8 targeting pack, Windows SDK 10.0.19041.0 and NSIS 3. In the windows directory run build.cmd. Use Ctrl + Alt + Space to toggle the dashboard and the tray menu to exit. This preview has not been runtime-tested on Windows 11.

## Browser checks

Install Playwright and its Chromium browser in a development environment, then run node tests/smoke.cjs from this directory.

Created by MD Emran Khondakar.
