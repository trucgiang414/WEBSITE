import React, { useMemo, useState } from 'react';
import {
  Ban,
  Building2,
  CalendarCheck,
  CalendarCheck2,
  CalendarDays,
  CalendarPlus,
  CalendarRange,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  ClockAlert,
  Copy,
  FileSpreadsheet,
  List,
  Mail,
  MapPin,
  NotebookPen,
  Plus,
  RotateCcw,
  Save,
  Search,
  SearchX,
  Send,
  Star,
  ThumbsUp,
  UserCheck,
  Users,
  Video,
  X,
} from 'lucide-react';
import AppShell from '../components/Layout/AppShell';
import { useRecruitment } from '../context/RecruitmentContext';
import {
  OFFLINE_LOCATIONS_DEFAULT,
  PREP_NOTE_SUGGESTIONS,
  SCORECARD_CRITERIA,
  STAFF_DIRECTORY,
} from '../data/seedData';
import {
  copyToClipboard,
  downloadCSV,
  formatDateVN,
  getAverageScore,
  getDayLabelFromDate,
  getInitials,
  toIsoLocal,
} from '../utils/helpers';

const UI_TEXT_MAP = {
  VI: {
    pageTitle: 'Lịch phỏng vấn & Đánh giá',
    pageSubtitle:
      'Điều phối lịch phỏng vấn đa vòng theo tuần & tháng, chọn hội đồng phỏng vấn và tổng hợp phiếu chấm điểm ứng viên.',
  },
  EN: {
    pageTitle: 'Interview Schedule & Evaluation',
    pageSubtitle:
      'Coordinate multi-round interviews by week & month, pick interview panels, and capture scorecards.',
  },
  KR: {
    pageTitle: '면접 일정 및 평가 관리',
    pageSubtitle: '주간·월간 면접 일정을 조율하고 면접관 패널 선택 및 평가표를 작성합니다.',
  },
};

