# MEK Orbit · Aurora Edition

[Explore the desktop](https://mek-khondakar.github.io/mek-orbit/) · [Developer portfolio](https://mek-khondakar.github.io/Emran-portfolio/)

![Aurora desktop with a floating dock and mountain wallpaper](screenshots/orbit-1.jpg)

MEK Orbit brings two desktop experiments together. The browser demo lets you explore the interaction design on a phone or computer. The Windows x64 beta combines the Aurora workspace with a WPF overlay and native controls.

## Try the web demo

- Tap the island above the clock for a focus timer, simulated performance graphs and a window carousel.
- Open **Explore** to switch wallpapers, edit widgets, preview notifications and try the animation lab.
- Drag the dock icons to reorder them. Try landscape mode on mobile.
- Export a theme from **Customize** before reloading. Notes and tasks stay in the current session.

| Dashboard | Explore |
| --- | --- |
| ![Dashboard](screenshots/orbit-2.jpg) | ![Explore menu](screenshots/orbit-3.jpg) |

Open index.html with its sibling files present. No package installation or backend is required. The interface uses HTML, CSS, Canvas and JavaScript. The clock uses local time. Hardware readings, weather, account activity, downloads, installation and device controls are simulated. The music visualizer is silent.

## Aurora for Windows 11 x64 · 1.0 beta

The [Windows app](windows/) opens a maximized WebView2 workspace. Select **Windows desktop** for the system-wide dock and island. **Windows panel** opens the native dashboard. The first dock icon or the tray menu reopens Aurora. Press **Ctrl + Alt + Space** to toggle the dashboard. Closing the workspace leaves Orbit in the tray. Choose **Exit** there to quit.

| Area | What runs |
| --- | --- |
| System | Windows CPU, memory, system drive, battery and network readings. Hardware temperatures are unavailable. |
| Desktop | Task switching, Explorer, Calculator, installed Steam games, Downloads and optional browser download alerts. |
| Media | Active Windows session title when available, media keys and volume controls. The separate Music Studio is a silent effects demo. |
| Appearance | Animated scenes, widgets, idle screen, notes, tasks and modes inside Aurora. Windows retains its own shell, taskbar, wallpaper and Alt+Tab. |
| Simulations | Notification previews, account examples, sample weather, keyboard display, setup and window animation lab. Quick controls use Windows settings for device changes. |

### Build and test

Use the Visual Studio Developer Command Prompt with .NET Framework 4.8 targeting pack, Python 3, and NSIS 3 in its standard folder. From the windows directory run **build.cmd**. This retrieves pinned Microsoft SDK archives and verifies their checksums. The output is MEK-Orbit-Aurora-1.0-beta-x64.exe. The app requires Microsoft Edge WebView2 Runtime. The beta is unsigned. Exit any previous copy before upgrading.

The [successful Windows test](https://github.com/mek-khondakar/mek-orbit/actions/runs/53009540103) covered the initial beta. The [Windows workflow](https://github.com/mek-khondakar/mek-orbit/actions/workflows/aurora.yml) builds on Windows Server 2022, installs in the runner account, opens WebView2, checks metrics and native panels, then uninstalls. It does not validate Windows 11 hardware or third-party account integrations.

Settings, layout, notes and tasks stay in the local user profile under %LOCALAPPDATA%/MEK Orbit. Notes are plain text. Local wallpaper media must be selected again after restart. Uninstallation preserves user settings and WebView2 data. The desktop shell is never replaced.

## Browser checks

Install Playwright and its Chromium browser in a development environment, then run node tests/smoke.cjs from this directory. After building, run node windows/test.cjs for the workspace test with simulated bridge data.

Created by MD Emran Khondakar.
