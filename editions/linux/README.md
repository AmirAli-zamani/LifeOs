# LifeOS Vault (Linux Edition) — نسخه لینوکس

## فارسی

این نسخه **LifeOS Vault** برای اجرا روی لینوکس (Ubuntu / GNOME) بهینه‌سازی شده است.

### مسیرهای کلیدی
- **سورس و گیت:** `~/Desktop/LifeOs Develop/Linux-Edition`
- **محل نصب برنامه:** `~/.local/share/lifeos-vault`
- **دیتابیس و پروفایل کاربر:** `~/.local/share/LifeOS_Vault_Linux`
- **شورت‌کات منوی برنامه‌ها:** `~/.local/share/applications/lifeos-vault.desktop`

### نصب و اجرا
1. ساخت محیط پایتون:
   `uv venv .venv-linux && uv pip install --python .venv-linux/bin/python PySide6 psutil openpyxl`
2. بیلد فرانت‌اند:
   `npm ci && npm run build`
3. اجرا:
   `./run_linux_desktop.sh`

---

## English

This edition of **LifeOS Vault** is adapted for Linux desktop environments (Ubuntu / GNOME).

### Key Paths
- **Source & Git Repo:** `~/Desktop/LifeOs Develop/Linux-Edition`
- **Installed Runtime:** `~/.local/share/lifeos-vault`
- **User Database & Profile:** `~/.local/share/LifeOS_Vault_Linux`
- **Desktop Launcher:** `~/.local/share/applications/lifeos-vault.desktop`

### Setup & Run
1. Setup Python environment:
   `uv venv .venv-linux && uv pip install --python .venv-linux/bin/python PySide6 psutil openpyxl`
2. Build Frontend:
   `npm ci && npm run build`
3. Run:
   `./run_linux_desktop.sh`
