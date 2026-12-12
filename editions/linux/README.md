# LifeOS Vault --- Linux Edition

## Repository Location

``` text
editions/linux
```

Direct link:

[Linux Edition ---
GitHub](https://github.com/AmirAli-zamani/LifeOs/tree/main/editions/linux)

## Installation & Dependencies

### Install Python dependencies

``` bash
python3 -m pip install -r requirements.txt
```

### Install JavaScript dependencies & build UI (if building from source)

``` bash
npm ci
npm run build
```

## Run on Linux

### Using the launcher script

``` bash
chmod +x run_linux_desktop.sh
./run_linux_desktop.sh
```

### Or directly with Python

``` bash
python3 lifeos_linux_desktop.py
```

## Key Source Files

-   `lifeos_linux_desktop.py`: Native Linux desktop host
-   `run_linux_desktop.sh`: Linux launch script
-   `src/App.jsx`: React application
-   `src/main.jsx`: React entry point
-   `src/index.css`: Application styles
-   `requirements.txt`: Python dependencies
-   `package.json` / `package-lock.json`: JavaScript dependencies and
    scripts

## Data Protection

-   Do not distribute personal databases, Local Storage, WebEngine
    profiles, API keys, passwords, or private backups.

------------------------------------------------------------------------

# لایف‌اواس والت --- نسخه لینوکس (Linux Edition)

## مسیر در مخزن

``` text
editions/linux
```

لینک مستقیم:

[نسخه لینوکس در
گیت‌هاب](https://github.com/AmirAli-zamani/LifeOs/tree/main/editions/linux)

## نصب و وابستگی‌ها

### نصب وابستگی‌های پایتون

``` bash
python3 -m pip install -r requirements.txt
```

### نصب وابستگی‌های جاوااسکریپت و ساخت رابط کاربری (در صورت بیلد از سورس)

``` bash
npm ci
npm run build
```

## راه‌اندازی و اجرا در لینوکس

### اجرا با اسکریپت راه‌انداز

``` bash
chmod +x run_linux_desktop.sh
./run_linux_desktop.sh
```

### یا اجرای مستقیم با پایتون

``` bash
python3 lifeos_linux_desktop.py
```

## فایل‌های مهم کد منبع

-   `lifeos_linux_desktop.py`: میزبان بومی دسکتاپ در لینوکس
-   `run_linux_desktop.sh`: اسکریپت اجرای نسخه لینوکس
-   `src/App.jsx`: اپلیکیشن React
-   `src/main.jsx`: نقطه ورود React
-   `src/index.css`: استایل‌های برنامه
-   `requirements.txt`: وابستگی‌های پایتون
-   `package.json` / `package-lock.json`: وابستگی‌ها و اسکریپت‌های
    جاوااسکریپت

## حفاظت از داده‌ها

-   پایگاه‌داده‌های شخصی، Local Storage، پروفایل‌های WebEngine، کلیدهای
    API، رمزهای عبور یا نسخه‌های پشتیبان خصوصی را منتشر نکنید.
