import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowRightCircle,
  ArrowUpRight,
  Award,
  Bot,
  CalendarPlus,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  Download,
  Eye,
  FileCheck,
  Files,
  FileSpreadsheet,
  FileText,
  FileUser,
  History,
  Inbox,
  Kanban,
  Mail,
  MailCheck,
  MailX,
  RotateCcw,
  Search,
  SearchX,
  Sparkles,
  Star,
  Table2,
  TrendingUp,
  UserCheck,
  UserPlus,
  UsersRound,
  X,
  Zap,
} from 'lucide-react';
import AppShell from '../components/Layout/AppShell';
import { CandidatesBannerIllustration } from '../components/Illustrations/BannerIllustrations';
import { useRecruitment } from '../context/RecruitmentContext';
import { ATS_STAGES, SCORECARD_CRITERIA } from '../data/seedData';
import { downloadCSV, getAverageScore, getInitials } from '../utils/helpers';

export default function CandidatesPage() {
  const { applications, setApplications, addInterview, addToTalentPool, showToast } = useRecruitment();

  const [viewMode, setViewMode] = useState('table'); // 'table' | 'kanban'
  const [activeAppId, setActiveAppId] = useState(null);
  const [drawerTab, setDrawerTab] = useState('cv');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [draggedAppId, setDraggedAppId] = useState(null);
  const [dragOverStage, setDragOverStage] = useState(null);
  const [newNoteText, setNewNoteText] = useState('');
  const [scheduleForm, setScheduleForm] = useState({
    dateTime: '2026-12-18T10:00',
    round: 'Phỏng vấn Chuyên môn (Vòng 2)',
  });

  const [filters, setFilters] = useState({
    keyword: '',
    position: 'all',
    department: 'all',
    source: 'all',
    stage: 'all',
  });

  const [newCandidate, setNewCandidate] = useState({
    fullName: '',
    phone: '',
    email: '',
    source: 'LinkedIn',
    position: 'Senior Frontend Developer',
    department: 'Kỹ thuật / IT',
    experience: '3 năm kinh nghiệm',
    expectedSalary: '28 Triệu VNĐ',
    skillsText: 'ReactJS, TypeScript, Tailwind CSS',
  });

  const activeApp = useMemo(
    () => applications.find((a) => a.id === activeAppId) || null,
    [applications, activeAppId]
  );

  const uniquePositions = useMemo(
    () => [...new Set(applications.map((a) => a.position))],
    [applications]
  );

  const countByStage = (stageKey) => applications.filter((a) => a.stage === stageKey).length;

  const getStageMeta = (stageKey) => ATS_STAGES.find((s) => s.key === stageKey) || ATS_STAGES[0];

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const kw = filters.keyword.trim().toLowerCase();
      const matchKw =
        !kw ||
        app.fullName.toLowerCase().includes(kw) ||
        app.code.toLowerCase().includes(kw) ||
        app.position.toLowerCase().includes(kw) ||
        (app.skills || []).some((sk) => sk.toLowerCase().includes(kw));

      const matchPos = filters.position === 'all' || app.position === filters.position;
      const matchDept = filters.department === 'all' || app.department === filters.department;
      const matchSrc = filters.source === 'all' || app.source === filters.source;
      const matchStage = filters.stage === 'all' || app.stage === filters.stage;
      return matchKw && matchPos && matchDept && matchSrc && matchStage;
    });
  }, [applications, filters]);

  const hasActiveFilters = () =>
    filters.keyword !== '' ||
    filters.position !== 'all' ||
    filters.department !== 'all' ||
    filters.source !== 'all' ||
    filters.stage !== 'all';

  const resetFilters = () => {
    setFilters({ keyword: '', position: 'all', department: 'all', source: 'all', stage: 'all' });
    setSelectedIds([]);
  };

  const updateAppById = (appId, updater) => {
    setApplications((prev) => prev.map((a) => (a.id === appId ? updater(a) : a)));
  };

  const updateStage = (app, newStageKey) => {
    const oldMeta = getStageMeta(app.stage);
    const newMeta = getStageMeta(newStageKey);
    if (app.stage === newStageKey) return;

    updateAppById(app.id, (curr) => ({
      ...curr,
      stage: newStageKey,
      timeline: [
        {
          time: 'Vừa xong',
          actor: 'Huỳnh Ngọc Yến',
          action: `Chuyển trạng thái từ "${oldMeta.label}" sang "${newMeta.label}"`,
          detail: '',
        },
        ...(curr.timeline || []),
      ],
    }));
    showToast(`Đã chuyển ${app.fullName} sang bước "${newMeta.label}"`);
  };

  const advanceNextStage = (app) => {
    const order = ['new', 'screening', 'interview_1', 'interview_2', 'offer', 'hired'];
    const idx = order.indexOf(app.stage);
    if (idx !== -1 && idx < order.length - 1) {
      updateStage(app, order[idx + 1]);
    }
  };

  const handleDropStage = (targetStageKey) => {
    if (!draggedAppId) return;
    const targetApp = applications.find((a) => a.id === draggedAppId);
    if (targetApp && targetApp.stage !== targetStageKey) {
      updateStage(targetApp, targetStageKey);
    }
    setDraggedAppId(null);
    setDragOverStage(null);
  };

  const setScore = (app, critKey, star) => {
    updateAppById(app.id, (curr) => ({
      ...curr,
      scores: { ...(curr.scores || {}), [critKey]: star },
    }));
    showToast(`Đã cập nhật điểm đánh giá cho ${app.fullName}`);
  };

  const addInterviewNote = (e) => {
    e.preventDefault();
    if (!newNoteText.trim() || !activeApp) return;
    const comment = newNoteText.trim();
    updateAppById(activeApp.id, (curr) => ({
      ...curr,
      interviewNotes: [
        { reviewer: 'Huỳnh Ngọc Yến (TA Lead)', date: 'Vừa xong', comment },
        ...(curr.interviewNotes || []),
      ],
      timeline: [
        {
          time: 'Vừa xong',
          actor: 'Huỳnh Ngọc Yến',
          action: 'Thêm nhận xét đánh giá phỏng vấn',
          detail: comment,
        },
        ...(curr.timeline || []),
      ],
    }));
    setNewNoteText('');
    showToast('Đã lưu nhận xét phỏng vấn');
  };

  const transferToCoreHR = (app) => {
    if (app.isOnboarded) return;
    const empId = `KV0${Math.floor(826 + Math.random() * 150)}`;
    updateAppById(app.id, (curr) => ({
      ...curr,
      isOnboarded: true,
      employeeId: empId,
      stage: 'hired',
      timeline: [
        {
          time: 'Vừa xong',
          actor: 'iHRONE Integration Engine',
          action: `Khởi tạo Hồ sơ Nhân sự mới (Mã NV: ${empId})`,
          detail: 'Đã đồng bộ dữ liệu sang phân hệ Core HR & kích hoạt Onboarding',
        },
        ...(curr.timeline || []),
      ],
    }));
    showToast(`Đã chuyển ${app.fullName} sang Core HR với mã ${empId}!`);
  };

  const sendTemplateEmail = (app, templateName) => {
    updateAppById(app.id, (curr) => ({
      ...curr,
      timeline: [
        {
          time: 'Vừa xong',
          actor: 'Huỳnh Ngọc Yến',
          action: `Gửi email mẫu: ${templateName}`,
          detail: `Gửi tới ${curr.email}`,
        },
        ...(curr.timeline || []),
      ],
    }));
    showToast(`Đã gửi "${templateName}" tới ${app.email}`);
  };

  const scheduleInterview = (app) => {
    const formatted = scheduleForm.dateTime.replace('T', ' ');
    const [datePart, timePart] = (scheduleForm.dateTime || '2026-12-18T10:00').split('T');
    const startT = timePart || '10:00';
    const endHour = String(Math.min(23, Number(startT.split(':')[0] || 10) + 1)).padStart(2, '0');
    const endT = `${endHour}:${startT.split(':')[1] || '00'}`;
    const roundMap = {
      'Phỏng vấn Vòng 1 (HR)': 'Vòng 1 (HR)',
      'Phỏng vấn Chuyên môn (Vòng 2)': 'Vòng 2 (Chuyên môn)',
      'Phỏng vấn Ban Giám đốc': 'Ban Giám đốc',
    };
    const targetStage = scheduleForm.round.includes('Vòng 1') ? 'interview_1' : 'interview_2';

    addInterview({
      id: Date.now(),
      candidateCode: app.code,
      candidateName: app.fullName,
      email: app.email,
      phone: app.phone,
      position: app.position,
      department: app.department,
      round: roundMap[scheduleForm.round] || 'Vòng 1 (HR)',
      date: datePart || '2026-12-18',
      dayLabel: 'Trong tuần',
      startTime: startT,
      endTime: endT,
      format: 'online',
      meetingLink: `https://meet.google.com/thl-${Math.random().toString(36).substring(2, 6)}-2026`,
      locationRoom: '',
      prepNote: 'Chuẩn bị CV và trao đổi về kinh nghiệm dự án thực tế.',
      interviewers: ['Huỳnh Ngọc Yến'],
      status: 'pending_confirm',
      aiMatch: app.aiMatch || 88,
      avatarBg: app.avatarBg || 'bg-brand-600',
      scores: { ...(app.scores || { tech: 4, attitude: 4, culture: 4, language: 4 }) },
      recommendation: 'consider',
      cvSummary: app.cvSummary,
      notes: `Đặt lịch nhanh từ phân hệ ATS (${formatted}).`,
    });

    updateAppById(app.id, (curr) => ({
      ...curr,
      stage: ['new', 'screening'].includes(curr.stage) ? targetStage : curr.stage,
      timeline: [
        {
          time: 'Vừa xong',
          actor: 'Huỳnh Ngọc Yến',
          action: `Đặt lịch ${scheduleForm.round}`,
          detail: `Thời gian: ${formatted} • Đã đồng bộ sang Lịch phỏng vấn`,
        },
        ...(curr.timeline || []),
      ],
    }));

    showToast(`Đã đặt lịch ${scheduleForm.round} cho ${app.fullName} & đồng bộ sang Lịch phỏng vấn!`);
  };

  const handleSaveToTalentPool = (app) => {
    const added = addToTalentPool({
      id: Date.now(),
      code: `TP-2026-${Math.floor(100 + Math.random() * 899)}`,
      fullName: app.fullName,
      email: app.email,
      phone: app.phone,
      city: 'TP. Hồ Chí Minh',
      targetRole: app.position,
      department: app.department,
      level: 'Middle',
      experience: app.experience || '3 năm',
      expectedSalary: app.expectedSalary || 'Thỏa thuận',
      aiMatch: app.aiMatch || 85,
      availability: 'Sẵn sàng trao đổi',
      poolStatus: app.aiMatch >= 90 ? 'silver_medalist' : 'archived',
      source: app.source || 'ATS',
      tags: ['Từ ATS', app.position],
      skills: [...(app.skills || [])],
      hrOwner: app.hrPic || 'Huỳnh Ngọc Yến',
      lastContactDate: '17/12/2026',
      avatarBg: app.avatarBg || 'bg-brand-600',
      summary: app.cvSummary,
      notes: [{ date: '17/12/2026', author: 'Huỳnh Ngọc Yến', content: `Lưu từ ATS (${app.code}).` }],
    });
    showToast(
      added
        ? `Đã lưu ${app.fullName} vào Ngân hàng ứng viên (Talent Pool)!`
        : `${app.fullName} đã có trong Ngân hàng ứng viên.`
    );
  };

  const bulkMoveStage = (newStage) => {
    if (!newStage || selectedIds.length === 0) return;
    const label = getStageMeta(newStage).label;
    setApplications((prev) =>
      prev.map((app) =>
        selectedIds.includes(app.id)
          ? {
              ...app,
              stage: newStage,
              timeline: [
                {
                  time: 'Vừa xong',
                  actor: 'Huỳnh Ngọc Yến (Thao tác hàng loạt)',
                  action: `Chuyển trạng thái sang "${label}"`,
                  detail: '',
                },
                ...(app.timeline || []),
              ],
            }
          : app
      )
    );
    showToast(`Đã chuyển ${selectedIds.length} hồ sơ sang "${label}"`);
    setSelectedIds([]);
  };

  const bulkSendEmail = () => {
    showToast(`Đã gửi email thông báo hàng loạt tới ${selectedIds.length} ứng viên!`);
    setSelectedIds([]);
  };

  const saveManualCandidate = (e) => {
    e.preventDefault();
    const colors = ['bg-brand-600', 'bg-emerald-600', 'bg-indigo-600', 'bg-sky-600', 'bg-purple-600'];
    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const randomCode = `APP-2026-${Math.floor(85000 + Math.random() * 9000)}`;
    const skillsArr = newCandidate.skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const created = {
      id: Date.now(),
      code: randomCode,
      fullName: newCandidate.fullName,
      email: newCandidate.email,
      phone: newCandidate.phone,
      position: newCandidate.position,
      department: newCandidate.department,
      experience: newCandidate.experience || '2 năm',
      expectedSalary: newCandidate.expectedSalary || 'Thỏa thuận',
      availableDate: '01/01/2027',
      source: newCandidate.source,
      hrPic: 'Huỳnh Ngọc Yến',
      appliedDate: '15/12/2026',
      aiMatch: Math.floor(82 + Math.random() * 14),
      stage: 'new',
      isOnboarded: false,
      employeeId: '',
      avatarBg: randomColor,
      skills: skillsArr.length ? skillsArr : ['Kỹ năng chuyên môn'],
      scores: { tech: 4, attitude: 4, culture: 4, language: 4 },
      cvSummary: `Hồ sơ được nhập thủ công từ nguồn ${newCandidate.source}. Ứng viên có ${newCandidate.experience} cho vị trí ${newCandidate.position}.`,
      aiNote: 'Hồ sơ mới nhập thủ công, sẵn sàng sàng lọc.',
      interviewNotes: [],
      timeline: [
        {
          time: 'Vừa xong',
          actor: 'Huỳnh Ngọc Yến',
          action: `Thêm hồ sơ thủ công (${newCandidate.source})`,
          detail: '',
        },
      ],
    };

    setApplications((prev) => [created, ...prev]);
    setAddModalOpen(false);
    setNewCandidate({
      fullName: '',
      phone: '',
      email: '',
      source: 'LinkedIn',
      position: 'Senior Frontend Developer',
      department: 'Kỹ thuật / IT',
      experience: '3 năm kinh nghiệm',
      expectedSalary: '28 Triệu VNĐ',
      skillsText: 'ReactJS, TypeScript, Tailwind CSS',
    });
    showToast(`Đã thêm hồ sơ ứng viên ${created.fullName} (${created.code})`);
  };

  const exportToCSV = () => {
    const headers = [
      'Mã đơn',
      'Họ và tên',
      'Email',
      'Số điện thoại',
      'Vị trí',
      'Phòng ban',
      'AI Match (%)',
      'Điểm TB',
      'Trạng thái',
      'Nguồn',
      'Ngày nộp',
    ];
    const rows = filteredApplications.map((a) => [
      a.code,
      a.fullName,
      a.email,
      a.phone,
      a.position,
      a.department,
      a.aiMatch,
      getAverageScore(a.scores),
      getStageMeta(a.stage).label,
      a.source,
      a.appliedDate,
    ]);
    downloadCSV('Bao_Cao_Don_Dang_Tuyen_Dung_iHRONE.csv', headers, rows);
    showToast('Đã xuất file báo cáo danh sách ứng viên!');
  };

  const toggleSelectAll = (checked) => {
    setSelectedIds(checked ? filteredApplications.map((a) => a.id) : []);
  };

  const toggleSelectRow = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <AppShell
      activeMenu="candidates"
      breadcrumbTitle="Hồ sơ ứng viên"
      searchValue={filters.keyword}
      onSearchChange={(val) => setFilters((prev) => ({ ...prev, keyword: val }))}
      searchPlaceholder="Tìm nhanh ứng viên theo tên, email, kỹ năng hoặc mã APP..."
    >
      {/* 1. MODERN BANNER HEADER CARD */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-white via-[#F5F8FF] to-[#E6EEFF] border border-slate-200/80 shadow-card px-5 py-5 sm:px-7 sm:py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="pointer-events-none absolute -right-12 -top-12 w-60 h-60 rounded-full bg-brand-400/10 blur-2xl" />
        <div className="pointer-events-none absolute right-48 -bottom-14 w-48 h-48 rounded-full bg-blue-400/10 blur-xl" />

        <div className="relative z-10 flex items-start sm:items-center gap-4 min-w-0 max-w-2xl">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-brand-50 border border-brand-100 text-brand-600 flex items-center justify-center shrink-0 shadow-2xs">
            <FileUser className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl lg:text-2xl font-extrabold text-slate-900 tracking-tight">
              Quản lý Ứng viên
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">
              Theo dõi luồng hồ sơ ứng viên, đánh giá phỏng vấn đa vòng và đồng bộ nhân sự trúng tuyển.
            </p>
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap sm:flex-nowrap items-center justify-between lg:justify-end gap-4 shrink-0">
          <CandidatesBannerIllustration />
        </div>
      </section>

      {/* 2. KPI SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div
          onClick={() => setFilters((prev) => ({ ...prev, stage: 'all' }))}
          className="cursor-pointer bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-brand-300 shadow-card transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tổng đơn trong tháng</span>
            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Files className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">{applications.length}</div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
              <TrendingUp className="w-3 h-3" />
              +18.4%
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1.5">So với cùng kỳ tháng trước (10 hồ sơ)</p>
        </div>

        <div
          onClick={() => setFilters((prev) => ({ ...prev, stage: 'new' }))}
          className="cursor-pointer bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-sky-300 shadow-card transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Hồ sơ mới chờ sàng lọc</span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Inbox className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {countByStage('new') + countByStage('screening')}
            </div>
            <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 text-xs font-semibold">
              {countByStage('new')} đơn mới hôm nay
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1.5">SLA xử lý sàng lọc CV trong 48h</p>
        </div>

        <div
          onClick={() => setFilters((prev) => ({ ...prev, stage: 'interview_1' }))}
          className="cursor-pointer bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-amber-300 shadow-card transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Đang phỏng vấn</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <UsersRound className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {countByStage('interview_1') + countByStage('interview_2')}
            </div>
            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
              V1: {countByStage('interview_1')} • V2: {countByStage('interview_2')}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1.5">Bao gồm vòng HR &amp; Chuyên môn</p>
        </div>

        <div
          onClick={() => setFilters((prev) => ({ ...prev, stage: 'offer' }))}
          className="cursor-pointer bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-emerald-300 shadow-card transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Offer &amp; Chờ nhận việc</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {countByStage('offer') + countByStage('hired')}
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
              {countByStage('hired')} đã nhận việc
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1.5">Tỷ lệ chấp nhận Offer đạt 92%</p>
        </div>
      </div>

      {/* 3. FILTER TOOLBAR & VIEW SWITCHER */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-card space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Stage Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, stage: 'all' }))}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                filters.stage === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
              }`}
            >
              Tất cả ({applications.length})
            </button>
            {ATS_STAGES.map((st) => (
              <button
                key={st.key}
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, stage: st.key }))}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                  filters.stage === st.key
                    ? 'bg-brand-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${st.dotClass}`} />
                <span>{st.label}</span>
                <span className="opacity-80">({countByStage(st.key)})</span>
              </button>
            ))}

            {hasActiveFilters() && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold whitespace-nowrap flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Đặt lại</span>
              </button>
            )}
          </div>

          {/* View Switcher */}
          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
            <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/80">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'table' ? 'bg-white text-brand-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Table2 className="w-3.5 h-3.5" />
                <span>Bảng danh sách</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  viewMode === 'kanban' ? 'bg-white text-brand-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Kanban className="w-3.5 h-3.5" />
                <span>Bảng Kanban</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter Row + Action Buttons */}
        <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.keyword}
              onChange={(e) => setFilters((prev) => ({ ...prev, keyword: e.target.value }))}
              placeholder="Tên ứng viên, mã đơn, kỹ năng..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:border-brand-500 outline-none transition-all"
            />
          </div>

          <div className="lg:col-span-2 relative">
            <select
              value={filters.position}
              onChange={(e) => setFilters((prev) => ({ ...prev, position: e.target.value }))}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:bg-white focus:border-brand-500 outline-none appearance-none cursor-pointer"
            >
              <option value="all">Tất cả vị trí ứng tuyển</option>
              {uniquePositions.map((pos) => (
                <option key={pos} value={pos}>
                  {pos}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="lg:col-span-2 relative">
            <select
              value={filters.department}
              onChange={(e) => setFilters((prev) => ({ ...prev, department: e.target.value }))}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:bg-white focus:border-brand-500 outline-none appearance-none cursor-pointer"
            >
              <option value="all">Tất cả phòng ban</option>
              <option value="Kỹ thuật / IT">Kỹ thuật / IT</option>
              <option value="Sản phẩm / BA">Sản phẩm / BA</option>
              <option value="Nhân sự & C&B">Nhân sự &amp; C&amp;B</option>
              <option value="Kinh doanh B2B">Kinh doanh B2B</option>
              <option value="Tài chính - Kế toán">Tài chính - Kế toán</option>
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="lg:col-span-2 relative">
            <select
              value={filters.source}
              onChange={(e) => setFilters((prev) => ({ ...prev, source: e.target.value }))}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:bg-white focus:border-brand-500 outline-none appearance-none cursor-pointer"
            >
              <option value="all">Tất cả nguồn</option>
              <option value="Careers Portal">Careers Portal</option>
              <option value="LinkedIn">LinkedIn</option>
              <option value="TopCV">TopCV</option>
              <option value="Giới thiệu nội bộ">Giới thiệu nội bộ</option>
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="flex flex-wrap gap-2 justify-end lg:col-span-4">
            <button
              type="button"
              onClick={exportToCSV}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/95 hover:bg-white text-slate-700 border border-slate-200/90 text-xs sm:text-sm font-semibold shadow-card transition-all active:scale-95"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>Xuất báo cáo Excel</span>
            </button>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-brand-600/20 transition-all active:scale-95"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ Thêm hồ sơ thủ công</span>
            </button>
          </div>

          {selectedIds.length > 0 && viewMode === 'table' && (
            <div className="lg:col-span-12 bg-brand-50 border border-brand-200 px-3 py-2 rounded-xl gap-2 flex flex-wrap items-center justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-brand-700">Đã chọn {selectedIds.length}</span>
                <select
                  defaultValue=""
                  onChange={(e) => {
                    bulkMoveStage(e.target.value);
                    e.target.value = '';
                  }}
                  className="bg-white border border-brand-200 rounded-lg px-2 py-1 text-xs font-semibold text-slate-700 outline-none cursor-pointer"
                >
                  <option value="">Chuyển vòng...</option>
                  {ATS_STAGES.map((st) => (
                    <option key={st.key} value={st.key}>
                      {st.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={bulkSendEmail}
                  className="p-1.5 rounded-lg bg-white hover:bg-brand-100 text-brand-700 border border-brand-200 flex gap-1.5 items-center text-xs font-medium"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Thư mời phỏng vấn
                </button>
                <button
                  type="button"
                  onClick={bulkSendEmail}
                  className="p-1.5 rounded-lg bg-white hover:bg-brand-100 text-brand-700 border border-brand-200 flex gap-1.5 items-center text-xs font-medium"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Thư mời nhận việc
                </button>
                <button
                  type="button"
                  onClick={bulkSendEmail}
                  className="p-1.5 rounded-lg bg-white hover:bg-brand-100 text-brand-700 border border-brand-200 flex gap-1.5 items-center text-xs font-medium"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Thư cảm ơn
                </button>
              </div>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="p-1 text-slate-400 hover:text-slate-600"
                title="Bỏ chọn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 4A. TABLE VIEW */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 pl-4 pr-2 w-10">
                    <input
                      type="checkbox"
                      checked={filteredApplications.length > 0 && selectedIds.length === filteredApplications.length}
                      onChange={(e) => toggleSelectAll(e.target.checked)}
                      className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                    />
                  </th>
                  <th className="py-3.5 px-3">Ứng viên &amp; Liên hệ</th>
                  <th className="py-3.5 px-3">Vị trí ứng tuyển</th>
                  <th className="py-3.5 px-3">Đánh giá</th>
                  <th className="py-3.5 px-3">Trạng thái quy trình</th>
                  <th className="py-3.5 px-3">Nguồn &amp; HR PIC</th>
                  <th className="py-3.5 px-3">Ngày nộp</th>
                  <th className="py-3.5 pl-3 pr-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredApplications.map((app) => {
                  const isSelected = selectedIds.includes(app.id);
                  const avgScore = getAverageScore(app.scores);
                  const stageMeta = getStageMeta(app.stage);
                  return (
                    <tr
                      key={app.id}
                      onClick={() => {
                        setActiveAppId(app.id);
                        setDrawerTab('cv');
                      }}
                      className={`${
                        isSelected ? 'bg-brand-50/50' : 'hover:bg-slate-50/90'
                      } transition-colors cursor-pointer group`}
                    >
                      <td className="py-3.5 pl-4 pr-2" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectRow(app.id)}
                          className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
                        />
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-10 h-10 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 text-white shadow-xs ${app.avatarBg}`}
                          >
                            {getInitials(app.fullName)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors truncate">
                                {app.fullName}
                              </span>
                              {app.isOnboarded && (
                                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-700 rounded">
                                  Core HR
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                              <span className="font-mono text-[11px] text-slate-400">{app.code}</span>
                              <span>•</span>
                              <span>{app.phone}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="font-semibold text-slate-800 text-xs sm:text-sm">{app.position}</div>
                        <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                          <span>{app.department}</span>
                          <span>•</span>
                          <span className="text-slate-600 font-medium">{app.experience}</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3">
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-slate-100 rounded-full h-2 overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                app.aiMatch >= 90
                                  ? 'bg-emerald-500'
                                  : app.aiMatch >= 80
                                  ? 'bg-brand-600'
                                  : 'bg-amber-500'
                              }`}
                              style={{ width: `${app.aiMatch}%` }}
                            />
                          </div>
                          <span
                            className={`text-xs font-extrabold ${
                              app.aiMatch >= 90
                                ? 'text-emerald-600'
                                : app.aiMatch >= 80
                                ? 'text-brand-600'
                                : 'text-amber-600'
                            }`}
                          >
                            {app.aiMatch}%
                          </span>
                        </div>
                        <div className="flex items-center gap-1 mt-1 text-xs text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                          <span className="font-bold text-slate-700">{avgScore}</span>
                          <span className="text-[11px] text-slate-400">/ 5.0</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={app.stage}
                          onChange={(e) => updateStage(app, e.target.value)}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border outline-none cursor-pointer transition-all ${stageMeta.badgeClass}`}
                        >
                          {ATS_STAGES.map((st) => (
                            <option key={st.key} value={st.key} className="bg-white text-slate-800">
                              {st.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="py-3.5 px-3">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium">
                          {app.source}
                        </span>
                        <div className="text-xs text-slate-500 mt-1">
                          PIC: <strong className="font-medium text-slate-700">{app.hrPic}</strong>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-xs text-slate-600 whitespace-nowrap">
                        <div className="font-medium">{app.appliedDate}</div>
                        <div className="text-[11px] text-slate-400">{app.expectedSalary}</div>
                      </td>

                      <td className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveAppId(app.id);
                              setDrawerTab('cv');
                            }}
                            className="p-2 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-brand-50 transition-colors"
                            title="Xem chi tiết hồ sơ & CV"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveAppId(app.id);
                              setDrawerTab('scorecard');
                            }}
                            className="p-2 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                            title="Chấm điểm phỏng vấn"
                          >
                            <ClipboardCheck className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => advanceNextStage(app)}
                            disabled={app.stage === 'hired' || app.stage === 'rejected'}
                            className="p-2 rounded-lg text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 disabled:opacity-30 transition-colors"
                            title="Chuyển sang bước tiếp theo"
                          >
                            <ArrowRightCircle className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredApplications.length === 0 && (
            <div className="p-12 text-center">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <SearchX className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Không có đơn ứng tuyển nào khớp bộ lọc</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Thử điều chỉnh từ khóa hoặc đặt lại bộ lọc để xem toàn bộ danh sách.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-semibold"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          )}

          {filteredApplications.length > 0 && (
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
              <div>
                Hiển thị <strong className="text-slate-800">{filteredApplications.length}</strong> trên tổng số{' '}
                <strong className="text-slate-800">{applications.length}</strong> đơn đăng tuyển dụng
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700">
                Trang 1 / 1
              </span>
            </div>
          )}
        </div>
      )}

      {/* 4B. KANBAN PIPELINE VIEW */}
      {viewMode === 'kanban' && (
        <div className="overflow-x-auto pb-4 custom-scrollbar">
          <div className="flex items-start gap-4 min-w-[1380px]">
            {ATS_STAGES.map((st) => {
              const colApps = filteredApplications.filter((a) => a.stage === st.key);
              return (
                <div
                  key={st.key}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverStage(st.key);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    setDragOverStage(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleDropStage(st.key);
                  }}
                  className={`w-[265px] shrink-0 rounded-2xl border border-slate-200/80 p-3 flex flex-col transition-all ${
                    dragOverStage === st.key ? 'ring-2 ring-brand-500 bg-brand-50/40' : 'bg-slate-100/80'
                  }`}
                >
                  <div className="flex items-center justify-between px-1 pb-3 mb-2 border-b border-slate-200/80">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${st.dotClass}`} />
                      <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">{st.label}</h3>
                    </div>
                    <span className="px-2 py-0.5 rounded-full bg-white text-slate-700 text-xs font-extrabold border border-slate-200/80">
                      {colApps.length}
                    </span>
                  </div>

                  <div className="space-y-2.5 overflow-y-auto kanban-col-height pr-0.5 custom-scrollbar">
                    {colApps.map((app) => (
                      <div
                        key={app.id}
                        draggable
                        onDragStart={() => setDraggedAppId(app.id)}
                        onDragEnd={() => {
                          setDraggedAppId(null);
                          setDragOverStage(null);
                        }}
                        onClick={() => {
                          setActiveAppId(app.id);
                          setDrawerTab('cv');
                        }}
                        className="bg-white rounded-xl p-3.5 border border-slate-200/90 hover:border-brand-400 shadow-xs hover:shadow-md transition-all cursor-pointer group"
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                              app.aiMatch >= 90 ? 'bg-emerald-50 text-emerald-700' : 'bg-brand-50 text-brand-700'
                            }`}
                          >
                            AI Match {app.aiMatch}%
                          </span>
                          <span className="text-[10px] font-medium text-slate-400">{app.appliedDate}</span>
                        </div>

                        <div className="flex items-center gap-2.5 mb-2">
                          <div
                            className={`w-8 h-8 rounded-lg text-[11px] font-bold text-white flex items-center justify-center shrink-0 ${app.avatarBg}`}
                          >
                            {getInitials(app.fullName)}
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs font-bold text-slate-900 group-hover:text-brand-600 truncate">
                              {app.fullName}
                            </h4>
                            <p className="text-[11px] text-slate-500 truncate">{app.position}</p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1 mb-3">
                          {(app.skills || []).slice(0, 2).map((skill) => (
                            <span
                              key={skill}
                              className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-medium"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                          <div className="flex items-center gap-1 text-amber-500 font-bold">
                            <Star className="w-3 h-3 fill-amber-400" />
                            <span className="text-slate-700">{getAverageScore(app.scores)}</span>
                          </div>
                          <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                            <span className="text-[10px] text-slate-400 mr-1">{app.source}</span>
                            {st.key !== 'hired' && st.key !== 'rejected' && (
                              <button
                                type="button"
                                onClick={() => advanceNextStage(app)}
                                className="p-1 rounded-md bg-brand-50 hover:bg-brand-600 text-brand-600 hover:text-white transition-colors"
                                title="Chuyển bước tiếp theo"
                              >
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}

                    {colApps.length === 0 && (
                      <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center text-xs text-slate-400">
                        Kéo thả hồ sơ vào cột này
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. SLIDE-OVER DRAWER: CANDIDATE APPLICATION DETAIL */}
      {activeApp && (
        <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
          <div onClick={() => setActiveAppId(null)} className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-2xl bg-white shadow-2xl border-l border-slate-200 flex flex-col relative z-10 h-full">
              {/* Drawer Top Header */}
              <div className="px-6 py-5 bg-gradient-to-r from-brand-950 to-brand-800 text-white shrink-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-14 h-14 rounded-2xl font-extrabold text-lg flex items-center justify-center text-white shadow-lg border border-white/20 ${activeApp.avatarBg}`}
                    >
                      {getInitials(activeApp.fullName)}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-extrabold tracking-tight">{activeApp.fullName}</h2>
                        <span className="px-2 py-0.5 rounded bg-white/15 text-brand-200 text-xs font-mono">
                          {activeApp.code}
                        </span>
                        {activeApp.isOnboarded && (
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-xs font-bold">
                            Đã chuyển Core HR
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-brand-200 font-medium mt-0.5">
                        {activeApp.position} • {activeApp.department}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-brand-100">
                        <span className="inline-flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5 text-emerald-300" /> AI Match:{' '}
                          <strong className="text-white">{activeApp.aiMatch}%</strong>
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-amber-300 fill-amber-300" /> Điểm trung bình:{' '}
                          <strong className="text-white">{getAverageScore(activeApp.scores)}/5.0</strong>
                        </span>
                        <span>•</span>
                        <span>
                          Nguồn: <strong className="text-white">{activeApp.source}</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveAppId(null)}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Stage Progress Bar inside Drawer */}
                <div className="mt-5 pt-4 border-t border-white/15 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-brand-200">Trạng thái hiện tại:</span>
                    <select
                      value={activeApp.stage}
                      onChange={(e) => updateStage(activeApp, e.target.value)}
                      className="px-3 py-1 rounded-lg bg-white text-slate-900 text-xs font-bold outline-none cursor-pointer"
                    >
                      {ATS_STAGES.map((st) => (
                        <option key={st.key} value={st.key}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {activeApp.stage !== 'hired' && activeApp.stage !== 'rejected' && (
                    <button
                      type="button"
                      onClick={() => advanceNextStage(activeApp)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-sm transition-colors"
                    >
                      <span>Duyệt sang vòng kế</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* 4 Navigation Tabs */}
              <div className="px-6 bg-slate-50 border-b border-slate-200 flex items-center gap-6 overflow-x-auto shrink-0">
                {[
                  { key: 'cv', label: '1. Hồ sơ & CV', icon: FileText },
                  { key: 'scorecard', label: '2. Đánh giá & Phỏng vấn', icon: Star },
                  { key: 'timeline', label: '3. Lịch sử & Quy trình', icon: History },
                  { key: 'actions', label: '4. Thao tác & Tiếp nhận nhân sự', icon: Zap },
                ].map((t) => {
                  const TabIcon = t.icon;
                  const active = drawerTab === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setDrawerTab(t.key)}
                      className={`py-3.5 border-b-2 text-xs sm:text-sm font-bold whitespace-nowrap flex items-center gap-1.5 transition-colors ${
                        active
                          ? 'border-brand-600 text-brand-600'
                          : 'border-transparent text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <TabIcon className="w-4 h-4" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Drawer Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar text-sm">
                {/* TAB 1: PROFILE & CV */}
                {drawerTab === 'cv' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                      <div>
                        <span className="text-[11px] font-semibold text-slate-400 uppercase">Email liên hệ</span>
                        <p className="font-semibold text-slate-800 mt-0.5">{activeApp.email}</p>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-slate-400 uppercase">Số điện thoại</span>
                        <p className="font-semibold text-slate-800 mt-0.5">{activeApp.phone}</p>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-slate-400 uppercase">Mức lương kỳ vọng</span>
                        <p className="font-bold text-emerald-600 mt-0.5">{activeApp.expectedSalary}</p>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-slate-400 uppercase">Ngày có thể nhận việc</span>
                        <p className="font-semibold text-slate-800 mt-0.5">{activeApp.availableDate}</p>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-slate-400 uppercase">Kinh nghiệm làm việc</span>
                        <p className="font-semibold text-slate-800 mt-0.5">{activeApp.experience}</p>
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold text-slate-400 uppercase">
                          Chuyên viên phụ trách (HR PIC)
                        </span>
                        <p className="font-semibold text-brand-600 mt-0.5">{activeApp.hrPic}</p>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                        Kỹ năng chuyên môn &amp; Từ khóa CV
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {(activeApp.skills || []).map((sk) => (
                          <span
                            key={sk}
                            className="px-3 py-1 rounded-xl bg-brand-50 text-brand-700 border border-brand-100 text-xs font-semibold"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 overflow-hidden">
                      <div className="px-4 py-3 bg-slate-100/80 border-b border-slate-200 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <FileCheck className="w-4 h-4 text-rose-600" />
                          <span className="text-xs font-bold text-slate-800">
                            CV_{activeApp.fullName.replace(/ /g, '_')}.pdf
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => showToast(`Đang tải xuống tệp CV PDF của ứng viên ${activeApp.fullName}`)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-brand-50 text-brand-600 border border-slate-200 text-xs font-bold transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Tải CV gốc</span>
                        </button>
                      </div>
                      <div className="p-5 bg-white space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                        <div>
                          <div className="font-bold text-slate-900 mb-1">Tóm tắt mục tiêu &amp; Kinh nghiệm nổi bật:</div>
                          <p>{activeApp.cvSummary}</p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-brand-50/60 border border-brand-100">
                          <div className="text-xs font-bold text-brand-800 flex items-center gap-1.5 mb-1">
                            <Bot className="w-4 h-4" />
                            <span>Đánh giá tự động từ iHRONE AI Screening:</span>
                          </div>
                          <p className="text-xs text-brand-900/80">{activeApp.aiNote}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: SCORECARD & INTERVIEW EVALUATION */}
                {drawerTab === 'scorecard' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between bg-amber-50/80 border border-amber-200/80 rounded-2xl p-4">
                      <div>
                        <div className="text-xs font-bold text-amber-800 uppercase">Điểm đánh giá tổng hợp</div>
                        <p className="text-xs text-amber-700 mt-0.5">Trung bình cộng 4 tiêu chí chuẩn năng lực THLOne</p>
                      </div>
                      <div className="text-right">
                        <span className="text-3xl font-extrabold text-amber-600">
                          {getAverageScore(activeApp.scores)}
                        </span>
                        <span className="text-sm font-bold text-amber-700"> / 5.0</span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Chấm điểm tiêu chí (Nhấp vào sao để cập nhật)
                      </h4>
                      {SCORECARD_CRITERIA.map((crit) => {
                        const val = activeApp.scores?.[crit.key] || 0;
                        return (
                          <div
                            key={crit.key}
                            className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200/80"
                          >
                            <div>
                              <div className="font-bold text-slate-800 text-xs sm:text-sm">{crit.label}</div>
                              <div className="text-[11px] text-slate-500">{crit.desc}</div>
                            </div>
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => setScore(activeApp, crit.key, star)}
                                  className="p-1 hover:scale-110 transition-transform"
                                >
                                  <Star
                                    className={`w-5 h-5 ${
                                      star <= val ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                                    }`}
                                  />
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Nhận xét của Hội đồng Phỏng vấn
                      </h4>
                      <div className="space-y-2.5">
                        {(activeApp.interviewNotes || []).map((note, idx) => (
                          <div key={idx} className="p-3.5 rounded-xl bg-white border border-slate-200 shadow-2xs">
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span className="font-bold text-slate-900">{note.reviewer}</span>
                              <span className="text-slate-400">{note.date}</span>
                            </div>
                            <p className="text-xs sm:text-sm text-slate-600">{note.comment}</p>
                          </div>
                        ))}
                      </div>

                      <form onSubmit={addInterviewNote} className="pt-2 space-y-2">
                        <textarea
                          value={newNoteText}
                          onChange={(e) => setNewNoteText(e.target.value)}
                          rows={2}
                          placeholder="Nhập nhận xét phỏng vấn mới của bạn..."
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:border-brand-500 outline-none resize-none"
                        />
                        <div className="flex justify-end">
                          <button
                            type="submit"
                            className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors"
                          >
                            Lưu nhận xét
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}

                {/* TAB 3: TIMELINE & AUDIT LOG */}
                {drawerTab === 'timeline' && (
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Nhật ký xử lý đơn ứng tuyển
                    </h4>
                    <div className="relative pl-6 border-l-2 border-brand-200 space-y-5 ml-2">
                      {(activeApp.timeline || []).map((ev, i) => (
                        <div key={i} className="relative">
                          <span className="w-3 h-3 rounded-full bg-brand-600 ring-4 ring-brand-50 absolute -left-[31px] top-1" />
                          <div className="text-xs text-slate-400 font-medium">
                            {ev.time} • {ev.actor}
                          </div>
                          <div className="text-sm font-bold text-slate-800 mt-0.5">{ev.action}</div>
                          {ev.detail && <p className="text-xs text-slate-500 mt-0.5">{ev.detail}</p>}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* TAB 4: QUICK ACTIONS & CORE HR ONBOARDING */}
                {drawerTab === 'actions' && (
                  <div className="space-y-6">
                    <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200 space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                          <UserCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-sm font-extrabold text-emerald-950">
                            Chuyển sang Hồ sơ Nhân sự (Core HR Onboarding)
                          </h4>
                          <p className="text-xs text-emerald-800/80 mt-1 leading-relaxed">
                            Tự động khởi tạo Mã nhân viên mới trên phân hệ <strong>Quản lý Nhân sự iHRONE</strong>, đồng
                            bộ thông tin cá nhân, vị trí, phòng ban và kích hoạt quy trình tiếp nhận nhân viên mới.
                          </p>
                        </div>
                      </div>

                      <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                        {activeApp.isOnboarded ? (
                          <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            Đã tạo hồ sơ nhân viên: <span className="font-mono">{activeApp.employeeId}</span>
                          </span>
                        ) : (
                          <span className="text-xs text-emerald-700">
                            Trạng thái khuyến nghị: Đề xuất Offer / Đã tuyển
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={() => transferToCoreHR(activeApp)}
                          disabled={activeApp.isOnboarded}
                          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-xs font-bold shadow-sm transition-all flex items-center gap-1.5"
                        >
                          <ArrowUpRight className="w-4 h-4" />
                          <span>{activeApp.isOnboarded ? 'Đã chuyển sang Core HR' : 'Chuyển sang Hồ sơ Nhân sự'}</span>
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Gửi Email tự động theo mẫu chuẩn
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <button
                          type="button"
                          onClick={() => sendTemplateEmail(activeApp, 'Thư mời phỏng vấn')}
                          className="p-3 rounded-xl border border-slate-200 hover:border-brand-400 hover:bg-brand-50/50 text-left transition-all"
                        >
                          <CalendarPlus className="w-4 h-4 text-brand-600 mb-1.5" />
                          <div className="text-xs font-bold text-slate-800">Thư mời phỏng vấn</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">Kèm lịch &amp; link Meet</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => sendTemplateEmail(activeApp, 'Thư mời nhận việc (Offer Letter)')}
                          className="p-3 rounded-xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/50 text-left transition-all"
                        >
                          <MailCheck className="w-4 h-4 text-emerald-600 mb-1.5" />
                          <div className="text-xs font-bold text-slate-800">Thư mời nhận việc</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">Kèm bảng đãi ngộ</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => sendTemplateEmail(activeApp, 'Thư cảm ơn & Từ chối')}
                          className="p-3 rounded-xl border border-slate-200 hover:border-rose-400 hover:bg-rose-50/50 text-left transition-all"
                        >
                          <MailX className="w-4 h-4 text-rose-600 mb-1.5" />
                          <div className="text-xs font-bold text-slate-800">Thư cảm ơn</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">Lưu Talent Pool</div>
                        </button>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                        Đặt lịch phỏng vấn nhanh
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="datetime-local"
                          value={scheduleForm.dateTime}
                          onChange={(e) => setScheduleForm((prev) => ({ ...prev, dateTime: e.target.value }))}
                          className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 outline-none"
                        />
                        <select
                          value={scheduleForm.round}
                          onChange={(e) => setScheduleForm((prev) => ({ ...prev, round: e.target.value }))}
                          className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 outline-none"
                        >
                          <option value="Phỏng vấn Vòng 1 (HR)">Phỏng vấn Vòng 1 (HR)</option>
                          <option value="Phỏng vấn Chuyên môn (Vòng 2)">Phỏng vấn Chuyên môn (Vòng 2)</option>
                          <option value="Phỏng vấn Ban Giám đốc">Phỏng vấn Ban Giám đốc</option>
                        </select>
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => scheduleInterview(activeApp)}
                          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
                        >
                          Xác nhận &amp; Gửi lời mời lịch
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Drawer Footer */}
              <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateStage(activeApp, 'rejected')}
                    className="px-3.5 py-2 rounded-xl text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors"
                  >
                    Từ chối hồ sơ
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveToTalentPool(activeApp)}
                    className="px-3.5 py-2 rounded-xl text-brand-700 bg-brand-50 hover:bg-brand-100 text-xs font-bold transition-colors"
                  >
                    Lưu vào Talent Pool
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveAppId(null)}
                  className="px-5 py-2 rounded-xl bg-slate-200/80 hover:bg-slate-300/80 text-slate-800 text-xs font-bold transition-colors"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. MODAL: ADD MANUAL APPLICATION */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
          <div onClick={() => setAddModalOpen(false)} className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10">
              <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center">
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">Thêm hồ sơ ứng viên thủ công</h3>
                    <p className="text-xs text-slate-500">
                      Nhập hồ sơ nhận từ Headhunter, LinkedIn hoặc Giới thiệu nội bộ
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={saveManualCandidate} className="p-6 space-y-4 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Họ và tên ứng viên *</label>
                    <input
                      type="text"
                      value={newCandidate.fullName}
                      onChange={(e) => setNewCandidate((prev) => ({ ...prev, fullName: e.target.value }))}
                      required
                      placeholder="VD: Nguyễn Minh Khôi"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm outline-none focus:bg-white focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Số điện thoại *</label>
                    <input
                      type="tel"
                      value={newCandidate.phone}
                      onChange={(e) => setNewCandidate((prev) => ({ ...prev, phone: e.target.value }))}
                      required
                      placeholder="0909 123 456"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm outline-none focus:bg-white focus:border-brand-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Email *</label>
                    <input
                      type="email"
                      value={newCandidate.email}
                      onChange={(e) => setNewCandidate((prev) => ({ ...prev, email: e.target.value }))}
                      required
                      placeholder="khoi.nm@gmail.com"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm outline-none focus:bg-white focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Nguồn hồ sơ</label>
                    <select
                      value={newCandidate.source}
                      onChange={(e) => setNewCandidate((prev) => ({ ...prev, source: e.target.value }))}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm outline-none focus:bg-white focus:border-brand-500"
                    >
                      <option value="LinkedIn">LinkedIn</option>
                      <option value="TopCV">TopCV</option>
                      <option value="Giới thiệu nội bộ">Giới thiệu nội bộ</option>
                      <option value="Careers Portal">Careers Portal</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Vị trí ứng tuyển *</label>
                    <select
                      value={newCandidate.position}
                      onChange={(e) => setNewCandidate((prev) => ({ ...prev, position: e.target.value }))}
                      required
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm outline-none focus:bg-white focus:border-brand-500"
                    >
                      <option value="Senior Frontend Developer">Senior Frontend Developer</option>
                      <option value="Senior Business Analyst (HRMS)">Senior Business Analyst (HRMS)</option>
                      <option value="Chuyên viên C&B">Chuyên viên C&amp;B</option>
                      <option value="Chuyên viên Kinh doanh B2B">Chuyên viên Kinh doanh B2B</option>
                      <option value="Kế toán tổng hợp">Kế toán tổng hợp</option>
                      <option value="Full-stack Developer (.NET Core)">Full-stack Developer (.NET Core)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Phòng ban</label>
                    <select
                      value={newCandidate.department}
                      onChange={(e) => setNewCandidate((prev) => ({ ...prev, department: e.target.value }))}
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm outline-none focus:bg-white focus:border-brand-500"
                    >
                      <option value="Kỹ thuật / IT">Kỹ thuật / IT</option>
                      <option value="Sản phẩm / BA">Sản phẩm / BA</option>
                      <option value="Nhân sự & C&B">Nhân sự &amp; C&amp;B</option>
                      <option value="Kinh doanh B2B">Kinh doanh B2B</option>
                      <option value="Tài chính - Kế toán">Tài chính - Kế toán</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Kinh nghiệm</label>
                    <input
                      type="text"
                      value={newCandidate.experience}
                      onChange={(e) => setNewCandidate((prev) => ({ ...prev, experience: e.target.value }))}
                      placeholder="VD: 3 năm kinh nghiệm"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm outline-none focus:bg-white focus:border-brand-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Mức lương kỳ vọng</label>
                    <input
                      type="text"
                      value={newCandidate.expectedSalary}
                      onChange={(e) => setNewCandidate((prev) => ({ ...prev, expectedSalary: e.target.value }))}
                      placeholder="VD: 25 Triệu VNĐ"
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm outline-none focus:bg-white focus:border-brand-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kỹ năng nổi bật (phân cách bởi dấu phẩy)
                  </label>
                  <input
                    type="text"
                    value={newCandidate.skillsText}
                    onChange={(e) => setNewCandidate((prev) => ({ ...prev, skillsText: e.target.value }))}
                    placeholder="ReactJS, TypeScript, Tailwind CSS"
                    className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm outline-none focus:bg-white focus:border-brand-500"
                  />
                </div>

                <div className="pt-3 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setAddModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-md"
                  >
                    Lưu hồ sơ ứng viên
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
