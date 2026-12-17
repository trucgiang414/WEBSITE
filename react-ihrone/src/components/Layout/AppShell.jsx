import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  CalendarCheck2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Globe,
  Home,
  Layers,
  LayoutGrid,
  LogOut,
  Maximize,
  Menu,
  Search,
  Settings,
  Sparkles,
  Star,
  UserCheck,
  UserCog,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import { useRecruitment } from '../../context/RecruitmentContext';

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
    favoritesEmpty: 'Chưa có mục yêu thích nào. Nhấn ☆ ở mục Tuyển dụng để ghim nhanh.',
    coreNotice: 'đang thuộc phân hệ iHRONE Core (hiện đang ở phân hệ Tuyển dụng).',
    resetDataLabel: 'Khôi phục dữ liệu mẫu Tuyển dụng',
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
    resetDataLabel: 'Reset Recruitment Demo Data',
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
    resetDataLabel: '채용 데모 데이터 초기화',
  },
};

const LANG_NAMES = { VI: 'Tiếng Việt', EN: 'English', KR: '한국어' };

export default function AppShell({
  activeMenu,
  breadcrumbTitle,
  searchValue = '',
  onSearchChange = null,
  searchPlaceholder = 'Tìm nhanh...',
  children,
}) {
  const { lang, setLang, sidebarCounts, resetDemoData, toast, showToast, interviews, requisitions, todayDate } =
    useRecruitment();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [sidebarTab, setSidebarTab] = useState('menu');
  const [expandedGroups, setExpandedGroups] = useState(['recruitment']);
  const [favorites, setFavorites] = useState(['dashboard', 'candidates', 'interviews']);
  const [langOpen, setLangOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const t = I18N_LABELS[lang] || I18N_LABELS.VI;

  const menuTree = useMemo(
    () => [
      {
        id: 'core-dashboard',
        label: t.dashboard,
        Icon: LayoutGrid,
        children: [
          { label: 'Dashboard tổng quan nhân sự', stub: true },
          { label: 'Dashboard Lương và chi phí', stub: true },
          { label: 'Dashboard Hồ sơ và hợp đồng', stub: true },
          { label: 'Dashboard Nghỉ phép', stub: true },
          { label: 'Dashboard chấm công', stub: true },
        ],
      },
      {
        id: 'recruitment',
        label: t.recruitment,
        Icon: UserPlus,
        isRecruitmentGroup: true,
        children: [
          { key: 'dashboard', label: t.recOverview, to: '/', badge: '' },
          { key: 'requisitions', label: t.recRequisitions, to: '/requisitions', badge: String(sidebarCounts.requisitionsCount) },
          { key: 'candidates', label: t.recCandidates, to: '/candidates', badge: String(sidebarCounts.applicationsCount) },
          {
            key: 'interviews',
            label: t.recInterviews,
            to: '/interviews',
            badge: `${sidebarCounts.todayInterviewsCount} ${t.todaySuffix}`,
            badgeTone: 'teal',
          },
          { key: 'talent-pool', label: t.recTalentPool, to: '/talent-pool', badge: String(sidebarCounts.talentPoolCount) },
          { key: 'careers', label: t.recCareers, to: '/careers', badge: `${sidebarCounts.publishedCount} LIVE`, badgeTone: 'green' },
        ],
      },
      {
        id: 'master-data',
        label: t.masterData,
        Icon: Layers,
        children: [
          { label: 'Cơ cấu tổ chức & Phòng ban', stub: true },
          { label: 'Danh mục Chức danh / Vị trí', stub: true },
          { label: 'Chi nhánh & Địa điểm làm việc', stub: true },
          { label: 'Loại hợp đồng lao động', stub: true },
        ],
      },
      {
        id: 'core-hr',
        label: t.coreHr,
        Icon: UserCheck,
        children: [
          { label: 'Danh sách hồ sơ nhân sự', stub: true },
          { label: 'Hợp đồng lao động', stub: true },
          { label: 'Quá trình công tác & Khen thưởng', stub: true },
        ],
      },
      {
        id: 'attendance',
        label: t.attendance,
        Icon: CalendarCheck2,
        children: [
          { label: 'Bảng chấm công tháng', stub: true },
          { label: 'Thiết lập ca làm việc', stub: true },
          { label: 'Đơn nghỉ phép & Tăng ca', stub: true },
        ],
      },
      {
        id: 'payroll',
        label: t.payroll,
        Icon: Wallet,
        children: [
          { label: 'Bảng tính lương hàng tháng', stub: true },
          { label: 'Phiếu lương & Thuế TNCN', stub: true },
          { label: 'BHXH & Quyết toán năm', stub: true },
        ],
      },
      {
        id: 'system',
        label: t.system,
        Icon: Settings,
        children: [
          { label: 'Ngôn ngữ', stub: true },
          { label: 'Cấu hình chung hệ thống', stub: true },
          { label: t.resetDataLabel, action: 'reset-demo' },
        ],
      },
      {
        id: 'accounts',
        label: t.accounts,
        Icon: UserCog,
        children: [
          { label: 'Nhóm người dùng & Vai trò', stub: true },
          { label: 'Phân quyền chi tiết chức năng', stub: true },
        ],
      },
      { id: 'notifications', label: t.notifications, Icon: Bell, stubDirect: true },
      { id: 'reports', label: t.reports, Icon: BarChart3, stubDirect: true },
    ],
    [sidebarCounts, t]
  );

  const recruitmentItems = menuTree.find((g) => g.id === 'recruitment')?.children || [];

  const toggleGroup = (id) => {
    setExpandedGroups((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleFavorite = (e, key) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites((prev) => (prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]));
  };

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const todayIvs = interviews.filter((i) => i.date === todayDate && i.status !== 'cancelled');
  const pendingReqs = requisitions.filter((r) => r.approvalStatus === 'pending');

  return (
    <div className="min-h-screen flex bg-[#f4f6f9]">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* ==================== LEFT SIDEBAR (iHRONE LIGHT ERP) ==================== */}
      <aside
        className={`${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } fixed lg:sticky top-0 left-0 z-50 h-screen ${
          collapsed ? 'w-[68px]' : 'w-[248px]'
        } bg-white text-slate-800 flex flex-col border-r border-slate-200 transition-all duration-200 shrink-0 select-none`}
      >
        {/* Logo */}
        <div
          className={`h-14 px-3 flex items-center ${
            collapsed ? 'justify-center' : 'justify-between'
          } border-b border-slate-200 shrink-0`}
        >
          <Link to="/" className="flex items-center gap-2 min-w-0">
            <svg className="w-8 h-8 shrink-0" viewBox="0 0 40 40" fill="none" aria-hidden="true">
              <path
                d="M20 4L22.5 8.2L27.2 6.8L27.4 11.7L32.2 12.6L30.2 17.1L34 20L30.2 22.9L32.2 27.4L27.4 28.3L27.2 33.2L22.5 31.8L20 36L17.5 31.8L12.8 33.2L12.6 28.3L7.8 27.4L9.8 22.9L6 20L9.8 17.1L7.8 12.6L12.6 11.7L12.8 6.8L17.5 8.2L20 4Z"
                stroke="#1e293b"
                strokeWidth="2"
                fill="#ffffff"
              />
              <circle cx="20" cy="20" r="8.5" fill="#dc2626" />
              <circle cx="20" cy="17.5" r="2.5" fill="#ffffff" />
              <path
                d="M15.5 24.5C15.5 22.2 17.5 20.8 20 20.8C22.5 20.8 24.5 22.2 24.5 24.5"
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            {!collapsed && (
              <span className="font-extrabold text-[22px] tracking-tight text-slate-900 leading-none">iHRONE</span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            aria-label="Đóng Menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 2-Tab Bar: Menu / Favorites */}
        {!collapsed && (
          <div className="grid grid-cols-2 border-b border-slate-200 shrink-0 h-10">
            <button
              type="button"
              onClick={() => setSidebarTab('menu')}
              className={`flex items-center justify-center transition-colors ${
                sidebarTab === 'menu' ? 'bg-[#0f5679] text-white' : 'bg-white text-slate-700 hover:bg-slate-50'
              }`}
              title="Danh sách menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setSidebarTab('favorites')}
              className={`flex items-center justify-center border-l border-slate-200 transition-colors ${
                sidebarTab === 'favorites' ? 'bg-[#0f5679] text-white' : 'bg-white text-slate-700 hover:bg-slate-50'
              }`}
              title="Mục yêu thích"
            >
              <Star className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Menu Tree */}
        <div className="flex-1 overflow-y-auto ihrone-scroll">
          {collapsed ? (
            <nav className="py-2 space-y-1">
              {menuTree.map((group) => {
                const isRec = group.id === 'recruitment';
                const IconComp = group.Icon;
                return isRec ? (
                  <Link
                    key={group.id}
                    to="/"
                    title={group.label}
                    className="flex items-center justify-center w-11 h-10 mx-auto rounded-lg bg-[#eef6fa] text-[#0f5679]"
                  >
                    <IconComp className="w-[18px] h-[18px]" />
                  </Link>
                ) : (
                  <button
                    key={group.id}
                    type="button"
                    title={group.label}
                    onClick={() => showToast(`"${group.label}" ${t.coreNotice}`)}
                    className="flex items-center justify-center w-11 h-10 mx-auto rounded-lg text-slate-700 hover:bg-slate-100"
                  >
                    <IconComp className="w-[18px] h-[18px]" />
                  </button>
                );
              })}
            </nav>
          ) : sidebarTab === 'favorites' ? (
            <div className="px-2 py-2 space-y-1">
              <div className="px-2.5 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                {t.recruitment}
              </div>
              {recruitmentItems.filter((item) => favorites.includes(item.key)).length === 0 ? (
                <div className="px-4 py-6 text-xs text-slate-500 text-center leading-relaxed">{t.favoritesEmpty}</div>
              ) : (
                recruitmentItems
                  .filter((item) => favorites.includes(item.key))
                  .map((item) => {
                    const isActive = activeMenu === item.key;
                    return (
                      <div
                        key={item.key}
                        className={`group flex items-center justify-between gap-1 rounded-lg px-2.5 py-2 text-[13px] transition-colors ${
                          isActive
                            ? 'bg-[#eef6fa] text-[#0f5679] font-bold'
                            : 'text-slate-700 hover:bg-slate-100 font-medium'
                        }`}
                      >
                        <Link
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className="flex items-center gap-2.5 min-w-0 flex-1"
                        >
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              isActive ? 'bg-[#0f5679]' : 'border border-slate-400'
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </Link>
                        <button
                          type="button"
                          onClick={(e) => toggleFavorite(e, item.key)}
                          className="p-1 rounded text-amber-500 hover:bg-amber-50"
                          title="Bỏ yêu thích"
                        >
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                        </button>
                      </div>
                    );
                  })
              )}
            </div>
          ) : (
            <nav className="py-1.5 px-2 space-y-0.5">
              {menuTree.map((group) => {
                const IconComp = group.Icon;
                const isExpanded = expandedGroups.includes(group.id);
                const isRecGroup = Boolean(group.isRecruitmentGroup);

                if (group.stubDirect) {
                  return (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => showToast(`"${group.label}" ${t.coreNotice}`)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] font-bold text-slate-800 hover:bg-slate-100 transition-colors text-left"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <IconComp className="w-4 h-4 text-slate-800 shrink-0" />
                        <span className="truncate">{group.label}</span>
                      </span>
                    </button>
                  );
                }

                return (
                  <div key={group.id} className={isRecGroup ? 'my-0.5 rounded-lg' : ''}>
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.id)}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[13px] font-bold transition-colors text-left ${
                        isRecGroup
                          ? 'text-[#0f5679] bg-[#eef6fa]/70 hover:bg-[#eef6fa]'
                          : 'text-slate-800 hover:bg-slate-100'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <IconComp className={`w-4 h-4 shrink-0 ${isRecGroup ? 'text-[#0f5679]' : 'text-slate-800'}`} />
                        <span className="truncate">{group.label}</span>
                      </span>
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      ) : (
                        <ChevronLeft className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="mt-0.5 space-y-0.5 pl-3">
                        {group.children.map((child, idx) => {
                          if (child.action === 'reset-demo') {
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  if (window.confirm('Khôi phục toàn bộ dữ liệu Tuyển dụng về trạng thái mẫu ban đầu?')) {
                                    resetDemoData();
                                  }
                                }}
                                className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[12.5px] font-medium text-amber-700 hover:bg-amber-50 transition-colors text-left"
                              >
                                <span className="w-1.5 h-1.5 rounded-full border border-amber-500 shrink-0" />
                                <span className="truncate">{child.label}</span>
                              </button>
                            );
                          }
                          if (child.stub) {
                            return (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => showToast(`"${child.label}" ${t.coreNotice}`)}
                                className="w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[12.5px] font-normal text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors text-left"
                              >
                                <span className="w-1.5 h-1.5 rounded-full border border-slate-400 shrink-0" />
                                <span className="truncate">{child.label}</span>
                              </button>
                            );
                          }

                          const isActive = activeMenu === child.key;
                          const isFav = favorites.includes(child.key);

                          return (
                            <div
                              key={child.key}
                              className={`group flex items-center justify-between gap-1 rounded-md px-2.5 py-1.5 text-[12.5px] transition-colors ${
                                isActive
                                  ? 'bg-[#eef6fa] text-[#0f5679] font-bold border-l-2 border-[#0f5679]'
                                  : 'text-slate-700 hover:text-[#0f5679] hover:bg-slate-50 font-medium'
                              }`}
                            >
                              <Link
                                to={child.to}
                                onClick={() => setMobileOpen(false)}
                                className="flex items-center gap-2.5 min-w-0 flex-1"
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                                    isActive ? 'bg-[#0f5679]' : 'border border-slate-400'
                                  }`}
                                />
                                <span className="truncate">{child.label}</span>
                              </Link>
                              <div className="flex items-center gap-1 shrink-0">
                                {child.badge && (
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold shrink-0 ${
                                      isActive
                                        ? 'bg-[#0f5679] text-white'
                                        : child.badgeTone === 'green'
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                        : child.badgeTone === 'teal'
                                        ? 'bg-[#eef6fa] text-[#0f5679] border border-[#add3e7]'
                                        : 'bg-slate-100 text-slate-600'
                                    }`}
                                  >
                                    {child.badge}
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={(e) => toggleFavorite(e, child.key)}
                                  className={`${
                                    isFav ? 'opacity-100 text-amber-500' : 'opacity-0 group-hover:opacity-100 text-slate-300 hover:text-amber-500'
                                  } p-0.5 transition-opacity`}
                                  title="Ghim yêu thích"
                                >
                                  <Star className={`w-3 h-3 ${isFav ? 'fill-amber-400' : ''}`} />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          )}
        </div>

        {/* Bottom Collapse & Logout */}
        <div className="p-3 border-t border-slate-200 space-y-2.5 shrink-0 bg-white">
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="w-8 h-8 rounded-full border border-slate-200 bg-white hover:bg-slate-100 text-slate-600 flex items-center justify-center shadow-2xs transition-colors"
              title={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            >
              {collapsed ? <ChevronsRight className="w-4 h-4" /> : <ChevronsLeft className="w-4 h-4" />}
            </button>
          </div>
          <button
            type="button"
            onClick={() => showToast('Bạn đang dùng phiên làm việc demo của Huỳnh Ngọc Yến (Talent Acquisition Lead).')}
            className="w-full py-2 px-3 rounded-lg border border-rose-200 bg-white hover:bg-rose-50 text-rose-600 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            {!collapsed && <span>{t.logout}</span>}
          </button>
        </div>
      </aside>

      {/* ==================== MAIN WORKSPACE SHELL ==================== */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <nav className="flex items-center gap-2 text-xs sm:text-[13px] truncate">
              <Home className="w-3.5 h-3.5 text-slate-400 hidden sm:inline" />
              <span className="text-slate-500 font-medium">{t.recruitment}</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
              <span className="font-bold text-[#0f5679] truncate">{breadcrumbTitle}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {onSearchChange && (
              <div className="hidden md:flex items-center relative w-56">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 hover:bg-slate-100 focus:bg-white border border-slate-200 focus:border-[#0f5679] rounded-full text-xs text-slate-800 outline-none transition-all"
                />
              </div>
            )}

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setLangOpen(false);
                }}
                className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
                aria-label="Thông báo"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 p-4 z-50">
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-900">Thông báo Tuyển dụng</span>
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-brand-50 text-brand-600 rounded-full">
                      {todayIvs.length + pendingReqs.length} mục
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100 text-xs mt-1">
                    {todayIvs.slice(0, 2).map((iv) => (
                      <div key={iv.id} className="py-2.5 flex items-start gap-2.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                        <div>
                          <p className="text-slate-700">
                            <strong>{iv.startTime} hôm nay:</strong> PV {iv.candidateName} ({iv.position}).
                          </p>
                          <span className="text-[11px] text-slate-400">
                            Hội đồng: {(iv.interviewers || []).join(', ')}
                          </span>
                        </div>
                      </div>
                    ))}
                    {pendingReqs.slice(0, 2).map((r) => (
                      <div key={r.id} className="py-2.5 flex items-start gap-2.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                        <div>
                          <p className="text-slate-700">
                            Đơn <strong>{r.code}</strong> ({r.titleVi}) đang chờ phê duyệt đăng Web.
                          </p>
                          <span className="text-[11px] text-slate-400">Trưởng BP: {r.hiringManager}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                showToast(
                  `iHRONE AI: Đang có ${sidebarCounts.publishedCount} tin đăng Web, ${sidebarCounts.applicationsCount} hồ sơ ATS và ${sidebarCounts.todayInterviewsCount} lịch PV hôm nay.`
                )
              }
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              title="Trợ lý AI iHRONE"
            >
              <Sparkles className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleFullscreen}
              className="hidden sm:inline-flex p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              title="Toàn màn hình"
            >
              <Maximize className="w-4 h-4" />
            </button>

            {/* Language Pill */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setLangOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-1.5 px-3 py-1 rounded-full border border-slate-300 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors"
              >
                <span>{LANG_NAMES[lang] || 'Tiếng Việt'}</span>
                <Globe className="w-3.5 h-3.5 text-slate-600" />
              </button>
              {langOpen && (
                <div className="absolute right-0 mt-2 w-36 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 text-xs">
                  {['VI', 'EN', 'KR'].map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setLang(code);
                        setLangOpen(false);
                        showToast(`Ngôn ngữ: ${LANG_NAMES[code]}`);
                      }}
                      className="w-full px-3.5 py-2 text-left hover:bg-brand-50 flex items-center justify-between font-medium"
                    >
                      <span>{LANG_NAMES[code]}</span>
                      {lang === code && <span className="text-brand-600 font-bold">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-7 h-7 rounded-full bg-[#0f5679] text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                HY
              </div>
              <span className="hidden sm:inline text-xs font-bold text-slate-800 uppercase tracking-tight">
                HUỲNH NGỌC YẾN
              </span>
            </div>
          </div>
        </header>

        {/* Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto space-y-6">{children}</main>
      </div>

      {/* Shared Toast */}
      {toast.show && (
        <div className="fixed bottom-5 right-5 z-[80] flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-900 text-white text-xs sm:text-sm font-medium shadow-2xl border border-slate-700">
          <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Check className="w-4 h-4" />
          </div>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
