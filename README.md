# LifeOS Vault v1.2.1 --- Developer Edition

## Requirements

-   Windows 11 x64
-   Node.js and npm
-   Python 3.12 (recommended)
-   Inno Setup 6
-   Git (optional)

## Installation & Setup

### Install Python dependencies

``` bash
python -m pip install -r requirements.txt
```

### Install JavaScript dependencies

``` bash
npm ci
```

## Development & Build

### Run development version

``` bash
npm run dev
```

### Build release

Run:

``` bat
build_windows_exe_safe_v5.bat
```

The script creates:

-   `release_v1_2_1/dist/LifeOS_Vault_Portable.exe`
-   `release_v1_2_1/dist/LifeOS_Vault/`
-   `release_v1_2_1/dist/LifeOS_Vault_Setup.exe`

## Key Source Files

-   `src/App.jsx`: React application
-   `src/main.jsx`: React entry point
-   `src/index.css`: Application styles
-   `lifeos_windows_desktop.py`: Native Windows host
-   `package-lock.json`: Locked JavaScript dependencies
-   `requirements.txt`: Python dependencies
-   `installer_setup_release_v1_2_1.iss`: Installer configuration

## Source Integrity

The original application source is validated using:

`recovery/LifeOS_v1_2_1_App.jsx.sha256`

> Do not bypass this verification.

## Data Protection & Release Guidelines

-   Do not distribute personal databases, Local Storage, WebEngine
    profiles, API keys, passwords, or private backups.
-   Test all changes before creating a commercial release.

## Linux Edition

To access the Linux edition files, visit:

[Linux Edition ---
GitHub](https://github.com/AmirAli-zamani/LifeOs/tree/main/editions/linux)

------------------------------------------------------------------------

# لایف‌اواس والت نسخه ۱.۲.۱ --- نسخه توسعه‌دهندگان (Developer Edition)

## پیش‌نیازها

-   ویندوز ۱۱ نسخه ۶۴ بیتی (Windows 11 x64)
-   Node.js و npm
-   پایتون نسخه ۳.۱۲ (پیشنهادی)
-   Inno Setup 6
-   Git (اختیاری)

## نصب وابستگی‌ها

### نصب وابستگی‌های پایتون

``` bash
python -m pip install -r requirements.txt
```

### نصب وابستگی‌های جاوااسکریپت

``` bash
npm ci
```

## اجرا و ساخت نسخه نهایی

### اجرای نسخه توسعه‌دهنده

``` bash
npm run dev
```

### ساخت نسخه انتشار (Release)

فایل زیر را اجرا کنید:

``` bat
build_windows_exe_safe_v5.bat
```

این اسکریپت خروجی‌های زیر را ایجاد می‌کند:

-   `release_v1_2_1/dist/LifeOS_Vault_Portable.exe`
-   `release_v1_2_1/dist/LifeOS_Vault/`
-   `release_v1_2_1/dist/LifeOS_Vault_Setup.exe`

## فایل‌های مهم کد منبع

-   `src/App.jsx`: اپلیکیشن React
-   `src/main.jsx`: نقطه ورود React
-   `src/index.css`: استایل‌های برنامه
-   `lifeos_windows_desktop.py`: میزبان بومی ویندوز
-   `package-lock.json`: نسخه قفل‌شده وابستگی‌های جاوااسکریپت
-   `requirements.txt`: وابستگی‌های پایتون
-   `installer_setup_release_v1_2_1.iss`: پیکربندی نصاب

## یکپارچگی کد منبع

اصالت کد منبع اصلی برنامه با استفاده از فایل زیر بررسی می‌شود:

`recovery/LifeOS_v1_2_1_App.jsx.sha256`

> این مرحله راستی‌آزمایی را دور نزنید.

## حفاظت از داده‌ها و نکات انتشار

-   پایگاه‌داده‌های شخصی، Local Storage، پروفایل‌های WebEngine، کلیدهای
    API، رمزهای عبور یا نسخه‌های پشتیبان خصوصی را منتشر نکنید.
-   پیش از انتشار نسخه تجاری (Commercial Release)، همه تغییرات را به‌طور
    کامل آزمایش کنید.

## نسخه لینوکس (Linux Edition)

برای دسترسی به فایل‌های نسخه لینوکس، به نشانی زیر مراجعه کنید:

[نسخه لینوکس در
گیت‌هاب](https://github.com/AmirAli-zamani/LifeOs/tree/main/editions/linux)
