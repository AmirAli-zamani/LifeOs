import traceback
"""
LifeOS Vault — Standalone Linux Desktop Application
====================================================
Architecture:
- PySide6 (Qt6) Native Window + QWebEngineView host
- System Tray (QSystemTrayIcon) with close-to-tray support
- Persistent SQLite WAL Database (lifeos_vault.db) + Persistent Chromium Storage
- Isolated Linux XDG data directory (~/.local/share/LifeOS_Vault_Linux)
"""

import os
import sqlite3
import json
import sys
from pathlib import Path

from PySide6.QtCore import QEvent, QObject, QSize, Qt, QTimer, QUrl, Slot
from PySide6.QtGui import (
    QGuiApplication,
    QAction,
    QBrush,
    QColor,
    QIcon,
    QLinearGradient,
    QPainter,
    QPen,
    QPixmap,
    QRadialGradient,
)
from PySide6.QtWebChannel import QWebChannel
from PySide6.QtWebEngineCore import (
    QWebEnginePage,
    QWebEngineProfile,
    QWebEngineSettings,
)
from PySide6.QtWebEngineWidgets import QWebEngineView
from PySide6.QtWidgets import (
    QSizePolicy,
    QApplication,
    QMainWindow,
    QMenu,
    QSystemTrayIcon,
)


def get_resource_path(relative_name: str) -> Path:
    """Resolve resources relative to executable or script directory."""
    if hasattr(sys, "_MEIPASS"):
        bundled = Path(sys._MEIPASS) / relative_name
        if bundled.exists():
            return bundled
    base_dir = Path(sys.executable).parent if getattr(sys, "frozen", False) else Path(__file__).parent
    return base_dir / relative_name


def create_lifeos_qicon(png_output_path: Path) -> QIcon:
    """Render custom LifeOS Vault emblem at multiple sizes and save 256x256 PNG."""
    sizes = [16, 32, 48, 256]
    icon = QIcon()
    largest_pixmap = None

    for sz in sizes:
        pix = QPixmap(sz, sz)
        pix.fill(Qt.GlobalColor.transparent)

        p = QPainter(pix)
        p.setRenderHint(QPainter.RenderHint.Antialiasing, True)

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

        p.setPen(Qt.PenStyle.NoPen)
        p.setBrush(QBrush(flame_grad))
        core_r = sz * 0.27
        p.drawEllipse(
            int(sz * 0.5 - core_r),
            int(sz * 0.52 - core_r),
            int(core_r * 2),
            int(core_r * 2),
        )

        p.end()
        icon.addPixmap(pix)
        if sz == 256:
            largest_pixmap = pix

    if largest_pixmap and not png_output_path.exists():
        try:
            largest_pixmap.save(str(png_output_path), "PNG")
        except Exception:
            pass

    return icon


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
            (key, value),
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


_HOST_STATES = ("active", "minimized", "tray")


