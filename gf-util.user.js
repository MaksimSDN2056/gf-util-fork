// ==UserScript==
// @name         gf.util (Улучшенный форк)
// @namespace    http://tampermonkey.net/
// @version      1.2.0
// @description  Форк gf.util с современным Bento-дизайном, ИИ и поддержкой языков.
// @match        *://*.gofrag.ru/*
// @grant        none
// @run-at       document-end
// ==/UserScript==

(function() {
    'use strict';

    // ==========================================
    // ЛОКАЛИЗАЦИЯ
    // ==========================================
    const translations = {
        ru: {
            nav_home: "Главная",
            nav_ai: "ИИ-Помощник",
            nav_authors: "Соавторы",
            title_home: "Привет",
            title_ai: "ИИ-Помощник",
            title_authors: "Соавторы",
            title_settings: "Настройки",
            subtitle_home: "Форк v1.2.0 (Bento Edition)",
            status_sys: "Статус системы",
            status_ai: "ИИ-Помощник",
            status_parser: "Автопарсинг",
            status_theme: "Тёмная тема",
            status_ready: "Готов",
            status_wait: "Ожидание",
            status_on: "Вкл",
            status_off: "Выкл",
            btn_updates: "Обновления",
            card_github: "Исходники на GitHub",
            card_github_sub: "Открытый код и документация",
            card_changelog: "Что нового в v1.2.0",
            settings_theme: "Тема",
            settings_game: "Стр. игры",
            settings_cat: "Коты/Рыбы",
            settings_parser: "Автопарсинг",
            settings_misc: "Разное"
        },
        en: {
            nav_home: "Home",
            nav_ai: "AI Assistant",
            nav_authors: "Authors",
            title_home: "Hello",
            title_ai: "AI Assistant",
            title_authors: "Authors",
            title_settings: "Settings",
            subtitle_home: "Fork v1.2.0 (Bento Edition)",
            status_sys: "System Status",
            status_ai: "AI Assistant",
            status_parser: "Parser",
            status_theme: "Dark Theme",
            status_ready: "Ready",
            status_wait: "Idle",
            status_on: "On",
            status_off: "Off",
            btn_updates: "Updates",
            card_github: "Sources on GitHub",
            card_github_sub: "Open code & documentation",
            card_changelog: "What's new in v1.2.0",
            settings_theme: "Theme",
            settings_game: "Game Page",
            settings_cat: "Cats/Fish",
            settings_parser: "Parser",
            settings_misc: "Misc"
        }
    };

    let currentLang = localStorage.getItem('gfu_lang') || 'ru';

    let chatHistory = [];
    try {
        chatHistory = JSON.parse(localStorage.getItem('gfu_ai_history') || '[]');
    } catch(e) { chatHistory = []; }

    let isSnipping = false;

    // Ищем никнейм
    let currentUserName = "друг";
    const nameEl = document.querySelector('#gf-name-text, .gfk-top__name, .user-name, .profile-name, .header-profile-name');
    if (nameEl) {
        currentUserName = nameEl.innerText.trim().split('\n')[0];
    }

    // Уведомления
    const toast = document.createElement('div');
    toast.style.cssText = `position: fixed; bottom: 20px; right: 20px; background: #181B20; color: #F3F4F6; padding: 12px 16px; border-radius: 8px; font: 13px 'Segoe UI', sans-serif; z-index: 99999999; opacity: 0; pointer-events: none; transition: 0.3s; box-shadow: 0 4px 12px rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.07); border-left: 3px solid #2563EB;`;
    document.documentElement.appendChild(toast);

    function showToast(msg, color = '#2563EB', time = 3000) {
        toast.innerText = msg; toast.style.borderLeftColor = color; toast.style.opacity = '1';
        clearTimeout(window.gfToastTimeout); window.gfToastTimeout = setTimeout(() => toast.style.opacity = '0', time);
    }

    // Иконки (SVG)
    const icons = {
        home: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
        bot: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>`,
        users: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
        github: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>`,
        refresh: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>`,
        globe: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
        arrowUpRight: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17l9.2-9.2M17 17V7H7"/></svg>`,
        settings: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`
    };

    // Стили
    const styles = document.createElement('style');
    styles.textContent = `
        :root {
            --bg-main: #111317;
            --bg-sidebar: #0D0E11;
            --bg-card: #181B20;
            --bg-card-hover: #1E2229;
            --border-color: rgba(255, 255, 255, 0.07);
            --accent: #2563EB;
            --accent-hover: #3B82F6;
            --text-main: #F3F4F6;
            --text-muted: #9CA3AF;
        }

        #gfu-app {
            position: fixed; inset: 0; margin: auto;
            width: 720px; height: 500px;
            background: var(--bg-main);
            border: 1px solid var(--border-color);
            border-radius: 16px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.8);
            display: none; flex-direction: column;
            font-family: 'Segoe UI', Inter, -apple-system, sans-serif;
            color: var(--text-main);
            z-index: 999999999; overflow: hidden;
            transition: opacity 0.2s ease;
        }
        #gfu-app.active { display: flex; animation: fadeIn 0.2s ease; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

        .titlebar {
            background: var(--bg-sidebar); height: 40px;
            display: flex; justify-content: space-between; align-items: center;
            padding: 0 20px; font-size: 12px; font-weight: 600; color: var(--text-muted);
            border-bottom: 1px solid var(--border-color); cursor: grab;
        }
        .titlebar:active { cursor: grabbing; }
        .controls span { display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; cursor: pointer; transition: 0.2s; border-radius: 6px;}
        .controls span:hover { background: rgba(255,255,255,0.08); color: #fff; }
        .controls span.close:hover { background: #e81123; color: white; }

        .body { display: flex; flex: 1; overflow: hidden; }
        .sidebar {
            width: 210px; background: var(--bg-sidebar);
            border-right: 1px solid var(--border-color);
            display: flex; flex-direction: column; padding: 15px 10px; position: relative;
        }
        .nav {
            display: flex; align-items: center; gap: 10px;
            padding: 10px 12px; margin-bottom: 4px; cursor: pointer;
            border-radius: 8px; transition: 0.2s; font-weight: 500; font-size: 13px;
            color: var(--text-muted); position: relative;
        }
        .nav:hover { background: rgba(255, 255, 255, 0.04); color: var(--text-main); }
        .nav.active { background: rgba(255, 255, 255, 0.06); color: var(--text-main); }
        .nav.active::before {
            content: ''; position: absolute; left: 0; top: 50%; transform: translateY(-50%);
            width: 3px; height: 16px; background: var(--accent-hover); border-radius: 0 4px 4px 0;
        }

        .fish-balance {
            margin-top: auto; display: flex; align-items: center; justify-content: space-between;
            padding: 12px; background: var(--bg-card); border-radius: 8px; border: 1px solid var(--border-color);
            color: #10B981; font-weight: bold; font-size: 13px;
        }
        .fish-balance span:last-child { color: var(--text-muted); cursor: pointer; transition: 0.2s; display: flex; align-items: center;}
        .fish-balance span:last-child:hover { color: var(--text-main); transform: rotate(45deg); }

        .content { flex: 1; padding: 24px 30px; overflow-y: auto; display: none; flex-direction: column; min-width: 0; }
        .content.active { display: flex; }

        .content::-webkit-scrollbar, .ai-chat::-webkit-scrollbar { width: 6px; }
        .content::-webkit-scrollbar-track, .ai-chat::-webkit-scrollbar-track { background: transparent; }
        .content::-webkit-scrollbar-thumb, .ai-chat::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px; }
        .content::-webkit-scrollbar-thumb:hover, .ai-chat::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }

        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
        .title { font-size: 20px; font-weight: 600; color: var(--text-main); margin: 0 0 4px 0; letter-spacing: -0.3px; }
        .subtitle { font-size: 12px; color: var(--text-muted); margin: 0; }
        .header-actions { display: flex; gap: 8px; }

        .btn-ghost {
            display: inline-flex; align-items: center; gap: 6px;
            background: rgba(255, 255, 255, 0.04); color: var(--text-main);
            border: 1px solid rgba(255,255,255,0.1); padding: 6px 12px; border-radius: 6px;
            font-size: 13px; cursor: pointer; transition: 0.2s; font-family: inherit;
        }
        .btn-ghost:hover { background: rgba(255, 255, 255, 0.08); }

        .bento-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .bento-card {
            background: var(--bg-card); border: 1px solid var(--border-color);
            border-radius: 12px; padding: 16px; transition: 0.2s;
            text-decoration: none; color: inherit; display: flex; flex-direction: column;
        }
        .bento-card:hover { background: var(--bg-card-hover); }
        .bento-full { grid-column: 1 / -1; }

        .card-title { font-size: 15px; font-weight: 600; margin: 0 0 12px 0; display: flex; align-items: center; justify-content: space-between;}

        .status-row { display: flex; align-items: center; justify-content: space-between; font-size: 13px; padding: 8px 0; border-bottom: 1px solid rgba(255,255,255,0.04); }
        .status-row:last-child { border-bottom: none; padding-bottom: 0; }
        .status-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; margin-right: 8px; }
        .dot-green { background: #10B981; box-shadow: 0 0 8px rgba(16, 185, 129, 0.4); }
        .dot-gray { background: #4B5563; }

        .github-link { display: flex; align-items: center; gap: 12px; text-decoration: none; color: inherit; }
        .github-link .icon-wrap { background: rgba(255,255,255,0.05); padding: 10px; border-radius: 8px; }
        .github-link .text-wrap { flex: 1; }
        .github-link .arrow { color: var(--text-muted); transition: 0.2s; }
        .github-link:hover .arrow { color: var(--text-main); transform: translate(2px, -2px); }

        .changelog { font-size: 13px; color: var(--text-muted); line-height: 1.6; }
        .changelog b { color: var(--text-main); }

        .row { display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--border-color); gap: 10px; }
        .row > span { flex-shrink: 0; font-weight: 500; font-size: 13px; }

        .switch { position: relative; width: 40px; height: 22px; }
        .switch input { opacity: 0; width: 0; height: 0; }
        .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #4B5563; transition: .3s; border-radius: 22px; }
        .slider:before { position: absolute; content: ""; height: 16px; width: 16px; left: 3px; bottom: 3px; background-color: white; transition: .3s; border-radius: 50%; }
        input:checked + .slider { background-color: var(--accent); }
        input:checked + .slider:before { transform: translateX(18px); }

        select { background: var(--bg-main); color: var(--text-main); border: 1px solid var(--border-color); padding: 6px 10px; border-radius: 6px; outline: none; font-family: inherit; width: 140px; font-size: 13px;}
        select:focus { border-color: var(--accent); }
        #gfu-app select option { background-color: var(--bg-main); color: var(--text-main); }

        .act-btn { background: rgba(255,255,255,0.05); color: var(--text-main); border: 1px solid var(--border-color); padding: 10px; border-radius: 8px; cursor: pointer; width: 100%; margin-top: 10px; transition: 0.2s; font-weight: 500; font-family: inherit; font-size: 13px;}
        .act-btn:hover { background: rgba(255,255,255,0.08); }

        textarea { width: 100%; height: 100px; background: var(--bg-main); color: var(--accent-hover); border: 1px solid var(--border-color); border-radius: 8px; margin-top: 10px; padding: 12px; font-family: monospace; font-size: 12px; resize: none; box-sizing: border-box; }

        .author { display: flex; align-items: center; gap: 15px; padding: 12px; background: var(--bg-card); border-radius: 10px; margin-bottom: 10px; border: 1px solid var(--border-color);}
        .avatar { width: 36px; height: 36px; background: var(--accent); border-radius: 50%; display: flex; justify-content: center; align-items: center; color: #fff; font-weight: bold; font-size: 14px; }

        .ai-chat { flex: 1; overflow-y: auto; background: var(--bg-main); border: 1px solid var(--border-color); border-radius: 10px; padding: 15px; display: flex; flex-direction: column; gap: 12px; margin-bottom: 12px; }
        .ai-msg { padding: 10px 14px; border-radius: 12px; max-width: 85%; word-wrap: break-word; line-height: 1.4; font-size: 13px; animation: slideIn 0.2s ease;}
        @keyframes slideIn { from { opacity: 0; transform: translateY(5px); } to { opacity: 1; transform: translateY(0); } }
        .ai-msg.user { align-self: flex-end; background: var(--accent); color: #fff; border-bottom-right-radius: 4px; }
        .ai-msg.bot { align-self: flex-start; background: var(--bg-card); border: 1px solid var(--border-color); color: var(--text-main); border-bottom-left-radius: 4px; }
        .ai-input { display: flex; gap: 10px; }
        .ai-input input { flex: 1; padding: 10px 15px; background: var(--bg-main); color: #fff; border: 1px solid var(--border-color); border-radius: 8px; outline: none; transition: 0.2s; font-family: inherit; font-size: 13px;}
        .ai-input input:focus { border-color: var(--accent); }
        .ai-input button { padding: 10px 20px; background: var(--accent); color: #fff; border: none; border-radius: 8px; cursor: pointer; transition: 0.2s; font-weight: bold; font-family: inherit;}
        .ai-input button:hover { background: var(--accent-hover); }

        /* Модальное окно настроек */
        .modal-overlay {
            position: absolute; inset: 0; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px);
            display: none; justify-content: center; align-items: center; z-index: 100;
            opacity: 0; transition: opacity 0.2s ease;
        }
        .modal-overlay.active { display: flex; opacity: 1; }
        .modal-content {
            background: var(--bg-main); width: 460px; border-radius: 12px;
            border: 1px solid var(--border-color); box-shadow: 0 10px 40px rgba(0,0,0,0.5);
            padding: 20px; transform: translateY(10px); transition: transform 0.2s ease;
        }
        .modal-overlay.active .modal-content { transform: translateY(0); }
        .modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; }
        .modal-header h2 { margin: 0; font-size: 18px; color: var(--text-main); }
        .modal-close { cursor: pointer; color: var(--text-muted); transition: 0.2s; font-size: 20px; line-height: 1; }
        .modal-close:hover { color: var(--text-main); }
        .modal-tabs { display: flex; gap: 5px; margin-bottom: 15px; border-bottom: 1px solid var(--border-color); padding-bottom: 10px; overflow-x: auto;}
        .modal-tab { padding: 6px 12px; border-radius: 6px; cursor: pointer; font-size: 13px; color: var(--text-muted); transition: 0.2s; white-space: nowrap;}
        .modal-tab:hover { background: rgba(255,255,255,0.05); }
        .modal-tab.active { background: var(--accent); color: #fff; }
        .modal-body-content { display: none; }
        .modal-body-content.active { display: block; }

        html.gfu-dark-mode body > *:not(#gfu-app) { filter: invert(0.92) hue-rotate(180deg); }
        html.gfu-dark-mode body > *:not(#gfu-app) img { filter: invert(1) hue-rotate(180deg) !important; }
    `;
    document.head.appendChild(styles);

    // HTML
    const app = document.createElement('div');
    app.id = 'gfu-app';
    app.innerHTML = `
        <div class="titlebar" id="drag">
            <div>gf.util v1.2.0</div>
            <div class="controls"><span class="close" id="close">✕</span></div>
        </div>
        <div class="body">
            <div class="sidebar">
                <div class="nav active" data-tab="home">${icons.home} <span data-i18n="nav_home">Главная</span></div>
                <div class="nav" data-tab="ai">${icons.bot} <span data-i18n="nav_ai">ИИ-Помощник</span></div>
                <div class="nav" data-tab="authors">${icons.users} <span data-i18n="nav_authors">Соавторы</span></div>

                <div class="fish-balance">
                    <span id="fish-count">🐟 ...</span>
                    <span id="btn-settings" title="Настройки">${icons.settings}</span>
                </div>
            </div>

            <div class="content active" id="tab-home">
                <div class="header">
                    <div>
                        <h1 class="title" id="gfu-greeting">Привет!</h1>
                        <p class="subtitle" data-i18n="subtitle_home">Форк v1.2.0 (Bento Edition)</p>
                    </div>
                    <div class="header-actions">
                        <button class="btn-ghost" id="btn-update">${icons.refresh} <span data-i18n="btn_updates">Обновления</span></button>
                        <button class="btn-ghost" id="btn-lang">${icons.globe} <span id="lang-text">RU</span></button>
                    </div>
                </div>

                <div class="bento-grid">
                    <div class="bento-card">
                        <h3 class="card-title" data-i18n="status_sys">Статус системы</h3>
                        <div class="status-row">
                            <span><span class="status-dot dot-green"></span><span data-i18n="status_ai">ИИ-Помощник</span></span>
                            <span style="color:var(--text-muted)" data-i18n="status_ready">Готов</span>
                        </div>
                        <div class="status-row">
                            <span><span class="status-dot dot-green"></span><span data-i18n="status_parser">Автопарсинг</span></span>
                            <span style="color:var(--text-muted)" data-i18n="status_wait">Ожидание</span>
                        </div>
                        <div class="status-row">
                            <span><span class="status-dot" id="status-dark-dot"></span><span data-i18n="status_theme">Тёмная тема</span></span>
                            <span style="color:var(--text-muted)" id="status-dark-text" data-i18n="status_off">Выкл</span>
                        </div>
                        <div class="status-row">
                            <span><span class="status-dot dot-green"></span>Скриншот</span>
                            <span style="color:var(--text-muted)">Клавиша L</span>
                        </div>
                    </div>

                    <a href="https://github.com/MaksimSDN2056/gf-util-fork" target="_blank" class="bento-card github-link">
                        <div class="icon-wrap">${icons.github}</div>
                        <div class="text-wrap">
                            <div class="card-title" style="margin:0;" data-i18n="card_github">Исходники на GitHub</div>
                            <div style="font-size:12px; color:var(--text-muted); margin-top:4px;" data-i18n="card_github_sub">Открытый код и документация</div>
                        </div>
                        <div class="arrow">${icons.arrowUpRight}</div>
                    </a>

                    <div class="bento-card bento-full">
                        <h3 class="card-title" data-i18n="card_changelog">Что нового в v1.2.0</h3>
                        <div class="changelog">
                            <b>• Настройки:</b> Вынесены в отдельное модальное окно (шестеренка).<br>
                            <b>• Локализация:</b> Добавлена поддержка английского языка.<br>
                            <b>• Фиксы:</b> Починено отображение баланса рыбов и выбор шрифта.
                        </div>
                    </div>
                </div>
            </div>

            <div class="content" id="tab-ai">
                <div class="header">
                    <div><h1 class="title" data-i18n="title_ai">ИИ-Помощник</h1><p class="subtitle">Google Gemini</p></div>
                    <button class="btn-ghost" id="ai-clear">Очистить</button>
                </div>
                <div class="row" style="border-bottom: none; padding: 0 0 15px 0;">
                    <input type="password" id="ai-api-key" placeholder="Google API Key (AIzaSy...)" style="width: 100%; padding: 10px 15px; background: var(--bg-main); color: #fff; border: 1px solid var(--border-color); border-radius: 8px; outline: none; font-size: 12px;">
                </div>
                <div class="ai-chat" id="ai-history"></div>
                <div class="ai-input"><input type="text" id="ai-input" placeholder="Задай вопрос ИИ..."><button id="ai-send">➤</button></div>
            </div>

            <div class="content" id="tab-authors">
                <div class="header"><div><h1 class="title" data-i18n="title_authors">Соавторы</h1></div></div>
                <div class="author"><div class="avatar" style="background:#e81123;">P</div><div><b>_PERFECT_</b><br><small style="color:var(--text-muted)">Идеи</small></div></div>
                <div class="author"><div class="avatar" style="background:#28a745;">N</div><div><b>nunemusegan-bot</b><br><small style="color:var(--text-muted)">Код</small></div></div>
                <div class="author"><div class="avatar" style="background:var(--accent);">M</div><div><b>MaksimSDN2056</b><br><small style="color:var(--text-muted)">Доработка и дизайн</small></div></div>
            </div>
        </div>

        <!-- МОДАЛЬНОЕ ОКНО НАСТРОЕК -->
        <div class="modal-overlay" id="settings-modal">
            <div class="modal-content">
                <div class="modal-header">
                    <h2 data-i18n="title_settings">Настройки</h2>
                    <span class="modal-close" id="close-settings">✕</span>
                </div>

                <div class="modal-tabs">
                    <div class="modal-tab active" data-stab="theme" data-i18n="settings_theme">Тема</div>
                    <div class="modal-tab" data-stab="game" data-i18n="settings_game">Стр. игры</div>
                    <div class="modal-tab" data-stab="cat" data-i18n="settings_cat">Коты/Рыбы</div>
                    <div class="modal-tab" data-stab="parser" data-i18n="settings_parser">Парсер</div>
                    <div class="modal-tab" data-stab="misc" data-i18n="settings_misc">Разное</div>
                </div>

                <div class="modal-body-content active" id="stab-theme">
                    <div class="row"><span data-i18n="status_theme">Темная тема</span><label class="switch"><input type="checkbox" id="t-dark"><span class="slider"></span></label></div>
                    <div class="row"><span>Шрифт</span><select id="t-font"><option value="default">По умолч.</option><option value="Arial">Arial</option><option value="Courier">Courier</option><option value="Georgia">Georgia</option></select></div>
                    <div class="row"><span>Акцент</span><select id="t-accent"><option value="#2563EB">Синий</option><option value="#DC2626">Красный</option><option value="#10B981">Зеленый</option></select></div>
                </div>

                <div class="modal-body-content" id="stab-game">
                    <button class="act-btn" id="btn-copy-title">Скопировать название</button>
                    <button class="act-btn" id="btn-copy-magnet">Скопировать Magnet</button>
                </div>

                <div class="modal-body-content" id="stab-cat">
                    <div class="row">
                        <span>Скин кота</span>
                        <div style="display:flex; gap:8px;">
                            <button id="s-normal" class="btn-ghost" style="margin:0;">Обычный</button>
                            <button id="s-neon" class="btn-ghost" style="margin:0; color: #00ffcc; border-color: #00ffcc;">Неон</button>
                        </div>
                    </div>
                </div>

                <div class="modal-body-content" id="stab-parser">
                    <button class="act-btn" id="btn-parse">Запустить парсинг</button>
                    <textarea id="parse-res" readonly placeholder="Результаты появятся здесь..."></textarea>
                </div>

                <div class="modal-body-content" id="stab-misc">
                    <div class="row"><span>Отправка по Enter</span><label class="switch"><input type="checkbox" id="m-enter"><span class="slider"></span></label></div>
                    <button class="act-btn" id="btn-screenshot" style="margin-top: 15px; display: flex; align-items: center; justify-content: center; gap: 8px;">
                        📸 Сделать скриншот (L)
                    </button>
                </div>
            </div>
        </div>
    `;
    document.documentElement.appendChild(app);

    // ==========================================
    // ФУНКЦИИ ПЕРЕВОДА И ЛОКАЛИЗАЦИИ
    // ==========================================
    function applyLanguage(lang) {
        currentLang = lang;
        localStorage.setItem('gfu_lang', lang);
        document.getElementById('lang-text').innerText = lang.toUpperCase();

        const dict = translations[lang];
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (dict[key]) el.innerText = dict[key];
        });

        // Обновляем приветствие
        if (currentUserName !== "друг") {
            document.getElementById('gfu-greeting').innerText = lang === 'ru' ? `Привет, ${currentUserName}` : `Hello, ${currentUserName}`;
        } else {
            document.getElementById('gfu-greeting').innerText = lang === 'ru' ? 'Привет!' : 'Hello!';
        }

        // Обновляем статус темы
        const isDark = document.getElementById('t-dark').checked;
        document.getElementById('status-dark-text').innerText = isDark ? dict.status_on : dict.status_off;
    }

    document.getElementById('btn-lang').onclick = () => {
        applyLanguage(currentLang === 'ru' ? 'en' : 'ru');
    };

    // ==========================================
    // МОДАЛЬНОЕ ОКНО
    // ==========================================
    const modal = document.getElementById('settings-modal');
    document.getElementById('btn-settings').onclick = () => modal.classList.add('active');
    document.getElementById('close-settings').onclick = () => modal.classList.remove('active');
    modal.onclick = (e) => { if(e.target === modal) modal.classList.remove('active'); };

    // Вкладки внутри модалки
    document.querySelectorAll('.modal-tab').forEach(tab => {
        tab.onclick = () => {
            document.querySelectorAll('.modal-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.modal-body-content').forEach(c => c.classList.remove('active'));
            tab.classList.add('active');
            document.getElementById(`stab-${tab.dataset.stab}`).classList.add('active');
        };
    });

        // ==========================================
    // БАЛАНС РЫБОВ (Точный поиск по классу)
    // ==========================================
    function updateFishBalance() {
        const el = document.getElementById('fish-count');
        if (!el) return;

        // Ищем элемент с точным классом, который ты скинул
        const balanceElement = document.querySelector('.gf-fc2__fish-num');

        if (balanceElement) {
            // Если элемент есть на странице (мы в профиле или в чате с сайдбаром)
            const bal = balanceElement.innerText.trim();
            localStorage.setItem('gfu_bal', bal);
            el.innerText = `🐟 ${bal}`;
        } else {
            // Если элемента нет (например, мы на странице без сайдбара),
            // показываем последнее сохраненное значение
            const saved = localStorage.getItem('gfu_bal') || '—';
            el.innerText = `🐟 ${saved}`;
        }
    }

    // Запускаем сразу, а затем проверяем каждые 2 секунды
    setTimeout(updateFishBalance, 500);
    setInterval(updateFishBalance, 2000);

    // Вкладки
    document.querySelectorAll('.nav').forEach(nav => {
        nav.onclick = () => {
            document.querySelectorAll('.nav').forEach(n => n.classList.remove('active'));
            document.querySelectorAll('.content').forEach(c => c.classList.remove('active'));
            nav.classList.add('active');
            document.getElementById(`tab-${nav.dataset.tab}`).classList.add('active');
        };
    });

    // Проверка обновлений
    document.getElementById('btn-update').onclick = async () => {
        showToast(currentLang === 'ru' ? 'Проверка...' : 'Checking...');
        try {
            const text = await (await fetch('https://raw.githubusercontent.com/MaksimSDN2056/gf-util-fork/main/gf-util.user.js')).text();
            const match = text.match(/@version\s+([\d.]+)/);

            if (!match) throw new Error("Error");
            const remoteVer = match[1];
            const currentVer = '1.2.0';

            const compareVersions = (v1, v2) => {
                const p1 = v1.split('.').map(Number);
                const p2 = v2.split('.').map(Number);
                for (let i = 0; i < Math.max(p1.length, p2.length); i++) {
                    const num1 = p1[i] || 0;
                    const num2 = p2[i] || 0;
                    if (num1 > num2) return 1;
                    if (num1 < num2) return -1;
                }
                return 0;
            };

            if (compareVersions(remoteVer, currentVer) > 0) {
                if (confirm(`Вышла версия v${remoteVer}. Перейти на GitHub?`)) {
                    window.open('https://github.com/MaksimSDN2056/gf-util-fork', '_blank');
                }
            } else {
                showToast(currentLang === 'ru' ? 'У вас последняя версия!' : 'You have the latest version!', '#10B981');
            }
        } catch (e) { showToast('Error', '#e81123'); }
    };

    // Темная тема
    const tDark = document.getElementById('t-dark');
    function applyDarkTheme(isDark) {
        if (isDark) document.documentElement.classList.add('gfu-dark-mode');
        else document.documentElement.classList.remove('gfu-dark-mode');
        localStorage.setItem('gf_dark', isDark);

        const dot = document.getElementById('status-dark-dot');
        const txt = document.getElementById('status-dark-text');
        if (dot && txt) {
            if (isDark) {
                dot.className = 'status-dot dot-green';
                txt.innerText = currentLang === 'ru' ? 'Вкл' : 'On';
            } else {
                dot.className = 'status-dot dot-gray';
                txt.innerText = currentLang === 'ru' ? 'Выкл' : 'Off';
            }
        }
    }
    tDark.checked = localStorage.getItem('gf_dark') === 'true';
    applyDarkTheme(tDark.checked);
    tDark.onchange = (e) => { applyDarkTheme(e.target.checked); };

    // Шрифт (с принудительным применением)
    const customFontStyle = document.createElement('style');
    document.head.appendChild(customFontStyle);
    function applyFont(fontName) {
        if (fontName === 'default') {
            customFontStyle.textContent = '';
            localStorage.removeItem('gfu_font');
        } else {
            customFontStyle.textContent = `body *:not(#gfu-app):not(#gfu-app *) { font-family: '${fontName}', sans-serif !important; }`;
            localStorage.setItem('gfu_font', fontName);
        }
    }
    const fontSelect = document.getElementById('t-font');
    const savedFont = localStorage.getItem('gfu_font') || 'default';
    fontSelect.value = savedFont;
    applyFont(savedFont);
    fontSelect.onchange = (e) => applyFont(e.target.value);

    // Акцент
    document.getElementById('t-accent').onchange = (e) => {
        app.style.setProperty('--accent', e.target.value);
        localStorage.setItem('gfu_accent', e.target.value);
    };
    if (localStorage.getItem('gfu_accent')) app.style.setProperty('--accent', localStorage.getItem('gfu_accent'));

    // Копирование и парсер
    document.getElementById('btn-parse').onclick = () => {
        const l = Array.from(document.querySelectorAll('a[href^="magnet:"]')).map(a => a.href);
        document.getElementById('parse-res').value = l.length ? l.join('\n') : 'Нет ссылок.';
        showToast(`Найдено: ${l.length}`);
    };
    document.getElementById('btn-copy-title').onclick = () => navigator.clipboard.writeText(document.title.replace(/Скачать|торрент/gi, '').trim()).then(() => showToast('OK'));
    document.getElementById('btn-copy-magnet').onclick = () => {
        const m = document.querySelector('a[href^="magnet:"]');
        if (m) navigator.clipboard.writeText(m.href).then(() => showToast('OK'));
        else showToast('Нет ссылки', '#e81123');
    };

    // По Enter и Скины
    const mEnter = document.getElementById('m-enter');
    mEnter.checked = localStorage.getItem('gf_enter') === 'true';
    mEnter.onchange = (e) => localStorage.setItem('gf_enter', e.target.checked);
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey && mEnter.checked && document.activeElement.tagName === 'INPUT') {
            const form = document.activeElement.closest('form');
            if (form) form.querySelector('button[type="submit"]')?.click();
            document.getElementById('btn-screenshot').onclick = () => {
            document.getElementById('settings-modal').classList.remove('active');
        takeSnip();
    };
        }
    });
    document.getElementById('s-neon').onclick = () => { const img = document.querySelector('.user-cat-avatar img, .my-cat img'); if(img) { img.style.filter = 'hue-rotate(90deg) saturate(3)'; img.style.boxShadow = '0 0 15px #00ffcc'; } };
    document.getElementById('s-normal').onclick = () => { const img = document.querySelector('.user-cat-avatar img, .my-cat img'); if(img) { img.style.filter = 'none'; img.style.boxShadow = 'none'; } };

    // ИИ
    const aiIn = document.getElementById('ai-input');
    const aiHist = document.getElementById('ai-history');
    const aiKeyInput = document.getElementById('ai-api-key');
    if (localStorage.getItem('gfu_ai_key')) aiKeyInput.value = localStorage.getItem('gfu_ai_key');
    aiKeyInput.addEventListener('change', () => localStorage.setItem('gfu_ai_key', aiKeyInput.value.trim()));

    function renderAI() {
        aiHist.innerHTML = '';
        if (!chatHistory.length) addMsg(currentLang === 'ru' ? 'Привет! Вставь свой API-ключ Google выше.' : 'Hello! Insert your Google API key above.', 'bot');
        else chatHistory.forEach(m => addMsg(m.content, m.role === 'assistant' ? 'bot' : m.role));
    }
    function addMsg(txt, role) {
        const d = document.createElement('div');
        d.className = `ai-msg ${role}`; d.innerText = txt;
        aiHist.appendChild(d); aiHist.scrollTop = aiHist.scrollHeight;
        return d;
    }
    document.getElementById('ai-clear').onclick = () => { chatHistory = []; localStorage.removeItem('gfu_ai_history'); renderAI(); };

    async function sendAI() {
        const text = aiIn.value.trim(); if (!text) return;
        const apiKey = localStorage.getItem('gfu_ai_key') || aiKeyInput.value.trim();
        if (!apiKey) { showToast('Вставьте API-ключ Google!', '#e81123'); return; }

        addMsg(text, 'user'); aiIn.value = '';
        const load = addMsg('Думает...', 'bot'); load.style.color = '#888';

        const messages = [
            { role: "system", content: `You are a helpful AI assistant on gofrag.ru. Call the user ${currentUserName}. Reply briefly.` },
            ...chatHistory.slice(-4),
            { role: "user", content: text }
        ];

        try {
            const response = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
                body: JSON.stringify({ model: "gemini-3.5-flash", messages: messages })
            });
            if (!response.ok) throw new Error("API Error");

            const data = await response.json();
            const reply = data.choices[0].message.content;
            load.innerText = reply; load.style.color = 'var(--text-main)';

            chatHistory.push({role: 'user', content: text}, {role: 'assistant', content: reply});
            if (chatHistory.length > 8) chatHistory = chatHistory.slice(-8);
            localStorage.setItem('gfu_ai_history', JSON.stringify(chatHistory));
        } catch (e) {
            load.innerText = 'Ошибка: ' + e.message; load.style.color = '#e81123';
        }
    }
    document.getElementById('ai-send').onclick = sendAI;
    aiIn.onkeypress = (e) => { if (e.key === 'Enter') sendAI(); };

    // Перетаскивание
    const drag = document.getElementById('drag');
    let dragOk = false, startX, startY, currentX = 0, currentY = 0;
    if (localStorage.getItem('gfu_ver') !== '1.2.0') {
        localStorage.removeItem('gfu_x'); localStorage.removeItem('gfu_y'); localStorage.setItem('gfu_ver', '1.2.0');
    }
    if (localStorage.getItem('gfu_x') && localStorage.getItem('gfu_y')) {
        currentX = parseInt(localStorage.getItem('gfu_x')) || 0;
        currentY = parseInt(localStorage.getItem('gfu_y')) || 0;
        app.style.transform = `translate(${currentX}px, ${currentY}px)`;
    }
    drag.onmousedown = (e) => { if (e.target.closest('.controls')) return; dragOk = true; startX = e.clientX - currentX; startY = e.clientY - currentY; app.style.transition = 'none'; };
    document.onmousemove = (e) => { if (dragOk) { currentX = e.clientX - startX; currentY = e.clientY - startY; app.style.transform = `translate(${currentX}px, ${currentY}px)`; } };
    document.onmouseup = () => { if (dragOk) { dragOk = false; app.style.transition = 'opacity 0.2s ease'; localStorage.setItem('gfu_x', currentX); localStorage.setItem('gfu_y', currentY); } };

    document.getElementById('close').onclick = () => app.classList.remove('active');
    document.getElementById('btn-screenshot').onclick = () => {
        document.getElementById('settings-modal').classList.remove('active');
        setTimeout(() => { takeSnip(); }, 100);
    };

    document.addEventListener('keydown', (e) => {
        if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') return;
        if (e.code === 'KeyP') app.classList.toggle('active');
        if (e.code === 'KeyL') takeSnip();
    });

    // Скриншот
    async function takeSnip() {
        if (isSnipping) return; isSnipping = true; showToast('Выбор экрана...');
        try {
            const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
            const v = document.createElement('video'); v.srcObject = stream; v.play();
            v.onplaying = () => setTimeout(() => {
                const c = document.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight;
                c.getContext('2d').drawImage(v, 0, 0); stream.getTracks().forEach(t => t.stop());
                crop(c);
            }, 200);
        } catch { isSnipping = false; }
    }
    function crop(src) {
        const ov = document.createElement('div'); ov.style.cssText = `position:fixed;inset:0;background:#000;z-index:9999999999;cursor:crosshair;display:flex;justify-content:center;align-items:center;`;
        const bg = document.createElement('canvas'); bg.width = src.width; bg.height = src.height;
        bg.style.cssText = `max-width:100vw;max-height:100vh;object-fit:contain;pointer-events:none;`; bg.getContext('2d').drawImage(src, 0, 0);
        ov.appendChild(bg);
        const sel = document.createElement('div'); sel.style.cssText = `position:absolute;border:2px solid #2563EB;background:rgba(37,99,235,0.2);display:none;pointer-events:none;box-shadow:0 0 0 9999px rgba(0,0,0,0.7);`;
        ov.appendChild(sel); document.body.appendChild(ov);
        let d = false, px, py;
        ov.onmousedown = (e) => { d = true; const r = bg.getBoundingClientRect(); px = Math.max(r.left, Math.min(e.clientX, r.right)); py = Math.max(r.top, Math.min(e.clientY, r.bottom)); sel.style.display = 'block'; sel.style.left = px + 'px'; sel.style.top = py + 'px'; sel.style.width = '0'; sel.style.height = '0'; };
        ov.onmousemove = (e) => { if (!d) return; const r = bg.getBoundingClientRect(); const cx = Math.max(r.left, Math.min(e.clientX, r.right)), cy = Math.max(r.top, Math.min(e.clientY, r.bottom)); const x = Math.min(px, cx), y = Math.min(py, cy); sel.style.left = x + 'px'; sel.style.top = y + 'px'; sel.style.width = Math.abs(cx - px) + 'px'; sel.style.height = Math.abs(cy - py) + 'px'; };
        ov.onmouseup = (e) => { if (!d) return; d = false; const r = bg.getBoundingClientRect(); const cx = Math.max(r.left, Math.min(e.clientX, r.right)), cy = Math.max(r.top, Math.min(e.clientY, r.bottom)); const w = Math.abs(cx - px), h = Math.abs(cy - py); ov.remove(); isSnipping = false; if (w < 10 || h < 10) return;
            const scX = src.width / r.width, scY = src.height / r.height; const c = document.createElement('canvas'); c.width = w * scX; c.height = h * scY;
            c.getContext('2d').drawImage(src, (Math.min(px, cx) - r.left) * scX, (Math.min(py, cy) - r.top) * scY, w * scX, h * scY, 0, 0, w * scX, h * scY);
            c.toBlob(b => navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]).then(() => showToast('📸 В буфере (Win+V)!')));
        };
    }

    // Инициализация
    applyLanguage(currentLang);
    renderAI();
    if (localStorage.getItem('gfu_active') === 'true') app.classList.add('active');
    app.addEventListener('click', () => localStorage.setItem('gfu_active', app.classList.contains('active')));

})();
