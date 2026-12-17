import React, { useMemo, useState } from 'react';
import {
  Award,
  Database,
  Download,
  LayoutGrid,
  Search,
  SearchX,
  Sparkles,
  Table2,
  UserPlus,
  X,
  Zap,
} from 'lucide-react';
import AppShell from '../components/Layout/AppShell';
import { TalentPoolBannerIllustration } from '../components/Illustrations/BannerIllustrations';
import { useRecruitment } from '../context/RecruitmentContext';
import { downloadCSV, getInitials } from '../utils/helpers';

const STATUS_META = {
  ready_now: { label: 'Sẵn sàng ngay', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  silver_medalist: { label: 'Silver Medalist', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  passive: { label: 'Ứng viên thụ động', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  archived: { label: 'Lưu trữ từ ATS', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
};

export default function TalentPoolPage() {
  const { talentPool, setTalentPool, requisitions, addApplication, showToast } = useRecruitment();

  const [filters, setFilters] = useState({
    status: 'all',
    keyword: '',
    department: 'all',
    source: 'all',
    minMatch: 0,
  });
  const [viewMode, setViewMode] = useState('cards');
  const [activeId, setActiveId] = useState(null);
  const [noteInput, setNoteInput] = useState('');
  const [inviteReqId, setInviteReqId] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newForm, setNewForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    targetRole: '',
    department: 'Kỹ thuật / IT',
    experience: '3 năm',
    poolStatus: 'ready_now',
    skills: '',
    summary: '',
  });

  const openReqs = useMemo(() => requisitions.filter((r) => r.approvalStatus !== 'expired'), [requisitions]);
  const activeItem = useMemo(() => talentPool.find((t) => t.id === activeId) || null, [talentPool, activeId]);

  const counts = useMemo(
    () => ({
      ready: talentPool.filter((t) => t.poolStatus === 'ready_now').length,
      silver: talentPool.filter((t) => t.poolStatus === 'silver_medalist').length,
      passive: talentPool.filter((t) => t.poolStatus === 'passive').length,
      archived: talentPool.filter((t) => t.poolStatus === 'archived').length,
      highMatch: talentPool.filter((t) => Number(t.aiMatch) >= 90).length,
    }),
    [talentPool]
  );

  const filteredPool = useMemo(() => {
    const kw = filters.keyword.trim().toLowerCase();
    return talentPool.filter((item) => {
      if (filters.status === 'high_match' && Number(item.aiMatch) < 90) return false;
      if (
        ['ready_now', 'silver_medalist', 'passive', 'archived'].includes(filters.status) &&
        item.poolStatus !== filters.status
      ) {
        return false;
      }
      if (filters.department !== 'all' && item.department !== filters.department) return false;
      if (filters.source !== 'all' && item.source !== filters.source) return false;
      if (Number(item.aiMatch) < Number(filters.minMatch)) return false;
      if (kw) {
        const hay = [
          item.code,
          item.fullName,
          item.targetRole,
          item.department,
          item.summary,
          ...(item.skills || []),
          ...(item.tags || []),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(kw)) return false;
      }
      return true;
    });
  }, [filters, talentPool]);

  const openDrawer = (id) => {
    setActiveId(id);
    setNoteInput('');
    setInviteReqId(openReqs[0]?.id ? String(openReqs[0].id) : '');
  };

  const updatePoolStatus = (id, status) => {
    setTalentPool((prev) => prev.map((t) => (t.id === id ? { ...t, poolStatus: status } : t)));
    showToast('Đã cập nhật phân loại hồ sơ!');
  };

  const handleAddNote = () => {
    const txt = noteInput.trim();
    if (!txt || !activeItem) return;
    setTalentPool((prev) =>
      prev.map((t) =>
        t.id === activeItem.id
          ? {
              ...t,
              lastContactDate: '17/12/2026',
              notes: [{ date: '17/12/2026', author: 'Huỳnh Ngọc Yến', content: txt }, ...(t.notes || [])],
            }
          : t
      )
    );
    setNoteInput('');
    showToast('Đã lưu ghi chú vào hồ sơ Talent Pool!');
  };

  const inviteToAts = (talentItem, reqIdOverride = null) => {
    const req = reqIdOverride
      ? openReqs.find((r) => String(r.id) === String(reqIdOverride))
      : openReqs[0];
    const positionTitle = req ? req.titleVi : talentItem.targetRole;
    const dept = req ? req.department : talentItem.department;
    const appCode = 'APP-2026-' + Math.floor(85000 + Math.random() * 9000);

    addApplication({
      id: Date.now(),
      code: appCode,
      fullName: talentItem.fullName,
      email: talentItem.email,
      phone: talentItem.phone,
      position: positionTitle,
      department: dept,
      experience: talentItem.experience || '3 năm',
      expectedSalary: talentItem.expectedSalary || 'Thỏa thuận',
      availableDate: 'Sẵn sàng trao đổi',
      source: 'Talent Pool',
      hrPic: 'Huỳnh Ngọc Yến',
      appliedDate: '17/12/2026',
      aiMatch: talentItem.aiMatch || 90,
      stage: 'screening',
      isOnboarded: false,
      employeeId: '',
      avatarBg: talentItem.avatarBg || 'bg-brand-600',
      skills: [...(talentItem.skills || [])],
      scores: { tech: 4, attitude: 5, culture: 4, language: 4 },
      cvSummary: talentItem.summary,
      aiNote: `Chuyển từ Ngân hàng ứng viên (${talentItem.code}) sang vị trí ${positionTitle}.`,
      interviewNotes: [],
      timeline: [
        {
          time: '17/12/2026',
          actor: 'Huỳnh Ngọc Yến',
          action: `Mời ứng tuyển từ Talent Pool (${talentItem.code})`,
          detail: `Chuyển thẳng vào Sàng lọc CV — ${positionTitle}`,
        },
      ],
    });

    showToast(`Đã đẩy ${talentItem.fullName} (${appCode}) sang Hồ sơ ứng viên ATS!`);
    setActiveId(null);
  };

  const handleExportCsv = () => {
    const headers = [
      'Mã Talent Pool',
      'Họ và tên',
      'Email',
      'Số điện thoại',
      'Vị trí mục tiêu',
      'Phòng ban',
      'Kinh nghiệm',
      'AI Match (%)',
      'Phân loại',
      'Kỹ năng',
    ];
    const rows = filteredPool.map((r) => [
      r.code,
      r.fullName,
      r.email,
      r.phone,
      r.targetRole,
      r.department,
      r.experience,
      r.aiMatch,
      (STATUS_META[r.poolStatus] || {}).label || r.poolStatus,
      (r.skills || []).join(' | '),
    ]);
    downloadCSV('Ngan_Hang_Ung_Vien_iHRONE.csv', headers, rows);
    showToast(`Đã xuất ${rows.length} hồ sơ ra file CSV!`);
  };

  const handleCreatePoolRecord = (e) => {
    e.preventDefault();
    const skills = newForm.skills
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const code = 'TP-2026-' + String(talentPool.length + 10).padStart(3, '0');
    const record = {
      id: Date.now(),
      code,
      fullName: newForm.fullName,
      email: newForm.email,
      phone: newForm.phone,
      city: 'TP. Hồ Chí Minh',
      targetRole: newForm.targetRole,
      department: newForm.department,
      level: 'Middle',
      experience: newForm.experience || '3 năm',
      expectedSalary: 'Thỏa thuận',
      aiMatch: Math.floor(85 + Math.random() * 12),
      availability: 'Sẵn sàng trao đổi',
      poolStatus: newForm.poolStatus || 'ready_now',
      source: 'HR Nhập trực tiếp',
      tags: ['Talent Pool'],
      skills: skills.length ? skills : ['Chuyên môn'],
      hrOwner: 'Huỳnh Ngọc Yến',
      lastContactDate: '17/12/2026',
      avatarBg: 'bg-brand-600',
      summary: newForm.summary || `Hồ sơ ứng viên tiềm năng vị trí ${newForm.targetRole}.`,
      notes: [{ date: '17/12/2026', author: 'Huỳnh Ngọc Yến', content: 'Thêm mới vào Ngân hàng ứng viên.' }],
    };
    setTalentPool((prev) => [record, ...prev]);
    setAddModalOpen(false);
    setNewForm({
      fullName: '',
      email: '',
      phone: '',
      targetRole: '',
      department: 'Kỹ thuật / IT',
      experience: '3 năm',
      poolStatus: 'ready_now',
      skills: '',
      summary: '',
    });
    showToast(`Đã lưu ${record.fullName} (${record.code}) vào Talent Pool!`);
  };

  return (
    <AppShell
      activeMenu="talent-pool"
      breadcrumbTitle="Ngân hàng ứng viên"
      searchValue={filters.keyword}
      onSearchChange={(val) => setFilters((f) => ({ ...f, keyword: val }))}
      searchPlaceholder="Tìm ứng viên, kỹ năng..."
    >
      {/* Banner Header with Flat-3D Illustration */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-white via-[#F5F8FF] to-[#E6EEFF] border border-slate-200/80 shadow-card px-5 py-5 sm:px-7 sm:py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="pointer-events-none absolute -right-12 -top-12 w-60 h-60 rounded-full bg-brand-400/10 blur-2xl" />
        <div className="relative z-10 flex items-start sm:items-center gap-4 min-w-0 max-w-2xl">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-brand-50 border border-brand-100 text-brand-600 flex items-center justify-center shrink-0 shadow-2xs">
            <Database className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                Ngân hàng Ứng viên Tiềm năng
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-[11px] font-bold">
                Talent CRM
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
              Lưu trữ ứng viên chất lượng cao từ các đợt tuyển trước, quản lý ghi chú HR và mời ứng tuyển nhanh vào các đơn đang mở trên ATS.
            </p>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-end shrink-0">
          <TalentPoolBannerIllustration />
        </div>
      </section>

      {/* KPI Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { key: 'all', title: 'Tổng hồ sơ Talent Pool', val: talentPool.length, sub: 'Đang lưu trữ & theo dõi', Icon: Database, cls: 'bg-brand-50 text-brand-600 border-brand-100' },
          { key: 'ready_now', title: 'Sẵn sàng nhận việc ngay', val: counts.ready, sub: 'Có thể mời phỏng vấn luôn', Icon: Zap, cls: 'bg-emerald-50 text-emerald-600 border-emerald-100' },
          { key: 'silver_medalist', title: 'Silver Medalist / Top', val: counts.silver, sub: 'Ứng viên chất lượng cao đợt trước', Icon: Award, cls: 'bg-amber-50 text-amber-600 border-amber-100' },
          { key: 'high_match', title: 'Độ phù hợp AI ≥ 90%', val: counts.highMatch, sub: 'Khớp cao với nhu cầu THLOne', Icon: Sparkles, cls: 'bg-sky-50 text-sky-600 border-sky-100' },
        ].map(({ key, title, val, sub, Icon, cls }) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilters((f) => ({ ...f, status: key }))}
            className={`text-left bg-white rounded-2xl border ${
              filters.status === key ? 'border-brand-500 ring-2 ring-brand-500/20' : 'border-slate-200/80'
            } shadow-card hover:border-brand-300 p-4 sm:p-5 flex items-start justify-between gap-3 transition-all`}
          >
            <div>
              <div className="text-xs font-semibold text-slate-500">{title}</div>
              <div className="text-2xl font-extrabold text-slate-900 mt-1">{val}</div>
              <div className="text-[11px] text-slate-500 mt-1">{sub}</div>
            </div>
            <div className={`w-10 h-10 rounded-xl border ${cls} flex items-center justify-center shrink-0`}>
              <Icon className="w-5 h-5" />
            </div>
          </button>
        ))}
      </section>

      {/* Filter & View Mode Toolbar (With Export CSV & Add buttons right before Thẻ hồ sơ / Dạng bảng) */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { key: 'all', label: `Tất cả (${talentPool.length})` },
              { key: 'ready_now', label: `Sẵn sàng ngay (${counts.ready})` },
              { key: 'silver_medalist', label: `Silver Medalist (${counts.silver})` },
              { key: 'passive', label: `Thụ động (${counts.passive})` },
              { key: 'archived', label: `Lưu từ ATS (${counts.archived})` },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setFilters((f) => ({ ...f, status: t.key }))}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  filters.status === t.key ? 'bg-slate-900 text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold shadow-2xs transition-all whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 text-emerald-600" />
              <span>Xuất CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-xs transition-all active:scale-95 whitespace-nowrap"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Thêm vào Talent Pool</span>
            </button>

            <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/80 text-xs font-bold">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 ${
                  viewMode === 'cards' ? 'bg-white text-brand-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Thẻ hồ sơ</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 ${
                  viewMode === 'table' ? 'bg-white text-brand-700 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" />
                <span>Dạng bảng</span>
              </button>
            </div>
          </div>
        </div>

        {/* Multi Filters Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.keyword}
              onChange={(e) => setFilters((f) => ({ ...f, keyword: e.target.value }))}
              placeholder="Tìm theo tên, kỹ năng, mã hồ sơ, vị trí..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-brand-500 rounded-xl text-xs sm:text-sm outline-none"
            />
          </div>
          <select
            value={filters.department}
            onChange={(e) => setFilters((f) => ({ ...f, department: e.target.value }))}
            className="px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-brand-500 rounded-xl text-xs sm:text-sm outline-none"
          >
            <option value="all">Tất cả Phòng ban</option>
            <option value="Kỹ thuật / IT">Kỹ thuật / IT</option>
            <option value="Sản phẩm / BA">Sản phẩm / BA</option>
            <option value="Nhân sự & C&B">Nhân sự &amp; C&amp;B</option>
            <option value="Sản xuất & Kỹ thuật">Sản xuất &amp; Kỹ thuật</option>
            <option value="Kinh doanh B2B">Kinh doanh B2B</option>
            <option value="Tài chính - Kế toán">Tài chính - Kế toán</option>
          </select>
          <select
            value={filters.source}
            onChange={(e) => setFilters((f) => ({ ...f, source: e.target.value }))}
            className="px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-brand-500 rounded-xl text-xs sm:text-sm outline-none"
          >
            <option value="all">Tất cả Nguồn</option>
            <option value="Careers Portal">Careers Portal</option>
            <option value="LinkedIn">LinkedIn</option>
            <option value="TopCV">TopCV</option>
            <option value="Giới thiệu nội bộ">Giới thiệu nội bộ</option>
            <option value="Headhunt / Referral">Headhunt / Referral</option>
          </select>
          <div className="flex items-center gap-2">
            <select
              value={filters.minMatch}
              onChange={(e) => setFilters((f) => ({ ...f, minMatch: Number(e.target.value) }))}
              className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-brand-500 rounded-xl text-xs sm:text-sm outline-none"
            >
              <option value={0}>Mọi mức AI Match</option>
              <option value={85}>AI Match ≥ 85%</option>
              <option value={90}>AI Match ≥ 90%</option>
            </select>
            <button
              type="button"
              onClick={() => setFilters({ status: 'all', keyword: '', department: 'all', source: 'all', minMatch: 0 })}
              className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold whitespace-nowrap"
            >
              Đặt lại
            </button>
          </div>
        </div>
      </section>

      {/* Content Area */}
      {filteredPool.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <SearchX className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">Không tìm thấy hồ sơ phù hợp trong Talent Pool</h3>
          <p className="text-xs text-slate-500">Thử thay đổi từ khóa hoặc đặt lại bộ lọc.</p>
        </div>
      ) : viewMode === 'cards' ? (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredPool.map((item) => {
            const st = STATUS_META[item.poolStatus] || STATUS_META.ready_now;
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/80 shadow-card hover:shadow-soft hover:border-brand-300 p-5 flex flex-col justify-between gap-4 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-11 h-11 rounded-2xl ${item.avatarBg || 'bg-brand-600'} text-white font-bold text-sm flex items-center justify-center shrink-0`}>
                        {getInitials(item.fullName)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-extrabold text-slate-900 truncate">{item.fullName}</h3>
                          <span className="font-mono text-[10px] text-slate-400">{item.code}</span>
                        </div>
                        <p className="text-xs font-semibold text-brand-700 truncate">{item.targetRole}</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-extrabold shrink-0">
                      {item.aiMatch}% AI
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`px-2 py-0.5 rounded-full border ${st.cls} text-[10px] font-bold`}>{st.label}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">{item.experience}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-semibold">{item.city || 'TP.HCM'}</span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{item.summary}</p>

                  <div className="flex flex-wrap gap-1.5">
                    {(item.skills || []).slice(0, 4).map((sk) => (
                      <span key={sk} className="px-2 py-0.5 rounded-md bg-brand-50/70 text-brand-700 text-[11px] font-semibold">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400">
                    HR: <strong className="text-slate-600">{item.hrOwner}</strong>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openDrawer(item.id)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                    >
                      Chi tiết
                    </button>
                    <button
                      type="button"
                      onClick={() => inviteToAts(item)}
                      className="px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors"
                    >
                      Mời vào ATS
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
      ) : (
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4">Ứng viên</th>
                  <th className="py-3.5 px-4">Vị trí &amp; Phòng ban</th>
                  <th className="py-3.5 px-4">Kỹ năng chính</th>
                  <th className="py-3.5 px-4">AI Match</th>
                  <th className="py-3.5 px-4">Trạng thái Pool</th>
                  <th className="py-3.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {filteredPool.map((item) => {
                  const st = STATUS_META[item.poolStatus] || STATUS_META.ready_now;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl ${item.avatarBg || 'bg-brand-600'} text-white font-bold text-xs flex items-center justify-center shrink-0`}>
                            {getInitials(item.fullName)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{item.fullName}</div>
                            <div className="text-[11px] text-slate-400 font-mono">
                              {item.code} • {item.phone}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{item.targetRole}</div>
                        <div className="text-[11px] text-slate-500">
                          {item.department} • {item.experience}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {(item.skills || []).slice(0, 3).map((sk) => (
                            <span key={sk} className="px-2 py-0.5 rounded bg-brand-50 text-brand-700 text-[11px] font-semibold">
                              {sk}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-extrabold text-emerald-600">{item.aiMatch}%</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-1 rounded-full border ${st.cls} text-[11px] font-bold`}>{st.label}</span>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openDrawer(item.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold mr-1"
                        >
                          Xem
                        </button>
                        <button
                          type="button"
                          onClick={() => inviteToAts(item)}
                          className="px-2.5 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
                        >
                          Mời vào ATS
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Detail Drawer */}
      {activeItem && (
        <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
          <div onClick={() => setActiveId(null)} className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" />
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="relative z-10 w-screen max-w-2xl bg-white shadow-2xl border-l border-slate-200 flex flex-col h-full">
              <div className="px-6 py-5 bg-gradient-to-r from-brand-950 to-brand-800 text-white flex items-start justify-between gap-4 shrink-0">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className={`w-12 h-12 rounded-2xl ${activeItem.avatarBg || 'bg-brand-600'} text-white font-extrabold text-base flex items-center justify-center border border-white/20 shrink-0`}>
                    {getInitials(activeItem.fullName)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-extrabold truncate">{activeItem.fullName}</h2>
                      <span className="px-2 py-0.5 rounded bg-white/15 text-[11px] font-mono">{activeItem.code}</span>
                    </div>
                    <p className="text-xs text-brand-200 truncate">
                      {activeItem.targetRole} • {activeItem.department}
                    </p>
                  </div>
                </div>
                <button type="button" onClick={() => setActiveId(null)} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-5">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500">Email:</span> <strong className="text-slate-900">{activeItem.email}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Điện thoại:</span> <strong className="text-slate-900">{activeItem.phone}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Kinh nghiệm:</span> <strong className="text-slate-900">{activeItem.experience}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Lương kỳ vọng:</span>{' '}
                    <strong className="text-emerald-700">{activeItem.expectedSalary || 'Thỏa thuận'}</strong>
                  </div>
                  <div>
                    <span className="text-slate-500">Nguồn:</span> <strong className="text-slate-900">{activeItem.source}</strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">Phân loại:</span>
                    <select
                      value={activeItem.poolStatus}
                      onChange={(e) => updatePoolStatus(activeItem.id, e.target.value)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-800 outline-none"
                    >
                      {Object.entries(STATUS_META).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-brand-50/50 border border-brand-100 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-brand-950">Tóm tắt hồ sơ năng lực</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-extrabold">
                      AI Match {activeItem.aiMatch}%
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{activeItem.summary}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(activeItem.skills || []).map((sk) => (
                      <span key={sk} className="px-2.5 py-1 rounded-lg bg-white border border-brand-200 text-brand-700 text-xs font-semibold">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
                  <div>
                    <h4 className="text-xs font-extrabold text-emerald-950 uppercase">
                      Mời ứng tuyển lại vào Đơn đang mở (Đồng bộ sang ATS)
                    </h4>
                    <p className="text-[11px] text-emerald-700 mt-0.5">
                      Hồ sơ sẽ được đẩy thẳng sang danh sách Hồ sơ ứng viên (ATS) ở giai đoạn Sàng lọc CV.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <select
                      value={inviteReqId}
                      onChange={(e) => setInviteReqId(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white border border-emerald-200 rounded-xl text-xs font-semibold text-slate-800 outline-none"
                    >
                      {openReqs.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.code} — {r.titleVi}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => inviteToAts(activeItem, inviteReqId)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold whitespace-nowrap shadow-xs"
                    >
                      Đẩy sang ATS ngay
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Ghi chú &amp; Lịch sử tương tác HR</h4>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={noteInput}
                      onChange={(e) => setNoteInput(e.target.value)}
                      placeholder="Nhập ghi chú trao đổi mới với ứng viên..."
                      className="flex-1 px-3.5 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-brand-500 rounded-xl text-xs sm:text-sm outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddNote}
                      className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
                    >
                      Lưu ghi chú
                    </button>
                  </div>
                  <div className="space-y-2">
                    {(activeItem.notes || []).length === 0 ? (
                      <p className="text-xs text-slate-400">Chưa có ghi chú nào.</p>
                    ) : (
                      activeItem.notes.map((n, i) => (
                        <div key={i} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs">
                          <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                            <strong className="text-slate-700">{n.author}</strong>
                            <span>{n.date}</span>
                          </div>
                          <p className="text-slate-700">{n.content}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
                <span className={`px-2.5 py-1 rounded-full border ${(STATUS_META[activeItem.poolStatus] || STATUS_META.ready_now).cls} text-[11px] font-bold`}>
                  {(STATUS_META[activeItem.poolStatus] || STATUS_META.ready_now).label}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Candidate Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden" role="dialog" aria-modal="true">
          <div onClick={() => setAddModalOpen(false)} className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" />
          <div className="relative z-10 w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-brand-950 to-brand-800 text-white flex items-center justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold">Thêm hồ sơ vào Ngân hàng ứng viên</h3>
                <p className="text-xs text-brand-200 mt-0.5">Lưu trữ hồ sơ tiềm năng để tái kết nối cho các đợt tuyển sắp tới</p>
              </div>
              <button type="button" onClick={() => setAddModalOpen(false)} className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreatePoolRecord} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Họ và tên ứng viên *</label>
                  <input
                    required
                    type="text"
                    value={newForm.fullName}
                    onChange={(e) => setNewForm((f) => ({ ...f, fullName: e.target.value }))}
                    placeholder="VD: Trần Minh Khoa"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-brand-600 rounded-xl text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email *</label>
                  <input
                    required
                    type="email"
                    value={newForm.email}
                    onChange={(e) => setNewForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="minhkhoa@gmail.com"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-brand-600 rounded-xl text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Số điện thoại *</label>
                  <input
                    required
                    type="tel"
                    value={newForm.phone}
                    onChange={(e) => setNewForm((f) => ({ ...f, phone: e.target.value }))}
                    placeholder="0909 123 456"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-brand-600 rounded-xl text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Vị trí mục tiêu *</label>
                  <input
                    required
                    type="text"
                    value={newForm.targetRole}
                    onChange={(e) => setNewForm((f) => ({ ...f, targetRole: e.target.value }))}
                    placeholder="VD: Senior Frontend Developer"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 focus:bg-white focus:border-brand-600 rounded-xl text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phòng ban</label>
                  <select
                    value={newForm.department}
                    onChange={(e) => setNewForm((f) => ({ ...f, department: e.target.value }))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none"
                  >
                    <option value="Kỹ thuật / IT">Kỹ thuật / IT</option>
                    <option value="Sản phẩm / BA">Sản phẩm / BA</option>
                    <option value="Nhân sự & C&B">Nhân sự &amp; C&amp;B</option>
                    <option value="Sản xuất & Kỹ thuật">Sản xuất &amp; Kỹ thuật</option>
                    <option value="Kinh doanh B2B">Kinh doanh B2B</option>
                    <option value="Tài chính - Kế toán">Tài chính - Kế toán</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kinh nghiệm</label>
                  <input
                    type="text"
                    value={newForm.experience}
                    onChange={(e) => setNewForm((f) => ({ ...f, experience: e.target.value }))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phân loại Pool</label>
                  <select
                    value={newForm.poolStatus}
                    onChange={(e) => setNewForm((f) => ({ ...f, poolStatus: e.target.value }))}
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none"
                  >
                    <option value="ready_now">Sẵn sàng ngay</option>
                    <option value="silver_medalist">Silver Medalist (Ứng viên Á quân)</option>
                    <option value="passive">Ứng viên thụ động (Passive)</option>
                    <option value="archived">Lưu trữ từ ATS</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kỹ năng nổi bật (cách nhau dấu phẩy)</label>
                  <input
                    type="text"
                    value={newForm.skills}
                    onChange={(e) => setNewForm((f) => ({ ...f, skills: e.target.value }))}
                    placeholder="ReactJS, TypeScript, .NET Core, SQL"
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tóm tắt &amp; Ghi chú HR</label>
                  <textarea
                    rows={2}
                    value={newForm.summary}
                    onChange={(e) => setNewForm((f) => ({ ...f, summary: e.target.value }))}
                    placeholder="Đánh giá năng lực, mức độ phù hợp..."
                    className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none resize-none"
                  />
                </div>
              </div>
              <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
                <button type="button" onClick={() => setAddModalOpen(false)} className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold">
                  Hủy
                </button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-bold shadow-sm">
                  Lưu vào Talent Pool
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
}
