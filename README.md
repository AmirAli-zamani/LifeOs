LifeOS Vault v1.2.1 - Developer Edition
Requirements

    Windows 11 x64
    Node.js and npm
    Python 3.12 recommended
    Inno Setup 6
    Git (optional)

Install Python dependencies

python -m pip install -r requirements.txt

Install JavaScript dependencies

npm ci

Run development version

npm run dev

Build release

Run:

build_windows_exe_safe_v5.bat

The script creates:

release_v1_2_1/dist/LifeOS_Vault_Portable.exe
release_v1_2_1/dist/LifeOS_Vault/
release_v1_2_1/dist/LifeOS_Vault_Setup.exe

Important source files

    src/App.jsx: React application
    src/main.jsx: React entry point
    src/index.css: application styles
    lifeos_windows_desktop.py: native Windows host
    package-lock.json: locked JavaScript dependencies
    requirements.txt: Python dependencies
    installer_setup_release_v1_2_1.iss: installer configuration

Source integrity

The original application source is validated using: recovery/LifeOS_v1_2_1_App.jsx.sha256

Do not bypass this verification.
Data protection

Do not distribute personal databases, Local Storage, WebEngine profiles, API keys, passwords or private backups.

Test all changes before creating a commercial release.

Linux Edition

To get the Linux edition files, go to:
https://github.com/AmirAli-zamani/LifeOs/tree/main/editions/linux
