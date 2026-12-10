# 👑 Antigravity Custom Theme Engine v3.7 — Kimetsu no Yaiba 3D VFX & Native Plugin Edition

[![Version](https://img.shields.io/badge/version-3.7.1-f59e0b.svg)](#)
[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D22.0.0-10b981.svg)](#)
[![Dependencies](https://img.shields.io/badge/dependencies-0%20(Zero%20NPM)-38bdf8.svg)](SECURITY.md)
[![Plugin](https://img.shields.io/badge/Antigravity%202.39%2B-Native%20Plugin%20%2B%20MCP-ec4899.svg)](plugin.json)
[![Security](https://img.shields.io/badge/security-Enterprise%20Hardened-a855f7.svg)](SECURITY.md)
[![License: MIT](https://img.shields.io/badge/code%20license-MIT-fef08a.svg)](LICENSE)

Hệ thống tùy biến giao diện **Live Wallpaper WebP 60/120fps**, **60 Thức Hơi Thở 3D Micro-WebGL2**, **Động cơ Đo Ngữ Cảnh SQLite 512K + Hạn Mức `agy usage`**, **Quân Đoàn Cửu Trụ (Subagent • Swarm • Workflow)**, **Đa Ngôn Ngữ (`VI` / `EN` / `日本語`)**, **Hồ Sơ Theo Dự Án** và **Zero-Dep MCP Controller** chuẩn **Antigravity 2.39+ Native Plugin**.

---

## 🌏 English Executive Summary (v3.7.1 Highlights)

**Antigravity Custom Theme Engine v3.7.1** transforms Google Antigravity IDE 2.39+ into a **60/120fps** glassmorphic cockpit with zero NPM dependencies:

- **Antigravity 2.39+ Dynamic SQLite Context & Quota Engine**: Reads active conversation `contextLimit` (`512K` / `256K`) directly via built-in `node:sqlite`, breaks context down into **4 buckets** (`Messages` / `Replies` / `Tools` / `System`), tracks `/compact` token savings, and surfaces live `agy usage` (`5h` / `weekly`) quota warnings.
- **Native Antigravity Plugin, 5 Non-Blocking Hooks & Zero-Dep Stdio MCP Server (`plugin.json`, `mcp_config.json`, `hooks.json`)**: Switch themes, personas, Deep Focus mode, or forge OKLCH themes from local images directly via natural-language chat commands or the Side-Pane **Theme Studio MCP App** (with 1-Click **CDP Onboarding Doctor**). Uses 5 safe non-gating hooks (`SessionStart`, `PreInvocation`, `PostToolUse`, `PostInvocation`, `Stop`) — never intercepting `PreToolUse`.
- **Interactive Chibi Live2D + Pose / Pout / Sleep Scheduler & `custom-quotes.json`**: Real-time eye tracking, contextual idle poses, tool-burst reactions, and user-customizable quote banks.
- **Multilingual 5-Tab WAI-ARIA Studio (`< 8 KB` `agy_i18n.js`)**: Instant live switching between **Vietnamese (`VI`)**, **English (`EN`)**, and **Japanese (`日本語`)**, plus automatic **Workspace-Aware Theme Profiles** applied at `SessionStart`.
- **16 Built-in Themes & 18 Multiverse Personas**: Full *Kimetsu no Yaiba* roster (Ubuyashiki Royal Estate, all 9 Hashira, 4 main slayers) + 2 minimalist classics + **Clean Edition Exporter (`npm run export:clean`)** for 100% pure-MIT enterprise builds.
- **Sukitōru Sekai (Zero Live Blur), 60 Breathing Forms 3D VFX & Bio-Acoustic WebAudio**: Pre-baked offscreen glass, `0% GPU` background window throttling, Crimson Red Blade (`赫刀`), 0 KB Japanese Koto/Furin completion chimes, and Circadian Retinal Guard.
- **1-Click Privacy Shield (`Alt+Shift+P`) & 15s Auto-Showcase Director (`Alt+Shift+C`)**: Non-destructive redaction of workspace names, file trees, and chat history for safe screen recording.
- **Enterprise Defense-in-Depth & Automated Antigravity Feature Radar**: Zero `node_modules`, `127.0.0.1` Host Pinning, **256-bit Ephemeral Closure Token** (`X-Agy-Token`), SHA-256 payload hot-reload dedup, optional disableable release check (`AGY_DISABLE_UPDATE_CHECK=1`), and weekly CI-only upstream Antigravity API radar (`.github/workflows/agy-radar.yml`). See [`SECURITY.md`](SECURITY.md).

---

## 🔥 8 Trụ Cột Công Nghệ Nổi Bật

### 1. 📊 Động Cơ Ngữ Cảnh SQLite 512K & Hạn Mức `agy usage` (Tối Ưu Antigravity 2.39+)
- Tự đọc giới hạn ngữ cảnh thật (`512K` cho dòng Gemini 4 / `256K` cho dòng Claude) từ CSDL cục bộ của Antigravity bằng `node:sqlite` tích hợp sẵn.
- Phân rã ngữ cảnh thành **4 nhóm trực quan (`Tin` / `AI` / `Tool` / `HT`)**, đếm số lần & tổng token tiết kiệm sau mỗi lần `/compact`, kèm nút thu gọn ngữ cảnh 1 chạm và đồng hồ hạn mức `5h` / `tuần` từ `agy usage`.

### 2. 🏯 16 Chủ Đề 4K UHD & 18 Bản Ngã Đa Vũ Trụ
- **Bản ngã Người dùng (User Persona)**: Gia huy góc trái khung soạn thảo đại diện cho **Kiếm Sĩ Đầu Tiên — Yoriichi Tsugikuni** (hoặc 17 Bản Ngã khác), khai mở **Nhật Chi Hô Hấp** với 1 chạm và hiển thị tức thì câu lệnh vừa gửi (`Instant Command Echo`).
- **16 Chủ đề tích hợp sẵn** chuyển đổi trong **0.02 giây** nhờ **Hybrid Asset Server**:
  - **Chủ đề Hoàng Gia**: **👑 Gia Đình Chúa Công (Ubuyashiki)** *(Đêm trăng dinh thự tử đằng sơn mài thếp vàng)*.
  - **Trọn bộ Cửu Trụ (9/9 Hashira)**: 🦋 **Shinobu** • 🌊 **Giyu** • 🔥 **Rengoku** • 💎 **Tengen** • 🌫️ **Muichiro** • 🌸 **Mitsuri** • 🐍 **Obanai** • 🌪️ **Sanemi** • 📿 **Gyomei**.
  - **Bộ Tứ Nhân vật chính**: ☀️ **Tanjiro** • 🎋 **Nezuko** • ⚡ **Zenitsu** • 🐗 **Inosuke**.
  - **Cổ điển & Tối giản**: 🌌 **WLOP Cosmic** • 🖤 **Midnight Obsidian** *(100% Pure CSS)*.

### 3. ⚔️ Quân Đoàn Cửu Trụ (`Live Hashira Swarm Squad`) — Độ Trễ `< 30ms`
- Kết nối qua luồng **Server-Sent Events (`/__events`)** dùng **Incremental Byte-Tailer** đọc phần đuôi `transcript.jsonl` mà không tải lại toàn bộ lịch sử.
- Mỗi khi Agent chính triệu hồi Subagent (`research`, `browser`, `image-generator`, `self`...) hoặc `/swarm`, các Đại Trụ tương ứng đáp xuống mép trên khung chat hiển thị nhiệm vụ (`Role`) và công cụ (`toolSummary`), đóng ấn vàng **「完」 HOÀN TẤT** khi xong việc.

### 4. 👁️ Thế Giới Trong Suốt (`Sukitōru Sekai`) & Điều Phối GPU Đa Cửa Sổ
- **Zero Live Blur (60/120fps)**: Loại bỏ hoàn toàn `backdrop-filter: blur()` gây tụt FPS trên Electron; thay bằng lớp kính mờ chữ L nướng sẵn trên Offscreen Canvas (`syncPrebakedGlass`).
- **Split-Browser Cutout & Multi-Window GPU Arbiter**: Cắt lỗ đa giác `clip-path: polygon(evenodd, ...)` trong vắt cho trình duyệt nhúng và đưa cửa sổ nằm nền về **`0% GPU / 0% CPU`**.

### 5. 🗡️ Rèn Hách Đao (`赫刀`), Chibi Live2D & 60 Tuyệt Kỹ 3D WebGL2
- **60 Tuyệt Kỹ Hơi Thở Toàn Màn Hình** (`15 nhân vật × 4 thức`) kèm Hit-Stop điện ảnh và mộc triện đỏ son **「滅」 ÁC QUỶ DIỆT SÁT** khi sửa xong lỗi / vượt bài kiểm thử.
- **Chibi Live2D Tương Tác + Bộ Điều Phối Trạng Thái (`Pose / Pout / Sleep`)**: Mắt dõi theo con trỏ, phản ứng theo nhịp hoạt động thật từ 5 lifecycle hooks, hỗ trợ ngân hàng lời thoại riêng tại `~/.gemini/antigravity/custom-quotes.json`.

### 6. 🎐 Âm Cảnh Sinh Học `0 KB` & Nhịp Sinh Học Ngày–Đêm (`engine/kny_bio_audio.js`)
- **100% Web Audio API Tổng Hợp Toán Học (`0 KB` tệp âm thanh ngoài)**: Chuông Koto & Furin Điệp Phủ báo hoàn tất tác vụ dài (`>= 12s`), tiếng tra kiếm *"Kachin!"*, âm cảnh thiền sóng Alpha (`0.12Hz`) và bộ lọc bảo vệ võng mạc ban đêm (`Bio-Circadian Guard`) chỉ phủ lên nền, giữ chuẩn 100% màu cú pháp code.

### 7. 🎬 Khiên Che Mật 1 Chạm & Đạo Diễn Trailer (`engine/kny_cinema_director.js`)
- **🛡️ Khiên Che Mật (`Alt+Shift+P` / macOS `Option ⌥+Shift+P`)**: Làm mờ tức thời cây thư mục, đường dẫn, lịch sử hội thoại sidebar, `localhost`/port (kèm chế độ **Strict Redact** che cả nội dung chat/code) khi quay màn hình hay livestream.
- **▶️ Tự Diễn Trailer 15 Giây (`Alt+Shift+C` / macOS `Option ⌥+Shift+C`)**: Tự bật Khiên Che Mật, trình diễn các cảnh quan 4K, Đội Hình Đại Trụ, Hách Đao và khôi phục nguyên trạng chủ đề ban đầu.

### 8. ⚒️ Lò Rèn Đa Vũ Trụ `AI Theme Forge` (`OKLCH` & `.agytheme`)
- Phân tích ảnh nền cục bộ theo không gian màu **`OKLCH 64×64`**, giải độ tương phản chữ **`WCAG AA`**, ghép đôi **18 Master Personas** và xuất/nhập gói **`.agytheme` (`agytheme/2.0`)** qua kiểm duyệt bảo mật SVG/CSS.

---

## 🛡️ Bảo Mật Cấp Doanh Nghiệp (Enterprise Defense-in-Depth)

Chi tiết đầy đủ tại [`SECURITY.md`](SECURITY.md):

1. **Zero NPM Dependencies & Chính Sách Mạng Minh Bạch**: Không có `node_modules` (`dependencies: {}`). Payload trong IDE ngoại tuyến 100%; daemon chỉ có 1 truy vấn kiểm tra bản phát hành GitHub chỉ-đọc tùy chọn (24h/lần, tắt hẳn bằng `"checkUpdates": false` hoặc `AGY_DISABLE_UPDATE_CHECK=1`).
2. **Loopback, Host Pinning & 256-Bit Ephemeral Token**: Chỉ lắng nghe trên `127.0.0.1`, kiểm tra cứng header `Host`, khóa ngẫu nhiên `crypto.randomBytes(32)` giấu trong closure cô lập (`__AGY_SEC__`) xác thực qua `X-Agy-Token`, giới hạn body HTTP (`413` + ngắt luồng ngay).
3. **Strict CDP Target Verification & 5 Non-Blocking Hooks**: Chỉ tiêm vào cửa sổ Workbench/Launchpad chính chủ của Antigravity; **không** đăng ký `PreToolUse` để không bao giờ can thiệp hộp thoại phê duyệt công cụ của người dùng.
4. **Chống XSS, Prototype Pollution & Che Dấu PII**: Làm sạch toàn bộ dữ liệu telemetry/`.agytheme` (`stripProtoKeys`, `sanitizeCssUrl`, `sanitizeSvgMarkup`, kết xuất `.textContent`), ẩn `$HOME` và UUID trong `daemon.log` (`0600` trên POSIX).
5. **Antigravity Feature Radar Tự Động (CI-Only)**: Workflow hàng tuần `.github/workflows/agy-radar.yml` chạy hoàn toàn trên GitHub Actions (0 lưu lượng mạng trên máy người dùng) để theo dõi bản phát hành và tài liệu chính thức của Google Antigravity.

---

## 🚀 Hướng Dẫn Cài Đặt Đa Nền Tảng (Windows • macOS • Linux)

> **Yêu cầu hệ thống:** **Git** và **Node.js `>= 22.0.0`** (kiểm tra bằng `node -v`).

### 🪟 Windows (PowerShell)

```powershell
git clone https://github.com/thienkd/antigravity-shinobu-theme.git "$HOME\.gemini\config\plugins\antigravity-shinobu-theme"
powershell -ExecutionPolicy Bypass -File "$HOME\.gemini\config\plugins\antigravity-shinobu-theme\scripts\install-win.ps1"
```

**Lưu ý lần đầu cài đặt trên Windows:**
1. Nhấp chuột phải vào biểu tượng **Antigravity** dưới khay hệ thống (**System Tray**) → chọn **`Quit`** để thoát hẳn tiến trình nền.
2. Mở lại **Antigravity** từ **Start Menu** hoặc **Desktop** *(nếu bạn ghim ứng dụng trên Taskbar, hãy bỏ ghim biểu tượng cũ rồi ghim lại từ Start Menu để nhận cờ `--remote-debugging-port=0`)*.
3. Nhấn nút **`✨ Custom theme`** ở thanh Sidebar hoặc mở mục **Plugins → Theme Studio** để khám phá kho chủ đề, Lò Rèn `.agytheme`, Chuông gió Điệp Phủ `🎐` và Đạo diễn `🎬 Showcase`!

### 🍎 macOS (`LaunchAgent` tự khởi động ngầm)

```bash
git clone https://github.com/thienkd/antigravity-shinobu-theme.git "$HOME/.gemini/config/plugins/antigravity-shinobu-theme"
bash "$HOME/.gemini/config/plugins/antigravity-shinobu-theme/scripts/install-unix.sh"
```

- Trình cài đặt tự biên dịch payload bằng Node.js, đăng ký dịch vụ `~/Library/LaunchAgents/io.antigravity.custom-theme.plist` (`chmod 644`) và đặt quyền riêng tư `0600` cho `daemon.log`.
- **Lưu ý quan trọng:** Nhấn **`Cmd + Q`** (hoặc chạy `osascript -e 'quit app "Antigravity"'`) để thoát hẳn Antigravity trước, sau đó mở lại kèm cổng CDP cục bộ:
  ```bash
  osascript -e 'quit app "Antigravity"'
  open -a Antigravity --args --remote-debugging-port=0
  ```

### 🐧 Linux (`systemd --user` service & XDG Desktop tự động)

```bash
git clone https://github.com/thienkd/antigravity-shinobu-theme.git "$HOME/.gemini/config/plugins/antigravity-shinobu-theme"
bash "$HOME/.gemini/config/plugins/antigravity-shinobu-theme/scripts/install-unix.sh"
```

- Trình cài đặt tự kích hoạt dịch vụ `~/.config/systemd/user/antigravity-custom-theme.service` (tự fallback sang `nohup` trên WSL2/Alpine không có systemd).
- **Không cần `sudo`:** `install-unix.sh` tự động cấu hình `--remote-debugging-port=0` vào `~/.local/share/applications/antigravity*.desktop` (hỗ trợ `.deb`/`.rpm`, Snap và Flatpak).

---

## 🛠️ Lệnh Quản Trị, Biên Dịch & Gỡ Cài Đặt Sạch (`NPM Scripts`)

Chạy trực tiếp tại thư mục plugin `~/.gemini/config/plugins/antigravity-shinobu-theme`:

| Lệnh | Chức năng chi tiết |
| :--- | :--- |
| `npm run build` | Biên dịch 13 module trong `engine/` + `themes/themes.json` thành `dist/theme_payload.js` (chế độ Hybrid kèm mã băm `SHA-256` tái lập & kiểm duyệt an toàn SVG). |
| `npm test` | Chạy trọn bộ 13 bộ kiểm thử tuần tự (tĩnh, bảo mật, daemon, forge, 3D VFX, persona, MCP, live CDP E2E & nút giao diện). |
| `npm run verify` | Kiểm định trực tiếp qua CDP trên phiên Antigravity đang mở (`themeActive`, `Zero Live Blur`, `contextLimit`, độ tương phản khung chat & trạng thái module). |
| `npm start` | Chạy trực tiếp `daemon/theme_daemon.js` ở chế độ foreground để theo dõi hoặc phát triển. |
| `npm run mcp` | Chạy trực tiếp Zero-Dep Stdio MCP Server (`daemon/mcp_theme_server.js`). |
| `npm run export:clean` | Xuất bản **Clean Edition** thuần MIT (0 fan-art bên thứ ba) cho môi trường doanh nghiệp. |
| `npm run uninstall` | Dừng daemon đã xác thực, gỡ đăng ký tự khởi động trên OS và khôi phục giao diện mặc định (giữ lại cấu hình cá nhân). |
| `npm run uninstall:purge` | Gỡ cài đặt triệt để **100%**: xóa toàn bộ dịch vụ nền, `dist/`, `theme_config.json` và bản sao lưu cấu hình trong `~/.gemini/antigravity/`. |

### 🔄 Cập Nhật Lên Phiên Bản Mới

```bash
cd "$HOME/.gemini/config/plugins/antigravity-shinobu-theme"
git pull
npm run build
```
*(Daemon đang chạy tự so khớp mã băm `SHA-256` của `dist/theme_payload.js` qua `fs.watch` và nạp nóng ngay lập tức khi nội dung thay đổi — bỏ qua mọi sự kiện ghi trùng lặp trên Windows).*

---

## ⌨️ Phím Tắt Nhanh Trên Giao Diện

| Tổ hợp phím / Thao tác | Tác dụng |
| :--- | :--- |
| **`Alt + Shift + P`** *(macOS: **`Option ⌥ + Shift + P`**)* | Bật / Tắt tức thời **🛡️ Khiên Che Mật Dự Án** trước khi quay hoặc chia sẻ màn hình. |
| **`Alt + Shift + C`** *(macOS: **`Option ⌥ + Shift + C`**)* | Chạy / Dừng **🎬 Kịch Bản Tự Diễn Trailer 15 Giây** (tự khôi phục chủ đề ban đầu khi kết thúc). |
| **`Esc`** | Đóng nhanh bảng điều khiển nổi, ẩn thanh Echo tin nhắn hoặc dừng ngay Trailer đang diễn. |
| **Nhấn Gia huy / Avatar Yoriichi** | Khai mở **Nhật Chi Hô Hấp — Vũ Điệu Hỏa Thần** của Kiếm Sĩ Đầu Tiên Yoriichi. |
| **Nhấn Chibi góc phải khung chat** | Nhân vật Chibi Đại Trụ nhảy ra giữa màn hình tung liên hoàn **4 Thức Hơi Thở** đặc trưng. |

---

## ⚖️ Giấy phép, Ghi công & Tuyên bố Miễn trừ Bản quyền (License, Attribution & IP Disclaimer)

Vui lòng xem toàn văn pháp lý tại [`LICENSE`](LICENSE) và [`NOTICE`](NOTICE):

1. **Giấy phép Phần mềm & Ghi công Kiến trúc Gốc (MIT Software License & Attribution)**:
   - Toàn bộ mã nguồn phần mềm (`engine/`, `daemon/`, `scripts/`, shaders & tài liệu) được cấp phép theo **Giấy phép MIT** ([`LICENSE`](LICENSE)).
   - Dự án trân trọng ghi công kiến trúc nền tảng Glassmorphic & CDP Injection khởi nguyên từ công trình mã nguồn mở **[antigravity-custom-theme-skill](https://github.com/giakiet22102006/antigravity-custom-theme-skill)** của tác giả **Gia Kiet** (MIT License).
   - Hệ thống Thế Hệ 2.0–3.7 (Live VFX 60/120fps, Động cơ SQLite 512K & Quota, Quân Đoàn Cửu Trụ SSE Byte-Tailer, Rèn Hách Đao, Âm Cảnh Sinh Học `0 KB` WebAudio, Khiên Che Mật Cinema Director, Lò Rèn `AI Theme Forge` `.agytheme` & Zero-Dep MCP Controller) được phát triển và bảo mật bởi **thienkd** cùng các cộng sự đóng góp.
2. **Tuyên bố Không Liên Kết (Non-Affiliation Disclaimer)**:
   - **Antigravity** là sản phẩm và nhãn hiệu của **Google LLC**. Dự án này là tiện ích tùy biến độc lập do cộng đồng phát triển, **không** liên kết, không được tài trợ hay chứng nhận chính thức bởi Google LLC.
3. **Bản quyền Tác phẩm Nghệ thuật & Phạm vi Fan-Art Phi Thương Mại (Artwork & Fan-Art Scope)**:
   - **Kimetsu no Yaiba (Thanh Gươm Diệt Quỷ / Demon Slayer)**, tên nhân vật, hệ thống Hơi Thở và các biểu trưng liên quan thuộc bản quyền và nhãn hiệu của **Koyoharu Gotouge / SHUEISHA, Aniplex và ufotable**.
   - Tranh nền kỹ thuật số vũ trụ mẫu (`wlop_cosmic_2k.webp`) thuộc tác quyền của họa sĩ **WLOP (Wang Ling)**.
   - Toàn bộ hình minh họa nhân vật và fan-art trong `themes/assets/` chỉ được đính kèm phục vụ mục đích **tùy biến màn hình cá nhân phi thương mại và trình diễn kỹ thuật giáo dục (Personal & Non-Commercial Fan Customization)**. Nghiêm cấm việc đóng gói bán lại hoặc khai thác thương mại độc lập đối với các tài sản hình ảnh của bên thứ ba khi chưa có sự cho phép của chủ sở hữu bản quyền. Chủ sở hữu quyền tác giả cần cập nhật ghi công hoặc gỡ bỏ tài sản có thể liên hệ trực tiếp qua mục Issues của kho mã nguồn để được xử lý ngay lập tức.