class LifeOSBridge(QObject):
    """JS-to-native calls for tray and quit."""

    def __init__(self, window):
        super().__init__(window)
        self._window = window

    @Slot()
    def hideToTray(self):
        self._window.hide_to_tray(notify=True)

    @Slot()
    def hideWindowToTray(self):
        self._window.hide_to_tray_clean()

    @Slot()
    def minimizeWindow(self):
        self._window.minimize_to_taskbar()

    @Slot()
    def toggleHeaderFullscreen(self):
        try:
            win = getattr(self, "_window", None)
            if win is None:
                return
            if win.isFullScreen():
                win.showNormal()
            is_max = bool(win.isMaximized() or getattr(win, "_is_custom_maximized", False))
            if is_max:
                win._is_custom_maximized = False
                win.showNormal()
                win.setWindowState(Qt.WindowState.WindowNoState)
                target = getattr(win, "_normal_geom", None)
                if target is not None and target.width() >= 640 and target.height() >= 420:
                    win.setGeometry(target)
                if hasattr(win, "_sync_window_chrome_for_state"):
                    win._sync_window_chrome_for_state()
            else:
                if hasattr(win, "_capture_normal_geom"):
                    win._capture_normal_geom()
                win.showMaximized()
                if hasattr(win, "_sync_window_chrome_for_state"):
                    win._sync_window_chrome_for_state()
        except Exception:
            pass

    @Slot()
    def toggleMaximizeWindow(self):
        try:
            win = getattr(self, "_window", None)
            if win is None:
                return
            is_big = bool(win.isMaximized() or win.isFullScreen() or getattr(win, "_is_custom_maximized", False))
            with open("/tmp/lifeos_win_debug.log", "a", encoding="utf-8") as f:
                f.write(f"TOGGLE_CALL is_big={is_big} state={getattr(win.windowState(), 'value', win.windowState())} geom={win.geometry().x()},{win.geometry().y()},{win.geometry().width()},{win.geometry().height()}\n")
            if is_big:
                win._is_custom_maximized = False
                win.showNormal()
                win.setWindowState(Qt.WindowState.WindowNoState)
                target = getattr(win, "_normal_geom", None)
                if target is not None and target.width() >= 640 and target.height() >= 420:
                    win.resize(target.width(), target.height())
            else:
                g = win.geometry()
                if g.width() >= 640 and g.height() >= 420:
                    win._normal_geom = g
                win._is_custom_maximized = True
                win.showMaximized()
            if hasattr(win, "_sync_container_margins"):
                win._sync_container_margins()
        except Exception as exc:
            try:
                with open("/tmp/lifeos_win_debug.log", "a", encoding="utf-8") as f:
                    f.write(f"TOGGLE_ERR: {exc}\n")
            except Exception:
                pass

    @Slot()
    def startDragWindow(self):
        self._window.begin_window_drag()

    @Slot()
    def quitApplication(self):
        self._window.exit_application_completely()

    @Slot(str)
    def updateTrayTasks(self, tasks_json: str):
        try:
            payload = json.loads(tasks_json)
            if isinstance(payload, list):
                normalized = []
                for entry in payload:
                    if isinstance(entry, dict):
                        title = str(entry.get("title", "")).strip()
                        gid = str(entry.get("id", "")).strip()
                        raw_tasks = entry.get("tasks") or []
                        tasks = []
                        for idx, t in enumerate(raw_tasks):
                            if isinstance(t, dict) and str(t.get("title", "")).strip():
                                tasks.append({
                                    "goalId": str(t.get("goalId", gid)).strip(),
                                    "blockId": str(t.get("blockId", idx)).strip(),
                                    "blockIndex": int(t.get("blockIndex", idx)),
                                    "title": str(t.get("title", "")).strip(),
                                    "done": bool(t.get("done", False)),
                                })
                            elif isinstance(t, str) and t.strip():
                                tasks.append({
                                    "goalId": gid,
                                    "blockId": str(idx),
                                    "blockIndex": idx,
                                    "title": t.strip(),
                                    "done": False,
                                })
                        if title:
                            normalized.append({"id": gid, "title": title, "tasks": tasks})
                self._window.update_tray_tasks(normalized)
        except Exception:
            pass


