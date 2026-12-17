/**
 * iHRONE HRMS - Unified Light ERP Sidebar & Shell (Vanilla JS)
 * Matches production iHRONE HRMS layout:
 * - Light Sidebar with iHRONE Logo + Menu/Favorites Tabs
 * - Parent Menu "Tuyển dụng" placed after "Bảng điều khiển" and before "Master Data"
 * - Collapsible rail mode («), Star favorites, Fullscreen, Logout, and shared Toast
 */
(function (global) {
    'use strict';

    const SHELL_PREF_KEY = 'ihrone_shell_prefs_v1';

    const I18N_LABELS = {
        VI: {
            dashboard: 'Bảng điều khiển',
            recruitment: 'Tuyển dụng',
            recOverview: 'Tổng quan tuyển dụng',
            recRequisitions: 'Đơn tuyển dụng',
            recCandidates: 'Hồ sơ ứng viên',
            recInterviews: 'Lịch phỏng vấn',
            recTalentPool: 'Ngân hàng ứng viên',
            recCareers: 'Cổng tuyển dụng',
            masterData: 'Master Data',
            coreHr: 'Thông tin nhân sự',
            attendance: 'Chấm công',
            payroll: 'Bảng lương',
            system: 'Hệ thống',
            accounts: 'Quản lý tài khoản & phân quyền',
            notifications: 'Thông báo',
            reports: 'Báo cáo',
            logout: 'Đăng xuất',
            todaySuffix: 'hôm nay',
            favoritesEmpty: 'Chưa có mục yêu thích nào. Nhấn biểu tượng ☆ ở mục Tuyển dụng để ghim nhanh.',
            coreNotice: 'đang thuộc phân hệ iHRONE Core (hiện đang ở phân hệ Tuyển dụng).',
            resetDataLabel: 'Khôi phục dữ liệu mẫu Tuyển dụng'
        },
        EN: {
            dashboard: 'Dashboard',
            recruitment: 'Recruitment',
            recOverview: 'Recruitment Overview',
            recRequisitions: 'Job Requisitions',
            recCandidates: 'Candidate Pipeline (ATS)',
            recInterviews: 'Interview Schedule',
            recTalentPool: 'Talent Pool',
            recCareers: 'Careers Portal',
            masterData: 'Master Data',
            coreHr: 'Employee Records',
            attendance: 'Time & Attendance',
            payroll: 'Payroll',
            system: 'System',
            accounts: 'Accounts & Permissions',
            notifications: 'Notifications',
            reports: 'Reports',
            logout: 'Log out',
            todaySuffix: 'today',
            favoritesEmpty: 'No favorites pinned yet. Click ☆ on a Recruitment item to pin it here.',
            coreNotice: 'belongs to iHRONE Core (currently viewing Recruitment module).',
            resetDataLabel: 'Reset Recruitment Demo Data'
        },
        KR: {
            dashboard: '대시보드',
            recruitment: '채용 관리',
            recOverview: '채용 현황 요약',
            recRequisitions: '채용 요청서',
            recCandidates: '지원자 관리 (ATS)',
            recInterviews: '면접 일정',
            recTalentPool: '인재풀',
            recCareers: '채용 포털',
            masterData: '마스터 데이터',
            coreHr: '인사 정보',
            attendance: '근태 관리',
            payroll: '급여 관리',
            system: '시스템',
            accounts: '계정 및 권한 관리',
            notifications: '알림',
            reports: '보고서',
            logout: '로그아웃',
            todaySuffix: '오늘',
            favoritesEmpty: '즐겨찾기가 없습니다. 채용 메뉴의 ☆ 아이콘을 눌러 고정하세요.',
            coreNotice: '메뉴는 iHRONE Core 모듈입니다 (현재 채용 모듈 이용 중).',
            resetDataLabel: '채용 데모 데이터 초기화'
        }
    };

    let currentActiveMenu = 'dashboard';
    let isMobileOpen = false;

    function loadPrefs() {
        try {
            const raw = localStorage.getItem(SHELL_PREF_KEY);
            const parsed = raw ? JSON.parse(raw) : {};
            return {
                collapsed: Boolean(parsed.collapsed),
                activeTab: parsed.activeTab === 'favorites' ? 'favorites' : 'menu',
                expandedGroups: Array.isArray(parsed.expandedGroups) ? parsed.expandedGroups : ['recruitment'],
                favorites: Array.isArray(parsed.favorites) ? parsed.favorites : ['dashboard', 'candidates', 'interviews']
            };
        } catch (e) {
            return {
                collapsed: false,
                activeTab: 'menu',
                expandedGroups: ['recruitment'],
                favorites: ['dashboard', 'candidates', 'interviews']
            };
        }
    }

    function savePrefs(prefs) {
        try {
            localStorage.setItem(SHELL_PREF_KEY, JSON.stringify(prefs));
        } catch (e) {
            // ignore storage errors
        }
    }

    function getLabels() {
        const lang = global.IHRONE_STORE ? global.IHRONE_STORE.getLang() : 'VI';
        return I18N_LABELS[lang] || I18N_LABELS.VI;
    }

    function showShellToast(message) {
        let toastEl = document.getElementById('ihrone-shell-toast');
        if (!toastEl) {
            toastEl = document.createElement('div');
            toastEl.id = 'ihrone-shell-toast';
            toastEl.className = 'fixed bottom-5 right-5 z-[80] flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-[#0f5679] text-white text-xs sm:text-sm font-medium shadow-xl border border-white/15 transition-all';
            document.body.appendChild(toastEl);
        }
        toastEl.innerHTML = `
            <span class="w-5 h-5 rounded-md bg-white/15 flex items-center justify-center shrink-0">
                <i data-lucide="info" class="w-3.5 h-3.5"></i>
            </span>
            <span>${message}</span>
        `;
        toastEl.classList.remove('hidden');
        if (global.lucide) global.lucide.createIcons();
        clearTimeout(toastEl._timer);
        toastEl._timer = setTimeout(() => toastEl.classList.add('hidden'), 3200);
    }

    function getMenuTree() {
        const t = getLabels();
        const counts = global.IHRONE_STORE
            ? global.IHRONE_STORE.getSidebarCounts()
            : { requisitionsCount: 8, publishedCount: 4, applicationsCount: 10, todayInterviewsCount: 3, talentPoolCount: 8 };

        return [
            {
                id: 'core-dashboard',
                label: t.dashboard,
                icon: 'layout-grid',
                children: [
                    { label: 'Dashboard tổng quan nhân sự', stub: true },
                    { label: 'Dashboard Lương và chi phí', stub: true },
                    { label: 'Dashboard Hồ sơ và hợp đồng', stub: true },
                    { label: 'Dashboard Nghỉ phép', stub: true },
                    { label: 'Dashboard chấm công', stub: true }
                ]
            },
            {
                id: 'recruitment',
                label: t.recruitment,
                icon: 'user-plus',
                isRecruitmentGroup: true,
                children: [
                    { key: 'dashboard', label: t.recOverview, href: 'index.html', badge: '' },
                    { key: 'requisitions', label: t.recRequisitions, href: 'requisitions.html', badge: String(counts.requisitionsCount) },
                    { key: 'candidates', label: t.recCandidates, href: 'candidates.html', badge: String(counts.applicationsCount) },
                    { key: 'interviews', label: t.recInterviews, href: 'interviews.html', badge: `${counts.todayInterviewsCount} ${t.todaySuffix}`, badgeTone: 'teal' },
                    { key: 'talent-pool', label: t.recTalentPool, href: 'talent-pool.html', badge: String(counts.talentPoolCount) },
                    { key: 'careers', label: t.recCareers, href: 'careers.html', badge: `${counts.publishedCount} LIVE`, badgeTone: 'green' }
                ]
            },
            {
                id: 'master-data',
                label: t.masterData,
                icon: 'layers',
                children: [
                    { label: 'Cơ cấu tổ chức & Phòng ban', stub: true },
                    { label: 'Danh mục Chức danh / Vị trí', stub: true },
                    { label: 'Chi nhánh & Địa điểm làm việc', stub: true },
                    { label: 'Loại hợp đồng lao động', stub: true }
                ]
            },
            {
                id: 'core-hr',
                label: t.coreHr,
                icon: 'user-check',
                children: [
                    { label: 'Danh sách hồ sơ nhân sự', stub: true },
                    { label: 'Hợp đồng lao động', stub: true },
                    { label: 'Quá trình công tác & Khen thưởng', stub: true }
                ]
            },
            {
                id: 'attendance',
                label: t.attendance,
                icon: 'calendar-check-2',
                children: [
                    { label: 'Bảng chấm công tháng', stub: true },
                    { label: 'Thiết lập ca làm việc', stub: true },
                    { label: 'Đơn nghỉ phép & Tăng ca', stub: true }
                ]
            },
            {
                id: 'payroll',
                label: t.payroll,
                icon: 'wallet',
                children: [
                    { label: 'Bảng tính lương hàng tháng', stub: true },
                    { label: 'Phiếu lương & Thuế TNCN', stub: true },
                    { label: 'BHXH & Quyết toán năm', stub: true }
                ]
            },
            {
                id: 'system',
                label: t.system,
                icon: 'settings',
                children: [
                    { label: 'Ngôn ngữ', stub: true },
                    { label: 'Cấu hình chung hệ thống', stub: true },
                    { label: t.resetDataLabel, action: 'reset-demo' }
                ]
            },
            {
                id: 'accounts',
                label: t.accounts,
                icon: 'user-cog',
                children: [
                    { label: 'Nhóm người dùng & Vai trò', stub: true },
                    { label: 'Phân quyền chi tiết chức năng', stub: true }
                ]
            },
            {
                id: 'notifications',
                label: t.notifications,
                icon: 'bell',
                stubDirect: true
            },
            {
                id: 'reports',
                label: t.reports,
                icon: 'bar-chart-3',
                stubDirect: true
            }
        ];
    }

    function setMobileOpen(open) {
        isMobileOpen = Boolean(open);
        const aside = document.getElementById('hrms-sidebar-aside');
        const backdrop = document.getElementById('hrms-sidebar-backdrop');
        if (aside) {
            aside.classList.toggle('-translate-x-full', !isMobileOpen);
            aside.classList.toggle('translate-x-0', isMobileOpen);
        }
        if (backdrop) {
            backdrop.classList.toggle('hidden', !isMobileOpen);
        }
    }

    function renderSidebar(activeKey) {
        if (activeKey) currentActiveMenu = activeKey;
        const container = document.getElementById('hrms-sidebar-root');
        if (!container) return;

        const prefs = loadPrefs();
        const t = getLabels();
        const tree = getMenuTree();
        const collapsed = prefs.collapsed;

        // Ensure recruitment group is always open when visiting any recruitment page if not explicitly collapsed
        const recruitmentGroup = tree.find(g => g.id === 'recruitment');
        const recruitmentItems = recruitmentGroup ? recruitmentGroup.children : [];

        const renderMenuContent = () => {
            if (collapsed) {
                return `
                    <nav class="py-2 space-y-1">
                        ${tree.map(group => {
                            const isRec = group.id === 'recruitment';
                            const targetHref = isRec ? 'index.html' : '#';
                            return `
                                <a href="${targetHref}" ${isRec ? '' : `data-stub-group="${group.label}"`} title="${group.label}" class="flex items-center justify-center w-11 h-10 mx-auto rounded-lg transition-colors ${isRec ? 'bg-[#eef6fa] text-[#0f5679]' : 'text-slate-700 hover:bg-slate-100'}">
                                    <i data-lucide="${group.icon}" class="w-[18px] h-[18px]"></i>
                                </a>
                            `;
                        }).join('')}
                    </nav>
                `;
            }

            if (prefs.activeTab === 'favorites') {
                const favItems = recruitmentItems.filter(item => prefs.favorites.includes(item.key));
                if (!favItems.length) {
                    return `<div class="px-4 py-6 text-xs text-slate-500 text-center leading-relaxed">${t.favoritesEmpty}</div>`;
                }
                return `
                    <div class="px-2 py-2 space-y-1">
                        <div class="px-2.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">${t.recruitment}</div>
                        ${favItems.map(item => {
                            const isActive = currentActiveMenu === item.key;
                            return `
                                <div class="group flex items-center justify-between gap-1 rounded-lg px-2.5 py-2 text-[13px] transition-colors ${isActive ? 'bg-[#eef6fa] text-[#0f5679] font-bold' : 'text-slate-700 hover:bg-slate-100 font-medium'}">
                                    <a href="${item.href}" class="flex items-center gap-2.5 min-w-0 flex-1">
                                        <span class="w-2 h-2 rounded-full ${isActive ? 'bg-[#0f5679]' : 'border border-slate-400'} shrink-0"></span>
                                        <span class="truncate">${item.label}</span>
                                    </a>
                                    <button type="button" data-toggle-fav="${item.key}" class="p-1 rounded text-amber-500 hover:bg-amber-50" title="Bỏ yêu thích">
                                        <i data-lucide="star" class="w-3.5 h-3.5 fill-amber-400"></i>
                                    </button>
                                </div>
                            `;
                        }).join('')}
                    </div>
                `;
            }

            return `
                <nav class="py-1.5 px-2 space-y-0.5">
                    ${tree.map(group => {
                        const isExpanded = prefs.expandedGroups.includes(group.id);
                        const hasChildren = Array.isArray(group.children) && group.children.length > 0;
                        const isRecGroup = Boolean(group.isRecruitmentGroup);

                        if (!hasChildren) {
                            return `
                                <button type="button" data-stub-item="${group.label}" class="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] font-bold text-slate-800 hover:bg-slate-100 transition-colors text-left">
                                    <span class="flex items-center gap-2.5 min-w-0">
                                        <i data-lucide="${group.icon}" class="w-4 h-4 text-slate-800 shrink-0"></i>
                                        <span class="truncate">${group.label}</span>
                                    </span>
                                </button>
                            `;
                        }

                        return `
                            <div class="${isRecGroup ? 'my-0.5 rounded-lg' : ''}">
                                <button
                                    type="button"
                                    data-toggle-group="${group.id}"
                                    class="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] font-bold transition-colors text-left ${isRecGroup ? 'text-[#0f5679] bg-[#eef6fa]/70 hover:bg-[#eef6fa]' : 'text-slate-800 hover:bg-slate-100'}"
                                >
                                    <span class="flex items-center gap-2.5 min-w-0">
                                        <i data-lucide="${group.icon}" class="w-4 h-4 ${isRecGroup ? 'text-[#0f5679]' : 'text-slate-800'} shrink-0"></i>
                                        <span class="truncate">${group.label}</span>
                                    </span>
                                    <i data-lucide="${isExpanded ? 'chevron-down' : 'chevron-left'}" class="w-3.5 h-3.5 text-slate-500 shrink-0"></i>
                                </button>

                                ${isExpanded ? `
                                    <div class="mt-0.5 space-y-0.5 pl-3">
                                        ${group.children.map(child => {
                                            if (child.action === 'reset-demo') {
                                                return `
                                                    <button type="button" data-action="reset-demo" class="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[12.5px] font-medium text-amber-700 hover:bg-amber-50 transition-colors text-left">
                                                        <span class="w-1.5 h-1.5 rounded-full border border-amber-500 shrink-0"></span>
                                                        <span class="truncate">${child.label}</span>
                                                    </button>
                                                `;
                                            }
                                            if (child.stub) {
                                                return `
                                                    <button type="button" data-stub-item="${child.label}" class="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[12.5px] font-normal text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors text-left">
                                                        <span class="w-1.5 h-1.5 rounded-full border border-slate-400 shrink-0"></span>
                                                        <span class="truncate">${child.label}</span>
                                                    </button>
                                                `;
                                            }

                                            const isActive = currentActiveMenu === child.key;
                                            const isFav = prefs.favorites.includes(child.key);
                                            const badgeHtml = child.badge
                                                ? `<span class="px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                                                    isActive
                                                        ? 'bg-[#0f5679] text-white'
                                                        : (child.badgeTone === 'green'
                                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                            : (child.badgeTone === 'teal'
                                                                ? 'bg-[#eef6fa] text-[#0f5679] border border-[#add3e7]'
                                                                : 'bg-slate-100 text-slate-600'))
                                                }">${child.badge}</span>`
                                                : '';

                                            return `
                                                <div class="group flex items-center justify-between gap-1 rounded-md px-2.5 py-1.5 text-[12.5px] transition-colors ${isActive ? 'bg-[#eef6fa] text-[#0f5679] font-bold border-l-2 border-[#0f5679]' : 'text-slate-700 hover:text-[#0f5679] hover:bg-slate-50 font-medium'}">
                                                    <a href="${child.href}" class="flex items-center gap-2.5 min-w-0 flex-1">
                                                        <span class="w-1.5 h-1.5 rounded-full shrink-0 ${isActive ? 'bg-[#0f5679]' : 'border border-slate-400'}"></span>
                                                        <span class="truncate">${child.label}</span>
                                                    </a>
                                                    <div class="flex items-center gap-1 shrink-0">
                                                        ${badgeHtml}
                                                        <button type="button" data-toggle-fav="${child.key}" class="${isFav ? 'opacity-100 text-amber-500' : 'opacity-0 group-hover:opacity-100 text-slate-300 hover:text-amber-500'} p-0.5 transition-opacity" title="Ghim yêu thích">
                                                            <i data-lucide="star" class="w-3 h-3 ${isFav ? 'fill-amber-400' : ''}"></i>
                                                        </button>
                                                    </div>
                                                </div>
                                            `;
                                        }).join('')}
                                    </div>
                                ` : ''}
                            </div>
                        `;
                    }).join('')}
                </nav>
            `;
        };

        container.innerHTML = `
            <div id="hrms-sidebar-backdrop" class="${isMobileOpen ? '' : 'hidden'} fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"></div>
            <aside id="hrms-sidebar-aside" class="${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} fixed lg:sticky top-0 left-0 z-50 h-screen ${collapsed ? 'w-[68px]' : 'w-[248px]'} bg-white text-slate-800 flex flex-col border-r border-slate-200 transition-all duration-200 shrink-0 select-none">
                <!-- Brand Header matching iHRONE Logo -->
                <div class="h-14 px-3 flex items-center ${collapsed ? 'justify-center' : 'justify-between'} border-b border-slate-200 shrink-0">
                    <a href="index.html" class="flex items-center gap-2 min-w-0">
                        <svg class="w-8 h-8 shrink-0" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                            <path d="M20 4L22.5 8.2L27.2 6.8L27.4 11.7L32.2 12.6L30.2 17.1L34 20L30.2 22.9L32.2 27.4L27.4 28.3L27.2 33.2L22.5 31.8L20 36L17.5 31.8L12.8 33.2L12.6 28.3L7.8 27.4L9.8 22.9L6 20L9.8 17.1L7.8 12.6L12.6 11.7L12.8 6.8L17.5 8.2L20 4Z" stroke="#1e293b" stroke-width="2" fill="#ffffff"/>
                            <circle cx="20" cy="20" r="8.5" fill="#dc2626"/>
                            <circle cx="20" cy="17.5" r="2.5" fill="#ffffff"/>
                            <path d="M15.5 24.5C15.5 22.2 17.5 20.8 20 20.8C22.5 20.8 24.5 22.2 24.5 24.5" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
                        </svg>
                        ${collapsed ? '' : `<span class="font-extrabold text-[22px] tracking-tight text-slate-900 leading-none">iHRONE</span>`}
                    </a>
                    <button type="button" id="hrms-sidebar-close-btn" class="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Close Menu">
                        <i data-lucide="x" class="w-4 h-4"></i>
                    </button>
                </div>

                <!-- 2-Tab Bar: Menu (Left) & Favorites (Right) -->
                ${collapsed ? '' : `
                    <div class="grid grid-cols-2 border-b border-slate-200 shrink-0 h-10">
                        <button type="button" data-shell-tab="menu" class="flex items-center justify-center transition-colors ${prefs.activeTab === 'menu' ? 'bg-[#0f5679] text-white' : 'bg-white text-slate-700 hover:bg-slate-50'}" title="Danh sách menu">
                            <i data-lucide="menu" class="w-4 h-4"></i>
                        </button>
                        <button type="button" data-shell-tab="favorites" class="flex items-center justify-center border-l border-slate-200 transition-colors ${prefs.activeTab === 'favorites' ? 'bg-[#0f5679] text-white' : 'bg-white text-slate-700 hover:bg-slate-50'}" title="Mục yêu thích">
                            <i data-lucide="star" class="w-4 h-4"></i>
                        </button>
                    </div>
                `}

                <!-- Scrollable Menu Tree -->
                <div class="flex-1 overflow-y-auto ihrone-scroll">
                    ${renderMenuContent()}
                </div>

                <!-- Bottom Controls: Collapse («) + Logout -->
                <div class="p-3 border-t border-slate-200 space-y-2.5 shrink-0 bg-white">
                    <div class="flex justify-center">
                        <button type="button" id="hrms-collapse-btn" class="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 flex items-center justify-center shadow-2xs transition-colors" title="${collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}">
                            <i data-lucide="${collapsed ? 'chevrons-right' : 'chevrons-left'}" class="w-4 h-4"></i>
                        </button>
                    </div>
                    <button type="button" id="hrms-logout-btn" class="w-full py-2 px-3 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 text-xs font-semibold flex items-center justify-center gap-2 transition-colors">
                        <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
                        ${collapsed ? '' : `<span>${t.logout}</span>`}
                    </button>
                </div>
            </aside>
        `;

        // Bind events inside sidebar
        const backdrop = document.getElementById('hrms-sidebar-backdrop');
        const closeBtn = document.getElementById('hrms-sidebar-close-btn');
        const collapseBtn = document.getElementById('hrms-collapse-btn');
        const logoutBtn = document.getElementById('hrms-logout-btn');

        if (backdrop) backdrop.addEventListener('click', () => setMobileOpen(false));
        if (closeBtn) closeBtn.addEventListener('click', () => setMobileOpen(false));
        if (collapseBtn) {
            collapseBtn.addEventListener('click', () => {
                const p = loadPrefs();
                p.collapsed = !p.collapsed;
                savePrefs(p);
                renderSidebar(currentActiveMenu);
            });
        }
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                showShellToast('Bạn đang dùng phiên làm việc demo của Huỳnh Ngọc Yến (Talent Acquisition Lead).');
            });
        }

        container.querySelectorAll('[data-shell-tab]').forEach(btn => {
            btn.addEventListener('click', () => {
                const p = loadPrefs();
                p.activeTab = btn.getAttribute('data-shell-tab');
                savePrefs(p);
                renderSidebar(currentActiveMenu);
            });
        });

        container.querySelectorAll('[data-toggle-group]').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-toggle-group');
                const p = loadPrefs();
                const idx = p.expandedGroups.indexOf(id);
                if (idx !== -1) p.expandedGroups.splice(idx, 1);
                else p.expandedGroups.push(id);
                savePrefs(p);
                renderSidebar(currentActiveMenu);
            });
        });

        container.querySelectorAll('[data-toggle-fav]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const key = btn.getAttribute('data-toggle-fav');
                const p = loadPrefs();
                const idx = p.favorites.indexOf(key);
                if (idx !== -1) p.favorites.splice(idx, 1);
                else p.favorites.push(key);
                savePrefs(p);
                renderSidebar(currentActiveMenu);
            });
        });

        container.querySelectorAll('[data-stub-item]').forEach(btn => {
            btn.addEventListener('click', () => {
                const name = btn.getAttribute('data-stub-item');
                showShellToast(`"${name}" ${t.coreNotice}`);
            });
        });

        container.querySelectorAll('[data-stub-group]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const name = btn.getAttribute('data-stub-group');
                showShellToast(`"${name}" ${t.coreNotice}`);
            });
        });

        container.querySelectorAll('[data-action="reset-demo"]').forEach(btn => {
            btn.addEventListener('click', () => {
                if (confirm('Khôi phục toàn bộ dữ liệu Tuyển dụng về trạng thái mẫu ban đầu?')) {
                    if (global.IHRONE_STORE) global.IHRONE_STORE.resetDemoData();
                    global.location.reload();
                }
            });
        });

        if (global.lucide) {
            global.lucide.createIcons();
        }
    }

    function bindGlobalShellActions() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('[data-sidebar-toggle]')) {
                setMobileOpen(true);
            }
            if (e.target.closest('[data-shell-fullscreen]')) {
                if (!document.fullscreenElement) {
                    document.documentElement.requestFullscreen?.().catch(() => {});
                } else {
                    document.exitFullscreen?.().catch(() => {});
                }
            }
            if (e.target.closest('[data-shell-ai]')) {
                const c = global.IHRONE_STORE ? global.IHRONE_STORE.getSidebarCounts() : { publishedCount: 4, applicationsCount: 10, todayInterviewsCount: 3 };
                showShellToast(`iHRONE AI: Đang có ${c.publishedCount} tin đăng Web, ${c.applicationsCount} hồ sơ ATS và ${c.todayInterviewsCount} lịch PV hôm nay.`);
            }
        });
    }

    const shell = {
        init(options = {}) {
            currentActiveMenu = options.activeMenu || 'dashboard';
            renderSidebar(currentActiveMenu);
            bindGlobalShellActions();

            global.addEventListener('ihrone:store-updated', () => {
                renderSidebar(currentActiveMenu);
            });
        },
        refresh() {
            renderSidebar(currentActiveMenu);
        },
        showToast: showShellToast,
        openSidebar() {
            setMobileOpen(true);
        },
        closeSidebar() {
            setMobileOpen(false);
        }
    };

    global.IHRONE_SHELL = shell;
})(window);
