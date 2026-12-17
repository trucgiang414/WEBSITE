import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlignCenter,
  AlignLeft,
  AlignRight,
  Ban,
  Banknote,
  Building,
  Building2,
  Calendar,
  CalendarClock,
  CheckCircle,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  Clock,
  Clock4,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileEdit,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  Flame,
  Globe,
  Image as ImageIcon,
  List,
  ListOrdered,
  Lock,
  MapPin,
  PhoneCall,
  Plus,
  RefreshCw,
  RemoveFormatting,
  Save,
  Search,
  SearchX,
  Send,
  Sparkles,
  Square,
  SquarePen,
  Trash2,
  UploadCloud,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import AppShell from '../components/Layout/AppShell';
import { useRecruitment } from '../context/RecruitmentContext';
import { DEFAULT_COMPANY_INFO } from '../data/seedData';
import { copyToClipboard, downloadCSV, formatDateVN, stripHtml } from '../utils/helpers';

const PRESET_LOCATIONS = ['TP.HCM', 'Hà Nội', 'Nhà máy Đồng Nai', 'Đà Nẵng', 'Remote'];

const UI_TEXT_MAP = {
  VI: {
    pageTitle: 'Quản lý đơn tuyển dụng',
    createBtn: 'Tạo đơn tuyển dụng & Đăng Web',
    lastUpdatedLabel: 'Cập nhật gần nhất: 17/12/2026 • Kết nối đồng bộ cổng THLOne Careers',
  },
  EN: {
    pageTitle: 'Job Requisition Management',
    createBtn: 'Create Requisition & Publish',
    lastUpdatedLabel: 'Last updated: Dec 17, 2026 • Synced with THLOne Careers Portal',
  },
  KR: {
    pageTitle: '채용 요청 관리',
    createBtn: '채용 요청 생성 및 게시',
    lastUpdatedLabel: '최근 업데이트: 2026.12.17 • THLOne 채용 포털 연동됨',
  },
};

function formatWebSalary(req) {
  if (req.salaryDisplayMode === 'negotiable' || (!req.salaryFrom && !req.salaryTo)) {
    return 'Cạnh tranh / Thỏa thuận';
  }
  if (req.salaryFrom && req.salaryTo) {
    return `${req.salaryFrom} - ${req.salaryTo} ${req.salaryCurrency}`;
  }
  return `${req.salaryFrom || req.salaryTo} ${req.salaryCurrency}`;
}

function getApprovalLabel(status) {
  const map = {
    approved: 'Đã duyệt E-Approval',
    pending: 'Chờ duyệt cấp 2',
    draft: 'Bản nháp',
    expired: 'Hết hạn / Đã đóng',
  };
  return map[status] || status;
}

function RichTextEditor({
  label,
  required = false,
  icon: Icon,
  iconClass = 'text-[#2563EB]',
  hint = 'Kéo góc dưới bên phải để mở rộng khung nhập',
  placeholder,
  editorRef,
  onSync,
}) {
  const execFormat = (command) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, null);
    onSync(el.innerHTML);
  };

  const execFormatBlock = (tag) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand('formatBlock', false, tag);
    onSync(el.innerHTML);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          {Icon && <Icon className={`w-3.5 h-3.5 ${iconClass}`} />}
          <span>
            {label} {required && <span className="text-rose-500">*</span>}
          </span>
        </label>
        <span className="text-[11px] text-slate-400">{hint}</span>
      </div>
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-blue-500/15 transition-all">
        <div className="px-2.5 py-1.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-1">
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat('bold');
            }}
            className="p-1.5 rounded-lg hover:bg-slate-200/80 text-slate-700 font-extrabold text-xs w-7 h-7 flex items-center justify-center"
            title="In đậm (Ctrl+B)"
          >
            B
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat('italic');
            }}
            className="p-1.5 rounded-lg hover:bg-slate-200/80 text-slate-700 italic font-serif text-xs w-7 h-7 flex items-center justify-center"
            title="In nghiêng (Ctrl+I)"
          >
            I
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat('underline');
            }}
            className="p-1.5 rounded-lg hover:bg-slate-200/80 text-slate-700 underline text-xs w-7 h-7 flex items-center justify-center"
            title="Gạch chân (Ctrl+U)"
          >
            U
          </button>
          <span className="w-px h-4 bg-slate-300 mx-1" />
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat('insertUnorderedList');
            }}
            className="p-1.5 rounded-lg hover:bg-slate-200/80 text-slate-700"
            title="Danh sách gạch đầu dòng"
          >
            <List className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat('insertOrderedList');
            }}
            className="p-1.5 rounded-lg hover:bg-slate-200/80 text-slate-700"
            title="Danh sách đánh số"
          >
            <ListOrdered className="w-3.5 h-3.5" />
          </button>
          <span className="w-px h-4 bg-slate-300 mx-1" />
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat('justifyLeft');
            }}
            className="p-1.5 rounded-lg hover:bg-slate-200/80 text-slate-700"
            title="Căn trái"
          >
            <AlignLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat('justifyCenter');
            }}
            className="p-1.5 rounded-lg hover:bg-slate-200/80 text-slate-700"
            title="Căn giữa"
          >
            <AlignCenter className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat('justifyRight');
            }}
            className="p-1.5 rounded-lg hover:bg-slate-200/80 text-slate-700"
            title="Căn phải"
          >
            <AlignRight className="w-3.5 h-3.5" />
          </button>
          <span className="w-px h-4 bg-slate-300 mx-1" />
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormatBlock('H3');
            }}
            className="px-2 py-1 rounded-lg hover:bg-slate-200/80 text-slate-700 text-[11px] font-extrabold"
            title="Tiêu đề mục"
          >
            H3
          </button>
          <button
            type="button"
            onMouseDown={(e) => {
              e.preventDefault();
              execFormat('removeFormat');
            }}
            className="p-1.5 rounded-lg hover:bg-rose-100 text-slate-600 hover:text-rose-600"
            title="Xóa định dạng"
          >
            <RemoveFormatting className="w-3.5 h-3.5" />
          </button>
        </div>
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => onSync(e.currentTarget.innerHTML)}
          data-placeholder={placeholder}
          className="rich-editor-area p-3.5 text-xs sm:text-sm text-slate-800 leading-relaxed"
        />
      </div>
    </div>
  );
}

