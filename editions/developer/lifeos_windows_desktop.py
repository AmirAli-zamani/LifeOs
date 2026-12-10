"""
LifeOS Vault v1.1 â€” Standalone Windows 11 Desktop Application
=============================================================
Architecture:
- PySide6 (Qt6) Native Window + QWebEngineView hardware-accelerated host
- Native Windows 11 System Tray (QSystemTrayIcon) with multi-size .ICO generator (16x16, 32x32, 48x48, 256x256)
- Close-to-Tray behavior: Closing window minimizes to Windows System Tray with notification
- Double-click Tray Icon restores window; Right-click opens [Open, Settings, Mute, Exit]
- Persistent SQLite WAL Database (lifeos_vault.db) + Persistent Chromium Storage
- Automatic PyInstaller _MEIPASS resource resolution for bundled ui_bundle.html & lifeos_vault.ico
"""

import sys
import os
import sqlite3
from pathlib import Path

from PySide6.QtCore import Qt, QUrl, QSize, Slot
from PySide6.QtGui import (
    QIcon,
    QPixmap,
    QPainter,
    QColor,
    QLinearGradient,
    QRadialGradient,
    QPen,
    QBrush,
    QAction
)
from PySide6.QtWidgets import (
    QApplication,
    QMainWindow,
    QSystemTrayIcon,
    QMenu
)
from PySide6.QtWebEngineWidgets import QWebEngineView
from PySide6.QtWebEngineCore import QWebEngineProfile, QWebEnginePage


def get_resource_path(relative_name: str) -> Path:
    """Resolve bundled resources inside PyInstaller (--onefile / --onedir) or normal Python."""
    if hasattr(sys, "_MEIPASS"):
        bundled = Path(sys._MEIPASS) / relative_name
        if bundled.exists():
            return bundled
    local_dir = Path(sys.executable).parent if getattr(sys, "frozen", False) else Path(__file__).parent
    return local_dir / relative_name


# ============================================================================
# 1. MULTI-SIZE CUSTOM LIFEOS ICON GENERATOR (16x16, 32x32, 48x48, 256x256 .ICO)
# ============================================================================
def create_lifeos_qicon_and_ico(ico_output_path: Path) -> QIcon:
    """
    Procedurally renders the custom LifeOS Vault emblem (Emerald/Cyan Vault Shield
    + Golden Bonfire Flame) at 16x16, 32x32, 48x48, and 256x256 so that even at
    16x16 in the Windows 11 System Tray it remains razor-sharp and unmistakable.
    """
    sizes = [16, 32, 48, 256]
    icon = QIcon()
    largest_pixmap = None

    for sz in sizes:
        pix = QPixmap(sz, sz)
        pix.fill(Qt.transparent)

        p = QPainter(pix)
        p.setRenderHint(QPainter.Antialiasing, True)

        grad = QLinearGradient(0, 0, sz, sz)
        grad.setColorAt(0.0, QColor("#0F172A"))
        grad.setColorAt(0.55, QColor("#0D9488"))
        grad.setColorAt(1.0, QColor("#0284C7"))

        rim_width = max(1.0, sz * 0.06)
        p.setPen(QPen(QColor(255, 255, 255, 220), rim_width))
        p.setBrush(QBrush(grad))
        radius = sz * 0.24
        margin = rim_width / 2.0
        p.drawRoundedRect(
            margin, margin, sz - rim_width, sz - rim_width, radius, radius
        )

        flame_grad = QRadialGradient(sz * 0.5, sz * 0.56, sz * 0.36)
        flame_grad.setColorAt(0.0, QColor("#FEF08A"))
        flame_grad.setColorAt(0.55, QColor("#F97316"))
        flame_grad.setColorAt(1.0, QColor("#EA580C"))

        p.setPen(Qt.NoPen)
        p.setBrush(QBrush(flame_grad))
        core_r = sz * 0.27
        p.drawEllipse(
            int(sz * 0.5 - core_r),
            int(sz * 0.52 - core_r),
            int(core_r * 2),
            int(core_r * 2)
        )

        p.end()
        icon.addPixmap(pix)
        if sz == 256:
            largest_pixmap = pix

    if largest_pixmap and not ico_output_path.exists():
        try:
            largest_pixmap.save(str(ico_output_path), "ICO")
        except Exception:
            pass

    return icon