function getStatusBadge(status) {
  const map = {
    confirmed: { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Đã xác nhận' },
    pending_confirm: { cls: 'bg-amber-50 text-amber-700 border-amber-200', label: 'Chờ xác nhận' },
    completed: { cls: 'bg-indigo-50 text-indigo-700 border-indigo-200', label: 'Đã hoàn thành' },
    cancelled: { cls: 'bg-rose-50 text-rose-700 border-rose-200', label: 'Đã hủy / Dời' },
  };
  return map[status] || map.pending_confirm;
}

function getRoundBadge(round) {
  if (round === 'Vòng 1 (HR)') return 'bg-sky-50 text-sky-700 border border-sky-200/80';
  if (round === 'Vòng 2 (Chuyên môn)') return 'bg-indigo-50 text-indigo-700 border border-indigo-200/80';
  return 'bg-purple-50 text-purple-700 border border-purple-200/80';
}

function InterviewsBannerIllustration() {
  return (
    <div className="relative z-10 hidden xl:block w-[275px] h-[110px] -my-3.5 shrink-0 pointer-events-none select-none" aria-hidden="true">
      <svg viewBox="0 0 320 128" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        <defs>
          <linearGradient id="ivwFrameGrad" x1="65" y1="16" x2="245" y2="108" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id="ivwScreenGrad" x1="72" y1="22" x2="238" y2="102" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#EEF2FF" />
          </linearGradient>
          <linearGradient id="ivwLeafGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#818CF8" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
          <linearGradient id="ivwGoldStar" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <filter id="ivwShadow" x="-10%" y="-10%" width="120%" height="125%">
            <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#1E1B4B" floodOpacity="0.14" />
          </filter>
        </defs>
        <ellipse cx="160" cy="116" rx="122" ry="8" fill="#C7D2FE" fillOpacity="0.72" />
        <ellipse cx="160" cy="115" rx="92" ry="5" fill="#93C5FD" fillOpacity="0.45" />
        <path d="M44 104C32 90 30 70 40 56C49 68 51 88 44 104Z" fill="url(#ivwLeafGrad)" fillOpacity="0.75" />
        <path d="M55 106C47 95 48 80 57 71C63 81 62 96 55 106Z" fill="#6366F1" fillOpacity="0.65" />
        <path d="M276 103C288 89 288 68 276 54C267 68 267 88 276 103Z" fill="url(#ivwLeafGrad)" fillOpacity="0.8" />
        <path d="M265 106C273 95 272 80 263 70C257 80 258 96 265 106Z" fill="#3B82F6" fillOpacity="0.65" />
        <g filter="url(#ivwShadow)">
          <rect x="68" y="18" width="184" height="88" rx="12" fill="url(#ivwFrameGrad)" />
          <rect x="74" y="24" width="172" height="76" rx="8" fill="url(#ivwScreenGrad)" />
          <rect x="74" y="24" width="172" height="11" rx="4" fill="#FFFFFF" />
          <circle cx="82" cy="29.5" r="2" fill="#F87171" />
          <circle cx="89" cy="29.5" r="2" fill="#FBBF24" />
          <circle cx="96" cy="29.5" r="2" fill="#34D399" />
          <rect x="106" y="27.5" width="58" height="4" rx="2" fill="#E0E7FF" />
          <rect x="81" y="40" width="76" height="42" rx="6" fill="#EEF2FF" stroke="#C7D2FE" strokeWidth="1" />
          <circle cx="119" cy="56" r="8" fill="#4F46E5" />
          <path d="M107 74C107 68.5 112.4 65.5 119 65.5C125.6 65.5 131 68.5 131 74" fill="#4F46E5" />
          <rect x="86" y="75" width="24" height="4" rx="2" fill="#312E81" fillOpacity="0.75" />
          <circle cx="149" cy="46" r="3" fill="#10B981" />
          <rect x="163" y="40" width="76" height="42" rx="6" fill="#FFFFFF" stroke="#DBEAFE" strokeWidth="1" />
          <circle cx="201" cy="56" r="8" fill="#2563EB" />
          <path d="M189 74C189 68.5 194.4 65.5 201 65.5C207.6 65.5 213 68.5 213 74" fill="#2563EB" />
          <rect x="168" y="75" width="28" height="4" rx="2" fill="#1E3A8A" fillOpacity="0.7" />
          <rect x="214" y="44" width="19" height="6" rx="3" fill="#D1FAE5" />
          <rect x="122" y="86" width="76" height="10" rx="5" fill="#1E1B4B" />
          <circle cx="142" cy="91" r="2.6" fill="#34D399" />
          <circle cx="160" cy="91" r="2.6" fill="#60A5FA" />
          <rect x="173" y="89" width="12" height="4" rx="2" fill="#F43F5E" />
        </g>
        <g filter="url(#ivwShadow)">
          <rect x="34" y="36" width="52" height="56" rx="9" fill="#FFFFFF" stroke="#C7D2FE" strokeWidth="1.4" />
          <path d="M34 44C34 39.58 37.58 36 42 36H78C82.42 36 86 39.58 86 44V49H34V44Z" fill="#4F46E5" />
          <rect x="45" y="32" width="4" height="8" rx="2" fill="#1E1B4B" />
          <rect x="71" y="32" width="4" height="8" rx="2" fill="#1E1B4B" />
          <rect x="41" y="54" width="10" height="8" rx="2" fill="#EEF2FF" />
          <rect x="55" y="54" width="10" height="8" rx="2" fill="#10B981" />
          <rect x="69" y="54" width="10" height="8" rx="2" fill="#DBEAFE" />
          <rect x="41" y="66" width="10" height="8" rx="2" fill="#4F46E5" />
          <rect x="55" y="66" width="10" height="8" rx="2" fill="#EEF2FF" />
          <rect x="69" y="66" width="10" height="8" rx="2" fill="#FDE68A" />
          <rect x="41" y="79" width="38" height="4" rx="2" fill="#CBD5E1" />
        </g>
        <g filter="url(#ivwShadow)">
          <rect x="218" y="10" width="68" height="32" rx="9" fill="#FFFFFF" stroke="#FDE68A" strokeWidth="1.4" />
          <path d="M231 18L232.5 21.1L235.9 21.6L233.4 24L234 27.4L231 25.8L228 27.4L228.6 24L226.1 21.6L229.5 21.1L231 18Z" fill="url(#ivwGoldStar)" />
          <text x="240" y="25" fill="#0F172A" fontFamily="Roboto, sans-serif" fontSize="9" fontWeight="800">4.8/5</text>
          <rect x="240" y="29" width="34" height="3.5" rx="1.75" fill="#10B981" />
        </g>
        <g filter="url(#ivwShadow)">
          <circle cx="256" cy="84" r="18" fill="#FFFFFF" stroke="#10B981" strokeWidth="3" />
          <circle cx="256" cy="84" r="12" fill="#ECFDF5" />
          <path d="M256 77V84L261 87" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  );
}

export default function InterviewsPage() {
  const { todayDate, lang, applications, interviews, setInterviews, showToast } = useRecruitment();
  const uiText = UI_TEXT_MAP[lang] || UI_TEXT_MAP.VI;

  const [viewMode, setViewMode] = useState('list'); // 'list' | 'weekly' | 'monthly'
  const [weekOffset, setWeekOffset] = useState(0);
  const [monthYear, setMonthYear] = useState(2026);
  const [monthIndex, setMonthIndex] = useState(11); // 0-indexed (11 = Tháng 12)
  const [dayAgendaDate, setDayAgendaDate] = useState(null);

  const [activeInterviewId, setActiveInterviewId] = useState(null);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [rescheduleTargetId, setRescheduleTargetId] = useState(null);

  const [staffPickerModalOpen, setStaffPickerModalOpen] = useState(false);
  const [staffSearchQuery, setStaffSearchQuery] = useState('');
  const [staffDeptFilter, setStaffDeptFilter] = useState('all');
  const [staffPickerDraft, setStaffPickerDraft] = useState([]);

  const [filters, setFilters] = useState({
    statusTab: 'all',
    keyword: '',
    round: 'all',
    format: 'all',
    interviewer: 'all',
  });

  const [scheduleForm, setScheduleForm] = useState({
    isNewCandidate: false,
    selectedCandidateCode: '',
    candidateName: '',
    phone: '',
    email: '',
    position: 'Senior Frontend Developer',
    department: 'Kỹ thuật / IT',
    round: 'Vòng 2 (Chuyên môn)',
    date: '2026-12-18',
    startTime: '14:00',
    endTime: '15:00',
    format: 'online',
    meetingLink: 'https://meet.google.com/thl-2026-new',
    useCustomLocation: false,
    locationRoom: OFFLINE_LOCATIONS_DEFAULT[0],
    customLocationText: '',
    prepNote: '',
    interviewers: ['Huỳnh Ngọc Yến', 'Nguyễn Hoàng Phúc'],
    sendAutoEmail: true,
  });

  const [noteDraft, setNoteDraft] = useState('');

  const activeInterview = useMemo(
    () => interviews.find((i) => i.id === activeInterviewId) || null,
    [interviews, activeInterviewId]
  );

  const atsCandidates = useMemo(
    () =>
      applications.map((a) => ({
        code: a.code,
        fullName: a.fullName,
        email: a.email,
        phone: a.phone,
        position: a.position,
        department: a.department,
        aiMatch: a.aiMatch,
        avatarBg: a.avatarBg,
        cvSummary: a.cvSummary,
      })),
    [applications]
  );

  const positionsList = useMemo(() => {
    const base = [
      'Senior Frontend Developer',
      'Senior Business Analyst (HRMS)',
      'Chuyên viên C&B',
      'Chuyên viên Kinh doanh B2B',
      'Kế toán tổng hợp',
      'Full-stack Developer (.NET Core)',
      'QA / QC Automation Engineer',
    ];
    applications.forEach((a) => {
      if (a.position && !base.includes(a.position)) base.push(a.position);
    });
    return base;
  }, [applications]);

  const interviewerFilterOptions = useMemo(() => {
    const names = new Set(STAFF_DIRECTORY.map((s) => s.name));
    interviews.forEach((i) => (i.interviewers || []).forEach((n) => names.add(n)));
    return Array.from(names);
  }, [interviews]);

  const staffDepartments = useMemo(
    () => [...new Set(STAFF_DIRECTORY.map((s) => s.dept))],
    []
  );

  const filteredStaffDirectory = useMemo(() => {
    const q = staffSearchQuery.trim().toLowerCase();
    return STAFF_DIRECTORY.filter((emp) => {
      const matchDept = staffDeptFilter === 'all' || emp.dept === staffDeptFilter;
      const matchQuery =
        !q ||
        emp.name.toLowerCase().includes(q) ||
        emp.empCode.toLowerCase().includes(q) ||
        emp.role.toLowerCase().includes(q) ||
        emp.dept.toLowerCase().includes(q);
      return matchDept && matchQuery;
    });
  }, [staffSearchQuery, staffDeptFilter]);

  const todayCount = useMemo(
    () => interviews.filter((i) => i.date === todayDate && i.status !== 'cancelled').length,
    [interviews, todayDate]
  );

  const countByStatus = (st) => interviews.filter((i) => i.status === st).length;
  const countByRound = (rd) => interviews.filter((i) => i.round === rd && i.status !== 'cancelled').length;

  const filteredInterviews = useMemo(() => {
    return interviews.filter((iv) => {
      if (filters.statusTab === 'today' && iv.date !== todayDate) return false;
      if (['confirmed', 'pending_confirm', 'completed', 'cancelled'].includes(filters.statusTab)) {
        if (iv.status !== filters.statusTab) return false;
      }

      const kw = filters.keyword.trim().toLowerCase();
      const matchKw =
        !kw ||
        iv.candidateName.toLowerCase().includes(kw) ||
        iv.candidateCode.toLowerCase().includes(kw) ||
        iv.position.toLowerCase().includes(kw) ||
        (iv.interviewers || []).some((p) => p.toLowerCase().includes(kw));

      const matchRound = filters.round === 'all' || iv.round === filters.round;
      const matchFormat = filters.format === 'all' || iv.format === filters.format;
      const matchInterviewer =
        filters.interviewer === 'all' || (iv.interviewers || []).includes(filters.interviewer);

      return matchKw && matchRound && matchFormat && matchInterviewer;
    });
  }, [interviews, filters, todayDate]);

  const hasActiveFilters = () =>
    filters.statusTab !== 'all' ||
    filters.keyword !== '' ||
    filters.round !== 'all' ||
    filters.format !== 'all' ||
    filters.interviewer !== 'all';

  const resetFilters = () =>
    setFilters({ statusTab: 'all', keyword: '', round: 'all', format: 'all', interviewer: 'all' });

  // Dynamic Week Days (Mon - Sat) based on weekOffset around 2026-12-14
  const weekDays = useMemo(() => {
    const baseMonday = new Date(2026, 11, 14);
    baseMonday.setDate(baseMonday.getDate() + weekOffset * 7);
    const dayNames = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    return dayNames.map((dayName, idx) => {
      const d = new Date(baseMonday);
      d.setDate(baseMonday.getDate() + idx);
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      return {
        date: toIsoLocal(d),
        dayName,
        shortDate: `${dd}/${mm}`,
      };
    });
  }, [weekOffset]);

  const currentWeekRangeLabel = useMemo(() => {
    const first = weekDays[0];
    const last = weekDays[weekDays.length - 1];
    const yr = last.date.split('-')[0];
    const prefix = weekOffset === 0 ? 'Tuần hiện tại: ' : weekOffset < 0 ? 'Tuần trước: ' : 'Tuần tới: ';
    return `${prefix}${first.shortDate} – ${last.shortDate}/${yr}`;
  }, [weekDays, weekOffset]);

  // Dynamic Monthly 42-Cell Calendar Grid (Mon - Sun)
  const monthCalendarCells = useMemo(() => {
    const firstOfMonth = new Date(monthYear, monthIndex, 1);
    const jsDay = firstOfMonth.getDay(); // 0=Sun..6=Sat
    const mondayOffset = jsDay === 0 ? 6 : jsDay - 1;
    const gridStart = new Date(monthYear, monthIndex, 1 - mondayOffset);

    const cells = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      cells.push({
        isoDate: toIsoLocal(d),
        dayNumber: d.getDate(),
        inCurrentMonth: d.getMonth() === monthIndex,
      });
    }
    return cells;
  }, [monthYear, monthIndex]);

  const changeMonth = (delta) => {
    let m = monthIndex + delta;
    let y = monthYear;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }
    setMonthIndex(m);
    setMonthYear(y);
  };

  const getInterviewsByDate = (isoDate) =>
    filteredInterviews
      .filter((i) => i.date === isoDate)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const openDetailDrawer = (iv) => {
    setActiveInterviewId(iv.id);
    setNoteDraft(iv.notes || '');
  };

  const updateInterviewById = (id, updater) => {
    setInterviews((prev) => prev.map((i) => (i.id === id ? updater(i) : i)));
  };

  const setScore = (iv, critKey, star) => {
    updateInterviewById(iv.id, (curr) => ({
      ...curr,
      scores: { ...(curr.scores || {}), [critKey]: star },
      status: curr.status === 'confirmed' ? 'completed' : curr.status,
    }));
    showToast(`Đã cập nhật chấm điểm phỏng vấn cho ${iv.candidateName}`);
  };

  const setRecommendation = (iv, val) => {
    updateInterviewById(iv.id, (curr) => ({
      ...curr,
      recommendation: val,
      status: 'completed',
    }));
    const labelMap = {
      pass: 'Đề xuất Đạt / Chuyển Offer',
      consider: 'Cân nhắc thêm',
      fail: 'Không đạt',
    };
    showToast(`Đã cập nhật kết luận: ${labelMap[val]}`);
  };

  const handleSaveNote = () => {
    if (!activeInterview) return;
    updateInterviewById(activeInterview.id, (curr) => ({ ...curr, notes: noteDraft }));
    showToast(`Đã lưu nhận xét phỏng vấn của ${activeInterview.candidateName}`);
  };

  const cancelInterview = (iv) => {
    updateInterviewById(iv.id, (curr) => ({ ...curr, status: 'cancelled' }));
    showToast(`Đã hủy lịch phỏng vấn của ${iv.candidateName} & thông báo tới Hội đồng`);
  };

  const sendReminder = (iv) => {
    showToast(`Đã gửi Email & SMS nhắc lịch phỏng vấn tới ${iv.candidateName}`);
  };

  const handleCopyMeetLink = async (link) => {
    const ok = await copyToClipboard(link);
    showToast(ok ? `Đã sao chép đường dẫn phòng phỏng vấn: ${link}` : 'Không thể sao chép liên kết.');
  };

  const openCreateModal = (prefillDate = null) => {
    const defaultCand = atsCandidates[0];
    setIsRescheduling(false);
    setRescheduleTargetId(null);
    setScheduleForm({
      isNewCandidate: false,
      selectedCandidateCode: defaultCand?.code || '',
      candidateName: defaultCand?.fullName || '',
      phone: defaultCand?.phone || '',
      email: defaultCand?.email || '',
      position: defaultCand?.position || 'Senior Frontend Developer',
      department: defaultCand?.department || 'Kỹ thuật / IT',
      round: 'Vòng 2 (Chuyên môn)',
      date: prefillDate || todayDate,
      startTime: '14:00',
      endTime: '15:00',
      format: 'online',
      meetingLink: `https://meet.google.com/thl-${Math.random().toString(36).substring(2, 6)}-2026`,
      useCustomLocation: false,
      locationRoom: OFFLINE_LOCATIONS_DEFAULT[0],
      customLocationText: '',
      prepNote: '',
      interviewers: ['Huỳnh Ngọc Yến', 'Nguyễn Hoàng Phúc'],
      sendAutoEmail: true,
    });
    setScheduleModalOpen(true);
  };

  const openRescheduleModal = (iv) => {
    setIsRescheduling(true);
    setRescheduleTargetId(iv.id);
    const inDefaultList = OFFLINE_LOCATIONS_DEFAULT.includes(iv.locationRoom);
    setScheduleForm({
      isNewCandidate: !atsCandidates.some((c) => c.code === iv.candidateCode),
      selectedCandidateCode: iv.candidateCode,
      candidateName: iv.candidateName,
      phone: iv.phone,
      email: iv.email,
      position: iv.position,
      department: iv.department,
      round: iv.round,
      date: iv.date,
      startTime: iv.startTime,
      endTime: iv.endTime,
      format: iv.format,
      meetingLink: iv.meetingLink || `https://meet.google.com/thl-${Math.random().toString(36).substring(2, 6)}-2026`,
      useCustomLocation: Boolean(iv.locationRoom && !inDefaultList),
      locationRoom: inDefaultList ? iv.locationRoom : OFFLINE_LOCATIONS_DEFAULT[0],
      customLocationText: !inDefaultList ? iv.locationRoom || '' : '',
      prepNote: iv.prepNote || '',
      interviewers: [...(iv.interviewers || [])],
      sendAutoEmail: true,
    });
    setScheduleModalOpen(true);
  };

  const onCandidateSelected = (code) => {
    const found = atsCandidates.find((c) => c.code === code);
    if (found) {
      setScheduleForm((prev) => ({
        ...prev,
        selectedCandidateCode: code,
        candidateName: found.fullName,
        phone: found.phone,
        email: found.email,
        position: found.position,
        department: found.department,
      }));
    }
  };

  const appendPrepTip = (tip) => {
    setScheduleForm((prev) => {
      const current = (prev.prepNote || '').trim();
      if (!current) return { ...prev, prepNote: tip };
      if (current.toLowerCase().includes(tip.toLowerCase())) return prev;
      return { ...prev, prepNote: `${current}; ${tip}` };
    });
  };

  const openStaffPickerModal = () => {
    setStaffPickerDraft([...(scheduleForm.interviewers || [])]);
    setStaffSearchQuery('');
    setStaffDeptFilter('all');
    setStaffPickerModalOpen(true);
  };

  const toggleDraftInterviewer = (name) => {
    setStaffPickerDraft((prev) => (prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]));
  };

  const selectAllFilteredStaff = () => {
    setStaffPickerDraft((prev) => {
      const next = new Set(prev);
      filteredStaffDirectory.forEach((emp) => next.add(emp.name));
      return Array.from(next);
    });
  };

  const confirmStaffSelection = () => {
    if (staffPickerDraft.length === 0) {
      showToast('Vui lòng chọn ít nhất 1 nhân viên tham gia Hội đồng phỏng vấn!');
      return;
    }
    setScheduleForm((prev) => ({ ...prev, interviewers: [...staffPickerDraft] }));
    setStaffPickerModalOpen(false);
    showToast(`Đã chọn ${staffPickerDraft.length} thành viên Hội đồng phỏng vấn.`);
  };

  const saveSchedule = (e) => {
    e.preventDefault();
    if (!scheduleForm.interviewers || scheduleForm.interviewers.length === 0) {
      showToast('Vui lòng chọn ít nhất 1 thành viên Hội đồng phỏng vấn!');
      return;
    }

    let resolvedLocationRoom = '';
    if (scheduleForm.format === 'offline') {
      resolvedLocationRoom = scheduleForm.useCustomLocation
        ? (scheduleForm.customLocationText || '').trim()
        : scheduleForm.locationRoom;
      if (!resolvedLocationRoom) {
        showToast('Vui lòng chọn hoặc nhập địa điểm phỏng vấn!');
        return;
      }
    }

    let candData = {};
    if (!scheduleForm.isNewCandidate) {
      const found = atsCandidates.find((c) => c.code === scheduleForm.selectedCandidateCode);
      candData = found || {
        code: `APP-2026-${Math.floor(85000 + Math.random() * 9000)}`,
        fullName: scheduleForm.candidateName,
        phone: scheduleForm.phone,
        email: scheduleForm.email,
        aiMatch: 86,
        avatarBg: 'bg-brand-600',
        cvSummary: 'Hồ sơ từ hệ thống ATS iHRONE.',
      };
    } else {
      candData = {
        code: `APP-2026-${Math.floor(85000 + Math.random() * 9000)}`,
        fullName: scheduleForm.candidateName,
        phone: scheduleForm.phone,
        email: scheduleForm.email,
        aiMatch: Math.floor(82 + Math.random() * 14),
        avatarBg: 'bg-indigo-600',
        cvSummary: `Ứng viên được tạo lịch phỏng vấn trực tiếp cho vị trí ${scheduleForm.position}.`,
      };
    }

    const prepNoteTrimmed = (scheduleForm.prepNote || '').trim();

    if (isRescheduling && rescheduleTargetId) {
      setInterviews((prev) =>
        prev.map((item) =>
          item.id === rescheduleTargetId
            ? {
                ...item,
                round: scheduleForm.round,
                date: scheduleForm.date,
                dayLabel: getDayLabelFromDate(scheduleForm.date),
                startTime: scheduleForm.startTime,
                endTime: scheduleForm.endTime,
                format: scheduleForm.format,
                meetingLink: scheduleForm.format === 'online' ? scheduleForm.meetingLink : '',
                locationRoom: resolvedLocationRoom,
                prepNote: prepNoteTrimmed,
                interviewers: [...scheduleForm.interviewers],
                status: 'pending_confirm',
              }
            : item
        )
      );
      showToast(`Đã cập nhật dời lịch phỏng vấn cho ${candData.fullName}!`);
    } else {
      const created = {
        id: Date.now(),
        candidateCode: candData.code,
        candidateName: candData.fullName,
        email: candData.email,
        phone: candData.phone,
        position: scheduleForm.position,
        department: scheduleForm.department,
        round: scheduleForm.round,
        date: scheduleForm.date,
        dayLabel: getDayLabelFromDate(scheduleForm.date),
        startTime: scheduleForm.startTime,
        endTime: scheduleForm.endTime,
        format: scheduleForm.format,
        meetingLink: scheduleForm.format === 'online' ? scheduleForm.meetingLink : '',
        locationRoom: resolvedLocationRoom,
        prepNote: prepNoteTrimmed,
        interviewers: [...scheduleForm.interviewers],
        status: 'pending_confirm',
        aiMatch: candData.aiMatch || 86,
        avatarBg: candData.avatarBg || 'bg-brand-600',
        scores: { tech: 4, attitude: 4, culture: 4, language: 4 },
        recommendation: 'consider',
        cvSummary: candData.cvSummary,
        notes: 'Lịch phỏng vấn vừa khởi tạo, đang chờ ứng viên xác nhận Email.',
      };
      setInterviews((prev) => [created, ...prev]);
      showToast(
        scheduleForm.sendAutoEmail
          ? `Đã tạo lịch phỏng vấn cho ${created.candidateName} & gửi Email mời tự động!`
          : `Đã lưu lịch phỏng vấn mới cho ${created.candidateName}!`
      );
    }

    setScheduleModalOpen(false);
  };

  const exportToCSV = () => {
    const headers = [
      'Mã hồ sơ',
      'Ứng viên',
      'Email',
      'SĐT',
      'Vị trí',
      'Vòng PV',
      'Ngày',
      'Giờ',
      'Hình thức',
      'Địa điểm / Link',
      'Dặn dò ứng viên',
      'Hội đồng PV',
      'Trạng thái',
      'Điểm TB',
    ];
    const rows = filteredInterviews.map((i) => [
      i.candidateCode,
      i.candidateName,
      i.email,
      i.phone,
      i.position,
      i.round,
      formatDateVN(i.date),
      `${i.startTime} - ${i.endTime}`,
      i.format === 'online' ? 'Online' : 'Offline',
      i.format === 'online' ? i.meetingLink : i.locationRoom,
      i.prepNote || '',
      (i.interviewers || []).join(' | '),
      getStatusBadge(i.status).label,
      getAverageScore(i.scores),
    ]);
    downloadCSV('Lich_Phong_Van_iHRONE_HRMS.csv', headers, rows);
    showToast(`Đã xuất file Excel/CSV (${filteredInterviews.length} lịch phỏng vấn)!`);
  };

  return (
    <AppShell
      activeMenu="interviews"
      breadcrumbTitle="Lịch phỏng vấn"
      searchValue={filters.keyword}
      onSearchChange={(val) => setFilters((prev) => ({ ...prev, keyword: val }))}
      searchPlaceholder="Tìm lịch phỏng vấn theo tên ứng viên, vị trí, người phỏng vấn..."
    >
      {/* 1. MODERN BANNER HEADER CARD */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-white via-[#F5F8FF] to-[#E6EEFF] border border-slate-200/80 shadow-card px-5 py-5 sm:px-7 sm:py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="pointer-events-none absolute -right-12 -top-12 w-60 h-60 rounded-full bg-brand-400/10 blur-2xl" />
        <div className="pointer-events-none absolute right-48 -bottom-14 w-48 h-48 rounded-full bg-blue-400/10 blur-xl" />

        <div className="relative z-10 flex items-start sm:items-center gap-4 min-w-0 max-w-2xl">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-brand-50 border border-brand-100 text-brand-600 flex items-center justify-center shrink-0 shadow-2xs">
            <CalendarDays className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-lg sm:text-xl lg:text-2xl font-extrabold text-slate-900 tracking-tight">
                {uiText.pageTitle}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 text-xs font-bold">
                Hôm nay: Thứ Năm, 17/12/2026
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 leading-relaxed">{uiText.pageSubtitle}</p>
          </div>
        </div>

        <InterviewsBannerIllustration />
      </section>

      {/* 2. 4 KPI SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div
          onClick={() => setFilters((prev) => ({ ...prev, statusTab: 'today' }))}
          className="cursor-pointer bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-brand-400 shadow-card transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Lịch phỏng vấn hôm nay</span>
            <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <CalendarCheck2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">{todayCount}</div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 text-xs font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-600 animate-ping" />
              Sắp tới: 14:00
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1.5">Ngày 17/12/2026 • Đã sẵn sàng phòng họp</p>
        </div>

        <div
          onClick={() => setFilters((prev) => ({ ...prev, statusTab: 'all' }))}
          className="cursor-pointer bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-sky-400 shadow-card transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tổng lịch trong tuần</span>
            <div className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <CalendarRange className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">{interviews.length}</div>
            <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 text-xs font-semibold">
              V1: {countByRound('Vòng 1 (HR)')} • V2: {countByRound('Vòng 2 (Chuyên môn)')} • BGĐ:{' '}
              {countByRound('Ban Giám đốc')}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1.5">Tuần 14/12 – 19/12/2026</p>
        </div>

        <div
          onClick={() => setFilters((prev) => ({ ...prev, statusTab: 'pending_confirm' }))}
          className="cursor-pointer bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-amber-400 shadow-card transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Chờ ứng viên xác nhận</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <ClockAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">{countByStatus('pending_confirm')}</div>
            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">Cần nhắc lịch</span>
          </div>
          <p className="text-xs text-slate-400 mt-1.5">Tự động cập nhật khi ứng viên phản hồi Email</p>
        </div>

        <div
          onClick={() => setFilters((prev) => ({ ...prev, statusTab: 'completed' }))}
          className="cursor-pointer bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-emerald-400 shadow-card transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Chờ chấm điểm &amp; Đánh giá
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <ClipboardCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900">{countByStatus('completed')}</div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
              Hoàn thành PV
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1.5">Tổng hợp phiếu đánh giá Hội đồng</p>
        </div>
      </div>

      {/* 3. FILTER TOOLBAR & VIEW SWITCHER */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-card space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Status Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
            {[
              { key: 'all', label: 'Tất cả', count: interviews.length, activeCls: 'bg-slate-900 text-white', dot: null },
              { key: 'today', label: 'Hôm nay', count: todayCount, activeCls: 'bg-brand-600 text-white shadow-xs', dot: 'bg-brand-600' },
              { key: 'confirmed', label: 'Đã xác nhận', count: countByStatus('confirmed'), activeCls: 'bg-emerald-600 text-white shadow-xs', dot: 'bg-emerald-500' },
              { key: 'pending_confirm', label: 'Chờ xác nhận', count: countByStatus('pending_confirm'), activeCls: 'bg-amber-500 text-white shadow-xs', dot: 'bg-amber-500' },
              { key: 'completed', label: 'Hoàn thành / Chờ chấm điểm', count: countByStatus('completed'), activeCls: 'bg-indigo-600 text-white shadow-xs', dot: 'bg-indigo-500' },
              { key: 'cancelled', label: 'Đã hủy / Dời lịch', count: countByStatus('cancelled'), activeCls: 'bg-rose-600 text-white shadow-xs', dot: 'bg-rose-500' },
            ].map((tab) => {
              const active = filters.statusTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, statusTab: tab.key }))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                    active ? tab.activeCls : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {tab.dot && <span className={`w-2 h-2 rounded-full ${active ? 'bg-white' : tab.dot}`} />}
                  <span>{tab.label}</span>
                  <span className="opacity-85">({tab.count})</span>
                </button>
              );
            })}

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

          {/* View Mode Switcher: List vs Weekly vs Monthly */}
          <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200/80 shrink-0 self-start lg:self-auto">
            {[
              { key: 'list', label: 'Danh sách', icon: List },
              { key: 'weekly', label: 'Lịch tuần', icon: CalendarRange },
              { key: 'monthly', label: 'Lịch tháng', icon: CalendarDays },
            ].map((v) => {
              const VIcon = v.icon;
              const active = viewMode === v.key;
              return (
                <button
                  key={v.key}
                  type="button"
                  onClick={() => setViewMode(v.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    active ? 'bg-white text-brand-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <VIcon className="w-3.5 h-3.5" />
                  <span>{v.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detailed Filter Controls & Actions */}
        <div className="pt-3.5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-3 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.keyword}
              onChange={(e) => setFilters((prev) => ({ ...prev, keyword: e.target.value }))}
              placeholder="Tên ứng viên, mã APP, vị trí..."
              className="w-full pl-9 pr-3 py-2 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:border-brand-500 outline-none transition-all"
            />
          </div>

          <div className="lg:col-span-2 relative">
            <select
              value={filters.round}
              onChange={(e) => setFilters((prev) => ({ ...prev, round: e.target.value }))}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:bg-white focus:border-brand-500 outline-none appearance-none cursor-pointer"
            >
              <option value="all">Tất cả vòng PV</option>
              <option value="Vòng 1 (HR)">Vòng 1 (HR)</option>
              <option value="Vòng 2 (Chuyên môn)">Vòng 2 (Chuyên môn)</option>
              <option value="Ban Giám đốc">Ban Giám đốc</option>
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="lg:col-span-2 relative">
            <select
              value={filters.format}
              onChange={(e) => setFilters((prev) => ({ ...prev, format: e.target.value }))}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:bg-white focus:border-brand-500 outline-none appearance-none cursor-pointer"
            >
              <option value="all">Tất cả hình thức</option>
              <option value="online">Trực tuyến (Meet)</option>
              <option value="offline">Trực tiếp (Offline)</option>
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="lg:col-span-2 relative">
            <select
              value={filters.interviewer}
              onChange={(e) => setFilters((prev) => ({ ...prev, interviewer: e.target.value }))}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:bg-white focus:border-brand-500 outline-none appearance-none cursor-pointer"
            >
              <option value="all">Tất cả người PV</option>
              {interviewerFilterOptions.map((person) => (
                <option key={person} value={person}>
                  {person}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="lg:col-span-3 flex flex-wrap gap-2 justify-end">
            <button
              type="button"
              onClick={exportToCSV}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs sm:text-sm font-semibold shadow-card transition-all active:scale-95"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span>Xuất Excel</span>
            </button>
            <button
              type="button"
              onClick={() => openCreateModal()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-semibold shadow-md shadow-brand-600/20 transition-all active:scale-95"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>+ Tạo lịch phỏng vấn</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4A. LIST VIEW TABLE */}
      {viewMode === 'list' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/95 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 pl-4 pr-3">Thời gian &amp; Ngày PV</th>
                  <th className="py-3.5 px-3">Ứng viên &amp; Vị trí</th>
                  <th className="py-3.5 px-3">Vòng phỏng vấn</th>
                  <th className="py-3.5 px-3">Hình thức &amp; Địa điểm / Link</th>
                  <th className="py-3.5 px-3">Hội đồng phỏng vấn</th>
                  <th className="py-3.5 px-3">Trạng thái</th>
                  <th className="py-3.5 pl-3 pr-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredInterviews.map((iv) => {
                  const stBadge = getStatusBadge(iv.status);
                  return (
                    <tr
                      key={iv.id}
                      onClick={() => openDetailDrawer(iv)}
                      className="hover:bg-slate-50/90 transition-colors cursor-pointer group"
                    >
                      <td className="py-4 pl-4 pr-3 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 font-mono text-xs font-extrabold border border-brand-100">
                            {iv.startTime} – {iv.endTime}
                          </span>
                          {iv.date === todayDate && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[10px] font-extrabold">
                              HÔM NAY
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 mt-1 font-medium">
                          {iv.dayLabel}, {formatDateVN(iv.date)}
                        </div>
                      </td>

                      <td className="py-4 px-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 text-white shadow-2xs ${iv.avatarBg}`}
                          >
                            {getInitials(iv.candidateName)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-slate-900 group-hover:text-brand-600 transition-colors truncate">
                                {iv.candidateName}
                              </span>
                              <span className="font-mono text-[10px] text-slate-400">{iv.candidateCode}</span>
                            </div>
                            <div className="text-xs text-slate-500 truncate mt-0.5">{iv.position}</div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${getRoundBadge(
                            iv.round
                          )}`}
                        >
                          {iv.round}
                        </span>
                        <div className="text-[11px] text-slate-400 mt-1">{iv.department}</div>
                      </td>

                      <td className="py-4 px-3 max-w-[260px]" onClick={(e) => e.stopPropagation()}>
                        {iv.format === 'online' ? (
                          <div>
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-sky-700">
                              <Video className="w-3.5 h-3.5" />
                              Trực tuyến (Google Meet)
                            </span>
                            <div className="flex items-center gap-1.5 mt-1">
                              <button
                                type="button"
                                onClick={() => handleCopyMeetLink(iv.meetingLink)}
                                className="text-[11px] font-mono text-brand-600 hover:underline truncate max-w-[180px]"
                              >
                                {iv.meetingLink}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCopyMeetLink(iv.meetingLink)}
                                className="p-1 rounded hover:bg-slate-200/70 text-slate-500"
                                title="Sao chép link"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-purple-700">
                              <MapPin className="w-3.5 h-3.5" />
                              Trực tiếp (Offline)
                            </span>
                            <div className="text-xs text-slate-600 mt-1 truncate" title={iv.locationRoom}>
                              {iv.locationRoom}
                            </div>
                          </div>
                        )}
                        {iv.prepNote && (
                          <div className="mt-1 text-[11px] text-amber-700 truncate flex items-center gap-1" title={iv.prepNote}>
                            <NotebookPen className="w-3 h-3 shrink-0" />
                            <span className="truncate">{iv.prepNote}</span>
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {(iv.interviewers || []).slice(0, 2).map((person) => (
                            <span
                              key={person}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-semibold"
                            >
                              {person}
                            </span>
                          ))}
                          {(iv.interviewers || []).length > 2 && (
                            <span className="px-1.5 py-0.5 rounded-md bg-brand-50 text-brand-700 text-[10px] font-extrabold">
                              +{iv.interviewers.length - 2}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-4 px-3 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold ${stBadge.cls}`}
                        >
                          {stBadge.label}
                        </span>
                        {iv.status === 'completed' && (
                          <div className="flex items-center gap-1 mt-1 text-xs text-amber-500">
                            <Star className="w-3.5 h-3.5 fill-amber-400" />
                            <span className="font-bold text-slate-700">{getAverageScore(iv.scores)}</span>
                            <span className="text-[11px] text-slate-400">/ 5.0</span>
                          </div>
                        )}
                      </td>

                      <td className="py-4 pl-3 pr-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="inline-flex items-center gap-1">
                          {iv.format === 'online' && iv.status !== 'cancelled' && (
                            <button
                              type="button"
                              onClick={() => showToast(`Đang mở phòng phỏng vấn Google Meet cho ${iv.candidateName}...`)}
                              className="px-2.5 py-1.5 rounded-lg bg-brand-50 hover:bg-brand-600 text-brand-700 hover:text-white text-xs font-bold transition-colors"
                              title="Vào phòng họp Google Meet"
                            >
                              Vào Meet
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openDetailDrawer(iv)}
                            className="p-2 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                            title="Chấm điểm & Chi tiết"
                          >
                            <ClipboardCheck className="w-4 h-4" />
                          </button>
                          {iv.status === 'pending_confirm' && (
                            <button
                              type="button"
                              onClick={() => sendReminder(iv)}
                              className="p-2 rounded-lg text-slate-500 hover:text-brand-600 hover:bg-brand-50 transition-colors"
                              title="Gửi nhắc lịch tới ứng viên"
                            >
                              <Send className="w-4 h-4" />
                            </button>
                          )}
                          {iv.status !== 'completed' && iv.status !== 'cancelled' && (
                            <button
                              type="button"
                              onClick={() => openRescheduleModal(iv)}
                              className="p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                              title="Dời lịch phỏng vấn"
                            >
                              <Clock className="w-4 h-4" />
                            </button>
                          )}
                          {iv.status !== 'cancelled' && iv.status !== 'completed' && (
                            <button
                              type="button"
                              onClick={() => cancelInterview(iv)}
                              className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                              title="Hủy lịch"
                            >
                              <Ban className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredInterviews.length === 0 && (
            <div className="p-12 text-center">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
                <SearchX className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Không có lịch phỏng vấn phù hợp</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">Thử thay đổi bộ lọc hoặc tạo lịch phỏng vấn mới.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          )}

          {filteredInterviews.length > 0 && (
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
              <div>
                Hiển thị <strong className="text-slate-800">{filteredInterviews.length}</strong> trên tổng số{' '}
                <strong className="text-slate-800">{interviews.length}</strong> lịch phỏng vấn
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700">
                Trang 1 / 1
              </span>
            </div>
          )}
        </div>
      )}

      {/* 4B. WEEKLY CALENDAR VIEW WITH PREV/NEXT NAVIGATION */}
      {viewMode === 'weekly' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl px-4 py-3.5 border border-slate-200/80 shadow-card flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                <CalendarRange className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">{currentWeekRangeLabel}</h3>
                <p className="text-[11px] text-slate-500">
                  Hiển thị lịch phỏng vấn từ Thứ Hai đến Thứ Bảy hàng tuần
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w - 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Tuần trước</span>
              </button>
              <button
                type="button"
                onClick={() => setWeekOffset(0)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                  weekOffset === 0
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white hover:bg-brand-50 text-brand-700 border-brand-200'
                }`}
              >
                Tuần này
              </button>
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w + 1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
              >
                <span>Tuần sau</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto pb-4 custom-scrollbar">
            <div className="grid grid-cols-6 gap-3.5 min-w-[1080px]">
              {weekDays.map((day) => {
                const dayList = getInterviewsByDate(day.date);
                const isToday = day.date === todayDate;
                return (
                  <div
                    key={day.date}
                    className={`rounded-2xl border p-3 flex flex-col min-h-[420px] ${
                      isToday
                        ? 'bg-brand-50/40 border-brand-300 ring-1 ring-brand-200'
                        : 'bg-white border-slate-200/80 shadow-card'
                    }`}
                  >
                    <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-slate-100">
                      <div>
                        <div
                          className={`text-xs font-extrabold uppercase ${
                            isToday ? 'text-brand-700' : 'text-slate-700'
                          }`}
                        >
                          {day.dayName}
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium">{day.shortDate}</div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {isToday && (
                          <span className="px-2 py-0.5 rounded-full bg-brand-600 text-white text-[10px] font-bold">
                            Hôm nay
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => openCreateModal(day.date)}
                          className="p-1 rounded-lg bg-slate-100 hover:bg-brand-600 text-slate-500 hover:text-white transition-colors"
                          title={`Tạo lịch ngày ${day.shortDate}`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2.5 flex-1">
                      {dayList.map((iv) => (
                        <div
                          key={iv.id}
                          onClick={() => openDetailDrawer(iv)}
                          className={`p-3 rounded-xl border transition-all cursor-pointer group ${
                            iv.status === 'cancelled'
                              ? 'bg-slate-50 border-slate-200 opacity-60'
                              : 'bg-white border-slate-200 hover:border-brand-400 shadow-2xs hover:shadow-md'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[11px] font-bold mb-1.5">
                            <span className="text-brand-700 font-mono">
                              {iv.startTime} - {iv.endTime}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                                iv.format === 'online' ? 'bg-sky-50 text-sky-700' : 'bg-purple-50 text-purple-700'
                              }`}
                            >
                              {iv.format === 'online' ? 'Online' : 'Offline'}
                            </span>
                          </div>
                          <div className="font-bold text-xs text-slate-900 group-hover:text-brand-600 truncate">
                            {iv.candidateName}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate mt-0.5">{iv.position}</div>
                          {iv.format === 'offline' && iv.locationRoom && (
                            <div className="text-[10px] text-purple-700 truncate mt-1 flex items-center gap-1">
                              <MapPin className="w-2.5 h-2.5 shrink-0" />
                              <span className="truncate">{iv.locationRoom}</span>
                            </div>
                          )}
                          <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                            <span className="font-semibold text-slate-600 truncate max-w-[100px]">{iv.round}</span>
                            <span className="text-slate-400 truncate max-w-[85px]">
                              {(iv.interviewers || []).length > 1
                                ? `${iv.interviewers[0]} (+${iv.interviewers.length - 1})`
                                : iv.interviewers?.[0]}
                            </span>
                          </div>
                        </div>
                      ))}

                      {dayList.length === 0 && (
                        <div className="h-32 border-2 border-dashed border-slate-100 rounded-xl flex flex-col items-center justify-center text-xs text-slate-400 p-4 text-center">
                          <span>Chưa có lịch</span>
                          <button
                            type="button"
                            onClick={() => openCreateModal(day.date)}
                            className="mt-2 text-brand-600 font-bold hover:underline"
                          >
                            + Thêm lịch
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 4C. MONTHLY CALENDAR VIEW */}
      {viewMode === 'monthly' && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl px-4 py-3.5 border border-slate-200/80 shadow-card flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                <CalendarDays className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                  Tháng {monthIndex + 1} / {monthYear}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Nhấn vào từng lịch để xem chi tiết / chấm điểm, hoặc nhấn + ở góc ngày để tạo lịch mới
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Tháng trước</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMonthYear(2026);
                  setMonthIndex(11);
                }}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors ${
                  monthYear === 2026 && monthIndex === 11
                    ? 'bg-brand-600 text-white border-brand-600'
                    : 'bg-white hover:bg-brand-50 text-brand-700 border-brand-200'
                }`}
              >
                Tháng này
              </button>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
              >
                <span>Tháng sau</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
            <div className="overflow-x-auto custom-scrollbar">
              <div className="min-w-[920px]">
                <div className="grid grid-cols-7 bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                  {['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'].map((d) => (
                    <div key={d} className="py-3 text-center border-r border-slate-200/70">
                      {d}
                    </div>
                  ))}
                  <div className="py-3 text-center text-rose-500">Chủ Nhật</div>
                </div>

                <div className="grid grid-cols-7 divide-x divide-y divide-slate-200/80">
                  {monthCalendarCells.map((cell) => {
                    const cellList = getInterviewsByDate(cell.isoDate);
                    const isToday = cell.isoDate === todayDate;
                    return (
                      <div
                        key={cell.isoDate}
                        onDoubleClick={() => openCreateModal(cell.isoDate)}
                        className={`min-h-[126px] p-2 flex flex-col transition-colors group ${
                          !cell.inCurrentMonth
                            ? 'bg-slate-50/75 text-slate-400'
                            : isToday
                            ? 'bg-brand-50/40 ring-1 ring-inset ring-brand-300'
                            : 'bg-white hover:bg-slate-50/60'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span
                            className={`w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center ${
                              isToday
                                ? 'bg-brand-600 text-white shadow-xs'
                                : cell.inCurrentMonth
                                ? 'text-slate-700'
                                : 'text-slate-400'
                            }`}
                          >
                            {cell.dayNumber}
                          </span>
                          <button
                            type="button"
                            onClick={() => openCreateModal(cell.isoDate)}
                            className="opacity-0 group-hover:opacity-100 p-1 rounded-md bg-slate-100 hover:bg-brand-600 text-slate-500 hover:text-white transition-all"
                            title="Tạo lịch ngày này"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="space-y-1 flex-1">
                          {cellList.slice(0, 2).map((iv) => (
                            <button
                              key={iv.id}
                              type="button"
                              onClick={() => openDetailDrawer(iv)}
                              className={`w-full text-left px-2 py-1 rounded-lg border text-[11px] transition-all truncate block ${
                                iv.status === 'cancelled'
                                  ? 'bg-slate-100 text-slate-400 border-slate-200 line-through'
                                  : iv.status === 'confirmed'
                                  ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border-emerald-200'
                                  : iv.status === 'completed'
                                  ? 'bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border-indigo-200'
                                  : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200'
                              }`}
                            >
                              <span className="font-mono font-bold">{iv.startTime}</span>{' '}
                              <span className="font-semibold">{iv.candidateName}</span>
                            </button>
                          ))}

                          {cellList.length > 2 && (
                            <button
                              type="button"
                              onClick={() => setDayAgendaDate(cell.isoDate)}
                              className="w-full text-left px-2 py-0.5 rounded bg-slate-100 hover:bg-brand-50 text-brand-700 text-[10px] font-extrabold transition-colors"
                            >
                              +{cellList.length - 2} lịch khác
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. SLIDE-OVER DRAWER: INTERVIEW DETAIL & SCORECARD */}
      {activeInterview && (
        <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
          <div onClick={() => setActiveInterviewId(null)} className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs" />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-2xl bg-white shadow-2xl border-l border-slate-200 flex flex-col relative z-10 h-full">
              {/* Drawer Header */}
              <div className="px-6 py-5 bg-gradient-to-r from-brand-950 to-brand-800 text-white shrink-0">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-14 h-14 rounded-2xl font-extrabold text-lg flex items-center justify-center text-white shadow-lg border border-white/20 ${activeInterview.avatarBg}`}
                    >
                      {getInitials(activeInterview.candidateName)}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-extrabold tracking-tight">{activeInterview.candidateName}</h2>
                        <span className="px-2 py-0.5 rounded bg-white/15 text-brand-200 text-xs font-mono">
                          {activeInterview.candidateCode}
                        </span>
                      </div>
                      <p className="text-sm text-brand-200 font-medium mt-0.5">
                        {activeInterview.position} • {activeInterview.round}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-brand-100">
                        <span className="inline-flex items-center gap-1">
                          <CalendarCheck className="w-3.5 h-3.5 text-emerald-300" />
                          {activeInterview.startTime} – {activeInterview.endTime} (
                          {formatDateVN(activeInterview.date)})
                        </span>
                        <span>•</span>
                        <span>
                          AI Match: <strong className="text-white">{activeInterview.aiMatch}%</strong>
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveInterviewId(null)}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Drawer Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar text-sm">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Thông tin tổ chức phỏng vấn
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-lg border text-xs font-bold ${
                        getStatusBadge(activeInterview.status).cls
                      }`}
                    >
                      {getStatusBadge(activeInterview.status).label}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400">Email / SĐT:</span>
                      <p className="font-semibold text-slate-800 mt-0.5">
                        {activeInterview.email} • {activeInterview.phone}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400">Hội đồng phỏng vấn:</span>
                      <p className="font-semibold text-slate-800 mt-0.5">
                        {(activeInterview.interviewers || []).join(', ')}
                      </p>
                    </div>
                  </div>

                  {activeInterview.format === 'online' ? (
                    <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-sky-900">Phòng họp Google Meet</div>
                        <div className="text-xs font-mono text-sky-700 truncate">{activeInterview.meetingLink}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyMeetLink(activeInterview.meetingLink)}
                        className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shrink-0"
                      >
                        Copy Link
                      </button>
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl bg-purple-50 border border-purple-200 flex items-center gap-2 text-xs text-purple-900 font-semibold">
                      <MapPin className="w-4 h-4 text-purple-600 shrink-0" />
                      <span>{activeInterview.locationRoom}</span>
                    </div>
                  )}

                  {activeInterview.prepNote && (
                    <div className="p-3.5 rounded-xl bg-amber-50/90 border border-amber-200/80">
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800 flex items-center gap-1.5 mb-1">
                        <NotebookPen className="w-3.5 h-3.5" />
                        <span>Ghi chú dặn dò ứng viên trước buổi phỏng vấn:</span>
                      </div>
                      <p className="text-xs text-amber-950 font-medium leading-relaxed">{activeInterview.prepNote}</p>
                    </div>
                  )}
                </div>

                {/* Scorecard Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between bg-amber-50/80 border border-amber-200/80 rounded-2xl p-4">
                    <div>
                      <div className="text-xs font-bold text-amber-800 uppercase">Phiếu chấm điểm Hội đồng</div>
                      <p className="text-xs text-amber-700 mt-0.5">Nhấp vào số sao để cập nhật đánh giá trực tiếp</p>
                    </div>
                    <div className="text-right">
                      <span className="text-3xl font-extrabold text-amber-600">
                        {getAverageScore(activeInterview.scores)}
                      </span>
                      <span className="text-sm font-bold text-amber-700"> / 5.0</span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {SCORECARD_CRITERIA.map((crit) => {
                      const val = activeInterview.scores?.[crit.key] || 0;
                      return (
                        <div
                          key={crit.key}
                          className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200/90"
                        >
                          <div className="font-bold text-slate-800 text-xs sm:text-sm">{crit.label}</div>
                          <div className="flex items-center gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setScore(activeInterview, crit.key, star)}
                                className="p-0.5 hover:scale-110 transition-transform"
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

                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-2">
                      Kết luận của Hội đồng Phỏng vấn
                    </label>
                    <div className="grid grid-cols-3 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRecommendation(activeInterview, 'pass')}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                          activeInterview.recommendation === 'pass'
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50'
                        }`}
                      >
                        Đề xuất Đạt / Offer
                      </button>
                      <button
                        type="button"
                        onClick={() => setRecommendation(activeInterview, 'consider')}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                          activeInterview.recommendation === 'consider'
                            ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-amber-50'
                        }`}
                      >
                        Cân nhắc thêm
                      </button>
                      <button
                        type="button"
                        onClick={() => setRecommendation(activeInterview, 'fail')}
                        className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                          activeInterview.recommendation === 'fail'
                            ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-rose-50'
                        }`}
                      >
                        Không đạt
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase mb-1.5">
                      Nhận xét chi tiết buổi phỏng vấn
                    </label>
                    <textarea
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      rows={3}
                      placeholder="Nhập nhận xét chuyên môn, điểm mạnh, điểm cần lưu ý của ứng viên..."
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:bg-white focus:border-brand-500 outline-none resize-none"
                    />
                    <div className="flex justify-end mt-2">
                      <button
                        type="button"
                        onClick={handleSaveNote}
                        className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-colors"
                      >
                        Lưu đánh giá phỏng vấn
                      </button>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openRescheduleModal(activeInterview)}
                      className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-colors"
                    >
                      Dời lịch phỏng vấn
                    </button>
                    <button
                      type="button"
                      onClick={() => cancelInterview(activeInterview)}
                      className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition-colors"
                    >
                      Hủy lịch
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => sendReminder(activeInterview)}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                  >
                    Gửi Email nhắc lịch
                  </button>
                </div>
              </div>

              <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveInterviewId(null)}
                  className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. MODAL: CREATE / RESCHEDULE INTERVIEW */}
      {scheduleModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
          <div onClick={() => setScheduleModalOpen(false)} className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 z-10">
              <div className="px-6 py-4 bg-brand-950 text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center">
                    <CalendarPlus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-extrabold">
                      {isRescheduling ? 'Dời lịch phỏng vấn ứng viên' : 'Tạo lịch phỏng vấn mới'}
                    </h3>
                    <p className="text-xs text-brand-200">
                      Tự động đồng bộ Google Meet / Phòng họp và gửi Email mời tham dự
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setScheduleModalOpen(false)}
                  className="p-1.5 rounded-lg text-brand-200 hover:text-white hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={saveSchedule} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto custom-scrollbar text-sm">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                      1. Chọn ứng viên từ hệ thống ATS
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={scheduleForm.isNewCandidate}
                        onChange={(e) => setScheduleForm((prev) => ({ ...prev, isNewCandidate: e.target.checked }))}
                        className="rounded text-brand-600"
                      />
                      <span>Nhập ứng viên ngoài danh sách</span>
                    </label>
                  </div>

                  {!scheduleForm.isNewCandidate ? (
                    <select
                      value={scheduleForm.selectedCandidateCode}
                      onChange={(e) => onCandidateSelected(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:border-brand-600"
                    >
                      {atsCandidates.map((cand) => (
                        <option key={cand.code} value={cand.code}>
                          {cand.fullName} ({cand.code}) — {cand.position}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={scheduleForm.candidateName}
                        onChange={(e) => setScheduleForm((prev) => ({ ...prev, candidateName: e.target.value }))}
                        required
                        placeholder="Họ và tên ứng viên *"
                        className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm outline-none focus:border-brand-600"
                      />
                      <input
                        type="tel"
                        value={scheduleForm.phone}
                        onChange={(e) => setScheduleForm((prev) => ({ ...prev, phone: e.target.value }))}
                        required
                        placeholder="Số điện thoại *"
                        className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm outline-none focus:border-brand-600"
                      />
                      <input
                        type="email"
                        value={scheduleForm.email}
                        onChange={(e) => setScheduleForm((prev) => ({ ...prev, email: e.target.value }))}
                        required
                        placeholder="Email ứng viên *"
                        className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm outline-none focus:border-brand-600"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">Vị trí ứng tuyển</label>
                      <select
                        value={scheduleForm.position}
                        onChange={(e) => setScheduleForm((prev) => ({ ...prev, position: e.target.value }))}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 outline-none"
                      >
                        {positionsList.map((pos) => (
                          <option key={pos} value={pos}>
                            {pos}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-500 mb-1">Phòng ban</label>
                      <input
                        type="text"
                        value={scheduleForm.department}
                        readOnly
                        className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Round & Time */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Vòng phỏng vấn *</label>
                    <select
                      value={scheduleForm.round}
                      onChange={(e) => setScheduleForm((prev) => ({ ...prev, round: e.target.value }))}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:bg-white focus:border-brand-600"
                    >
                      <option value="Vòng 1 (HR)">Phỏng vấn Vòng 1 (HR)</option>
                      <option value="Vòng 2 (Chuyên môn)">Phỏng vấn Chuyên môn (Vòng 2)</option>
                      <option value="Ban Giám đốc">Phỏng vấn Ban Giám đốc</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Ngày phỏng vấn *</label>
                    <input
                      type="date"
                      value={scheduleForm.date}
                      onChange={(e) => setScheduleForm((prev) => ({ ...prev, date: e.target.value }))}
                      required
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 outline-none focus:bg-white focus:border-brand-600"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Bắt đầu *</label>
                      <input
                        type="time"
                        value={scheduleForm.startTime}
                        onChange={(e) => setScheduleForm((prev) => ({ ...prev, startTime: e.target.value }))}
                        required
                        className="w-full px-2.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 outline-none focus:bg-white focus:border-brand-600"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Kết thúc *</label>
                      <input
                        type="time"
                        value={scheduleForm.endTime}
                        onChange={(e) => setScheduleForm((prev) => ({ ...prev, endTime: e.target.value }))}
                        required
                        className="w-full px-2.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 outline-none focus:bg-white focus:border-brand-600"
                      />
                    </div>
                  </div>
                </div>

                {/* Format: Online vs Offline */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-bold text-slate-800">Hình thức tổ chức phỏng vấn</label>
                    <div className="flex items-center gap-4 text-xs font-bold">
                      <label className="flex items-center gap-1.5 cursor-pointer text-sky-700">
                        <input
                          type="radio"
                          checked={scheduleForm.format === 'online'}
                          onChange={() => setScheduleForm((prev) => ({ ...prev, format: 'online' }))}
                          className="text-brand-600"
                        />
                        <span>Trực tuyến (Google Meet)</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer text-purple-700">
                        <input
                          type="radio"
                          checked={scheduleForm.format === 'offline'}
                          onChange={() => setScheduleForm((prev) => ({ ...prev, format: 'offline' }))}
                          className="text-brand-600"
                        />
                        <span>Trực tiếp tại Văn phòng</span>
                      </label>
                    </div>
                  </div>

                  {scheduleForm.format === 'online' ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="url"
                        value={scheduleForm.meetingLink}
                        onChange={(e) => setScheduleForm((prev) => ({ ...prev, meetingLink: e.target.value }))}
                        className="flex-1 px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-mono text-brand-700 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setScheduleForm((prev) => ({
                            ...prev,
                            meetingLink: `https://meet.google.com/thl-${Math.random()
                              .toString(36)
                              .substring(2, 6)}-2026`,
                          }))
                        }
                        className="px-3 py-2 rounded-xl bg-sky-100 hover:bg-sky-200 text-sky-700 text-xs font-bold whitespace-nowrap"
                      >
                        Tạo link mới
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-[11px] font-bold text-slate-600">
                          Địa điểm / Phòng họp phỏng vấn
                        </label>
                        <div className="inline-flex p-0.5 rounded-lg bg-slate-200/70 text-[11px] font-bold">
                          <button
                            type="button"
                            onClick={() => setScheduleForm((prev) => ({ ...prev, useCustomLocation: false }))}
                            className={`px-2.5 py-1 rounded-md transition-all ${
                              !scheduleForm.useCustomLocation ? 'bg-white text-brand-700 shadow-2xs' : 'text-slate-600'
                            }`}
                          >
                            Chọn từ danh sách
                          </button>
                          <button
                            type="button"
                            onClick={() => setScheduleForm((prev) => ({ ...prev, useCustomLocation: true }))}
                            className={`px-2.5 py-1 rounded-md transition-all ${
                              scheduleForm.useCustomLocation ? 'bg-white text-brand-700 shadow-2xs' : 'text-slate-600'
                            }`}
                          >
                            Nhập địa điểm mới
                          </button>
                        </div>
                      </div>

                      {!scheduleForm.useCustomLocation ? (
                        <select
                          value={scheduleForm.locationRoom}
                          onChange={(e) => setScheduleForm((prev) => ({ ...prev, locationRoom: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 outline-none focus:border-brand-600"
                        >
                          {OFFLINE_LOCATIONS_DEFAULT.map((loc) => (
                            <option key={loc} value={loc}>
                              {loc}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div className="space-y-1.5">
                          <input
                            type="text"
                            value={scheduleForm.customLocationText}
                            onChange={(e) =>
                              setScheduleForm((prev) => ({ ...prev, customLocationText: e.target.value }))
                            }
                            placeholder="Nhập tên phòng họp, địa chỉ tòa nhà hoặc địa điểm phỏng vấn tùy chỉnh..."
                            className="w-full px-3.5 py-2.5 bg-white border border-brand-300 rounded-xl text-xs sm:text-sm text-slate-800 outline-none focus:border-brand-600"
                          />
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                            <span className="text-slate-400">Gợi ý nhanh:</span>
                            {OFFLINE_LOCATIONS_DEFAULT.slice(0, 2).map((loc) => (
                              <button
                                key={loc}
                                type="button"
                                onClick={() => setScheduleForm((prev) => ({ ...prev, customLocationText: loc }))}
                                className="px-2 py-0.5 rounded bg-slate-100 hover:bg-brand-50 text-slate-600 hover:text-brand-700 font-medium truncate max-w-[230px]"
                              >
                                {loc}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Candidate Preparation Note + Quick Chips */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <NotebookPen className="w-4 h-4 text-amber-600" />
                      <span>Ghi chú / Dặn dò ứng viên trước khi đến phỏng vấn</span>
                    </label>
                    <span className="text-[11px] text-slate-400">Lưu vào chi tiết &amp; thư mời</span>
                  </div>

                  <textarea
                    value={scheduleForm.prepNote}
                    onChange={(e) => setScheduleForm((prev) => ({ ...prev, prepNote: e.target.value }))}
                    rows={2}
                    placeholder="VD: Mang theo CV bản cứng, CCCD, laptop cá nhân; có mặt trước 10 phút tại quầy Lễ tân..."
                    className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:border-brand-600 outline-none resize-none leading-relaxed"
                  />

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-slate-500 mr-0.5">Chèn nhanh:</span>
                    {PREP_NOTE_SUGGESTIONS.map((tip) => (
                      <button
                        key={tip}
                        type="button"
                        onClick={() => appendPrepTip(tip)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white hover:bg-amber-50 text-slate-700 hover:text-amber-800 border border-slate-200 hover:border-amber-300 text-[11px] font-semibold transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{tip}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Multi-select Interviewers via Employee Picker Popup */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <label className="text-xs font-bold text-slate-800 block">
                        Hội đồng người phỏng vấn (Chọn ít nhất 1 nhân viên) *
                      </label>
                      <span className="text-[11px] text-slate-500">
                        Đã chọn <strong className="text-brand-700">{scheduleForm.interviewers.length}</strong> nhân sự
                        tham gia
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={openStaffPickerModal}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-xs transition-all active:scale-95"
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Chọn từ DS nhân viên</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {scheduleForm.interviewers.map((empName) => (
                      <span
                        key={empName}
                        className="inline-flex items-center gap-2 pl-2.5 pr-2 py-1.5 rounded-xl bg-white border border-brand-200 text-slate-800 text-xs font-bold shadow-2xs"
                      >
                        <span className="w-5 h-5 rounded-md bg-brand-600 text-white text-[10px] flex items-center justify-center">
                          {getInitials(empName)}
                        </span>
                        <span>{empName}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setScheduleForm((prev) => ({
                              ...prev,
                              interviewers: prev.interviewers.filter((n) => n !== empName),
                            }))
                          }
                          className="p-0.5 rounded hover:bg-rose-50 text-slate-400 hover:text-rose-600"
                          title="Bỏ chọn"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                    {scheduleForm.interviewers.length === 0 && (
                      <div className="text-xs text-rose-600 font-semibold">
                        Chưa chọn người phỏng vấn nào. Nhấn "Chọn từ DS nhân viên" để thêm.
                      </div>
                    )}
                  </div>
                </div>

                <label className="flex items-center gap-2.5 p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={scheduleForm.sendAutoEmail}
                    onChange={(e) => setScheduleForm((prev) => ({ ...prev, sendAutoEmail: e.target.checked }))}
                    className="w-4 h-4 rounded text-emerald-600"
                  />
                  <span className="text-xs font-semibold text-emerald-950">
                    Tự động gửi Email Thư mời phỏng vấn &amp; Calendar Invite cho ứng viên và Hội đồng phỏng vấn
                  </span>
                </label>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setScheduleModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 text-xs font-bold"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-bold shadow-md"
                  >
                    {isRescheduling ? 'Cập nhật lịch phỏng vấn' : 'Xác nhận & Lưu lịch'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 7. POPUP MODAL: EMPLOYEE PICKER FOR INTERVIEW PANEL */}
      {staffPickerModalOpen && (
        <div className="fixed inset-0 z-[70] overflow-y-auto" role="dialog" aria-modal="true">
          <div
            onClick={() => setStaffPickerModalOpen(false)}
            className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs"
          />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10">
              <div className="px-6 py-4 bg-gradient-to-r from-brand-950 to-brand-800 text-white flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/15 text-white flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold">Chọn Hội đồng người phỏng vấn</h3>
                    <p className="text-xs text-brand-200">
                      Chọn một hoặc nhiều nhân sự từ danh sách nhân viên iHRONE
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStaffPickerModalOpen(false)}
                  className="p-1.5 rounded-lg text-brand-200 hover:text-white hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 sm:px-6 bg-slate-50 border-b border-slate-200 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                  <div className="sm:col-span-7 relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={staffSearchQuery}
                      onChange={(e) => setStaffSearchQuery(e.target.value)}
                      placeholder="Tìm theo mã NV, họ tên, chức vụ..."
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 focus:border-brand-600 rounded-xl text-xs sm:text-sm outline-none"
                    />
                  </div>
                  <div className="sm:col-span-5">
                    <select
                      value={staffDeptFilter}
                      onChange={(e) => setStaffDeptFilter(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-slate-200 focus:border-brand-600 rounded-xl text-xs sm:text-sm outline-none"
                    >
                      <option value="all">Tất cả phòng ban</option>
                      {staffDepartments.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-600">
                    Đang chọn <strong className="text-brand-700">{staffPickerDraft.length}</strong> nhân viên
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={selectAllFilteredStaff}
                      className="px-2.5 py-1 rounded-lg bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold"
                    >
                      Chọn tất cả đang lọc
                    </button>
                    <button
                      type="button"
                      onClick={() => setStaffPickerDraft([])}
                      className="px-2.5 py-1 rounded-lg bg-slate-200/70 hover:bg-slate-200 text-slate-700 font-bold"
                    >
                      Bỏ chọn hết
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-6 max-h-[52vh] overflow-y-auto custom-scrollbar grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {filteredStaffDirectory.map((emp) => {
                  const selected = staffPickerDraft.includes(emp.name);
                  return (
                    <button
                      key={emp.empCode}
                      type="button"
                      onClick={() => toggleDraftInterviewer(emp.name)}
                      className={`p-3 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 ${
                        selected
                          ? 'bg-brand-50 border-brand-500 ring-1 ring-brand-500'
                          : 'bg-white hover:bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 ${
                            selected ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {getInitials(emp.name)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                              {emp.name}
                            </span>
                            <span className="text-[10px] font-mono text-slate-400">{emp.empCode}</span>
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">
                            {emp.role} • {emp.dept}
                          </div>
                        </div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                          selected
                            ? 'bg-brand-600 border-brand-600 text-white'
                            : 'bg-white border-slate-300 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </div>
                    </button>
                  );
                })}
                {filteredStaffDirectory.length === 0 && (
                  <div className="sm:col-span-2 py-8 text-center text-xs text-slate-400">
                    Không tìm thấy nhân viên phù hợp với từ khóa.
                  </div>
                )}
              </div>

              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setStaffPickerModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-200/70 text-xs font-bold"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  onClick={confirmStaffSelection}
                  className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-bold shadow-sm"
                >
                  Xác nhận chọn ({staffPickerDraft.length} người)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 8. DAY AGENDA POPUP (FOR MONTHLY OVERFLOW) */}
      {dayAgendaDate && (
        <div className="fixed inset-0 z-[65] overflow-y-auto" role="dialog" aria-modal="true">
          <div onClick={() => setDayAgendaDate(null)} className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" />
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10">
              <div className="px-6 py-4 bg-brand-950 text-white flex items-center justify-between">
                <div>
                  <h3 className="text-base font-extrabold">
                    Lịch phỏng vấn ngày {formatDateVN(dayAgendaDate)}
                  </h3>
                  <p className="text-xs text-brand-200">Nhấp vào từng buổi phỏng vấn để xem chi tiết &amp; chấm điểm</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDayAgendaDate(null)}
                  className="p-1.5 rounded-lg text-brand-200 hover:text-white hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 max-h-[60vh] overflow-y-auto custom-scrollbar space-y-2.5">
                {getInterviewsByDate(dayAgendaDate).map((iv) => (
                  <div
                    key={iv.id}
                    onClick={() => {
                      setDayAgendaDate(null);
                      openDetailDrawer(iv);
                    }}
                    className="p-3.5 rounded-2xl border border-slate-200 hover:border-brand-400 hover:bg-brand-50/30 transition-all cursor-pointer flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <span className="text-brand-700 font-mono">
                          {iv.startTime} - {iv.endTime}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getRoundBadge(iv.round)}`}>
                          {iv.round}
                        </span>
                      </div>
                      <div className="font-extrabold text-sm text-slate-900 mt-1 truncate">{iv.candidateName}</div>
                      <div className="text-xs text-slate-500 truncate">{iv.position}</div>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold shrink-0 ${
                        getStatusBadge(iv.status).cls
                      }`}
                    >
                      {getStatusBadge(iv.status).label}
                    </span>
                  </div>
                ))}
              </div>

              <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    const d = dayAgendaDate;
                    setDayAgendaDate(null);
                    openCreateModal(d);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm lịch ngày này</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDayAgendaDate(null)}
                  className="px-4 py-2 rounded-xl bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
