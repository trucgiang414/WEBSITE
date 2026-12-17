import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Banknote,
  Briefcase,
  Check,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  ChevronsUpDown,
  Clock,
  Copy,
  FileCheck,
  FileText,
  Gift,
  GitBranch,
  Info,
  Layers,
  Link as LinkIcon,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  Plus,
  Send,
  Sparkles,
  Trash2,
  UploadCloud,
  User,
  UserCheck,
  X,
} from 'lucide-react';
import { useRecruitment } from '../context/RecruitmentContext';
import { copyToClipboard } from '../utils/helpers';

export default function CareersPage() {
  const { publishedCareersJobs, addApplication, toast, showToast } = useRecruitment();
  const [searchParams] = useSearchParams();
  const cvInputRef = useRef(null);

  const jobOpenings = publishedCareersJobs;
  const [selectedPosition, setSelectedPosition] = useState(() => {
    const q = searchParams.get('job');
    if (q && jobOpenings.length) {
      const m =
        jobOpenings.find((j) => j.title.toLowerCase() === q.toLowerCase()) ||
        jobOpenings.find((j) => j.title.toLowerCase().includes(q.toLowerCase()));
      if (m) return m.title;
    }
    return jobOpenings[0]?.title || 'Senior Full-stack Developer (.NET Core / ReactJS)';
  });

  const currentJob = useMemo(
    () => jobOpenings.find((j) => j.title === selectedPosition) || jobOpenings[0] || {},
    [jobOpenings, selectedPosition]
  );

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [jdModalOpen, setJdModalOpen] = useState(false);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [previewCode, setPreviewCode] = useState(() => 'APP-2026-' + Math.floor(85000 + Math.random() * 9999));
  const [submittedRecord, setSubmittedRecord] = useState({});
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    city: 'TP. Hồ Chí Minh',
    experience: '',
    expectedSalary: '',
    availableDateRaw: '2027-01-02',
    canStartImmediately: false,
    source: 'Careers Portal',
    cvFileName: '',
    cvFileSize: '',
    skills: currentJob.suggestedSkills?.slice(0, 2) || ['ReactJS', 'TypeScript'],
    cvSummary: '',
    portfolio: '',
    consent: false,
  });

  useEffect(() => {
    document.body.classList.toggle('overflow-hidden', applyModalOpen || jdModalOpen || successModalOpen);
    return () => document.body.classList.remove('overflow-hidden');
  }, [applyModalOpen, jdModalOpen, successModalOpen]);

  const handleSelectPosition = (title) => {
    setSelectedPosition(title);
    const matched = jobOpenings.find((j) => j.title === title);
    if (matched && form.skills.length === 0) {
      setForm((f) => ({ ...f, skills: matched.suggestedSkills?.slice(0, 2) || [] }));
    }
  };

  const formattedAvailableDate = useMemo(() => {
    if (form.canStartImmediately) return 'Sẵn sàng ngay';
    if (!form.availableDateRaw) return 'Thỏa thuận';
    const parts = form.availableDateRaw.split('-');
    return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : form.availableDateRaw;
  }, [form.availableDateRaw, form.canStartImmediately]);

  const estimatedAiMatch = useMemo(() => {
    let score = 68;
    const matchedCount = form.skills.filter((s) =>
      (currentJob.suggestedSkills || []).some((js) => js.toLowerCase() === s.toLowerCase())
    ).length;
    score += Math.min(18, matchedCount * 4);
    if (['3 năm', '4 năm', '4.5 năm', '5+ năm'].includes(form.experience)) score += 6;
    else if (['1 năm', '2 năm'].includes(form.experience)) score += 3;
    if (form.cvFileName) score += 4;
    if (form.cvSummary && form.cvSummary.length >= 30) score += 3;
    return Math.min(99, score);
  }, [currentJob.suggestedSkills, form.cvFileName, form.cvSummary, form.experience, form.skills]);

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const processCvFile = (file) => {
    clearError('cvFile');
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['pdf', 'doc', 'docx'].includes(ext)) {
      setErrors((e) => ({ ...e, cvFile: 'Định dạng không hợp lệ. Vui lòng chỉ tải lên tệp PDF, DOC hoặc DOCX.' }));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setErrors((e) => ({ ...e, cvFile: 'Dung lượng tệp vượt quá 10MB. Vui lòng chọn tệp nhẹ hơn.' }));
      return;
    }
    const sizeKB = Math.round(file.size / 1024);
    setForm((f) => ({
      ...f,
      cvFileName: file.name,
      cvFileSize: sizeKB > 1024 ? (sizeKB / 1024).toFixed(1) + ' MB' : sizeKB + ' KB',
    }));
  };

  const addSkillFromInput = () => {
    const raw = skillInput.replace(/,/g, '').trim();
    if (raw && !form.skills.some((s) => s.toLowerCase() === raw.toLowerCase())) {
      setForm((f) => ({ ...f, skills: [...f.skills, raw] }));
    }
    setSkillInput('');
  };

  const toggleSuggestedSkill = (skill) => {
    setForm((f) => ({
      ...f,
      skills: f.skills.includes(skill) ? f.skills.filter((s) => s !== skill) : [...f.skills, skill],
    }));
  };

  const fillSampleCandidate = () => {
    const salaryParts = (currentJob.salaryRange || '').split('-');
    setForm({
      fullName: 'Lê Hoàng Minh',
      email: 'hoangminh.dev@gmail.com',
      phone: '0908 451 229',
      city: 'TP. Hồ Chí Minh',
      experience: '4.5 năm',
      expectedSalary: salaryParts[1] ? salaryParts[1].trim() : '34 Triệu VNĐ',
      availableDateRaw: '2027-01-02',
      canStartImmediately: false,
      source: 'Careers Portal',
      cvFileName: 'CV_Le_Hoang_Minh_2026.pdf',
      cvFileSize: '1.4 MB',
      skills: [...(currentJob.suggestedSkills || [])],
      cvSummary: `Có 4.5 năm kinh nghiệm chuyên sâu trong lĩnh vực ${currentJob.department}, từng trực tiếp triển khai các hệ thống Enterprise quy mô lớn và tối ưu hiệu suất vận hành.`,
      portfolio: 'https://linkedin.com/in/le-hoang-minh',
      consent: true,
    });
    setErrors({});
    showToast('Đã điền sẵn dữ liệu ứng viên mẫu gợi ý cách nhập!');
  };

  const validateForm = () => {
    const errs = {};
    if (!form.fullName.trim()) errs.fullName = 'Vui lòng nhập họ và tên đầy đủ của bạn.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = 'Vui lòng nhập địa chỉ email hợp lệ.';
    if (!form.phone.trim() || form.phone.replace(/\s+/g, '').length < 9)
      errs.phone = 'Vui lòng nhập số điện thoại liên hệ hợp lệ.';
    if (!form.experience) errs.experience = 'Vui lòng chọn số năm kinh nghiệm làm việc.';
    if (!form.expectedSalary.trim()) errs.expectedSalary = 'Vui lòng nhập mức lương kỳ vọng của bạn.';
    if (!form.canStartImmediately && !form.availableDateRaw)
      errs.availableDate = 'Vui lòng chọn ngày có thể nhận việc hoặc tích "Nhận việc ngay".';
    if (!form.cvFileName) errs.cvFile = 'Vui lòng đính kèm tệp CV (PDF, DOC hoặc DOCX) trước khi nộp hồ sơ.';
    if (!form.consent)
      errs.consent = 'Bạn cần đồng ý với điều khoản bảo vệ dữ liệu cá nhân theo Nghị định 13/2023/NĐ-CP.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const submitApplication = (e) => {
    e.preventDefault();
    if (!validateForm()) {
      showToast('Vui lòng kiểm tra và điền đầy đủ các trường thông tin bắt buộc (*)!');
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      const finalCode = 'APP-2026-' + Math.floor(85000 + Math.random() * 9999);
      const today = new Date();
      const dd = String(today.getDate()).padStart(2, '0');
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const yyyy = today.getFullYear();
      const appliedDate = `${dd}/${mm}/${yyyy}`;

      const atsRecord = {
        id: Date.now(),
        code: finalCode,
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        city: form.city,
        position: currentJob.title,
        department: currentJob.department,
        experience: form.experience,
        expectedSalary: form.expectedSalary.trim(),
        availableDate: formattedAvailableDate,
        source: form.source,
        hrPic: currentJob.hrPic || 'Huỳnh Ngọc Yến',
        appliedDate,
        aiMatch: estimatedAiMatch,
        stage: 'new',
        isOnboarded: false,
        employeeId: '',
        avatarBg: currentJob.avatarBg || 'bg-brand-600',
        skills: [...form.skills],
        portfolio: form.portfolio || null,
        cvFile: { fileName: form.cvFileName, fileSize: form.cvFileSize },
        cvSummary: form.cvSummary.trim(),
        scores: { tech: 4, attitude: 4, culture: 4, language: 4 },
        aiNote: `Hồ sơ nộp trực tuyến từ Cổng Careers với độ khớp kỹ năng ước tính ${estimatedAiMatch}%.`,
        interviewNotes: [],
        timeline: [
          {
            time: `${appliedDate} Vừa xong`,
            actor: 'Ứng viên',
            action: 'Nộp đơn trực tuyến qua THLOne Careers Portal',
            detail: `Đính kèm ${form.cvFileName}`,
          },
        ],
      };

      addApplication(atsRecord);
      setPreviewCode(finalCode);
      setSubmittedRecord(atsRecord);
      setApplyModalOpen(false);
      setSuccessModalOpen(true);
    }, 500);
  };

  const resetAfterSubmit = () => {
    setSuccessModalOpen(false);
    setPreviewCode('APP-2026-' + Math.floor(85000 + Math.random() * 9999));
    setForm((f) => ({
      ...f,
      fullName: '',
      email: '',
      phone: '',
      experience: '',
      expectedSalary: '',
      cvFileName: '',
      cvFileSize: '',
      cvSummary: '',
      portfolio: '',
      consent: false,
    }));
    setErrors({});
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased selection:bg-brand-600 selection:text-white">
      {/* Top Portal Nav */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/careers" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center text-white shadow-md shadow-brand-600/25 group-hover:scale-105 transition-transform">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg text-slate-900 tracking-tight">THLOne</span>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-brand-100 text-brand-700 rounded-md">
                  Careers
                </span>
              </div>
              <p className="text-[11px] text-slate-500 -mt-0.5">iHRONE Enterprise Recruitment Portal</p>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Quản trị iHRONE HRMS</span>
            </Link>

            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-700 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Đồng bộ trực tiếp iHRONE ATS</span>
            </div>

            <button
              type="button"
              onClick={() => setApplyModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-all active:scale-95"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Ứng tuyển ngay</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Banner & Position Switcher */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 text-white border-b border-brand-800">
        <div className="pointer-events-none absolute -right-16 -top-20 w-80 h-80 rounded-full bg-brand-500/20 blur-3xl" />
        <div className="pointer-events-none absolute left-10 -bottom-24 w-72 h-72 rounded-full bg-emerald-500/15 blur-3xl" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-white/10">
            <nav className="flex items-center gap-2 text-xs text-brand-200">
              <span>THLOne Careers</span>
              <ChevronRight className="w-3.5 h-3.5 text-brand-400" />
              <span>Cơ hội nghề nghiệp</span>
              <ChevronRight className="w-3.5 h-3.5 text-brand-400" />
              <span className="text-white font-semibold">{currentJob.title}</span>
            </nav>

            <div className="flex items-center gap-2">
              <label htmlFor="quickPositionSwitch" className="text-xs text-brand-200 whitespace-nowrap font-medium">
                Đổi vị trí tuyển dụng:
              </label>
              <div className="relative flex-1 sm:w-80">
                <select
                  id="quickPositionSwitch"
                  value={currentJob.title || ''}
                  onChange={(e) => handleSelectPosition(e.target.value)}
                  className="w-full pl-3.5 pr-9 py-2 bg-white/10 hover:bg-white/15 border border-white/20 rounded-xl text-xs sm:text-sm font-bold text-white outline-none focus:border-emerald-400 appearance-none cursor-pointer transition-colors"
                >
                  {jobOpenings.map((job) => (
                    <option key={job.title} value={job.title} className="bg-slate-900 text-white">
                      {job.title} ({job.department})
                    </option>
                  ))}
                </select>
                <ChevronsUpDown className="w-4 h-4 text-brand-200 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-lg bg-brand-600/80 border border-brand-400/30 text-white text-xs font-bold">
                  {currentJob.department}
                </span>
                <span className="px-3 py-1 rounded-lg bg-white/10 text-brand-100 text-xs font-semibold">
                  {currentJob.level}
                </span>
                <span className="px-3 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Đang nhận hồ sơ
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
                {currentJob.title}
              </h1>

              <p className="text-xs sm:text-sm text-brand-200 leading-relaxed max-w-2xl">{currentJob.summary}</p>

              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm">
                <div className="flex items-center gap-2 font-bold text-emerald-400">
                  <Banknote className="w-4 h-4" />
                  <span>{currentJob.salaryRange}</span>
                </div>
                <div className="flex items-center gap-1.5 text-brand-100">
                  <MapPin className="w-4 h-4 text-brand-300" />
                  <span>{currentJob.location}</span>
                </div>
                <div className="flex items-center gap-1.5 text-brand-100">
                  <Clock className="w-4 h-4 text-brand-300" />
                  <span>{currentJob.workMode}</span>
                </div>
                <div className="flex items-center gap-1.5 text-brand-100">
                  <UserCheck className="w-4 h-4 text-brand-300" />
                  <span>
                    HR phụ trách: <strong className="text-white">{currentJob.hrPic}</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-5 space-y-3.5">
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-brand-200">Phúc lợi nổi bật</div>
                <ul className="space-y-1.5 text-xs text-white/90">
                  {(currentJob.benefits || []).map((ben, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{ben}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-1 space-y-2.5">
                <button
                  type="button"
                  onClick={() => setApplyModalOpen(true)}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-2 active:scale-95"
                >
                  <Send className="w-4 h-4" />
                  <span>Ứng tuyển vị trí này ngay</span>
                </button>

                <button
                  type="button"
                  onClick={() => setJdModalOpen(true)}
                  className="w-full py-2.5 px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 font-bold text-xs transition-all flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4 text-brand-200" />
                  <span>Xem mô tả công việc (JD)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Job Description Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            <article className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 sm:p-7 space-y-6">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2.5 mb-3">
                  <span className="w-8 h-8 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
                    <Briefcase className="w-4 h-4" />
                  </span>
                  <span>Mô tả công việc</span>
                </h2>
                <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed pl-1">
                  {(currentJob.responsibilities || []).map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-500 mt-2 shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 border-t border-slate-100">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2.5 mb-3">
                  <span className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <CheckSquare className="w-4 h-4" />
                  </span>
                  <span>Yêu cầu ứng viên</span>
                </h2>
                <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed pl-1">
                  {(currentJob.requirements || []).map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 border-t border-slate-100">
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2.5 mb-3">
                  <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <Gift className="w-4 h-4" />
                  </span>
                  <span>Quyền lợi &amp; Chế độ đãi ngộ</span>
                </h2>
                <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed pl-1">
                  {(currentJob.benefits || []).map((ben, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Sparkles className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                      <span>{ben}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 border-t border-slate-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Từ khóa kỹ năng &amp; Chuyên môn</h3>
                <div className="flex flex-wrap gap-2">
                  {(currentJob.suggestedSkills || []).map((sk) => (
                    <span key={sk} className="px-3 py-1.5 rounded-xl bg-brand-50 text-brand-700 border border-brand-100 text-xs font-bold">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            </article>

            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-6 sm:p-7 space-y-4">
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-brand-600" />
                <span>Quy trình tuyển dụng tại THLOne</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="text-[11px] font-extrabold text-brand-600 mb-1">Bước 01</div>
                  <div className="font-bold text-slate-900">Nộp hồ sơ trực tuyến</div>
                  <p className="text-slate-500 mt-1">Đồng bộ tức thì vào hệ thống iHRONE ATS.</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="text-[11px] font-extrabold text-brand-600 mb-1">Bước 02</div>
                  <div className="font-bold text-slate-900">Sàng lọc &amp; Phỏng vấn HR</div>
                  <p className="text-slate-500 mt-1">Trao đổi định hướng trong 24-48 giờ làm việc.</p>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <div className="text-[11px] font-extrabold text-brand-600 mb-1">Bước 03</div>
                  <div className="font-bold text-slate-900">Phỏng vấn Chuyên môn</div>
                  <p className="text-slate-500 mt-1">Trực tuyến Google Meet hoặc tại văn phòng.</p>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                  <div className="text-[11px] font-extrabold text-emerald-700 mb-1">Bước 04</div>
                  <div className="font-bold text-emerald-950">Offer &amp; Onboarding</div>
                  <p className="text-emerald-700 mt-1">Ký thư mời nhận việc &amp; gia nhập THLOne.</p>
                </div>
              </div>
            </section>
          </div>

          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-5 space-y-4">
              <h3 className="text-sm font-extrabold text-slate-900 pb-3 border-b border-slate-100">Thông tin tóm tắt vị trí</h3>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Phòng ban:</span>
                  <strong className="text-slate-900 text-right">{currentJob.department}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Cấp bậc:</span>
                  <strong className="text-slate-900">{currentJob.level}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Hình thức:</span>
                  <strong className="text-slate-900">{currentJob.workMode}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Thu nhập:</span>
                  <strong className="text-emerald-600">{currentJob.salaryRange}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">Địa điểm:</span>
                  <strong className="text-slate-900 text-right">{currentJob.location}</strong>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500">HR phụ trách:</span>
                  <strong className="text-slate-900">{currentJob.hrPic}</strong>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setApplyModalOpen(true)}
                className="w-full py-3 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs sm:text-sm shadow-md shadow-brand-600/20 flex items-center justify-center gap-2 transition-all active:scale-95"
              >
                <Send className="w-4 h-4" />
                <span>Nộp hồ sơ ứng tuyển ngay</span>
              </button>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-5 space-y-3">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                <h3 className="text-sm font-extrabold text-slate-900">Vị trí khác đang mở</h3>
                <span className="px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 text-[11px] font-bold">
                  {jobOpenings.length} vị trí
                </span>
              </div>
              <div className="space-y-2">
                {jobOpenings.map((job) => (
                  <button
                    key={job.title}
                    type="button"
                    onClick={() => {
                      handleSelectPosition(job.title);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-full p-3 rounded-xl border text-left transition-all ${
                      currentJob.title === job.title
                        ? 'bg-brand-50 border-brand-300 text-brand-900'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200/70 text-slate-700'
                    }`}
                  >
                    <div className="text-xs font-extrabold truncate">{job.title}</div>
                    <div className="flex items-center justify-between text-[11px] mt-1">
                      <span className="text-slate-500">{job.department}</span>
                      <span className="font-bold text-emerald-600">{job.salaryRange}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* MODAL 1: FIXED-VIEWPORT APPLICATION FORM */}
      {applyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 overflow-hidden" role="dialog" aria-modal="true">
          <div onClick={() => setApplyModalOpen(false)} className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs" />

          <div className="relative z-10 w-full max-w-4xl max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2.5rem)] bg-slate-50 rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
            {/* Header */}
            <div className="shrink-0 px-5 py-4 sm:px-7 bg-gradient-to-r from-brand-950 via-brand-900 to-brand-800 text-white flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-[10px] font-bold">
                    THLOne Careers
                  </span>
                  <span className="text-xs text-brand-200 font-mono">#{previewCode}</span>
                </div>
                <h2 className="text-base sm:text-xl font-extrabold tracking-tight mt-1 truncate">
                  Ứng tuyển: <span className="text-emerald-300">{currentJob.title}</span>
                </h2>
                <p className="text-xs text-brand-200 mt-0.5 truncate">
                  Phòng ban: {currentJob.department} • Địa điểm: {currentJob.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setApplyModalOpen(false)}
                className="shrink-0 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="Đóng biểu mẫu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Action Toolbar Below Header, Above Section 1 */}
            <div className="shrink-0 px-5 py-2.5 sm:px-7 bg-white border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs text-slate-500 font-medium hidden sm:flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-brand-600" />
                <span>Hoàn tất 4 bước thông tin để gửi hồ sơ trực tiếp về iHRONE ATS</span>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={fillSampleCandidate}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-xs transition-all active:scale-95 whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Điền mẫu nhanh</span>
                </button>
                <button
                  type="button"
                  onClick={() => setJdModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200 text-xs font-bold transition-colors whitespace-nowrap"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Xem mô tả công việc (JD)</span>
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <form onSubmit={submitApplication} noValidate className="flex-1 min-h-0 flex flex-col">
              <div className="flex-1 min-h-0 p-4 sm:p-6 overflow-y-auto custom-scrollbar space-y-5">
                {/* Block 1: Personal Info */}
                <section className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-card space-y-4">
                  <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-brand-600 text-white font-extrabold text-sm flex items-center justify-center shadow-xs">1</div>
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900">Thông tin cá nhân</h3>
                        <p className="text-xs text-slate-500">Thông tin liên hệ cơ bản đồng bộ vào hồ sơ ứng viên</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-400">Bắt buộc (*)</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Họ và tên ứng viên <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={form.fullName}
                          onChange={(e) => {
                            setForm((f) => ({ ...f, fullName: e.target.value }));
                            clearError('fullName');
                          }}
                          placeholder="Ví dụ: Lê Hoàng Minh"
                          className={`w-full pl-10 pr-4 py-2.5 border rounded-xl text-sm text-slate-900 font-medium outline-none transition-all ${
                            errors.fullName ? 'border-rose-400 bg-rose-50/40' : 'border-slate-200 bg-slate-50 focus:bg-white focus:border-brand-600'
                          }`}
                        />
                      </div>
                      {errors.fullName && <p className="text-xs text-rose-600 font-medium mt-1">{errors.fullName}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Email liên hệ <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => {
                            setForm((f) => ({ ...f, email: e.target.value }));
                            clearError('email');
                          }}
                          placeholder="hoangminh.dev@gmail.com"
                          className={`w-full pl-10 pr-4 py-2.5 border rounded-xl text-sm text-slate-900 outline-none transition-all ${
                            errors.email ? 'border-rose-400 bg-rose-50/40' : 'border-slate-200 bg-slate-50 focus:bg-white focus:border-brand-600'
                          }`}
                        />
                      </div>
                      {errors.email && <p className="text-xs text-rose-600 font-medium mt-1">{errors.email}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Số điện thoại <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="tel"
                          value={form.phone}
                          onChange={(e) => {
                            setForm((f) => ({ ...f, phone: e.target.value }));
                            clearError('phone');
                          }}
                          placeholder="0908 451 229"
                          className={`w-full pl-10 pr-4 py-2.5 border rounded-xl text-sm text-slate-900 outline-none transition-all ${
                            errors.phone ? 'border-rose-400 bg-rose-50/40' : 'border-slate-200 bg-slate-50 focus:bg-white focus:border-brand-600'
                          }`}
                        />
                      </div>
                      {errors.phone && <p className="text-xs text-rose-600 font-medium mt-1">{errors.phone}</p>}
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">Khu vực sinh sống</label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <select
                          value={form.city}
                          onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                          className="w-full pl-10 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:bg-white focus:border-brand-600 outline-none appearance-none cursor-pointer"
                        >
                          <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh (Văn phòng chính - TP. Thủ Đức)</option>
                          <option value="Hà Nội">Hà Nội (Chi nhánh Keangnam Landmark 72)</option>
                          <option value="Đà Nẵng">Đà Nẵng (Chi nhánh Hải Châu)</option>
                          <option value="Đồng Nai / Bình Dương">Đồng Nai / Bình Dương (Khu vực Nhà máy)</option>
                          <option value="Remote (Làm việc từ xa)">Remote (Làm việc từ xa toàn quốc)</option>
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>
                    </div>
                  </div>
                </section>

                {/* Block 2: Expectations */}
                <section className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-card space-y-4">
                  <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-brand-600 text-white font-extrabold text-sm flex items-center justify-center shadow-xs">2</div>
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900">Thông tin ứng tuyển &amp; Kỳ vọng</h3>
                        <p className="text-xs text-slate-500">Nhập thông tin ứng tuyển</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Vị trí ứng tuyển <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={currentJob.title || ''}
                        onChange={(e) => handleSelectPosition(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 font-semibold focus:bg-white focus:border-brand-600 outline-none"
                      >
                        {jobOpenings.map((job) => (
                          <option key={job.title} value={job.title}>
                            {job.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">Phòng ban tiếp nhận</label>
                      <div className="w-full px-3.5 py-2.5 bg-brand-50/70 border border-brand-200/80 rounded-xl text-sm font-bold text-brand-800 flex items-center justify-between">
                        <span>{currentJob.department}</span>
                        <Lock className="w-3.5 h-3.5 text-brand-500" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Số năm kinh nghiệm <span className="text-rose-500">*</span>
                      </label>
                      <select
                        value={form.experience}
                        onChange={(e) => {
                          setForm((f) => ({ ...f, experience: e.target.value }));
                          clearError('experience');
                        }}
                        className={`w-full px-3.5 py-2.5 border rounded-xl text-sm text-slate-800 outline-none ${
                          errors.experience ? 'border-rose-400 bg-rose-50/40' : 'border-slate-200 bg-slate-50 focus:bg-white focus:border-brand-600'
                        }`}
                      >
                        <option value="">-- Chọn kinh nghiệm --</option>
                        <option value="Dưới 1 năm / Fresher">Dưới 1 năm / Fresher</option>
                        <option value="1 năm">1 năm</option>
                        <option value="2 năm">2 năm</option>
                        <option value="3 năm">3 năm</option>
                        <option value="4 năm">4 năm</option>
                        <option value="4.5 năm">4.5 năm</option>
                        <option value="5+ năm">5+ năm</option>
                      </select>
                      {errors.experience && <p className="text-xs text-rose-600 font-medium mt-1">{errors.experience}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Mức lương kỳ vọng <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Banknote className="w-4 h-4 text-emerald-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={form.expectedSalary}
                          onChange={(e) => {
                            setForm((f) => ({ ...f, expectedSalary: e.target.value }));
                            clearError('expectedSalary');
                          }}
                          placeholder="Ví dụ: 34 Triệu VNĐ"
                          className={`w-full pl-10 pr-4 py-2.5 border rounded-xl text-sm text-slate-900 font-semibold outline-none ${
                            errors.expectedSalary ? 'border-rose-400 bg-rose-50/40' : 'border-slate-200 bg-slate-50 focus:bg-white focus:border-brand-600'
                          }`}
                        />
                      </div>
                      {errors.expectedSalary && <p className="text-xs text-rose-600 font-medium mt-1">{errors.expectedSalary}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Ngày có thể nhận việc <span className="text-rose-500">*</span>
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="date"
                          disabled={form.canStartImmediately}
                          value={form.availableDateRaw}
                          onChange={(e) => {
                            setForm((f) => ({ ...f, availableDateRaw: e.target.value }));
                            clearError('availableDate');
                          }}
                          className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 disabled:opacity-50 rounded-xl text-sm text-slate-800 outline-none"
                        />
                        <label className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold cursor-pointer whitespace-nowrap">
                          <input
                            type="checkbox"
                            checked={form.canStartImmediately}
                            onChange={(e) => {
                              setForm((f) => ({ ...f, canStartImmediately: e.target.checked }));
                              clearError('availableDate');
                            }}
                            className="rounded text-emerald-600"
                          />
                          <span>Nhận việc ngay</span>
                        </label>
                      </div>
                      {errors.availableDate && <p className="text-xs text-rose-600 font-medium mt-1">{errors.availableDate}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">Nguồn biết đến tin tuyển dụng</label>
                      <select
                        value={form.source}
                        onChange={(e) => setForm((f) => ({ ...f, source: e.target.value }))}
                        className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 outline-none"
                      >
                        <option value="Careers Portal">Careers Portal (Website chính thức THLOne)</option>
                        <option value="LinkedIn">LinkedIn</option>
                        <option value="TopCV">TopCV</option>
                        <option value="Giới thiệu nội bộ">Giới thiệu nội bộ (Nhân viên THLOne)</option>
                      </select>
                    </div>
                  </div>
                </section>

                {/* Block 3: CV & Skills */}
                <section className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-card space-y-4">
                  <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-brand-600 text-white font-extrabold text-sm flex items-center justify-center shadow-xs">3</div>
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900">Hồ sơ năng lực &amp; CV</h3>
                        <p className="text-xs text-slate-500">Tải lên CV và chọn thẻ kỹ năng chuyên môn</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Tệp CV / Hồ sơ năng lực <span className="text-rose-500">*</span>
                    </label>
                    <div
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDragging(true);
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        setIsDragging(false);
                        processCvFile(e.dataTransfer.files[0]);
                      }}
                      onClick={() => cvInputRef.current?.click()}
                      className={`relative border-2 border-dashed rounded-2xl p-5 text-center transition-all cursor-pointer ${
                        isDragging
                          ? 'border-brand-600 bg-brand-50/70'
                          : form.cvFileName
                          ? 'border-emerald-400 bg-emerald-50/40'
                          : errors.cvFile
                          ? 'border-rose-400 bg-rose-50/40'
                          : 'border-slate-300 bg-slate-50 hover:bg-slate-100/70'
                      }`}
                    >
                      <input
                        ref={cvInputRef}
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className="hidden"
                        onChange={(e) => processCvFile(e.target.files[0])}
                      />
                      {!form.cvFileName ? (
                        <div className="space-y-1.5">
                          <div className="w-11 h-11 rounded-2xl bg-brand-100 text-brand-600 flex items-center justify-center mx-auto">
                            <UploadCloud className="w-5 h-5" />
                          </div>
                          <div className="text-sm font-bold text-slate-800">
                            Kéo thả tệp CV vào đây hoặc <span className="text-brand-600 underline">chọn từ máy tính</span>
                          </div>
                          <p className="text-xs text-slate-400">Hỗ trợ định dạng PDF, DOC, DOCX • Dung lượng tối đa 10MB</p>
                        </div>
                      ) : (
                        <div onClick={(e) => e.stopPropagation()} className="flex items-center justify-between bg-white p-3.5 rounded-xl border border-emerald-200 shadow-xs">
                          <div className="flex items-center gap-3 text-left min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                              <FileCheck className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-slate-900 truncate">{form.cvFileName}</div>
                              <div className="text-xs text-emerald-600 font-semibold">{form.cvFileSize} • Sẵn sàng đồng bộ sang iHRONE ATS</div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setForm((f) => ({ ...f, cvFileName: '', cvFileSize: '' }));
                              if (cvInputRef.current) cvInputRef.current.value = '';
                            }}
                            className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                    {errors.cvFile && <p className="text-xs text-rose-600 font-medium mt-1">{errors.cvFile}</p>}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-slate-700">Thẻ kỹ năng chuyên môn</label>
                      <span className="text-[11px] text-slate-400">Nhấn Enter hoặc dấu phẩy để thêm thẻ</span>
                    </div>
                    <div className="p-2.5 bg-slate-50 border border-slate-200 focus-within:bg-white focus-within:border-brand-600 rounded-xl flex flex-wrap items-center gap-2">
                      {form.skills.map((skill, idx) => (
                        <span key={skill} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-brand-600 text-white text-xs font-semibold shadow-2xs">
                          <span>{skill}</span>
                          <button
                            type="button"
                            onClick={() => setForm((f) => ({ ...f, skills: f.skills.filter((_, i) => i !== idx) }))}
                            className="hover:text-brand-200"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                      <input
                        type="text"
                        value={skillInput}
                        onChange={(e) => setSkillInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ',') {
                            e.preventDefault();
                            addSkillFromInput();
                          }
                        }}
                        placeholder="Nhập kỹ năng (VD: ReactJS, TypeScript, SQL)..."
                        className="flex-1 min-w-[180px] bg-transparent text-sm text-slate-800 placeholder-slate-400 outline-none py-1 px-1.5"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[11px] font-semibold text-slate-500 mr-1">Gợi ý cho vị trí này:</span>
                      {(currentJob.suggestedSkills || []).map((sug) => {
                        const active = form.skills.includes(sug);
                        return (
                          <button
                            key={sug}
                            type="button"
                            onClick={() => toggleSuggestedSkill(sug)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-xs transition-colors ${
                              active
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-300 font-bold'
                                : 'bg-white hover:bg-brand-50 text-slate-600 hover:text-brand-700 border-slate-200'
                            }`}
                          >
                            {active ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                            <span>{sug}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">Tóm tắt mục tiêu &amp; Kinh nghiệm nổi bật</label>
                    <textarea
                      rows={3}
                      value={form.cvSummary}
                      onChange={(e) => setForm((f) => ({ ...f, cvSummary: e.target.value }))}
                      placeholder="Tóm tắt ngắn gọn số năm kinh nghiệm, dự án tiêu biểu..."
                      className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:bg-white focus:border-brand-600 outline-none resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Liên kết Portfolio / LinkedIn / GitHub <span className="text-slate-400 font-normal">(Tùy chọn)</span>
                    </label>
                    <div className="relative">
                      <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="url"
                        value={form.portfolio}
                        onChange={(e) => setForm((f) => ({ ...f, portfolio: e.target.value }))}
                        placeholder="https://linkedin.com/in/your-profile"
                        className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:bg-white focus:border-brand-600 outline-none"
                      />
                    </div>
                  </div>
                </section>

                {/* Block 4: PDPL Consent */}
                <section className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-card space-y-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white font-extrabold text-sm flex items-center justify-center shadow-xs">4</div>
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">Cam kết bảo mật dữ liệu cá nhân</h3>
                      <p className="text-xs text-slate-500">Tuân thủ Nghị định 13/2023/NĐ-CP về bảo vệ dữ liệu cá nhân</p>
                    </div>
                  </div>
                  <label
                    className={`flex items-start gap-3.5 p-4 rounded-xl border cursor-pointer transition-colors ${
                      errors.consent ? 'border-rose-400 bg-rose-50/50' : 'border-slate-200 bg-slate-50/80 hover:bg-brand-50/30'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={form.consent}
                      onChange={(e) => {
                        setForm((f) => ({ ...f, consent: e.target.checked }));
                        clearError('consent');
                      }}
                      className="mt-0.5 w-4 h-4 rounded text-brand-600 border-slate-300"
                    />
                    <span className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                      Tôi xác nhận các thông tin cung cấp trên là chính xác và đồng ý cho phép <strong>THLOne</strong> thu thập, lưu trữ và xử lý dữ liệu cá nhân trong hồ sơ ứng tuyển trên hệ thống <strong>iHRONE HRMS</strong> theo quy định tại <strong>Nghị định 13/2023/NĐ-CP</strong>. <span className="text-rose-500 font-bold">*</span>
                    </span>
                  </label>
                  {errors.consent && <p className="text-xs text-rose-600 font-medium">{errors.consent}</p>}
                </section>
              </div>

              <div className="shrink-0 px-5 py-3.5 sm:px-7 bg-white border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setApplyModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-xs sm:text-sm font-bold"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold shadow-lg shadow-brand-600/25 active:scale-95"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  <span>{isSubmitting ? 'Đang đồng bộ hồ sơ...' : 'Nộp hồ sơ ứng tuyển'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: FIXED-VIEWPORT JD PREVIEW */}
      {jdModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 overflow-hidden" role="dialog" aria-modal="true">
          <div onClick={() => setJdModalOpen(false)} className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs" />
          <div className="relative z-10 w-full max-w-2xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2.5rem)] bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
            <div className="shrink-0 px-6 py-5 bg-gradient-to-r from-brand-950 to-brand-800 text-white flex items-start justify-between gap-4">
              <div className="min-w-0">
                <span className="px-2.5 py-0.5 rounded bg-white/15 text-brand-200 text-xs font-bold">{currentJob.department}</span>
                <h3 className="text-lg sm:text-xl font-extrabold mt-2 truncate">{currentJob.title}</h3>
                <p className="text-xs text-emerald-300 font-semibold mt-1">
                  {currentJob.salaryRange} • {currentJob.location}
                </p>
              </div>
              <button onClick={() => setJdModalOpen(false)} className="shrink-0 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 min-h-0 p-6 overflow-y-auto custom-scrollbar space-y-5 text-sm text-slate-700">
              <div>
                <h4 className="font-bold text-slate-900 mb-2">Mô tả công việc</h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 list-disc pl-5">
                  {(currentJob.responsibilities || []).map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-slate-900 mb-2">Yêu cầu ứng viên</h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 list-disc pl-5">
                  {(currentJob.requirements || []).map((req, i) => (
                    <li key={i}>{req}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-slate-900 mb-2">Quyền lợi &amp; Phúc lợi</h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600 list-disc pl-5">
                  {(currentJob.benefits || []).map((ben, i) => (
                    <li key={i}>{ben}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="shrink-0 px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-3">
              <button type="button" onClick={() => setJdModalOpen(false)} className="px-4 py-2.5 rounded-xl bg-slate-200/80 hover:bg-slate-300/80 text-slate-800 text-xs font-bold">
                Đóng
              </button>
              <button
                type="button"
                onClick={() => {
                  setJdModalOpen(false);
                  setApplyModalOpen(true);
                }}
                className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Ứng tuyển ngay</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: SUBMISSION SUCCESS */}
      {successModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 overflow-hidden" role="dialog" aria-modal="true">
          <div onClick={() => setSuccessModalOpen(false)} className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs" />
          <div className="relative z-10 w-full max-w-lg bg-white rounded-3xl p-7 sm:p-8 text-center shadow-2xl border border-slate-200">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <h3 className="text-2xl font-extrabold text-slate-900">Nộp hồ sơ thành công!</h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
              Hồ sơ của <strong className="text-slate-900">{submittedRecord.fullName}</strong> đã được đồng bộ trực tiếp vào hệ thống{' '}
              <strong>iHRONE HRMS / THLOne ATS</strong>.
            </p>

            <div className="mt-5 p-4 rounded-2xl bg-slate-50 border border-slate-200/90 text-left text-xs space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
                <span className="text-slate-500 font-medium">Mã hồ sơ:</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-sm font-extrabold text-brand-600">{submittedRecord.code}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await copyToClipboard(submittedRecord.code);
                      showToast(`Đã sao chép mã tra cứu hồ sơ: ${submittedRecord.code}`);
                    }}
                    className="p-1 rounded hover:bg-brand-100 text-brand-600"
                    title="Sao chép mã hồ sơ"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Vị trí &amp; Phòng ban:</span>
                <span className="font-bold text-slate-800 text-right">
                  {submittedRecord.position} ({submittedRecord.department})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Trạng thái tiếp nhận:</span>
                <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-700 font-bold">Mới nộp (new)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Chuyên viên HR phụ trách:</span>
                <span className="font-semibold text-slate-800">{submittedRecord.hrPic}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-2.5 justify-end">
              <Link
                to="/candidates"
                className="w-full sm:w-auto py-3 px-4 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold text-xs sm:text-sm text-center"
              >
                Xem trong iHRONE ATS →
              </Link>
              <button
                type="button"
                onClick={resetAfterSubmit}
                className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs sm:text-sm shadow-md"
              >
                Hoàn tất &amp; Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast.show && (
        <div className="fixed bottom-5 right-5 z-[70] flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-slate-900 text-white text-xs sm:text-sm font-medium shadow-2xl border border-slate-700">
          <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Check className="w-4 h-4" />
          </div>
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