class LifeOSVaultLinuxWindow(QMainWindow):
    def __init__(self, user_data_dir: Path, db: LifeOSDatabase, app_icon: QIcon):
        super().__init__()
        self.user_data_dir = user_data_dir
        self.db = db
        self.app_icon = app_icon
        self.force_quit = False
        self.audio_muted = False
        self._host_state = "active"
        self._bridge_script_sent = False
        self.tray_icon = None
        self.tray_menu = None
        self._tray_goals = []
        self._tray_page = 0
        self._tray_page_size = 5

        try:
            self.setWindowFlags(self.windowFlags() | Qt.WindowType.FramelessWindowHint)
        except Exception:
            pass
        try:
            self.setMinimumSize(480, 320)
            self.setMouseTracking(True)
            self.installEventFilter(self)
        except Exception:
            pass
        self.setWindowTitle("LifeOS Vault")
        self.setWindowIcon(self.app_icon)
        self.resize(1380, 860)
        self.setMinimumSize(QSize(960, 640))

        saved_geom = self.db.get_value("window_geometry", "")
        if saved_geom:
            try:
                self.restoreGeometry(bytes.fromhex(saved_geom))
            except Exception:
                pass

        storage_dir = self.user_data_dir / "vault_profile_data"
        storage_dir.mkdir(parents=True, exist_ok=True)
        self.profile = QWebEngineProfile("LifeOSVaultLinuxProfile", self)
        self.profile.setPersistentStoragePath(str(storage_dir))
        self.profile.setCachePath(str(storage_dir / "cache"))
        self.profile.setHttpCacheMaximumSize(32 * 1024 * 1024)

        self.webview = QWebEngineView(self)
        self.page = QWebEnginePage(self.profile, self.webview)
        self._configure_webengine_settings(self.page.settings())
        self.bridge = LifeOSBridge(self)
        self.channel = QWebChannel(self.page)
        self.channel.registerObject("lifeosHost", self.bridge)
        self.page.setWebChannel(self.channel)
        self.webview.setPage(self.page)
        self.webview.loadFinished.connect(self._install_host_bridge)
        try:
            app_inst = QApplication.instance()
            if app_inst is not None and not getattr(self, "_app_filter_installed", False):
                self._app_filter_installed = True
        except Exception:
            pass

        if "QWidget" not in globals() or "QVBoxLayout" not in globals():
            from PySide6.QtWidgets import QVBoxLayout as _QVBoxLayout, QWidget as _QWidget
            globals().setdefault("QWidget", _QWidget)
            globals().setdefault("QVBoxLayout", _QVBoxLayout)
        self._resizing_edges = None
        self._resize_start_global = None
        self._resize_start_geom = None
        self._central_container = QWidget(self)
        self._central_layout = QVBoxLayout(self._central_container)
        self._central_layout.setContentsMargins(6, 6, 6, 6)
        self._central_layout.setSpacing(0)
        self._central_layout.addWidget(self.webview)
        self._central_container.setSizePolicy(QSizePolicy.Policy.Expanding, QSizePolicy.Policy.Expanding)
        self.webview.setSizePolicy(QSizePolicy.Policy.Expanding, QSizePolicy.Policy.Expanding)
        self.setCentralWidget(self._central_container)
        try:
            self._edge_timer = QTimer(self)
            self._edge_timer.setInterval(30)
            self._edge_timer.timeout.connect(self._poll_edge_hover)
            self._edge_timer.start()
        except Exception:
            pass
        try:
            self.webview.setMouseTracking(True)
            self.webview.installEventFilter(self)
        except Exception:
            pass

        candidates = [
            get_resource_path("ui_bundle.html"),
            get_resource_path("dist_ui/index.html"),
            get_resource_path("dist/index.html"),
            get_resource_path("index.html"),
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

    @staticmethod
    def _configure_webengine_settings(settings):
        disabled = (
            QWebEngineSettings.WebAttribute.WebGLEnabled,
            QWebEngineSettings.WebAttribute.PdfViewerEnabled,
            QWebEngineSettings.WebAttribute.AutoLoadIconsForPage,
            QWebEngineSettings.WebAttribute.HyperlinkAuditingEnabled,
            QWebEngineSettings.WebAttribute.DnsPrefetchEnabled,
            QWebEngineSettings.WebAttribute.ScreenCaptureEnabled,
            QWebEngineSettings.WebAttribute.JavascriptCanOpenWindows,
            QWebEngineSettings.WebAttribute.LocalContentCanAccessRemoteUrls,
            QWebEngineSettings.WebAttribute.ScrollAnimatorEnabled,
        )
        for attribute in disabled:
            settings.setAttribute(attribute, False)
        settings.setAttribute(
            QWebEngineSettings.WebAttribute.PlaybackRequiresUserGesture, True
        )
        settings.setAttribute(
            QWebEngineSettings.WebAttribute.LocalStorageEnabled, True
        )
        settings.setAttribute(
            QWebEngineSettings.WebAttribute.JavascriptEnabled, True
        )
        settings.setAttribute(
            QWebEngineSettings.WebAttribute.Accelerated2dCanvasEnabled, True
        )

    def _install_host_bridge(self, ok):
        if not ok or self._bridge_script_sent or self.force_quit:
            return
        self._bridge_script_sent = True
        self.page.runJavaScript(
            """
            (function () {
              if (window.__lifeosChannelBooted) return;
              window.__lifeosChannelBooted = true;
              var script = document.createElement('script');
              script.src = 'qrc:///qtwebchannel/qwebchannel.js';
              script.onload = function () {
                if (typeof QWebChannel !== 'function' || !window.qt) return;
                new QWebChannel(qt.webChannelTransport, function (channel) {
                  window.lifeosHost = channel.objects.lifeosHost;
                });
              };
              document.documentElement.appendChild(script);
            })();
            """
        )
        self._publish_host_state(self._host_state)

    def _publish_host_state(self, state):
        if state not in _HOST_STATES or self.page is None or self.force_quit:
            return
        self.page.runJavaScript(
            "window.__lifeosHostState = '%s';"
            "window.dispatchEvent(new CustomEvent('lifeos-host-state', {detail: window.__lifeosHostState}));"
            % state
        )

    def _apply_host_state(self, state):
        if state not in _HOST_STATES or state == self._host_state or self.force_quit:
            return
        self._host_state = state
        suspended = state != "active"
        self._publish_host_state(state)
        if self.page is None:
            return
        if suspended:
            self.page.setVisible(False)
            QTimer.singleShot(0, self._freeze_if_suspended)
        else:
            self._resume_page()

    def _freeze_if_suspended(self):
        if self.force_quit or self._host_state == "active" or self.page is None:
            return
        try:
            frozen = QWebEnginePage.LifecycleState.Frozen
            if self.page.lifecycleState() != frozen:
                self.page.setLifecycleState(frozen)
        except Exception:
            pass

    def _resume_page(self):
        if self.page is None or self.force_quit:
            return
        try:
            active = QWebEnginePage.LifecycleState.Active
            if self.page.lifecycleState() != active:
                self.page.setLifecycleState(active)
        except Exception:
            pass
        self.page.setVisible(True)
        self._publish_host_state("active")

    def changeEvent(self, event):
        super().changeEvent(event)
        if event.type() != QEvent.Type.WindowStateChange or self.force_quit:
            return
        if self.isMinimized():
            self._apply_host_state("minimized")
        elif self.isVisible():
            self._apply_host_state("active")

    def hideEvent(self, event):
        super().hideEvent(event)
        if not self.force_quit:
            self._apply_host_state("tray")

    def showEvent(self, event):
        super().showEvent(event)
        if not self.force_quit and not self.isMinimized():
            self._apply_host_state("active")

    def hide_to_tray(self, notify=True):
        if self.force_quit or not self.isVisible():
            return
        self._save_window_state()
        if self.tray_icon and self.tray_icon.isVisible():
            self.hide()
            if notify:
                self.tray_icon.showMessage(
                    "LifeOS Vault",
                    "Minimized to System Tray. Click or double-click to reopen, or choose Exit to quit.",
                    QSystemTrayIcon.MessageIcon.Information,
                    2500,
                )
        else:
            self.exit_application_completely()

    def _setup_system_tray(self):
        if not QSystemTrayIcon.isSystemTrayAvailable():
            return

        self.tray_icon = QSystemTrayIcon(self.app_icon, self)
        self.tray_icon.setToolTip("LifeOS Vault — Active")

        self.tray_menu = QMenu()
        self.tray_menu.setStyleSheet(
            """
            QMenu {
                background-color: #0F172A;
                color: #FAF7F0;
                border: 1px solid #334155;
                border-radius: 8px;
                padding: 6px;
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
            QMenu::item:disabled {
                color: #94A3B8;
            }
            """
        )

        self.mute_action = QAction("Mute", self)
        self.mute_action.triggered.connect(self.toggle_mute_audio)

        self._rebuild_tray_menu()
        self.tray_icon.setContextMenu(self.tray_menu)
        self.tray_icon.activated.connect(self._on_tray_activated)
        self.tray_icon.show()

    @staticmethod
    def _apply_action_color(action: QAction, hex_color: str, bold: bool = False):
        color = QColor(hex_color)
        action.setData(hex_color)
        font = action.font()
        font.setBold(bold)
        action.setFont(font)
        palette = action.parent().palette() if hasattr(action.parent(), "palette") else None
        if palette is not None:
            pal = action.parent().palette()
            pal.setColor(pal.ColorRole.WindowText, color)
            pal.setColor(pal.ColorRole.Text, color)

    def toggle_tray_task_done(self, goal_id: str, block_id: str, block_index: int, title: str):
        for goal in self._tray_goals:
            if str(goal.get("id", "")) == str(goal_id):
                for t in (goal.get("tasks") or []):
                    if (
                        str(t.get("blockId", "")) == str(block_id)
                        and int(t.get("blockIndex", -1)) == int(block_index)
                    ):
                        t["done"] = not bool(t.get("done", False))
                        break
        payload = json.dumps({
            "goalId": goal_id,
            "blockId": block_id,
            "blockIndex": block_index,
            "title": title,
        })
        js_code = f"window.dispatchEvent(new CustomEvent('lifeos-toggle-tray-task', {{ detail: {payload} }}));"
        self.webview.page().runJavaScript(js_code)
        self._rebuild_tray_menu()

    def update_tray_tasks(self, goals_list):
        self._tray_goals = goals_list
        total_pages = max(1, (len(self._tray_goals) + self._tray_page_size - 1) // self._tray_page_size)
        if self._tray_page >= total_pages:
            self._tray_page = 0
        self._rebuild_tray_menu()

    def _change_tray_page(self, delta: int):
        total_pages = max(1, (len(self._tray_goals) + self._tray_page_size - 1) // self._tray_page_size)
        self._tray_page = (self._tray_page + delta) % total_pages
        self._rebuild_tray_menu()
        if self.tray_menu is not None and self.tray_icon is not None:
            pos = self.tray_icon.geometry().bottomLeft()
            if pos.isNull():
                from PySide6.QtGui import QCursor
                pos = QCursor.pos()
            QTimer.singleShot(10, lambda p=pos: self.tray_menu.popup(p))

    def _rebuild_tray_menu(self):
        if self.tray_menu is None:
            return
        self.tray_menu.clear()

        if self._tray_goals:
            total_goals = len(self._tray_goals)
            total_pages = max(1, (total_goals + self._tray_page_size - 1) // self._tray_page_size)
            start = self._tray_page * self._tray_page_size
            end = start + self._tray_page_size
            page_items = self._tray_goals[start:end]

            for offset, goal in enumerate(page_items):
                global_idx = start + offset + 1
                raw_title = goal.get("title", "")
                short_title = raw_title if len(raw_title) <= 40 else raw_title[:37] + "..."
                tasks = goal.get("tasks") or []
                all_done = len(tasks) > 0 and all(bool(t.get("done", False)) for t in tasks)

                bonfire_prefix = "🔥 " if all_done else ""
                sub = QMenu(f"{bonfire_prefix}{short_title} ({global_idx})", self.tray_menu)
                if all_done:
                    # Bonfire gold/orange accent matching "تست روشن شدن Bonfire"
                    sub.setStyleSheet(
                        """
                        QMenu {
                            background-color: #1C1208;
                            color: #FDBA74;
                            border: 1px solid #EA580C;
                            border-radius: 8px;
                            padding: 6px;
                            font-size: 12px;
                        }
                        QMenu::item {
                            padding: 7px 22px;
                            border-radius: 5px;
                            color: #22C55E;
                        }
                        QMenu::item:selected {
                            background-color: #EA580C;
                            color: #FFF7ED;
                            font-weight: bold;
                        }
                        """
                    )
                else:
                    sub.setStyleSheet(self.tray_menu.styleSheet())

                if tasks:
                    for t_idx, t_item in enumerate(tasks[:12], start=1):
                        t_title = t_item.get("title", "")
                        t_short = t_title if len(t_title) <= 42 else t_title[:39] + "..."
                        is_done = bool(t_item.get("done", False))
                        mark = "☑" if is_done else "☐"
                        act = QAction(f"{mark} {t_short} ({t_idx})", sub)
                        font = act.font()
                        font.setBold(is_done)
                        act.setFont(font)
                        g_id = str(t_item.get("goalId", goal.get("id", "")))
                        b_id = str(t_item.get("blockId", t_idx - 1))
                        b_idx = int(t_item.get("blockIndex", t_idx - 1))
                        act.triggered.connect(
                            lambda _checked=False, gid=g_id, bid=b_id, bidx=b_idx, raw=t_title: self.toggle_tray_task_done(
                                gid, bid, bidx, raw
                            )
                        )
                        sub.addAction(act)
                else:
                    empty_sub = QAction("بدون کار", sub)
                    empty_sub.setEnabled(False)
                    sub.addAction(empty_sub)

                self.tray_menu.addMenu(sub)

            if total_pages > 1:
                self.tray_menu.addSeparator()
                prev_act = QAction(f"◀ Prev (Page {self._tray_page + 1}/{total_pages})", self.tray_menu)
                prev_act.triggered.connect(lambda: self._change_tray_page(-1))
                self.tray_menu.addAction(prev_act)

                next_act = QAction(f"Next Page (Page {self._tray_page + 1}/{total_pages}) ▶", self.tray_menu)
                next_act.triggered.connect(lambda: self._change_tray_page(1))
                self.tray_menu.addAction(next_act)
        else:
            empty_action = QAction("No titles found", self.tray_menu)
            empty_action.setEnabled(False)
            self.tray_menu.addAction(empty_action)

        self.tray_menu.addSeparator()

        settings_submenu = self.tray_menu.addMenu("Settings")
        settings_submenu.setStyleSheet(self.tray_menu.styleSheet())

        open_action = QAction("Open", self)
        open_action.triggered.connect(self.restore_from_tray)
        settings_submenu.addAction(open_action)

        open_settings_action = QAction("Open Settings", self)
        open_settings_action.triggered.connect(self.open_settings_tab)
        settings_submenu.addAction(open_settings_action)

        self.mute_action.setText("Unmute" if self.audio_muted else "Mute")
        settings_submenu.addAction(self.mute_action)

        settings_submenu.addSeparator()

        exit_action = QAction("Exit", self)
        exit_action.triggered.connect(self.exit_application_completely)
        settings_submenu.addAction(exit_action)

    def hide_to_tray_clean(self):
        if self.tray_icon is not None:
            self.tray_icon.setVisible(True)
            self.tray_icon.show()
        self.hide()

    def minimize_to_taskbar(self):
        self.showMinimized()

    def toggle_fullscreen_or_normal(self):
        if self.isMaximized() or self.isFullScreen():
            self.showNormal()
        else:
            self.resize(1280, 820); self.showNormal()

    def _is_expanded_now(self):
        try:
            if self.isMaximized() or self.isFullScreen() or getattr(self, "_is_custom_maximized", False):
                return True
            screen = self.screen() or (self.windowHandle().screen() if self.windowHandle() else None)
            if screen is not None:
                avail = screen.availableGeometry()
                g = self.geometry()
                if avail.width() > 0 and avail.height() > 0:
                    if g.width() >= avail.width() - 16 and g.height() >= avail.height() - 16:
                        return True
        except Exception:
            pass
        return False

    def _edge_for_pos(self, pos):
        if self._is_expanded_now():
            return Qt.Edge(0)
        margin = 22
        r = self.rect()
        x, y, w, h = pos.x(), pos.y(), r.width(), r.height()
        left = 0 <= x <= margin
        right = (w - margin) <= x <= w
        top = 0 <= y <= margin
        bottom = (h - margin) <= y <= h
        edges = Qt.Edge(0)
        if left:
            edges |= Qt.Edge.LeftEdge
        if right:
            edges |= Qt.Edge.RightEdge
        if top:
            edges |= Qt.Edge.TopEdge
        if bottom:
            edges |= Qt.Edge.BottomEdge
        return edges

    def _cursor_for_edges(self, edges):
        if edges in (Qt.Edge.LeftEdge | Qt.Edge.TopEdge, Qt.Edge.RightEdge | Qt.Edge.BottomEdge):
            return Qt.CursorShape.SizeFDiagCursor
        if edges in (Qt.Edge.RightEdge | Qt.Edge.TopEdge, Qt.Edge.LeftEdge | Qt.Edge.BottomEdge):
            return Qt.CursorShape.SizeBDiagCursor
        if edges in (Qt.Edge.LeftEdge, Qt.Edge.RightEdge):
            return Qt.CursorShape.SizeHorCursor
        if edges in (Qt.Edge.TopEdge, Qt.Edge.BottomEdge):
            return Qt.CursorShape.SizeVerCursor
        return None

    def _current_window_local_pos(self):
        try:
            return self.mapFromGlobal(QCursor.pos())
        except Exception:
            return None

    def _start_resize_or_fallback(self, edges, global_pos):
        if edges == Qt.Edge(0):
            return False
        try:
            with open("/tmp/lifeos_win_debug.log", "a", encoding="utf-8") as f:
                f.write(f"RESIZE_START edges={int(edges)} geom={self.geometry().x()},{self.geometry().y()},{self.geometry().width()},{self.geometry().height()}\n")
        except Exception:
            pass
        try:
            wh = self.windowHandle()
            if wh is not None and hasattr(wh, "startSystemResize"):
                if wh.startSystemResize(edges):
                    return True
        except Exception:
            pass
        self._resizing_edges = edges
        self._resize_start_global = global_pos
        self._resize_start_geom = self.geometry()
        return True

    def _apply_manual_resize(self, global_pos):
        self._clear_resize_state()

    def _clear_resize_state(self):
        self._resizing_edges = None
        self._resize_start_global = None
        self._resize_start_geom = None
        try:
            self.unsetCursor()
        except Exception:
            pass

    def _apply_edge_cursor_shape(self, cur):
        try:
            target_shape = cur if cur is not None else Qt.CursorShape.ArrowCursor
            if getattr(self, "_last_applied_cursor", None) == target_shape:
                return
            self._last_applied_cursor = target_shape
            if cur is not None:
                self.setCursor(cur)
                if hasattr(self, "webview") and self.webview is not None:
                    self.webview.setCursor(cur)
                wh = self.windowHandle()
                if wh is not None and hasattr(wh, "setCursor"):
                    wh.setCursor(QCursor(cur))
            else:
                self.unsetCursor()
                if hasattr(self, "webview") and self.webview is not None:
                    self.webview.unsetCursor()
                wh = self.windowHandle()
                if wh is not None and hasattr(wh, "unsetCursor"):
                    wh.unsetCursor()
        except Exception:
            pass

    def _sync_edge_hover_at_global(self, gpos, left_down=None):
        try:
            if not self.isVisible() or self.isMinimized():
                self._apply_edge_cursor_shape(None)
                return
            if left_down is None:
                left_down = bool(QApplication.mouseButtons() & Qt.MouseButton.LeftButton)

            if self._resizing_edges:
                if not left_down:
                    self._clear_resize_state()
                    self._apply_edge_cursor_shape(None)
                    return
                self._apply_manual_resize(gpos)
                return

            if self._is_expanded_now():
                self._apply_edge_cursor_shape(None)
                self._prev_left_down = left_down
                return

            pt = self.mapFromGlobal(gpos)
            # Check outer border band (cyan border + 6px margin + comfortable grab zone)
            r = self.rect()
            pad = 24
            in_outer_box = (-pad <= pt.x() <= r.width() + pad) and (-pad <= pt.y() <= r.height() + pad)
            edges = self._edge_for_pos(pt) if in_outer_box else Qt.Edge(0)
            cur = self._cursor_for_edges(edges)
            self._apply_edge_cursor_shape(cur)

            prev_down = bool(getattr(self, "_prev_left_down", False))
            self._prev_left_down = left_down
            if edges != Qt.Edge(0) and left_down and not prev_down:
                self._resizing_edges = edges
                self._resize_start_global = gpos
                self._resize_start_geom = self.geometry()
        except Exception:
            pass

    def _poll_edge_hover(self):
        try:
            if not self.isVisible() or self.isMinimized():
                self._apply_edge_cursor_shape(None)
                return
            gpos = QCursor.pos()
            left_down = bool(QApplication.mouseButtons() & Qt.MouseButton.LeftButton)
            self._sync_edge_hover_at_global(gpos, left_down)
        except Exception:
            pass

    def eventFilter(self, obj, event):
        try:
            et = event.type()
            if et in (QEvent.Type.MouseMove, QEvent.Type.HoverMove):
                gpos = event.globalPosition().toPoint() if hasattr(event, "globalPosition") else QCursor.pos()
                self._sync_edge_hover_at_global(gpos)
            if et == QEvent.Type.MouseButtonPress and event.button() == Qt.MouseButton.LeftButton and self.isVisible() and not self._is_expanded_now():
                gpos = event.globalPosition().toPoint() if hasattr(event, "globalPosition") else QCursor.pos()
                pt = self.mapFromGlobal(gpos)
                edges = self._edge_for_pos(pt)
                if edges != Qt.Edge(0):
                    if self._start_resize_or_fallback(edges, gpos):
                        return True
            elif et == QEvent.Type.MouseButtonRelease and event.button() == Qt.MouseButton.LeftButton:
                if self._resizing_edges:
                    self._clear_resize_state()
                    return True
        except Exception:
            pass
        return super().eventFilter(obj, event)

    def mouseMoveEvent(self, event):
        try:
            if self._resizing_edges:
                if not (event.buttons() & Qt.MouseButton.LeftButton):
                    self._clear_resize_state()
                    return
                self._apply_manual_resize(event.globalPosition().toPoint())
                event.accept()
                return
            pt = self._current_window_local_pos()
            if pt is not None and not self._is_expanded_now():
                edges = self._edge_for_pos(pt)
                cur = self._cursor_for_edges(edges)
                if cur is not None:
                    self.setCursor(cur)
                elif self.cursor().shape() != Qt.CursorShape.ArrowCursor:
                    self.unsetCursor()
        except Exception:
            pass
        super().mouseMoveEvent(event)

    def mousePressEvent(self, event):
        try:
            if event.button() == Qt.MouseButton.LeftButton and not self._is_expanded_now():
                pt = self._current_window_local_pos()
                if pt is not None:
                    edges = self._edge_for_pos(pt)
                    if self._start_resize_or_fallback(edges, event.globalPosition().toPoint()):
                        event.accept()
                        return
        except Exception:
            pass
        super().mousePressEvent(event)

    def mouseReleaseEvent(self, event):
        try:
            if event.button() == Qt.MouseButton.LeftButton and self._resizing_edges:
                self._clear_resize_state()
                event.accept()
                return
        except Exception:
            pass
        super().mouseReleaseEvent(event)

    def _sync_container_margins(self):
        try:
            is_max = bool(
                self.isMaximized()
                or self.isFullScreen()
                or getattr(self, "_is_custom_maximized", False)
            )
            if hasattr(self, "_central_layout"):
                if is_max:
                    self._central_layout.setContentsMargins(0, 0, 0, 0)
                else:
                    self._central_layout.setContentsMargins(6, 6, 6, 6)
            if hasattr(self, "_central_container"):
                if is_max:
                    self._central_container.setStyleSheet(
                        "background-color: #0f172a; border: none; border-radius: 0px;"
                    )
                else:
                    self._central_container.setStyleSheet(
                        "#_central_container { background-color: #0f172a; border: 2px solid transparent; border-radius: 10px; }"
                    )
                    self._central_container.setObjectName("_central_container")
        except Exception:
            pass

    def resizeEvent(self, event):
        self._sync_container_margins()
        try:
            wh = self.windowHandle()
            if wh is not None and not getattr(self, "_wh_filter_installed", False):
                self._wh_filter_installed = True
        except Exception:
            pass

        super().resizeEvent(event)

    def begin_window_drag(self):
        try:
            if self.isMaximized() or self.isFullScreen():
                return
            handle = self.windowHandle()
            if handle is not None:
                handle.startSystemMove()
        except Exception:
            pass

    @Slot(QSystemTrayIcon.ActivationReason)
    def _on_tray_activated(self, reason):
        if reason in (
            QSystemTrayIcon.ActivationReason.DoubleClick,
            QSystemTrayIcon.ActivationReason.Trigger,
        ):
            self.restore_from_tray()

    def restore_from_tray(self):
        self.show()
        self.showNormal()
        self.activateWindow()
        self.raise_()
        try:
            self.webview.page().runJavaScript(
                "window.dispatchEvent(new CustomEvent('lifeos-activate-tray-theme'));"
            )
        except Exception:
            pass
    def open_settings_tab(self):
        self.restore_from_tray()
        js_code = "window.dispatchEvent(new CustomEvent('lifeos-open-settings'));"
        self.webview.page().runJavaScript(js_code)

    def toggle_mute_audio(self):
        self.audio_muted = not self.audio_muted
        self.page.setAudioMuted(self.audio_muted)
        self.mute_action.setText("Unmute" if self.audio_muted else "Mute")

    def exit_application_completely(self):
        if self.force_quit:
            return
        self.force_quit = True
        self._save_window_state()
        try:
            if self.tray_icon is not None:
                self.tray_icon.hide()
        except Exception:
            pass
        try:
            if self.page is not None:
                active = QWebEnginePage.LifecycleState.Active
                if self.page.lifecycleState() != active:
                    self.page.setLifecycleState(active)
                self.webview.stop()
                self.page.deleteLater()
                self.page = None
        except Exception:
            pass
        self.db.close()
        QApplication.quit()

    def _save_window_state(self):
        try:
            geom_hex = bytes(self.saveGeometry()).hex()
            self.db.set_value("window_geometry", geom_hex)
        except Exception:
            pass

    def closeEvent(self, event):
        if self.force_quit:
            event.accept()
            return
        if self.tray_icon and self.tray_icon.isVisible():
            event.ignore()
            self.hide_to_tray(notify=True)
        else:
            event.accept()
            self.exit_application_completely()

    @staticmethod
    def _fallback_instructions_html() -> str:
        return """
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8"><title>LifeOS Vault</title></head>
        <body style="background:#0B1120;color:#FAF7F0;font-family:sans-serif;padding:40px;">
            <h2>LifeOS Vault — Linux Native Host</h2>
            <p>Run <code>npm run build</code> to generate <code>dist_ui/index.html</code>, then launch <code>lifeos_linux_desktop.py</code>.</p>
        </body>
        </html>
        """


def main():
    os.environ.setdefault("QT_ENABLE_HIGHDPI_SCALING", "1")
    app = QApplication(sys.argv)
    app.setApplicationName("LifeOS Vault")
    app.setOrganizationName("LifeOS")
    app.setDesktopFileName("lifeos-vault")
    app.setQuitOnLastWindowClosed(False)

    xdg_data = Path(os.environ.get("XDG_DATA_HOME", Path.home() / ".local" / "share"))
    user_data_dir = xdg_data / "LifeOS_Vault_Linux"
    user_data_dir.mkdir(parents=True, exist_ok=True)

    png_path = user_data_dir / "lifeos_vault.png"
    app_icon = create_lifeos_qicon(png_path)
    app.setWindowIcon(app_icon)

    db = LifeOSDatabase(user_data_dir / "lifeos_vault.db")
    win = LifeOSVaultLinuxWindow(user_data_dir=user_data_dir, db=db, app_icon=app_icon)
    win.show()

    sys.exit(app.exec())


if __name__ == "__main__":
    main()