function RequisitionsBannerIllustration() {
  return (
    <div className="hidden sm:block shrink-0 pointer-events-none select-none -my-4 -mr-3" aria-hidden="true">
      <svg className="w-[240px] md:w-[290px] lg:w-[325px] h-[112px]" viewBox="0 0 360 124" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="reqScreenGrad" x1="120" y1="16" x2="275" y2="105" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
          <linearGradient id="reqScreenInner" x1="130" y1="22" x2="265" y2="95" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#DBEAFE" />
          </linearGradient>
          <linearGradient id="reqLeafBlue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
          <linearGradient id="reqGoldAccent" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#F59E0B" />
          </linearGradient>
          <filter id="reqSoftDrop" x="-10%" y="-10%" width="120%" height="125%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#1E3A8A" floodOpacity="0.16" />
          </filter>
        </defs>
        <ellipse cx="195" cy="112" rx="135" ry="9" fill="#BFDBFE" fillOpacity="0.65" />
        <ellipse cx="195" cy="111" rx="108" ry="6" fill="#93C5FD" fillOpacity="0.55" />
        <path d="M84 96C68 88 60 72 64 56C78 62 88 76 88 94Z" fill="url(#reqLeafBlue)" opacity="0.85" />
        <path d="M96 98C82 86 78 66 86 48C98 58 104 76 100 96Z" fill="#3B82F6" />
        <path d="M294 94C308 82 314 62 308 44C295 54 288 72 290 92Z" fill="url(#reqLeafBlue)" />
        <path d="M306 98C320 90 328 74 326 58C312 64 303 78 302 96Z" fill="#60A5FA" opacity="0.85" />
        <g filter="url(#reqSoftDrop)">
          <rect x="86" y="14" width="38" height="32" rx="8" fill="#FFFFFF" />
          <circle cx="105" cy="30" r="10" fill="#DBEAFE" />
          <path d="M105 30L105 20A10 10 0 0 1 114.5 33Z" fill="url(#reqGoldAccent)" />
          <path d="M105 30L114.5 33A10 10 0 0 1 97 36Z" fill="#2563EB" />
        </g>
        <g filter="url(#reqSoftDrop)">
          <rect x="256" y="12" width="46" height="42" rx="8" fill="#FFFFFF" stroke="#BFDBFE" strokeWidth="1.2" />
          <path d="M256 20C256 15.5817 259.582 12 264 12H294C298.418 12 302 15.5817 302 20V23H256V20Z" fill="#2563EB" />
          <rect x="265" y="9" width="4" height="7" rx="2" fill="#1E40AF" />
          <rect x="289" y="9" width="4" height="7" rx="2" fill="#1E40AF" />
          <rect x="263" y="28" width="6" height="5" rx="1.5" fill="#93C5FD" />
          <rect x="272" y="28" width="6" height="5" rx="1.5" fill="#93C5FD" />
          <rect x="281" y="28" width="6" height="5" rx="1.5" fill="#2563EB" />
          <rect x="290" y="28" width="6" height="5" rx="1.5" fill="#DBEAFE" />
          <rect x="263" y="36" width="6" height="5" rx="1.5" fill="#DBEAFE" />
          <rect x="272" y="36" width="6" height="5" rx="1.5" fill="#10B981" />
          <rect x="281" y="36" width="6" height="5" rx="1.5" fill="#93C5FD" />
          <rect x="290" y="36" width="6" height="5" rx="1.5" fill="#93C5FD" />
        </g>
        <g filter="url(#reqSoftDrop)">
          <rect x="122" y="18" width="146" height="82" rx="10" fill="url(#reqScreenGrad)" />
          <rect x="128" y="24" width="134" height="68" rx="6" fill="url(#reqScreenInner)" />
          <rect x="128" y="24" width="134" height="10" rx="4" fill="#FFFFFF" />
          <circle cx="134" cy="29" r="1.8" fill="#F87171" />
          <circle cx="140" cy="29" r="1.8" fill="#FBBF24" />
          <circle cx="146" cy="29" r="1.8" fill="#34D399" />
          <rect x="154" y="27" width="46" height="4" rx="2" fill="#DBEAFE" />
          <rect x="134" y="38" width="56" height="22" rx="4" fill="#FFFFFF" />
          <circle cx="143" cy="46" r="4" fill="#3B82F6" />
          <rect x="151" y="43" width="32" height="3.5" rx="1.5" fill="#93C5FD" />
          <rect x="151" y="49" width="22" height="3" rx="1.5" fill="#CBD5E1" />
          <rect x="196" y="38" width="60" height="22" rx="4" fill="#FFFFFF" />
          <circle cx="205" cy="46" r="4" fill="#10B981" />
          <rect x="213" y="43" width="36" height="3.5" rx="1.5" fill="#93C5FD" />
          <rect x="213" y="49" width="24" height="3" rx="1.5" fill="#CBD5E1" />
          <rect x="134" y="64" width="122" height="23" rx="4" fill="#FFFFFF" />
          <rect x="142" y="76" width="6" height="8" rx="1.5" fill="#93C5FD" />
          <rect x="152" y="72" width="6" height="12" rx="1.5" fill="#60A5FA" />
          <rect x="162" y="69" width="6" height="15" rx="1.5" fill="#2563EB" />
          <rect x="172" y="73" width="6" height="11" rx="1.5" fill="#3B82F6" />
          <rect x="182" y="67" width="6" height="17" rx="1.5" fill="#1D4ED8" />
          <rect x="198" y="70" width="48" height="4" rx="2" fill="#DBEAFE" />
          <rect x="198" y="77" width="34" height="4" rx="2" fill="#93C5FD" />
          <path d="M108 100H282L274 107C272.5 108.3 270.6 109 268.6 109H121.4C119.4 109 117.5 108.3 116 107L108 100Z" fill="#93C5FD" />
          <rect x="178" y="100" width="34" height="3" rx="1.5" fill="#2563EB" />
        </g>
        <g filter="url(#reqSoftDrop)">
          <rect x="92" y="50" width="44" height="54" rx="7" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="1.5" />
          <rect x="106" y="46" width="16" height="7" rx="3.5" fill="#2563EB" />
          <rect x="101" y="57" width="26" height="20" rx="4" fill="#DBEAFE" />
          <circle cx="114" cy="64" r="4" fill="#2563EB" />
          <path d="M107 74C107 70.8 110.1 69 114 69C117.9 69 121 70.8 121 74" fill="#2563EB" />
          <circle cx="101" cy="84" r="2.5" fill="#10B981" />
          <rect x="107" y="82.5" width="20" height="3" rx="1.5" fill="#93C5FD" />
          <circle cx="101" cy="92" r="2.5" fill="#10B981" />
          <rect x="107" y="90.5" width="16" height="3" rx="1.5" fill="#CBD5E1" />
        </g>
        <g filter="url(#reqSoftDrop)">
          <circle cx="168" cy="87" r="7.5" fill="#60A5FA" />
          <path d="M155 109C155 101.8 160.8 97 168 97C175.2 97 181 101.8 181 109H155Z" fill="#3B82F6" />
          <circle cx="216" cy="87" r="7.5" fill="#60A5FA" />
          <path d="M203 109C203 101.8 208.8 97 216 97C223.2 97 229 101.8 229 109H203Z" fill="#3B82F6" />
          <circle cx="192" cy="83" r="9" fill="#93C5FD" />
          <path d="M192 74C187 74 183 77.5 183 82C186 79.5 190 78.5 195 79C198 79.3 200 80.5 201 82C201 77.5 197 74 192 74Z" fill="#1E3A8A" />
          <path d="M176 110C176 101.2 183.2 95 192 95C200.8 95 208 101.2 208 110H176Z" fill="#1D4ED8" />
          <path d="M192 95L189 103L192 107L195 103L192 95Z" fill="#FFFFFF" />
        </g>
        <g filter="url(#reqSoftDrop)">
          <circle cx="268" cy="76" r="19" fill="#FFFFFF" stroke="#2563EB" strokeWidth="3.5" />
          <circle cx="268" cy="76" r="13" fill="#EFF6FF" />
          <circle cx="268" cy="73" r="3.5" fill="#2563EB" />
          <path d="M261 83C261 79.5 264.1 77.5 268 77.5C271.9 77.5 275 79.5 275 83" fill="#2563EB" />
          <path d="M282 90L294 102" stroke="#1E40AF" strokeWidth="5.5" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}

export default function RequisitionsPage() {
  const { lang, requisitions, setRequisitions, showToast } = useRecruitment();
  const uiText = UI_TEXT_MAP[lang] || UI_TEXT_MAP.VI;

  const [filters, setFilters] = useState({
    tab: 'all',
    keyword: '',
    department: 'all',
    location: 'all',
    workType: 'all',
  });
  const [selectedIds, setSelectedIds] = useState([]);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formTab, setFormTab] = useState('internal');
  const [multiLangOpen, setMultiLangOpen] = useState(false);
  const [isImageDragging, setIsImageDragging] = useState(false);
  const [customLocationInput, setCustomLocationInput] = useState('');
  const [previewJob, setPreviewJob] = useState(null);
  const [formData, setFormData] = useState({});

  const coverImageInputRef = useRef(null);
  const edDescRef = useRef(null);
  const edReqRef = useRef(null);
  const edBenRef = useRef(null);
  const edCompRef = useRef(null);
  const edHoursRef = useRef(null);
  const edContactRef = useRef(null);

  const metrics = useMemo(() => {
    const publishedCount = requisitions.filter((r) => r.isPublished).length;
    const pendingApprovalCount = requisitions.filter((r) => r.approvalStatus === 'pending').length;
    const draftOrHiddenCount = requisitions.filter((r) => !r.isPublished).length;
    const draftCount = requisitions.filter((r) => r.approvalStatus === 'draft').length;
    const closedCount = requisitions.filter(
      (r) => r.approvalStatus === 'expired' || (!r.isPublished && r.approvalStatus === 'approved')
    ).length;
    const totalTargetHeadcount = requisitions.reduce((sum, r) => sum + Number(r.headcount || 0), 0);
    const totalHiredHeadcount = requisitions.reduce((sum, r) => sum + Number(r.hiredCount || 0), 0);
    const totalApplicantsCount = requisitions.reduce((sum, r) => sum + Number(r.cvCount || 0), 0);
    const overallFillRate =
      totalTargetHeadcount === 0 ? 0 : Math.round((totalHiredHeadcount / totalTargetHeadcount) * 100);
    return {
      publishedCount,
      pendingApprovalCount,
      draftOrHiddenCount,
      draftCount,
      closedCount,
      totalTargetHeadcount,
      totalHiredHeadcount,
      totalApplicantsCount,
      overallFillRate,
    };
  }, [requisitions]);

  const filteredRequisitions = useMemo(() => {
    return requisitions.filter((req) => {
      if (filters.tab === 'published' && !req.isPublished) return false;
      if (filters.tab === 'pending' && req.approvalStatus !== 'pending') return false;
      if (filters.tab === 'draft' && req.approvalStatus !== 'draft') return false;
      if (
        filters.tab === 'closed' &&
        !(req.approvalStatus === 'expired' || (!req.isPublished && req.approvalStatus === 'approved'))
      ) {
        return false;
      }

      const kw = filters.keyword.trim().toLowerCase();
      const matchKw =
        !kw ||
        req.code.toLowerCase().includes(kw) ||
        req.titleVi.toLowerCase().includes(kw) ||
        (req.titleEn && req.titleEn.toLowerCase().includes(kw)) ||
        req.hiringManager.toLowerCase().includes(kw) ||
        (req.tags || []).some((t) => t.toLowerCase().includes(kw));

      const matchDept = filters.department === 'all' || req.department === filters.department;

      const filterLocLower = filters.location.toLowerCase();
      const matchLoc =
        filters.location === 'all' ||
        (req.locations || []).some((loc) => loc.toLowerCase().includes(filterLocLower));

      const matchType = filters.workType === 'all' || req.workType === filters.workType;
      return matchKw && matchDept && matchLoc && matchType;
    });
  }, [requisitions, filters]);

  const getLocalizedTitle = (req) => {
    if (lang === 'EN' && req.titleEn) return req.titleEn;
    if (lang === 'KR' && req.titleKr) return req.titleKr;
    return req.titleVi;
  };

  const populateEditors = (data) => {
    requestAnimationFrame(() => {
      if (edDescRef.current) edDescRef.current.innerHTML = data.descriptionHtml || '';
      if (edReqRef.current) edReqRef.current.innerHTML = data.requirementsHtml || '';
      if (edBenRef.current) edBenRef.current.innerHTML = data.benefitsHtml || '';
      if (edCompRef.current) edCompRef.current.innerHTML = data.companyOverviewHtml || '';
      if (edHoursRef.current) edHoursRef.current.innerHTML = data.workingHoursHtml || '';
      if (edContactRef.current) edContactRef.current.innerHTML = data.contactInfoHtml || '';
    });
  };

  const readEditorsIntoData = (base) => ({
    ...base,
    descriptionHtml: edDescRef.current ? edDescRef.current.innerHTML : base.descriptionHtml,
    requirementsHtml: edReqRef.current ? edReqRef.current.innerHTML : base.requirementsHtml,
    benefitsHtml: edBenRef.current ? edBenRef.current.innerHTML : base.benefitsHtml,
    companyOverviewHtml: edCompRef.current ? edCompRef.current.innerHTML : base.companyOverviewHtml,
    workingHoursHtml: edHoursRef.current ? edHoursRef.current.innerHTML : base.workingHoursHtml,
    contactInfoHtml: edContactRef.current ? edContactRef.current.innerHTML : base.contactInfoHtml,
  });

  const generateNextReqCode = () => {
    const maxNum = requisitions.reduce((max, r) => {
      const m = (r.code || '').match(/REQ-2026-(\d+)/);
      return m ? Math.max(max, parseInt(m[1], 10)) : max;
    }, 20);
    return `REQ-2026-${String(maxNum + 1).padStart(3, '0')}`;
  };

  const openCreateModal = () => {
    const initial = {
      id: null,
      code: generateNextReqCode(),
      titleVi: '',
      titleEn: '',
      titleKr: '',
      seoTitle: '',
      department: 'Công nghệ thông tin',
      level: 'Middle',
      workType: 'Full-time',
      headcount: 2,
      hiredCount: 0,
      cvCount: 0,
      targetOnboardDate: '2027-01-15',
      reason: 'Tuyển mới theo kế hoạch định biên',
      hiringManager: 'Nguyễn Hoàng Phúc',
      recruiter: 'Huỳnh Ngọc Yến',
      approver: 'Choi Jong Sou (Giám đốc)',
      locations: ['TP.HCM'],
      coverImage: '',
      coverImageName: '',
      coverImageSize: '',
      salaryDisplayMode: 'range',
      salaryFrom: '20',
      salaryTo: '30',
      salaryCurrency: 'Triệu VNĐ',
      publishMode: 'publish_now',
      publishStartDate: '2026-12-15',
      deadline: '2027-01-31',
      isUrgent: true,
      isFeatured: false,
      requireCv: true,
      screeningQuestion: 'Bạn có thể bắt đầu nhận việc sau bao nhiêu ngày kể từ khi nhận Offer?',
      tagsText: 'HRMS, Enterprise, Teamwork',
      descriptionHtml: '',
      requirementsHtml: '',
      benefitsHtml: '',
      companyOverviewHtml: DEFAULT_COMPANY_INFO.companyOverviewHtml,
      workingHoursHtml: DEFAULT_COMPANY_INFO.workingHoursHtml,
      contactInfoHtml: DEFAULT_COMPANY_INFO.contactInfoHtml,
    };
    setIsEditing(false);
    setFormTab('internal');
    setMultiLangOpen(false);
    setCustomLocationInput('');
    setFormData(initial);
    setFormModalOpen(true);
    populateEditors(initial);
  };

  const openEditModal = (req) => {
    const cloned = JSON.parse(JSON.stringify(req));
    if (!Array.isArray(cloned.locations) || cloned.locations.length === 0) {
      cloned.locations = req.location ? [req.location] : ['TP.HCM'];
    }
    cloned.tagsText = (req.tags || []).join(', ');
    cloned.companyOverviewHtml = req.companyOverviewHtml || DEFAULT_COMPANY_INFO.companyOverviewHtml;
    cloned.workingHoursHtml = req.workingHoursHtml || DEFAULT_COMPANY_INFO.workingHoursHtml;
    cloned.contactInfoHtml = req.contactInfoHtml || DEFAULT_COMPANY_INFO.contactInfoHtml;
    cloned.publishMode = req.isPublished
      ? 'publish_now'
      : req.approvalStatus === 'pending'
      ? 'pending_approval'
      : 'draft';

    setIsEditing(true);
    setFormTab('internal');
    setCustomLocationInput('');
    setMultiLangOpen(Boolean(req.titleEn || req.titleKr));
    setFormData(cloned);
    setFormModalOpen(true);
    populateEditors(cloned);
  };

  const switchTab = (nextTab) => {
    const synced = readEditorsIntoData(formData);
    setFormData(synced);
    setFormTab(nextTab);
    if (nextTab === 'web_content') {
      populateEditors(synced);
    }
  };

  const isPresetSelected = (preset) =>
    (formData.locations || []).some((loc) => loc.toLowerCase() === preset.toLowerCase());

  const togglePresetLocation = (preset) => {
    setFormData((prev) => {
      const current = Array.isArray(prev.locations) ? [...prev.locations] : [];
      const idx = current.findIndex((loc) => loc.toLowerCase() === preset.toLowerCase());
      if (idx !== -1) current.splice(idx, 1);
      else current.push(preset);
      return { ...prev, locations: current };
    });
  };

  const addCustomLocation = () => {
    const val = (customLocationInput || '').trim();
    if (!val) return;
    const current = Array.isArray(formData.locations) ? formData.locations : [];
    if (current.some((loc) => loc.toLowerCase() === val.toLowerCase())) {
      showToast('Địa điểm này đã có trong danh sách đã chọn!');
      setCustomLocationInput('');
      return;
    }
    setFormData((prev) => ({ ...prev, locations: [...(prev.locations || []), val] }));
    setCustomLocationInput('');
  };

  const removeLocation = (idx) => {
    setFormData((prev) => ({
      ...prev,
      locations: (prev.locations || []).filter((_, i) => i !== idx),
    }));
  };

  const processImageFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Vui lòng chỉ chọn tệp hình ảnh (JPG, PNG, WEBP)!');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Dung lượng ảnh vượt quá 5MB. Vui lòng chọn ảnh nhẹ hơn!');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const kb = Math.round(file.size / 1024);
      const sizeStr = kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
      setFormData((prev) => ({
        ...prev,
        coverImage: e.target.result,
        coverImageName: file.name,
        coverImageSize: sizeStr,
      }));
      showToast('Đã tải ảnh bìa tin tuyển dụng lên thành công!');
    };
    reader.readAsDataURL(file);
  };

  const removeCoverImage = () => {
    setFormData((prev) => ({ ...prev, coverImage: '', coverImageName: '', coverImageSize: '' }));
    if (coverImageInputRef.current) coverImageInputRef.current.value = '';
    showToast('Đã xóa ảnh bìa tin tuyển dụng.');
  };

  const fillDefaultCompanyDetails = () => {
    setFormData((prev) => {
      const updated = {
        ...prev,
        companyOverviewHtml: DEFAULT_COMPANY_INFO.companyOverviewHtml,
        workingHoursHtml: DEFAULT_COMPANY_INFO.workingHoursHtml,
        contactInfoHtml: DEFAULT_COMPANY_INFO.contactInfoHtml,
      };
      populateEditors(updated);
      return updated;
    });
    showToast('Đã điền mẫu thông tin công ty, thời gian làm việc & liên hệ!');
  };

  const saveRequisition = (e) => {
    e.preventDefault();
    const synced = readEditorsIntoData(formData);
    setFormData(synced);

    if (!Array.isArray(synced.locations) || synced.locations.length === 0) {
      setFormTab('web_content');
      populateEditors(synced);
      showToast('Vui lòng chọn ít nhất 1 địa điểm làm việc trước khi lưu!');
      return;
    }

    if (!stripHtml(synced.descriptionHtml) || !stripHtml(synced.requirementsHtml)) {
      setFormTab('web_content');
      populateEditors(synced);
      showToast('Vui lòng nhập đầy đủ Mô tả công việc và Yêu cầu ứng viên!');
      return;
    }

    const tagsArr = (synced.tagsText || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    let approvalStatus = 'draft';
    let isPublished = false;
    if (synced.publishMode === 'publish_now') {
      approvalStatus = 'approved';
      isPublished = true;
    } else if (synced.publishMode === 'pending_approval' || synced.publishMode === 'pending_approval1') {
      approvalStatus = 'pending';
      isPublished = false;
    }

    const payload = {
      ...synced,
      locations: [...synced.locations],
      seoTitle: synced.seoTitle || synced.titleVi,
      tags: tagsArr.length ? tagsArr : ['THLOne Careers'],
      approvalStatus,
      isPublished,
    };

    if (isEditing) {
      setRequisitions((prev) => prev.map((r) => (r.id === payload.id ? payload : r)));
      showToast(`Đã lưu cập nhật đơn tuyển dụng ${payload.code}!`);
    } else {
      payload.id = Date.now();
      setRequisitions((prev) => [payload, ...prev]);
      showToast(
        isPublished
          ? `Đã tạo đơn ${payload.code} và xuất bản công khai lên Website THLOne Careers!`
          : `Đã tạo đơn tuyển dụng ${payload.code} thành công!`
      );
    }

    setFormModalOpen(false);
  };

  const togglePublishWeb = (req) => {
    if (!req.isPublished) {
      if (req.approvalStatus === 'draft') {
        showToast(
          `Đơn ${req.code} đang ở trạng thái Nháp. Vui lòng gửi duyệt E-Approval hoặc chỉnh sửa trạng thái trước khi đăng Web!`
        );
        return;
      }
      setRequisitions((prev) =>
        prev.map((r) =>
          r.id === req.id ? { ...r, approvalStatus: 'approved', isPublished: true } : r
        )
      );
      showToast(`Đã xuất bản tin ${req.code} lên cổng tuyển dụng THLOne Careers!`);
    } else {
      setRequisitions((prev) =>
        prev.map((r) => (r.id === req.id ? { ...r, isPublished: false } : r))
      );
      showToast(`Đã tạm ẩn tin ${req.code} khỏi trang tuyển dụng Website.`);
    }
  };

  const bulkPublishWeb = (publishState) => {
    let count = 0;
    setRequisitions((prev) =>
      prev.map((req) => {
        if (!selectedIds.includes(req.id)) return req;
        if (publishState) {
          if (req.approvalStatus !== 'draft') {
            count++;
            return { ...req, approvalStatus: 'approved', isPublished: true };
          }
          return req;
        }
        count++;
        return { ...req, isPublished: false };
      })
    );
    showToast(
      publishState
        ? `Đã đăng công khai ${count} đơn tuyển dụng lên Website Careers!`
        : `Đã gỡ ${count} đơn tuyển dụng khỏi Website.`
    );
    setSelectedIds([]);
  };

  const submitForApproval = (req) => {
    setRequisitions((prev) =>
      prev.map((r) => (r.id === req.id ? { ...r, approvalStatus: 'pending' } : r))
    );
    showToast(`Đã gửi trình duyệt E-Approval đơn ${req.code} tới ${req.approver}`);
  };

  const approveRequisition = (req) => {
    setRequisitions((prev) =>
      prev.map((r) =>
        r.id === req.id ? { ...r, approvalStatus: 'approved', isPublished: true } : r
      )
    );
    showToast(`Đã phê duyệt đơn ${req.code} và tự động đăng tin lên THLOne Careers!`);
  };

  const duplicateRequisition = (req) => {
    const nextNum = 21 + requisitions.length;
    const newCode = `REQ-2026-0${nextNum}`;
    const copy = {
      ...JSON.parse(JSON.stringify(req)),
      id: Date.now(),
      code: newCode,
      titleVi: `${req.titleVi} (Bản sao)`,
      hiredCount: 0,
      cvCount: 0,
      approvalStatus: 'draft',
      isPublished: false,
    };
    setRequisitions((prev) => [copy, ...prev]);
    showToast(`Đã nhân bản thành đơn nháp mới: ${newCode}`);
  };

  const previewDraftFromForm = () => {
    const synced = readEditorsIntoData(formData);
    setFormData(synced);
    const tagsArr = (synced.tagsText || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    setPreviewJob({
      ...synced,
      locations: synced.locations?.length ? [...synced.locations] : ['TP.HCM'],
      tags: tagsArr.length ? tagsArr : ['THLOne Careers'],
      isPublished: synced.publishMode === 'publish_now',
    });
  };

  const publishFromPreview = (job) => {
    const exists = requisitions.some((r) => r.id === job.id);
    if (exists) {
      const updated = { ...job, approvalStatus: 'approved', isPublished: true };
      setRequisitions((prev) => prev.map((r) => (r.id === job.id ? updated : r)));
      setPreviewJob(updated);
      showToast(`Đã xuất bản tin ${job.code} lên cổng THLOne Careers!`);
    } else {
      setFormData((prev) => ({ ...prev, publishMode: 'publish_now' }));
      setPreviewJob(null);
    }
  };

  const handleCopyPublicUrl = async (job) => {
    const url = `${window.location.origin}/careers?job=${encodeURIComponent(job.titleVi)}`;
    const ok = await copyToClipboard(url);
    showToast(ok ? `Đã sao chép đường dẫn tuyển dụng: ${url}` : 'Không thể sao chép liên kết.');
  };

  const exportToCSV = (onlySelected = false) => {
    const sourceList =
      onlySelected && selectedIds.length > 0
        ? requisitions.filter((r) => selectedIds.includes(r.id))
        : filteredRequisitions;

    const headers = [
      'Mã đơn',
      'Vị trí tuyển dụng',
      'Phòng ban',
      'Người yêu cầu',
      'Địa điểm làm việc',
      'Hình thức',
      'Mức lương hiển thị Web',
      'Đã tuyển',
      'Chỉ tiêu',
      'Số CV đã nộp',
      'Trạng thái phê duyệt',
      'Đăng Website',
      'Hạn nộp hồ sơ',
      'Thời gian làm việc',
      'Thông tin công ty',
      'Thông tin liên hệ',
    ];

    const rows = sourceList.map((r) => [
      r.code,
      r.titleVi,
      r.department,
      r.hiringManager,
      (r.locations || []).join(' | '),
      r.workType,
      formatWebSalary(r),
      r.hiredCount,
      r.headcount,
      r.cvCount,
      getApprovalLabel(r.approvalStatus),
      r.isPublished ? 'Đang đăng (Live)' : 'Đang ẩn',
      formatDateVN(r.deadline),
      stripHtml(r.workingHoursHtml),
      stripHtml(r.companyOverviewHtml),
      stripHtml(r.contactInfoHtml),
    ]);

    downloadCSV('Danh_Sach_Don_Tuyen_Dung_Web_iHRONE.csv', headers, rows);
    showToast(`Đã xuất file Excel/CSV (${sourceList.length} đơn tuyển dụng)!`);
  };

  const toggleSelectAll = (checked) => {
    setSelectedIds(checked ? filteredRequisitions.map((r) => r.id) : []);
  };

  const toggleRowSelection = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <AppShell
      activeMenu="requisitions"
      breadcrumbTitle="Đơn tuyển dụng"
      searchValue={filters.keyword}
      onSearchChange={(val) => setFilters((prev) => ({ ...prev, keyword: val }))}
      searchPlaceholder="Tìm nhanh mã đơn (REQ), tên vị trí, người yêu cầu..."
    >
      {/* 1. MODERN BANNER HEADER CARD */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-white via-[#F9FBFF] to-[#E6F0FF] border border-slate-200/80 shadow-card">
        <div className="pointer-events-none absolute -right-12 -top-12 w-64 h-64 rounded-full bg-blue-400/10 blur-2xl" />
        <div className="pointer-events-none absolute right-36 -bottom-16 w-48 h-48 rounded-full bg-sky-300/15 blur-xl" />

        <div className="relative z-10 flex items-center justify-between gap-4 px-5 py-4 sm:px-7 sm:py-5 min-h-[104px]">
          <div className="flex items-center gap-4 sm:gap-5 min-w-0 max-w-3xl">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#EBF2FF] border border-blue-100 text-[#1D4ED8] flex items-center justify-center shrink-0 shadow-2xs">
              <Users className="w-6 h-6 sm:w-7 sm:h-7" />
            </div>

            <div className="min-w-0">
              <h1 className="text-lg sm:text-[22px] font-extrabold text-slate-900 tracking-tight leading-snug truncate">
                {uiText.pageTitle}
              </h1>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-1">
                <span className="font-medium">{uiText.lastUpdatedLabel}</span>
              </div>
            </div>
          </div>

          <RequisitionsBannerIllustration />
        </div>
      </section>

      {/* 2. KPI SUMMARY CARDS (4 CARDS) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div
          onClick={() => setFilters((prev) => ({ ...prev, tab: 'published' }))}
          className="cursor-pointer bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-emerald-400 shadow-card transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Đơn đang đăng Website</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Globe className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">{metrics.publishedCount}</span>
              <span className="text-sm font-semibold text-slate-500 ml-1">tin đang Live</span>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Active
            </span>
          </div>
          <div className="mt-3">
            <div className="flex justify-between text-[11px] text-slate-500 mb-1">
              <span>Tiến độ lấp đầy chỉ tiêu</span>
              <span className="font-bold text-slate-700">{metrics.overallFillRate}%</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                style={{ width: `${metrics.overallFillRate}%` }}
              />
            </div>
          </div>
        </div>

        <div
          onClick={() => setFilters((prev) => ({ ...prev, tab: 'pending' }))}
          className="cursor-pointer bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-amber-400 shadow-card transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Chờ duyệt xuất bản</span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Clock4 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">{metrics.pendingApprovalCount}</span>
              <span className="text-sm font-semibold text-slate-500 ml-1">đơn</span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">
              Pending E-Approval
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-3">Đang trình duyệt</p>
        </div>

        <div
          onClick={() => setFilters((prev) => ({ ...prev, tab: 'draft' }))}
          className="cursor-pointer bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-slate-400 shadow-card transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Bản nháp &amp; Tạm ẩn</span>
            <div className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center group-hover:scale-105 transition-transform">
              <EyeOff className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">{metrics.draftOrHiddenCount}</span>
              <span className="text-sm font-semibold text-slate-500 ml-1">đơn</span>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
              Draft / Unlisted
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-3">Chưa công khai trên trang tuyển dụng</p>
        </div>

        <div
          onClick={() => setFilters((prev) => ({ ...prev, tab: 'all' }))}
          className="cursor-pointer bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-[#2563EB] shadow-card transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Tổng chỉ tiêu cần tuyển</span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#2563EB] flex items-center justify-center group-hover:scale-105 transition-transform">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-2xl sm:text-3xl font-extrabold text-slate-900">{metrics.totalTargetHeadcount}</span>
              <span className="text-sm font-semibold text-slate-500 ml-1">nhân sự</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold">
              Đã tuyển {metrics.totalHiredHeadcount}/{metrics.totalTargetHeadcount}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-3">
            Tổng số hồ sơ ứng tuyển nhận được: <strong className="text-slate-700">{metrics.totalApplicantsCount} CV</strong>
          </p>
        </div>
      </div>

      {/* 3. FILTER TOOLBAR & STATUS TABS */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-card space-y-4">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3.5 overflow-x-auto custom-scrollbar">
          <div className="flex items-center gap-1.5">
            {[
              { key: 'all', label: 'Tất cả', count: requisitions.length, activeCls: 'bg-slate-900 text-white shadow-xs', dot: null },
              { key: 'published', label: 'Đang đăng Website', count: metrics.publishedCount, activeCls: 'bg-emerald-600 text-white shadow-xs', dot: 'bg-emerald-500' },
              { key: 'pending', label: 'Chờ phê duyệt', count: metrics.pendingApprovalCount, activeCls: 'bg-amber-500 text-white shadow-xs', dot: 'bg-amber-500' },
              { key: 'draft', label: 'Bản nháp', count: metrics.draftCount, activeCls: 'bg-[#2563EB] text-white shadow-xs', dot: 'bg-slate-400' },
              { key: 'closed', label: 'Tạm dừng / Hết hạn', count: metrics.closedCount, activeCls: 'bg-rose-600 text-white shadow-xs', dot: 'bg-rose-500' },
            ].map((tab) => {
              const isActive = filters.tab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, tab: tab.key }))}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                    isActive ? tab.activeCls : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {tab.dot && <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-white' : tab.dot}`} />}
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[11px] ${
                      isActive ? 'bg-white/20 text-white' : 'bg-white text-slate-700'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold whitespace-nowrap shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">{uiText.createBtn}</span>
              <span className="sm:hidden">Tạo đơn</span>
            </button>
            <button
              type="button"
              onClick={() => exportToCSV(false)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-bold whitespace-nowrap transition-colors"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>Xuất Excel/CSV</span>
            </button>
          </div>
        </div>

        {/* Detailed Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={filters.keyword}
              onChange={(e) => setFilters((prev) => ({ ...prev, keyword: e.target.value }))}
              placeholder="Tìm theo Mã đơn (REQ-2026-014) hoặc Tên vị trí..."
              className="w-full pl-10 pr-8 py-2.5 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:border-[#2563EB] outline-none transition-all"
            />
            {filters.keyword && (
              <button
                type="button"
                onClick={() => setFilters((prev) => ({ ...prev, keyword: '' }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <XCircle className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="lg:col-span-3 relative">
            <select
              value={filters.department}
              onChange={(e) => setFilters((prev) => ({ ...prev, department: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:bg-white focus:border-[#2563EB] outline-none appearance-none cursor-pointer"
            >
              <option value="all">Tất cả Phòng ban</option>
              <option value="Công nghệ thông tin">Công nghệ thông tin</option>
              <option value="Sản xuất & Kỹ thuật">Sản xuất &amp; Kỹ thuật</option>
              <option value="Kinh doanh">Kinh doanh</option>
              <option value="Nhân sự">Nhân sự</option>
              <option value="Tài chính Kế toán">Tài chính Kế toán</option>
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="lg:col-span-3 relative">
            <select
              value={filters.location}
              onChange={(e) => setFilters((prev) => ({ ...prev, location: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:bg-white focus:border-[#2563EB] outline-none appearance-none cursor-pointer"
            >
              <option value="all">Tất cả Địa điểm</option>
              <option value="TP.HCM">TP.HCM</option>
              <option value="Hà Nội">Hà Nội</option>
              <option value="Nhà máy Đồng Nai">Nhà máy Đồng Nai</option>
              <option value="Đà Nẵng">Đà Nẵng</option>
              <option value="Remote">Remote</option>
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          <div className="lg:col-span-2 relative">
            <select
              value={filters.workType}
              onChange={(e) => setFilters((prev) => ({ ...prev, workType: e.target.value }))}
              className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-700 focus:bg-white focus:border-[#2563EB] outline-none appearance-none cursor-pointer"
            >
              <option value="all">Tất cả Hình thức</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Thực tập sinh">Thực tập sinh</option>
            </select>
            <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        {/* Bulk Action Bar */}
        {selectedIds.length > 0 && (
          <div className="p-3 rounded-xl bg-blue-50/90 border border-blue-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <span className="w-6 h-6 rounded-lg bg-[#2563EB] text-white font-bold flex items-center justify-center text-xs">
                {selectedIds.length}
              </span>
              <span className="font-bold text-blue-950">đơn tuyển dụng đang được chọn</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => bulkPublishWeb(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-2xs transition-colors"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Đăng lên Website</span>
              </button>
              <button
                type="button"
                onClick={() => bulkPublishWeb(false)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-800 text-white text-xs font-bold shadow-2xs transition-colors"
              >
                <EyeOff className="w-3.5 h-3.5" />
                <span>Gỡ khỏi Website</span>
              </button>
              <button
                type="button"
                onClick={() => exportToCSV(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-blue-50 text-slate-700 border border-slate-300 text-xs font-bold transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-emerald-600" />
                <span>Xuất file Excel/CSV</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800"
                title="Bỏ chọn"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4. MAIN JOB REQUISITIONS TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card overflow-hidden">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/95 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3.5 pl-4 pr-2 w-10">
                  <input
                    type="checkbox"
                    checked={filteredRequisitions.length > 0 && selectedIds.length === filteredRequisitions.length}
                    onChange={(e) => toggleSelectAll(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB] cursor-pointer"
                  />
                </th>
                <th className="py-3.5 px-3">Mã đơn &amp; Vị trí tuyển dụng</th>
                <th className="py-3.5 px-3">Phòng ban &amp; Người yêu cầu</th>
                <th className="py-3.5 px-3">Địa điểm &amp; Lương hiển thị Web</th>
                <th className="py-3.5 px-3">Chỉ tiêu &amp; Hồ sơ CV</th>
                <th className="py-3.5 px-3">Trạng thái Phê duyệt</th>
                <th className="py-3.5 px-3">Xuất bản Website</th>
                <th className="py-3.5 pl-3 pr-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredRequisitions.map((req) => {
                const isSelected = selectedIds.includes(req.id);
                const fillPct = req.headcount
                  ? Math.min(100, Math.round((req.hiredCount / req.headcount) * 100))
                  : 0;
                const badgeCls =
                  req.approvalStatus === 'approved'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : req.approvalStatus === 'pending'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : req.approvalStatus === 'expired'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-slate-100 text-slate-600 border-slate-200';
                const ApprovalIcon =
                  req.approvalStatus === 'approved'
                    ? CheckCircle2
                    : req.approvalStatus === 'pending'
                    ? Clock
                    : req.approvalStatus === 'expired'
                    ? Ban
                    : FileEdit;

                return (
                  <tr key={req.id} className={`${isSelected ? 'bg-blue-50/40' : 'hover:bg-slate-50/90'} transition-colors group`}>
                    <td className="py-4 pl-4 pr-2 align-top">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleRowSelection(req.id)}
                        className="w-4 h-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB] cursor-pointer"
                      />
                    </td>

                    <td className="py-4 px-3 max-w-xs">
                      <div className="flex items-start gap-2.5">
                        {req.coverImage && (
                          <img
                            src={req.coverImage}
                            alt="Cover"
                            className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0 mt-0.5"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            <span className="font-mono text-xs font-bold text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                              {req.code}
                            </span>
                            {req.isUrgent && (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200/80 text-[10px] font-extrabold">
                                <Flame className="w-3 h-3" /> GẤP
                              </span>
                            )}
                            {req.isFeatured && (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/80 text-[10px] font-extrabold">
                                <Sparkles className="w-3 h-3" /> HOT
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => setPreviewJob(req)}
                            className="text-left font-bold text-slate-900 group-hover:text-[#2563EB] transition-colors text-xs sm:text-sm leading-snug block"
                          >
                            {getLocalizedTitle(req)}
                          </button>
                          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-2">
                            <span className="font-medium text-slate-600">{req.level}</span>
                            <span>•</span>
                            <span>{req.workType}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-3">
                      <div className="font-semibold text-slate-800 text-xs sm:text-sm">{req.department}</div>
                      <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                        <span>{req.hiringManager}</span>
                      </div>
                    </td>

                    <td className="py-4 px-3 max-w-[230px]">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-700">
                        <div className="inline-flex items-center gap-1 min-w-0 max-w-full">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate" title={(req.locations || []).join(', ')}>
                            {req.locations?.length ? req.locations[0] : 'TP.HCM'}
                          </span>
                        </div>
                        {req.locations && req.locations.length > 1 && (
                          <div className="relative group/loc inline-block">
                            <span className="px-1.5 py-0.5 rounded-md bg-blue-50 text-[#2563EB] border border-blue-200/80 text-[10px] font-extrabold cursor-help whitespace-nowrap">
                              +{req.locations.length - 1} địa điểm
                            </span>
                            <div className="hidden group-hover/loc:block absolute left-0 bottom-full mb-1.5 w-60 p-2.5 rounded-xl bg-slate-900 text-white text-[11px] shadow-xl z-20 pointer-events-none">
                              <div className="font-bold text-blue-300 mb-1">
                                Tất cả địa điểm làm việc ({req.locations.length}):
                              </div>
                              <ul className="space-y-1">
                                {req.locations.map((locItem, lIdx) => (
                                  <li key={lIdx} className="flex items-start gap-1.5">
                                    <span className="text-emerald-400">•</span>
                                    <span>{locItem}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="text-xs font-bold text-emerald-600 mt-1 flex items-center gap-1">
                        <Banknote className="w-3.5 h-3.5 shrink-0" />
                        <span>{formatWebSalary(req)}</span>
                      </div>
                    </td>

                    <td className="py-4 px-3 min-w-[155px]">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-500">
                          Tuyển: <strong className="text-slate-900">{req.hiredCount}/{req.headcount}</strong>
                        </span>
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[11px]">
                          <FileText className="w-3 h-3 text-[#2563EB]" />
                          <span>{req.cvCount} CV</span>
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            req.hiredCount >= req.headcount ? 'bg-emerald-500' : 'bg-[#2563EB]'
                          }`}
                          style={{ width: `${fillPct}%` }}
                        />
                      </div>
                    </td>

                    <td className="py-4 px-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-bold whitespace-nowrap ${badgeCls}`}
                      >
                        <ApprovalIcon className="w-3.5 h-3.5" />
                        <span>{getApprovalLabel(req.approvalStatus)}</span>
                      </span>
                      <div className="text-[11px] text-slate-400 mt-1">Duyệt: {req.approver}</div>
                    </td>

                    <td className="py-4 px-3">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={req.isPublished}
                          onClick={() => togglePublishWeb(req)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                            req.isPublished ? 'bg-emerald-500' : 'bg-slate-300'
                          }`}
                          title={
                            req.isPublished
                              ? 'Đang hiển thị trên Website (Nhấn để ẩn)'
                              : 'Đang ẩn (Nhấn để xuất bản lên Website)'
                          }
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ease-in-out ${
                              req.isPublished ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                        <div>
                          {req.isPublished ? (
                            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                              Live
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-400">
                              Đang ẩn
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-slate-400" />
                        <span>
                          Hạn: <strong className="font-medium text-slate-700">{formatDateVN(req.deadline)}</strong>
                        </span>
                      </div>
                    </td>

                    <td className="py-4 pl-3 pr-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setPreviewJob(req)}
                          className="p-2 rounded-xl text-slate-600 hover:text-[#2563EB] hover:bg-blue-50 transition-colors"
                          title="Xem trước giao diện trên Website Careers"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(req)}
                          className="p-2 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                          title="Chỉnh sửa đơn & Nội dung JD"
                        >
                          <SquarePen className="w-4 h-4" />
                        </button>
                        {req.approvalStatus === 'draft' && (
                          <button
                            type="button"
                            onClick={() => submitForApproval(req)}
                            className="p-2 rounded-xl text-amber-600 hover:bg-amber-50 transition-colors"
                            title="Gửi duyệt E-Approval"
                          >
                            <Send className="w-4 h-4" />
                          </button>
                        )}
                        {req.approvalStatus === 'pending' && (
                          <button
                            type="button"
                            onClick={() => approveRequisition(req)}
                            className="p-2 rounded-xl text-emerald-600 hover:bg-emerald-50 transition-colors"
                            title="Phê duyệt nhanh đơn này"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => duplicateRequisition(req)}
                          className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                          title="Nhân bản đơn tuyển dụng"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredRequisitions.length === 0 && (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <SearchX className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Không tìm thấy đơn tuyển dụng phù hợp</h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">Thử thay đổi điều kiện lọc hoặc tạo đơn tuyển dụng mới.</p>
            <button
              type="button"
              onClick={() => {
                setFilters({ tab: 'all', keyword: '', department: 'all', location: 'all', workType: 'all' });
                setSelectedIds([]);
              }}
              className="px-4 py-2 rounded-xl bg-[#2563EB] text-white text-xs font-bold"
            >
              Đặt lại bộ lọc
            </button>
          </div>
        )}

        {filteredRequisitions.length > 0 && (
          <div className="px-4 py-3 bg-slate-50 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
            <div>
              Hiển thị <strong className="text-slate-800">{filteredRequisitions.length}</strong> trên tổng số{' '}
              <strong className="text-slate-800">{requisitions.length}</strong> đơn yêu cầu tuyển dụng
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700">
              Trang 1 / 1
            </span>
          </div>
        )}
      </div>

      {/* 5. MODAL: CREATE / EDIT JOB REQUISITION & WEB PUBLISHING */}
      {formModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
          <div
            onClick={() => setFormModalOpen(false)}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
          />
          <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
            <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-6 z-10">
              {/* Modal Header */}
              <div className="px-6 py-4 sm:px-8 bg-[#0F172A] text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shadow-md">
                    <FilePlus2 className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
                      {isEditing
                        ? 'Chỉnh sửa Đơn Tuyển Dụng & Cấu hình Đăng Web'
                        : 'Tạo Đơn Tuyển Dụng Mới & Đăng Tin Website'}
                    </h2>
                    <span className="px-2 py-0.5 rounded bg-white/15 text-blue-200 font-mono text-xs font-bold">
                      {formData.code}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setFormModalOpen(false)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 3-Tab Navigation Header */}
              <div className="px-6 sm:px-8 bg-slate-50 border-b border-slate-200 flex items-center gap-4 sm:gap-8 overflow-x-auto">
                {[
                  { key: 'internal', num: 1, label: 'Thông tin yêu cầu nội bộ' },
                  { key: 'web_content', num: 2, label: 'Nội dung đăng Website' },
                  { key: 'publishing', num: 3, label: 'Thiết lập Xuất bản & Hạn nộp' },
                ].map((t) => {
                  const active = formTab === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => switchTab(t.key)}
                      className={`py-3.5 border-b-2 text-xs sm:text-sm font-bold whitespace-nowrap flex items-center gap-2 transition-colors ${
                        active
                          ? 'border-[#2563EB] text-[#2563EB]'
                          : 'border-transparent text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center font-extrabold ${
                          active ? 'bg-[#2563EB] text-white' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {t.num}
                      </span>
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              <form onSubmit={saveRequisition}>
                <div className="p-6 sm:p-8 max-h-[68vh] overflow-y-auto custom-scrollbar space-y-5 text-sm">
                  {/* TAB 1: THÔNG TIN YÊU CẦU NỘI BỘ */}
                  <div className={formTab === 'internal' ? 'space-y-5' : 'hidden'}>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                      <div className="sm:col-span-4">
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">Mã đơn tuyển dụng</label>
                        <input
                          type="text"
                          value={formData.code || ''}
                          readOnly
                          className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs sm:text-sm font-mono font-bold text-[#2563EB] outline-none"
                        />
                      </div>

                      <div className="sm:col-span-8">
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Tên vị trí tuyển dụng (VI) <span className="text-rose-500">*</span>
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            value={formData.titleVi || ''}
                            onChange={(e) => {
                              const val = e.target.value;
                              setFormData((prev) => ({
                                ...prev,
                                titleVi: val,
                                seoTitle: !isEditing ? val : prev.seoTitle,
                              }));
                            }}
                            required
                            placeholder="VD: Senior Full-stack Developer (.NET / React)"
                            className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 font-semibold focus:bg-white focus:border-[#2563EB] outline-none transition-all"
                          />
                          <button
                            type="button"
                            onClick={() => setMultiLangOpen((v) => !v)}
                            className={`px-3 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1 transition-colors shrink-0 ${
                              multiLangOpen
                                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                : 'bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-[#2563EB] border-slate-200'
                            }`}
                            title="Nhập tên vị trí đa ngôn ngữ (EN / KR)"
                          >
                            <Plus className="w-4 h-4" />
                            <span>EN/KR</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {multiLangOpen && (
                      <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-blue-900 mb-1">
                            Tên vị trí tiếng Anh (English - EN)
                          </label>
                          <input
                            type="text"
                            value={formData.titleEn || ''}
                            onChange={(e) => setFormData((prev) => ({ ...prev, titleEn: e.target.value }))}
                            placeholder="VD: Senior Full-stack Developer"
                            className="w-full px-3.5 py-2 bg-white border border-blue-200 rounded-xl text-xs sm:text-sm outline-none focus:border-[#2563EB]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-blue-900 mb-1">
                            Tên vị trí tiếng Hàn (한국어 - KR)
                          </label>
                          <input
                            type="text"
                            value={formData.titleKr || ''}
                            onChange={(e) => setFormData((prev) => ({ ...prev, titleKr: e.target.value }))}
                            placeholder="VD: 시니어 풀스택 개발자"
                            className="w-full px-3.5 py-2 bg-white border border-blue-200 rounded-xl text-xs sm:text-sm outline-none focus:border-[#2563EB]"
                          />
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Phòng ban yêu cầu <span className="text-rose-500">*</span>
                        </label>
                        <select
                          value={formData.department || 'Công nghệ thông tin'}
                          onChange={(e) => setFormData((prev) => ({ ...prev, department: e.target.value }))}
                          required
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:bg-white focus:border-[#2563EB] outline-none"
                        >
                          <option value="Công nghệ thông tin">Công nghệ thông tin</option>
                          <option value="Sản xuất & Kỹ thuật">Sản xuất &amp; Kỹ thuật</option>
                          <option value="Kinh doanh">Kinh doanh</option>
                          <option value="Nhân sự">Nhân sự</option>
                          <option value="Tài chính Kế toán">Tài chính Kế toán</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">Cấp bậc</label>
                        <select
                          value={formData.level || 'Middle'}
                          onChange={(e) => setFormData((prev) => ({ ...prev, level: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:bg-white focus:border-[#2563EB] outline-none"
                        >
                          <option value="Intern">Intern (Thực tập sinh)</option>
                          <option value="Junior">Junior</option>
                          <option value="Middle">Middle</option>
                          <option value="Senior">Senior</option>
                          <option value="Leader">Leader / Supervisor</option>
                          <option value="Manager">Manager / Trưởng phòng</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">Loại hình làm việc</label>
                        <select
                          value={formData.workType || 'Full-time'}
                          onChange={(e) => setFormData((prev) => ({ ...prev, workType: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:bg-white focus:border-[#2563EB] outline-none"
                        >
                          <option value="Full-time">Full-time</option>
                          <option value="Part-time">Part-time</option>
                          <option value="Thực tập sinh">Thực tập sinh</option>
                          <option value="Thời vụ">Thời vụ / Hợp đồng dự án</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Số lượng cần tuyển <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="number"
                          min="1"
                          max="200"
                          value={formData.headcount ?? 1}
                          onChange={(e) => setFormData((prev) => ({ ...prev, headcount: Number(e.target.value) || 1 }))}
                          required
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-900 focus:bg-white focus:border-[#2563EB] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">Ngày dự kiến nhận việc</label>
                        <input
                          type="date"
                          value={formData.targetOnboardDate || ''}
                          onChange={(e) => setFormData((prev) => ({ ...prev, targetOnboardDate: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:bg-white focus:border-[#2563EB] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">Lý do tuyển dụng</label>
                        <select
                          value={formData.reason || 'Tuyển mới theo kế hoạch định biên'}
                          onChange={(e) => setFormData((prev) => ({ ...prev, reason: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:bg-white focus:border-[#2563EB] outline-none"
                        >
                          <option value="Tuyển mới theo kế hoạch định biên">Tuyển mới theo kế hoạch</option>
                          <option value="Tuyển thay thế nhân sự nghỉ việc">Tuyển thay thế</option>
                          <option value="Mở rộng dây chuyền / dự án mới">Mở rộng dự án / nhà máy</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">Người yêu cầu (Hiring Manager)</label>
                        <input
                          type="text"
                          value={formData.hiringManager || ''}
                          onChange={(e) => setFormData((prev) => ({ ...prev, hiringManager: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 outline-none focus:bg-white focus:border-[#2563EB]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">Phụ trách tuyển dụng (Recruiter)</label>
                        <select
                          value={formData.recruiter || 'Huỳnh Ngọc Yến'}
                          onChange={(e) => setFormData((prev) => ({ ...prev, recruiter: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 outline-none focus:bg-white focus:border-[#2563EB]"
                        >
                          <option value="Huỳnh Ngọc Yến">Huỳnh Ngọc Yến (TA Lead)</option>
                          <option value="Trần Thị Nhi">Trần Thị Nhi (HR Specialist)</option>
                          <option value="Lê Minh Quân">Lê Minh Quân (IT Recruiter)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">Người duyệt E-Approval</label>
                        <select
                          value={formData.approver || 'Choi Jong Sou (Giám đốc)'}
                          onChange={(e) => setFormData((prev) => ({ ...prev, approver: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 outline-none focus:bg-white focus:border-[#2563EB]"
                        >
                          <option value="Choi Jong Sou (Giám đốc)">Choi Jong Sou (Giám đốc)</option>
                          <option value="Nguyễn Văn Hùng (GĐ Nhân sự)">Nguyễn Văn Hùng (GĐ Nhân sự)</option>
                          <option value="Phạm Hoàng Nam (GĐ Khối)">Phạm Hoàng Nam (GĐ Khối)</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* TAB 2: NỘI DUNG ĐĂNG WEBSITE */}
                  <div className={formTab === 'web_content' ? 'space-y-6' : 'hidden'}>
                    {/* 1. COVER IMAGE UPLOAD */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 border border-slate-200/90 space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-xs sm:text-sm font-extrabold text-slate-900 flex items-center gap-2">
                          <ImageIcon className="w-4 h-4 text-[#2563EB]" />
                          <span>Hình ảnh bìa &amp; Thumbnail tin tuyển dụng</span>
                        </label>
                        <span className="text-[11px] text-slate-500">JPG, PNG, WEBP • Tối đa 5MB</span>
                      </div>

                      <input
                        ref={coverImageInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => processImageFile(e.target.files?.[0])}
                        className="hidden"
                      />

                      {!formData.coverImage ? (
                        <div
                          onClick={() => coverImageInputRef.current?.click()}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsImageDragging(true);
                          }}
                          onDragLeave={(e) => {
                            e.preventDefault();
                            setIsImageDragging(false);
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            setIsImageDragging(false);
                            processImageFile(e.dataTransfer.files?.[0]);
                          }}
                          className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
                            isImageDragging
                              ? 'border-[#2563EB] bg-blue-50/80'
                              : 'border-slate-300 bg-white hover:border-[#2563EB] hover:bg-blue-50/30'
                          }`}
                        >
                          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center mx-auto mb-2.5">
                            <UploadCloud className="w-5 h-5" />
                          </div>
                          <div className="text-xs sm:text-sm font-bold text-slate-800">
                            Nhấn để tải ảnh lên hoặc kéo thả tệp hình ảnh vào đây
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">
                            Ảnh sẽ hiển thị trực tiếp tại đây để bạn kiểm tra sau khi tải lên
                          </p>
                        </div>
                      ) : (
                        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <img
                              src={formData.coverImage}
                              alt="Ảnh đã tải lên"
                              className="w-24 h-16 sm:w-28 sm:h-20 rounded-xl object-cover border border-slate-200 shrink-0 shadow-2xs"
                            />
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                                {formData.coverImageName || 'banner_tuyen_dung.png'}
                              </div>
                              <div className="text-[11px] text-emerald-600 font-semibold mt-0.5 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Đã tải ảnh lên thành công</span>
                                {formData.coverImageSize && (
                                  <span className="text-slate-400 font-normal">({formData.coverImageSize})</span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                            <button
                              type="button"
                              onClick={() => coverImageInputRef.current?.click()}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#2563EB] text-xs font-bold transition-colors"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              <span>Tải lại ảnh khác</span>
                            </button>
                            <button
                              type="button"
                              onClick={removeCoverImage}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Xóa ảnh</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 2. SEO TITLE */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Tiêu đề hiển thị trên Website (SEO Title)
                      </label>
                      <input
                        type="text"
                        value={formData.seoTitle || ''}
                        onChange={(e) => setFormData((prev) => ({ ...prev, seoTitle: e.target.value }))}
                        placeholder="Tiêu đề hấp dẫn hiển thị công khai trên trang tuyển dụng..."
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:bg-white focus:border-[#2563EB] outline-none"
                      />
                    </div>

                    {/* 3. MULTI-LOCATION PICKER */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 border border-slate-200/90 space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-xs sm:text-sm font-extrabold text-slate-900 flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-[#2563EB]" />
                          <span>
                            Địa điểm làm việc (Có thể chọn nhiều địa điểm) <span className="text-rose-500">*</span>
                          </span>
                        </label>
                        <div className="flex items-center gap-2.5">
                          <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-[#2563EB] text-xs font-extrabold">
                            Đã chọn {(formData.locations || []).length} địa điểm
                          </span>
                          {(formData.locations || []).length > 0 && (
                            <button
                              type="button"
                              onClick={() => setFormData((prev) => ({ ...prev, locations: [] }))}
                              className="text-xs font-bold text-rose-600 hover:text-rose-700 underline"
                            >
                              Xóa tất cả
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="text-[11px] font-semibold text-slate-500">
                          Chọn nhanh từ danh sách chi nhánh / văn phòng có sẵn:
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {PRESET_LOCATIONS.map((preset) => {
                            const active = isPresetSelected(preset);
                            return (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => togglePresetLocation(preset)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                                  active
                                    ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-2xs'
                                    : 'bg-white hover:bg-blue-50 text-slate-700 border-slate-200 hover:border-blue-300'
                                }`}
                              >
                                {active ? <CheckSquare className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />}
                                <span>{preset}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-1.5 pt-1">
                        <div className="text-[11px] font-semibold text-slate-500">
                          Hoặc nhập thêm địa điểm mới / địa chỉ chi tiết (tòa nhà, KCN, chi nhánh):
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="relative flex-1">
                            <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              type="text"
                              value={customLocationInput}
                              onChange={(e) => setCustomLocationInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  addCustomLocation();
                                }
                              }}
                              placeholder="VD: TP.HCM - Tầng 12, Viettel Complex, Q.10 hoặc Nhà máy Bình Dương - KCN VSIP II..."
                              className="w-full pl-10 pr-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:border-[#2563EB] outline-none"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={addCustomLocation}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold whitespace-nowrap transition-colors shrink-0"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Thêm địa điểm</span>
                          </button>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-200/80">
                        {(formData.locations || []).length === 0 ? (
                          <div className="text-xs text-rose-600 font-semibold flex items-center gap-1.5 py-1">
                            <AlertCircle className="w-4 h-4" />
                            <span>Chưa chọn địa điểm nào. Vui lòng chọn ít nhất 1 địa điểm làm việc bên trên.</span>
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {formData.locations.map((loc, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1.5 rounded-xl bg-indigo-50 text-indigo-900 border border-indigo-200 text-xs font-bold shadow-2xs"
                              >
                                <MapPin className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                                <span>{loc}</span>
                                <button
                                  type="button"
                                  onClick={() => removeLocation(idx)}
                                  className="ml-0.5 p-0.5 rounded-lg text-indigo-500 hover:text-rose-600 hover:bg-rose-100 transition-colors"
                                  title="Gỡ địa điểm này"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* 4. WEB SALARY DISPLAY OPTION */}
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="text-xs font-bold text-slate-800">Hiển thị mức lương trên Website</label>
                        <div className="flex items-center gap-4 text-xs font-semibold">
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="radio"
                              checked={formData.salaryDisplayMode === 'range'}
                              onChange={() => setFormData((prev) => ({ ...prev, salaryDisplayMode: 'range' }))}
                              className="text-[#2563EB]"
                            />
                            <span>Hiển thị khoảng lương</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer">
                            <input
                              type="radio"
                              checked={formData.salaryDisplayMode === 'negotiable'}
                              onChange={() => setFormData((prev) => ({ ...prev, salaryDisplayMode: 'negotiable' }))}
                              className="text-[#2563EB]"
                            />
                            <span>Cạnh tranh / Thỏa thuận</span>
                          </label>
                        </div>
                      </div>

                      {formData.salaryDisplayMode === 'range' && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Mức lương từ</label>
                            <input
                              type="text"
                              value={formData.salaryFrom || ''}
                              onChange={(e) => setFormData((prev) => ({ ...prev, salaryFrom: e.target.value }))}
                              placeholder="VD: 25"
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 outline-none focus:border-[#2563EB]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Đến mức</label>
                            <input
                              type="text"
                              value={formData.salaryTo || ''}
                              onChange={(e) => setFormData((prev) => ({ ...prev, salaryTo: e.target.value }))}
                              placeholder="VD: 35"
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 outline-none focus:border-[#2563EB]"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-slate-500 mb-1">Đơn vị tiền tệ</label>
                            <select
                              value={formData.salaryCurrency || 'Triệu VNĐ'}
                              onChange={(e) => setFormData((prev) => ({ ...prev, salaryCurrency: e.target.value }))}
                              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:border-[#2563EB]"
                            >
                              <option value="Triệu VNĐ">Triệu VNĐ / tháng</option>
                              <option value="USD">USD / tháng</option>
                            </select>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 5. 3 WORD-STYLE RESIZABLE RICH TEXT EDITORS */}
                    <div className="space-y-4">
                      <RichTextEditor
                        label="Mô tả công việc"
                        required
                        placeholder="Nhập mô tả chi tiết nhiệm vụ công việc..."
                        editorRef={edDescRef}
                        onSync={(html) => setFormData((prev) => ({ ...prev, descriptionHtml: html }))}
                      />
                      <RichTextEditor
                        label="Yêu cầu ứng viên"
                        required
                        placeholder="Nhập yêu cầu trình độ, kinh nghiệm, kỹ năng chuyên môn..."
                        editorRef={edReqRef}
                        onSync={(html) => setFormData((prev) => ({ ...prev, requirementsHtml: html }))}
                      />
                      <RichTextEditor
                        label="Quyền lợi & Phúc lợi"
                        placeholder="Nhập chế độ lương thưởng, bảo hiểm, phúc lợi..."
                        editorRef={edBenRef}
                        onSync={(html) => setFormData((prev) => ({ ...prev, benefitsHtml: html }))}
                      />
                    </div>

                    {/* 6. THÔNG TIN DOANH NGHIỆP, THỜI GIAN & LIÊN HỆ */}
                    <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/90 border border-slate-200/90 space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80">
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-lg bg-blue-100 text-[#2563EB] flex items-center justify-center">
                            <Building2 className="w-4 h-4" />
                          </span>
                          <div>
                            <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">
                              Thông tin Doanh nghiệp, Thời gian &amp; Liên hệ (Hiển thị trên Website)
                            </h4>
                            <p className="text-[11px] text-slate-500">
                              Hỗ trợ định dạng văn bản kiểu Word và kéo dài khung nhập linh hoạt
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={fillDefaultCompanyDetails}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold shadow-2xs transition-colors"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Điền mẫu chuẩn THLOne</span>
                        </button>
                      </div>

                      <RichTextEditor
                        label="Thông tin cơ bản về công ty"
                        icon={Building}
                        iconClass="text-[#2563EB]"
                        hint="Kéo góc dưới bên phải để mở rộng"
                        placeholder="Giới thiệu tổng quan về công ty, lĩnh vực hoạt động chính, quy mô nhân sự, môi trường làm việc..."
                        editorRef={edCompRef}
                        onSync={(html) => setFormData((prev) => ({ ...prev, companyOverviewHtml: html }))}
                      />
                      <RichTextEditor
                        label="Thông tin về thời gian làm việc"
                        icon={Clock}
                        iconClass="text-emerald-600"
                        hint="Kéo góc dưới bên phải để mở rộng"
                        placeholder="VD: Từ Thứ 2 đến Thứ 6 (08:30 – 17:30, nghỉ trưa 12:00 – 13:30); hỗ trợ Hybrid linh hoạt..."
                        editorRef={edHoursRef}
                        onSync={(html) => setFormData((prev) => ({ ...prev, workingHoursHtml: html }))}
                      />
                      <RichTextEditor
                        label="Thông tin liên hệ với công ty"
                        icon={PhoneCall}
                        iconClass="text-amber-600"
                        hint="Kéo góc dưới bên phải để mở rộng"
                        placeholder="Người liên hệ (HR), Email nhận hồ sơ, Số điện thoại/Zalo hỗ trợ, Địa chỉ văn phòng/nhà máy..."
                        editorRef={edContactRef}
                        onSync={(html) => setFormData((prev) => ({ ...prev, contactInfoHtml: html }))}
                      />
                    </div>

                    {/* 7. SKILL TAGS */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Từ khóa kỹ năng hiển thị (Tags - phân cách bằng dấu phẩy)
                      </label>
                      <input
                        type="text"
                        value={formData.tagsText || ''}
                        onChange={(e) => setFormData((prev) => ({ ...prev, tagsText: e.target.value }))}
                        placeholder="VD: ReactJS, .NET Core, SQL Server, RESTful API"
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 focus:bg-white focus:border-[#2563EB] outline-none"
                      />
                    </div>
                  </div>

                  {/* TAB 3: THIẾT LẬP XUẤT BẢN & HẠN NỘP */}
                  <div className={formTab === 'publishing' ? 'space-y-5' : 'hidden'}>
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                      <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                        Trạng thái xuất bản trên Cổng THLOne Careers
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <label
                          className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-2.5 ${
                            formData.publishMode === 'publish_now'
                              ? 'border-emerald-500 bg-emerald-50/70 text-emerald-950'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          <input
                            type="radio"
                            checked={formData.publishMode === 'publish_now'}
                            onChange={() => setFormData((prev) => ({ ...prev, publishMode: 'publish_now' }))}
                            className="mt-0.5 text-emerald-600"
                          />
                          <div>
                            <div className="text-xs font-extrabold">Đăng công khai (Live)</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">Đăng trực tiếp mà không cần phê duyệt</div>
                          </div>
                        </label>

                        <label
                          className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-2.5 ${
                            formData.publishMode === 'pending_approval1'
                              ? 'border-amber-500 bg-amber-50/70 text-amber-950'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          <input
                            type="radio"
                            checked={formData.publishMode === 'pending_approval1'}
                            onChange={() => setFormData((prev) => ({ ...prev, publishMode: 'pending_approval1' }))}
                            className="mt-0.5 text-amber-600"
                          />
                          <div>
                            <div className="text-xs font-extrabold">Trình duyệt E-Approval</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">Tự động đăng ngay sau khi duyệt</div>
                          </div>
                        </label>

                        <label
                          className={`p-3.5 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-2.5 ${
                            formData.publishMode === 'pending_approval'
                              ? 'border-amber-500 bg-amber-50/70 text-amber-950'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          <input
                            type="radio"
                            checked={formData.publishMode === 'pending_approval'}
                            onChange={() => setFormData((prev) => ({ ...prev, publishMode: 'pending_approval' }))}
                            className="mt-0.5 text-amber-600"
                          />
                          <div>
                            <div className="text-xs font-extrabold">Trình duyệt E-Approval</div>
                            <div className="text-[11px] text-slate-500 mt-0.5">Không tự động đăng sau khi duyệt</div>
                          </div>
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">Ngày bắt đầu đăng tin</label>
                        <input
                          type="date"
                          value={formData.publishStartDate || ''}
                          onChange={(e) => setFormData((prev) => ({ ...prev, publishStartDate: e.target.value }))}
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 outline-none focus:bg-white focus:border-[#2563EB]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1.5">
                          Ngày hết hạn nhận hồ sơ <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="date"
                          value={formData.deadline || ''}
                          onChange={(e) => setFormData((prev) => ({ ...prev, deadline: e.target.value }))}
                          required
                          className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-800 outline-none focus:bg-white focus:border-[#2563EB]"
                        />
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <label className="block text-xs font-bold text-slate-700">
                        Gắn nhãn nổi bật trên trang chủ THLOne Careers
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 bg-white hover:bg-rose-50/40 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(formData.isUrgent)}
                            onChange={(e) => setFormData((prev) => ({ ...prev, isUrgent: e.target.checked }))}
                            className="w-4 h-4 rounded text-rose-600"
                          />
                          <div>
                            <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                              <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-600 text-[10px] font-extrabold">
                                GẤP
                              </span>
                              <span>Tin tuyển gấp</span>
                            </div>
                            <p className="text-[11px] text-slate-500">Ưu tiên hiển thị đầu danh sách tìm kiếm</p>
                          </div>
                        </label>

                        <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 bg-white hover:bg-amber-50/40 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={Boolean(formData.isFeatured)}
                            onChange={(e) => setFormData((prev) => ({ ...prev, isFeatured: e.target.checked }))}
                            className="w-4 h-4 rounded text-amber-600"
                          />
                          <div>
                            <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 text-[10px] font-extrabold">
                                HOT
                              </span>
                              <span>Vị trí nổi bật</span>
                            </div>
                            <p className="text-[11px] text-slate-500">Ghim trên khu vực Việc làm nổi bật trang chủ</p>
                          </div>
                        </label>
                      </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                      <label className="block text-xs font-bold text-slate-800">
                        Tùy chọn biểu mẫu ứng tuyển trực tuyến trên Website
                      </label>
                      <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(formData.requireCv)}
                          onChange={(e) => setFormData((prev) => ({ ...prev, requireCv: e.target.checked }))}
                          className="w-4 h-4 rounded text-[#2563EB]"
                        />
                        <span>Bắt buộc ứng viên đính kèm tệp CV (PDF, DOC, DOCX) khi nộp hồ sơ</span>
                      </label>
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Câu hỏi sàng lọc nhanh dành cho ứng viên (Tùy chọn)
                        </label>
                        <input
                          type="text"
                          value={formData.screeningQuestion || ''}
                          onChange={(e) => setFormData((prev) => ({ ...prev, screeningQuestion: e.target.value }))}
                          placeholder="VD: Bạn có thể nhận việc sau bao nhiêu ngày kể từ khi nhận Offer?"
                          className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 outline-none focus:border-[#2563EB]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Modal Footer Actions */}
                <div className="px-6 py-4 sm:px-8 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={previewDraftFromForm}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-blue-50 text-[#2563EB] border border-blue-200 text-xs font-bold transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Xem trước giao diện Web</span>
                  </button>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setFormModalOpen(false)}
                      className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-200/70 text-xs font-bold transition-colors"
                    >
                      Hủy bỏ
                    </button>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-blue-600/20 transition-all active:scale-95"
                    >
                      <Save className="w-4 h-4" />
                      <span>{isEditing ? 'Lưu cập nhật' : 'Hoàn tất & Lưu đơn'}</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* 6. LIVE WEBSITE PREVIEW MODAL */}
      {previewJob && (
        <div className="fixed inset-0 z-50 overflow-y-auto" role="dialog" aria-modal="true">
          <div
            onClick={() => setPreviewJob(null)}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
          />
          <div className="flex min-h-full items-center justify-center p-4 sm:p-6">
            <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border border-slate-300 overflow-hidden my-6 z-10">
              {/* Simulated Browser Address Bar */}
              <div className="px-4 py-3 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-400" />
                  <span className="w-3 h-3 rounded-full bg-amber-400" />
                  <span className="w-3 h-3 rounded-full bg-emerald-400" />
                  <span className="ml-2 text-xs font-bold text-slate-600">Xem trước giao diện Website THLOne Careers</span>
                </div>

                <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-xl border border-slate-200 text-xs max-w-full">
                  <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span className="text-slate-600 font-mono truncate">
                    https://careers.thlone.vn/jobs/{(previewJob.code || '').toLowerCase()}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyPublicUrl(previewJob)}
                    className="ml-1 px-2 py-0.5 rounded-md bg-blue-50 hover:bg-[#2563EB] text-[#2563EB] hover:text-white font-bold transition-colors shrink-0 flex items-center gap-1"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy Link</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewJob(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Simulated Public Job Page */}
              <div className="max-h-[75vh] overflow-y-auto custom-scrollbar">
                <div className="relative bg-gradient-to-br from-[#0F172A] via-slate-900 to-blue-950 text-white px-6 py-8 sm:px-10 overflow-hidden">
                  {previewJob.coverImage && (
                    <img
                      src={previewJob.coverImage}
                      alt="Cover"
                      className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
                    />
                  )}
                  <div className="relative z-10">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-3 py-1 rounded-full bg-white/10 text-blue-200 text-xs font-bold">
                          {previewJob.department}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-white/10 text-white text-xs font-semibold">
                          {previewJob.level}
                        </span>
                        {previewJob.isUrgent && (
                          <span className="px-3 py-1 rounded-full bg-rose-500 text-white text-xs font-extrabold">
                            TUYỂN GẤP
                          </span>
                        )}
                        {previewJob.isFeatured && (
                          <span className="px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold">
                            VỊ TRÍ HOT
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-mono text-slate-300">Mã tin: {previewJob.code}</span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-4">
                      {previewJob.seoTitle || previewJob.titleVi}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-200 mb-6">
                      <div className="flex items-center gap-1.5 font-bold text-emerald-400">
                        <Banknote className="w-4 h-4" />
                        <span>{formatWebSalary(previewJob)}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-blue-400" />
                        <span>{(previewJob.locations || []).join(' • ')}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-blue-400" />
                        <span>
                          {previewJob.workType} • {previewJob.headcount} vị trí
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CalendarClock className="w-4 h-4 text-amber-400" />
                        <span>
                          Hạn nộp: <strong className="text-white">{formatDateVN(previewJob.deadline)}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => showToast('Mô phỏng nút Ứng tuyển ngay trên trang công khai THLOne Careers')}
                        className="px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-blue-600 text-white text-sm font-bold shadow-lg shadow-blue-600/30 inline-flex items-center gap-2"
                      >
                        <Send className="w-4 h-4" />
                        <span>Ứng tuyển ngay</span>
                      </button>
                      {previewJob.requireCv && (
                        <span className="text-xs text-slate-300">* Yêu cầu đính kèm CV khi ứng tuyển</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-6 sm:p-10 space-y-6 text-sm text-slate-700 bg-white">
                  {previewJob.locations?.length > 0 && (
                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                      <div className="text-xs font-extrabold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-[#2563EB]" />
                        <span>Địa điểm làm việc ({previewJob.locations.length} địa điểm)</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {previewJob.locations.map((loc, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-800 shadow-2xs"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB]" />
                            <span>{loc}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 mb-2.5 flex items-center gap-2">
                      <span className="w-1.5 h-5 rounded-full bg-[#2563EB]" />
                      <span>Mô tả công việc</span>
                    </h3>
                    <div
                      className="rich-preview leading-relaxed text-slate-600 pl-3.5"
                      dangerouslySetInnerHTML={{ __html: previewJob.descriptionHtml || '' }}
                    />
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 mb-2.5 flex items-center gap-2">
                      <span className="w-1.5 h-5 rounded-full bg-indigo-600" />
                      <span>Yêu cầu ứng viên</span>
                    </h3>
                    <div
                      className="rich-preview leading-relaxed text-slate-600 pl-3.5"
                      dangerouslySetInnerHTML={{ __html: previewJob.requirementsHtml || '' }}
                    />
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 mb-2.5 flex items-center gap-2">
                      <span className="w-1.5 h-5 rounded-full bg-emerald-600" />
                      <span>Quyền lợi &amp; Phúc lợi</span>
                    </h3>
                    <div
                      className="rich-preview leading-relaxed text-slate-600 pl-3.5"
                      dangerouslySetInnerHTML={{ __html: previewJob.benefitsHtml || '' }}
                    />
                  </div>

                  {previewJob.workingHoursHtml && (
                    <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80">
                      <h3 className="text-xs font-extrabold text-emerald-800 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                        <Clock className="w-4 h-4" />
                        <span>Thời gian làm việc</span>
                      </h3>
                      <div
                        className="rich-preview leading-relaxed text-xs sm:text-sm text-slate-700"
                        dangerouslySetInnerHTML={{ __html: previewJob.workingHoursHtml }}
                      />
                    </div>
                  )}

                  {previewJob.companyOverviewHtml && (
                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
                      <h3 className="text-sm font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-[#2563EB]" />
                        <span>Thông tin cơ bản về công ty</span>
                      </h3>
                      <div
                        className="rich-preview leading-relaxed text-xs sm:text-sm text-slate-600"
                        dangerouslySetInnerHTML={{ __html: previewJob.companyOverviewHtml }}
                      />
                    </div>
                  )}

                  {previewJob.contactInfoHtml && (
                    <div className="p-5 rounded-2xl bg-blue-50/60 border border-blue-200/80">
                      <h3 className="text-sm font-extrabold text-blue-950 mb-2 flex items-center gap-2">
                        <PhoneCall className="w-4 h-4 text-[#2563EB]" />
                        <span>Thông tin liên hệ ứng tuyển</span>
                      </h3>
                      <div
                        className="rich-preview leading-relaxed text-xs sm:text-sm text-slate-700"
                        dangerouslySetInnerHTML={{ __html: previewJob.contactInfoHtml }}
                      />
                    </div>
                  )}

                  {previewJob.screeningQuestion && (
                    <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80">
                      <div className="text-xs font-bold text-amber-800 uppercase mb-1">
                        Câu hỏi sàng lọc ứng viên trên biểu mẫu Web:
                      </div>
                      <p className="text-xs sm:text-sm font-medium text-slate-800">{previewJob.screeningQuestion}</p>
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100">
                    <div className="text-xs font-bold text-slate-500 uppercase mb-2">Từ khóa kỹ năng:</div>
                    <div className="flex flex-wrap gap-2">
                      {(previewJob.tags || []).map((tag) => (
                        <span key={tag} className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Admin Bar */}
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-500">Trạng thái hiện tại:</span>
                  <span
                    className={`px-2.5 py-1 rounded-lg font-extrabold ${
                      previewJob.isPublished ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {previewJob.isPublished ? 'ĐANG HIỂN THỊ CÔNG KHAI (LIVE)' : 'ĐANG ẨN TRÊN WEBSITE'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {previewJob.isPublished && (
                    <Link
                      to={`/careers?job=${encodeURIComponent(previewJob.titleVi)}`}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-xs transition-all"
                    >
                      <ExternalLink className="w-4 h-4" />
                      <span>Mở trên Cổng Careers</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const j = previewJob;
                      setPreviewJob(null);
                      openEditModal(j);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-bold transition-colors"
                  >
                    Chỉnh sửa nội dung
                  </button>
                  {!previewJob.isPublished && (
                    <button
                      type="button"
                      onClick={() => publishFromPreview(previewJob)}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition-all"
                    >
                      <Globe className="w-4 h-4" />
                      <span>Xuất bản lên Website ngay</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPreviewJob(null)}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
                  >
                    Đóng xem trước
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