# ============================================================================
# 2. LOCAL SQLITE WAL PERSISTENCE ENGINE
# ============================================================================
class LifeOSDatabase:
    def __init__(self, db_path: Path):
        self.db_path = db_path
        self.conn = sqlite3.connect(str(self.db_path), check_same_thread=False)
        self._init_wal_and_schema()

    def _init_wal_and_schema(self):
        cur = self.conn.cursor()
        cur.execute("PRAGMA journal_mode=WAL;")
        cur.execute("PRAGMA synchronous=NORMAL;")
        cur.execute(
            """
            CREATE TABLE IF NOT EXISTS kv_store (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            """
        )
        self.conn.commit()

    def set_value(self, key: str, value: str):
        cur = self.conn.cursor()
        cur.execute(
            """
            INSERT INTO kv_store (key, value, updated_at)
            VALUES (?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=CURRENT_TIMESTAMP;
            """,
            (key, value)
        )
        self.conn.commit()

    def get_value(self, key: str, default: str = "") -> str:
        cur = self.conn.cursor()
        cur.execute("SELECT value FROM kv_store WHERE key = ?;", (key,))
        row = cur.fetchone()
        return row[0] if row else default

    def close(self):
        try:
            self.conn.close()
        except Exception:
            pass


# ============================================================================
# 3. MAIN WINDOWS 11 APPLICATION WINDOW & SYSTEM TRAY CONTROLLER
# ============================================================================
class LifeOSVaultWindow(QMainWindow):
    def __init__(self, user_data_dir: Path, db: LifeOSDatabase, app_icon: QIcon):
        super().__init__()
        self.user_data_dir = user_data_dir
        self.db = db
        self.app_icon = app_icon
        self.force_quit = False
        self.audio_muted = False

        self.setWindowTitle("LifeOS Vault")
        self.setWindowIcon(self.app_icon)
        self.resize(1380, 860)
        self.setMinimumSize(QSize(960, 640))

        # Ø§Ø³ØªÙØ§Ø¯Ù‡ Ø§Ø² Ù†ÙˆØ§Ø± Ù¾Ù†Ø¬Ø±Ù‡ Ø§Ø³ØªØ§Ù†Ø¯Ø§Ø±Ø¯ ÙˆÛŒÙ†Ø¯ÙˆØ² Û±Û± (Ø¨Ø¯ÙˆÙ† Ø¯Ú©Ù…Ù‡â€ŒÙ‡Ø§ÛŒ Ø³ÙØ§Ø±Ø´ÛŒ Ø§Ø¶Ø§ÙÛŒ)
        self.setWindowFlags(Qt.Window | Qt.CustomizeWindowHint | Qt.WindowTitleHint | Qt.WindowMinimizeButtonHint | Qt.WindowMaximizeButtonHint | Qt.WindowCloseButtonHint)

        saved_geom = self.db.get_value("window_geometry", "")
        if saved_geom:
            try:
                self.restoreGeometry(bytes.fromhex(saved_geom))
            except Exception:
                pass

        storage_dir = self.user_data_dir / "vault_profile_data"
        storage_dir.mkdir(parents=True, exist_ok=True)
        self.profile = QWebEngineProfile("LifeOSVaultProfile", self)
        self.profile.setPersistentStoragePath(str(storage_dir))
        self.profile.setCachePath(str(storage_dir / "cache"))

        self.webview = QWebEngineView(self)
        self.page = QWebEnginePage(self.profile, self.webview)
        self.webview.setPage(self.page)
        self.setCentralWidget(self.webview)

        candidates = [
            get_resource_path("ui_bundle.html"),
            get_resource_path("dist_ui/index.html"),
            get_resource_path("dist/index.html"),
            get_resource_path("index.html")
        ]
        loaded = False
        for candidate in candidates:
            if candidate.exists():
                self.webview.load(QUrl.fromLocalFile(str(candidate.resolve())))
                loaded = True
                break

        if not loaded:
            self.webview.setHtml(self._fallback_instructions_html())

        self._setup_system_tray()

    def _setup_system_tray(self):
        self.tray_icon = QSystemTrayIcon(self.app_icon, self)
        self.tray_icon.setToolTip("LifeOS Vault â€” Active in System Tray")

        tray_menu = QMenu()
        tray_menu.setStyleSheet(
            """
            QMenu {
                background-color: #0F172A;
                color: #FAF7F0;
                border: 1px solid #334155;
                border-radius: 8px;
                padding: 6px;
                font-family: 'Segoe UI', sans-serif;
                font-size: 12px;
            }
            QMenu::item {
                padding: 7px 22px;
                border-radius: 5px;
            }
            QMenu::item:selected {
                background-color: #10B981;
                color: #0F172A;
                font-weight: bold;
            }
            """
        )

        open_action = QAction("Open", self)
        open_action.triggered.connect(self.restore_from_tray)
        tray_menu.addAction(open_action)

        settings_action = QAction("Settings", self)
        settings_action.triggered.connect(self.open_settings_tab)
        tray_menu.addAction(settings_action)

        self.mute_action = QAction("Mute", self)
        self.mute_action.triggered.connect(self.toggle_mute_audio)
        tray_menu.addAction(self.mute_action)

        tray_menu.addSeparator()

        exit_action = QAction("Exit", self)
        exit_action.triggered.connect(self.exit_application_completely)
        tray_menu.addAction(exit_action)

        self.tray_icon.setContextMenu(tray_menu)
        self.tray_icon.activated.connect(self._on_tray_activated)
        self.tray_icon.show()

    @Slot(QSystemTrayIcon.ActivationReason)
    def _on_tray_activated(self, reason):
        if reason in (
            QSystemTrayIcon.DoubleClick,
            QSystemTrayIcon.Trigger
        ):
            self.restore_from_tray()

    def restore_from_tray(self):
        self.showNormal()
        self.activateWindow()
        self.raise_()

    def open_settings_tab(self):
        self.restore_from_tray()
        js_code = "window.dispatchEvent(new CustomEvent('lifeos-open-settings'));"
        self.webview.page().runJavaScript(js_code)

    def toggle_mute_audio(self):
        self.audio_muted = not self.audio_muted
        self.page.setAudioMuted(self.audio_muted)
        self.mute_action.setText("Unmute" if self.audio_muted else "Mute")

    def exit_application_completely(self):
        self.force_quit = True
        self._save_window_state()
        self.tray_icon.hide()
        self.db.close()
        QApplication.quit()

    def _save_window_state(self):
        try:
            geom_hex = bytes(self.saveGeometry()).hex()
            self.db.set_value("window_geometry", geom_hex)
        except Exception:
            pass

    def closeEvent(self, event):
        self._save_window_state()
        if self.force_quit:
            event.accept()
            return

        event.ignore()
        self.hide()
        self.tray_icon.showMessage(
            "LifeOS Vault",
            "Minimized to System Tray. Double-click the tray icon to reopen or choose Exit to quit.",
            QSystemTrayIcon.Information,
            2500
        )

    @staticmethod
    def _fallback_instructions_html() -> str:
        return """
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8"><title>LifeOS Vault</title></head>
        <body style="background:#0B1120;color:#FAF7F0;font-family:'Segoe UI',sans-serif;padding:40px;">
            <h2>LifeOS Vault â€” Windows 11 Native Host</h2>
            <p>Run <code>npm run build</code> or <code>build_windows_exe.bat</code> to bundle the React UI into <code>ui_bundle.html</code>.</p>
        </body>
        </html>
        """


def main():
    os.environ["QT_ENABLE_HIGHDPI_SCALING"] = "1"
    app = QApplication(sys.argv)
    app.setApplicationName("LifeOS Vault")
    app.setOrganizationName("LifeOS")
    app.setQuitOnLastWindowClosed(False)

    local_appdata = Path(os.environ.get("LOCALAPPDATA", Path.home()))
    # Keep the development and portable profile intact. The installed setup build
    # receives a separate, clean profile and database on first launch.
    is_installed_build = (
        bool(getattr(sys, "frozen", False))
        and Path(sys.executable).stem.lower() == "lifeos_vault"
    )
    if getattr(sys, "frozen", False):
        executable_stem = Path(sys.executable).stem.lower()
        data_folder_name = (
            "LifeOS_Vault_Installed_v1_2_1"
            if executable_stem == "lifeos_vault"
            else "LifeOS_Vault_Portable_v1_2_1"
        )
    else:
        data_folder_name = "LifeOS_Vault"

    user_data_dir = local_appdata / data_folder_name
    user_data_dir.mkdir(parents=True, exist_ok=True)

    ico_path = user_data_dir / "lifeos_vault.ico"
    app_icon = create_lifeos_qicon_and_ico(ico_path)
    app.setWindowIcon(app_icon)

    db = LifeOSDatabase(user_data_dir / "lifeos_vault.db")
    win = LifeOSVaultWindow(user_data_dir=user_data_dir, db=db, app_icon=app_icon)
    win.show()

    sys.exit(app.exec())


if __name__ == "__main__":
    main()