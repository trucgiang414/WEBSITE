import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  CalendarClock,
  CalendarDays,
  ExternalLink,
  FileUser,
  Filter,
  Globe,
  LayoutDashboard,
  PieChart,
  Plus,
  Sparkles,
  Zap,
} from 'lucide-react';
import AppShell from '../components/Layout/AppShell';
import { DashboardBannerIllustration } from '../components/Illustrations/BannerIllustrations';
import { useRecruitment } from '../context/RecruitmentContext';
import { ATS_STAGES } from '../data/seedData';
import { getInitials } from '../utils/helpers';

const I18N = {
  VI: {
    breadcrumb: 'Tổng quan tuyển dụng',
    heroTitle: 'Tổng quan Tuyển dụng',
    heroSubtitle:
      'Theo dõi toàn trình thu hút nhân tài từ Đơn tuyển dụng, Cổng Careers, Phễu ATS, Lịch phỏng vấn đến Ngân hàng ứng viên tiềm năng.',
    quickActionsTitle: 'Thao tác nhanh Tuyển dụng',
    openCareersBtn: 'Mở Cổng Careers',
    newReqBtn: 'Tạo đơn tuyển dụng',
    funnelTitle: 'Phễu chuyển đổi ứng viên (ATS Funnel)',
    sourceTitle: 'Hiệu quả nguồn ứng viên',
  },
  EN: {
    breadcrumb: 'Recruitment Overview',
    heroTitle: 'Recruitment Dashboard',
    heroSubtitle:
      'Track end-to-end hiring performance across Requisitions, Careers Portal, ATS Pipeline, Interviews, and Talent Pool.',
    quickActionsTitle: 'Quick Recruitment Actions',
    openCareersBtn: 'Open Careers Portal',
    newReqBtn: 'New Requisition',
    funnelTitle: 'Candidate Conversion Funnel (ATS)',
    sourceTitle: 'Application Sources & AI Match',
  },
  KR: {
    breadcrumb: '채용 현황 요약',
    heroTitle: '채용 통합 대시보드',
    heroSubtitle:
      '채용 요청서, 커리어 포털, ATS 파이프라인, 면접 일정 및 인재풀 현황을 한눈에 파악합니다.',
    quickActionsTitle: '채용 빠른 실행',
    openCareersBtn: '채용 포털 열기',
    newReqBtn: '신규 채용 공고',
    funnelTitle: '지원자 전환 퍼널 (ATS)',
    sourceTitle: '지원 경로 및 AI 매칭 분석',
  },
};

export default function DashboardPage() {
  const { lang, requisitions, setRequisitions, applications, interviews, talentPool, todayDate, showToast } =
    useRecruitment();
  const [keyword, setKeyword] = useState('');

  const t = I18N[lang] || I18N.VI;

  const metrics = useMemo(() => {
    const openReqs = requisitions.filter((r) => r.approvalStatus !== 'expired');
    const publishedReqs = requisitions.filter((r) => r.isPublished);
    const pendingReqs = requisitions.filter((r) => r.approvalStatus === 'pending');
    const totalHeadcount = openReqs.reduce((s, r) => s + Number(r.headcount || 0), 0);
    const totalHired = openReqs.reduce((s, r) => s + Number(r.hiredCount || 0), 0);
    const fillRate = totalHeadcount ? Math.round((totalHired / totalHeadcount) * 100) : 0;

    const newAppsCount = applications.filter((a) => a.stage === 'new' || a.stage === 'screening').length;
    const todayIvs = interviews.filter((i) => i.date === todayDate && i.status !== 'cancelled');
    const pendingConfirmIvs = interviews.filter((i) => i.status === 'pending_confirm').length;
    const offerOrHiredCount = applications.filter((a) => a.stage === 'offer' || a.stage === 'hired').length;
    const onboardedCount = applications.filter((a) => a.isOnboarded).length;
    const avgAi = applications.length
      ? Math.round(applications.reduce((s, a) => s + Number(a.aiMatch || 0), 0) / applications.length)
      : 0;

    return {
      openReqs,
      publishedReqs,
      pendingReqs,
      totalHeadcount,
      totalHired,
      fillRate,
      newAppsCount,
      todayIvs,
      pendingConfirmIvs,
      offerOrHiredCount,
      onboardedCount,
      avgAi,
    };
  }, [applications, interviews, requisitions, todayDate]);

  const funnelStages = useMemo(() => {
    const stages = ATS_STAGES.filter((s) => s.key !== 'rejected');
    const maxCount = Math.max(1, ...stages.map((s) => applications.filter((a) => a.stage === s.key).length));
    return stages.map((s) => {
      const count = applications.filter((a) => a.stage === s.key).length;
      const pctOfTotal = applications.length ? Math.round((count / applications.length) * 100) : 0;
      const barWidth = count === 0 ? 0 : Math.max(8, Math.round((count / maxCount) * 100));
      return { ...s, count, pctOfTotal, barWidth };
    });
  }, [applications]);

  const sourceBreakdown = useMemo(() => {
    const map = {};
    applications.forEach((a) => {
      const src = a.source || 'Khác';
      if (!map[src]) map[src] = { count: 0, totalMatch: 0 };
      map[src].count += 1;
      map[src].totalMatch += Number(a.aiMatch || 85);
    });
    const colors = ['bg-brand-600', 'bg-emerald-500', 'bg-sky-500', 'bg-amber-500', 'bg-purple-500'];
    return Object.entries(map)
      .sort((a, b) => b[1].count - a[1].count)
      .map(([src, info], idx) => ({
        src,
        count: info.count,
        pct: applications.length ? Math.round((info.count / applications.length) * 100) : 0,
        avgMatch: Math.round(info.totalMatch / info.count),
        color: colors[idx % colors.length],
      }));
  }, [applications]);

  const kw = keyword.trim().toLowerCase();

  const upcomingInterviews = useMemo(
    () =>
      interviews
        .filter((i) => i.status !== 'cancelled' && i.date >= todayDate)
        .filter((i) => !kw || i.candidateName.toLowerCase().includes(kw) || i.position.toLowerCase().includes(kw))
        .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime))
        .slice(0, 5),
    [interviews, kw, todayDate]
  );

  const quickRequisitions = useMemo(
    () =>
      requisitions
        .filter((r) => r.approvalStatus !== 'expired')
        .filter((r) => !kw || r.titleVi.toLowerCase().includes(kw) || r.code.toLowerCase().includes(kw))
        .sort((a, b) => (a.approvalStatus === 'pending' ? -1 : 1) - (b.approvalStatus === 'pending' ? -1 : 1))
        .slice(0, 5),
    [kw, requisitions]
  );

  const recentApps = useMemo(
    () =>
      applications
        .filter(
          (a) =>
            !kw ||
            a.fullName.toLowerCase().includes(kw) ||
            a.position.toLowerCase().includes(kw) ||
            a.code.toLowerCase().includes(kw)
        )
        .slice(0, 4),
    [applications, kw]
  );

  const approveAndPublish = (reqId) => {
    let targetCode = '';
    setRequisitions((prev) =>
      prev.map((r) => {
        if (r.id === reqId) {
          targetCode = r.code;
          return { ...r, approvalStatus: 'approved', isPublished: true };
        }
        return r;
      })
    );
    if (targetCode) {
      showToast(`Đã phê duyệt ${targetCode} và xuất bản lên Cổng Careers!`);
    }
  };

  return (
    <AppShell
      activeMenu="dashboard"
      breadcrumbTitle={t.breadcrumb}
      searchValue={keyword}
      onSearchChange={setKeyword}
      searchPlaceholder="Tìm ứng viên, vị trí..."
    >
      {/* Banner Header with Flat-3D Illustration */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-white via-[#F5F8FF] to-[#E6EEFF] border border-slate-200/80 shadow-card px-5 py-5 sm:px-7 sm:py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="pointer-events-none absolute -right-12 -top-12 w-60 h-60 rounded-full bg-brand-400/10 blur-2xl" />
        <div className="pointer-events-none absolute right-48 -bottom-14 w-48 h-48 rounded-full bg-blue-400/10 blur-xl" />

        <div className="relative z-10 flex items-start sm:items-center gap-4 min-w-0 max-w-2xl">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-brand-50 border border-brand-100 text-brand-600 flex items-center justify-center shrink-0 shadow-2xs">
            <LayoutDashboard className="w-6 h-6 sm:w-7 sm:h-7" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">{t.heroTitle}</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-bold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                THLOne Recruitment Suite
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{t.heroSubtitle}</p>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-end shrink-0">
          <DashboardBannerIllustration />
        </div>
      </section>

      {/* KPI Summary Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Link
          to="/requisitions"
          className="group bg-white rounded-2xl border border-slate-200/80 shadow-card hover:shadow-soft hover:border-brand-300 p-5 transition-all flex items-start justify-between gap-3"
        >
          <div>
            <div className="text-xs font-semibold text-slate-500">Đơn tuyển dụng &amp; Đăng Web</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1.5">
              {metrics.publishedReqs.length}{' '}
              <span className="text-sm font-semibold text-slate-400">/ {metrics.openReqs.length} mở</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1.5">
              <span className="text-emerald-600 font-bold">{metrics.fillRate}% chỉ tiêu</span> ({metrics.totalHired}/
              {metrics.totalHeadcount} NS) • {metrics.pendingReqs.length} chờ duyệt
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl border bg-brand-50 text-brand-600 border-brand-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Globe className="w-5 h-5" />
          </div>
        </Link>

        <Link
          to="/candidates"
          className="group bg-white rounded-2xl border border-slate-200/80 shadow-card hover:shadow-soft hover:border-brand-300 p-5 transition-all flex items-start justify-between gap-3"
        >
          <div>
            <div className="text-xs font-semibold text-slate-500">Hồ sơ ứng viên (ATS)</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1.5">{applications.length}</div>
            <div className="text-[11px] text-slate-500 mt-1.5">
              <span className="text-sky-600 font-bold">{metrics.newAppsCount} hồ sơ mới/sàng lọc</span> đang chờ xử lý
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl border bg-sky-50 text-sky-600 border-sky-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <FileUser className="w-5 h-5" />
          </div>
        </Link>

        <Link
          to="/interviews"
          className="group bg-white rounded-2xl border border-slate-200/80 shadow-card hover:shadow-soft hover:border-brand-300 p-5 transition-all flex items-start justify-between gap-3"
        >
          <div>
            <div className="text-xs font-semibold text-slate-500">Lịch phỏng vấn hôm nay</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1.5">
              {metrics.todayIvs.length}{' '}
              <span className="text-sm font-semibold text-slate-400">
                / {interviews.filter((i) => i.status !== 'cancelled').length} lịch
              </span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1.5">
              <span className="text-amber-600 font-bold">{metrics.pendingConfirmIvs} lịch chờ XN</span> • Đồng bộ Meet
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl border bg-amber-50 text-amber-600 border-amber-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <CalendarDays className="w-5 h-5" />
          </div>
        </Link>

        <Link
          to="/talent-pool"
          className="group bg-white rounded-2xl border border-slate-200/80 shadow-card hover:shadow-soft hover:border-brand-300 p-5 transition-all flex items-start justify-between gap-3"
        >
          <div>
            <div className="text-xs font-semibold text-slate-500">Offer &amp; Ngân hàng ứng viên</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1.5">
              {metrics.offerOrHiredCount}{' '}
              <span className="text-sm font-semibold text-slate-400">Offer/Tuyển</span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1.5">
              <span className="text-emerald-600 font-bold">{metrics.onboardedCount} đã nhận việc</span> •{' '}
              {talentPool.length} hồ sơ Talent Pool
            </div>
          </div>
          <div className="w-11 h-11 rounded-2xl border bg-emerald-50 text-emerald-600 border-emerald-100 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            <Award className="w-5 h-5" />
          </div>
        </Link>
      </section>

      {/* Quick Actions Bar (Below KPI, Above Funnel & Sources) */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-card px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-slate-700">
          <span className="w-7 h-7 rounded-lg bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4" />
          </span>
          <span>{t.quickActionsTitle}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/careers"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs sm:text-sm font-bold shadow-2xs transition-all"
          >
            <ExternalLink className="w-4 h-4 text-emerald-600" />
            <span>{t.openCareersBtn}</span>
          </Link>
          <Link
            to="/requisitions?create=1"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>{t.newReqBtn}</span>
          </Link>
        </div>
      </section>

      {/* Funnel & Sources */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 shadow-card p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <Filter className="w-4 h-4 text-brand-600" />
                <span>{t.funnelTitle}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Nhấp vào từng giai đoạn để mở trực tiếp danh sách trên bảng ATS</p>
            </div>
            <Link to="/candidates" className="text-xs font-bold text-brand-600 hover:underline flex items-center gap-1">
              <span>Xem bảng Kanban</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="py-4 space-y-3">
            {funnelStages.map((s) => (
              <Link
                key={s.key}
                to={`/candidates?stage=${s.key}`}
                className="block group p-2 -mx-2 rounded-xl hover:bg-slate-50 transition-colors"
              >
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-bold text-slate-700 group-hover:text-brand-700">{s.label}</span>
                  <span className="font-bold text-slate-900">
                    {s.count} hồ sơ <span className="text-slate-400 font-medium">({s.pctOfTotal}%)</span>
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`${s.barClass} h-full rounded-full transition-all duration-500`} style={{ width: `${s.barWidth}%` }} />
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-card p-5 sm:p-6 flex flex-col justify-between space-y-5">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <PieChart className="w-4 h-4 text-emerald-600" />
                <span>{t.sourceTitle}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Phân bổ hồ sơ theo kênh thu hút &amp; chất lượng AI Match</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-extrabold">
              AI Match TB: {metrics.avgAi}%
            </span>
          </div>

          <div className="space-y-3">
            {sourceBreakdown.map((item) => (
              <div key={item.src} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 font-semibold text-slate-700">
                    <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                    <span>{item.src}</span>
                  </div>
                  <div className="text-slate-600">
                    <strong className="text-slate-900">{item.count}</strong> ({item.pct}%) • AI{' '}
                    <span className="text-emerald-600 font-bold">{item.avgMatch}%</span>
                  </div>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className={`${item.color} h-full rounded-full`} style={{ width: `${item.pct}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2.5">
            <Link to="/talent-pool" className="p-3 rounded-xl bg-brand-50/70 hover:bg-brand-100/70 border border-brand-100 transition-colors">
              <div className="text-[11px] font-semibold text-brand-700">Ngân hàng ứng viên</div>
              <div className="text-lg font-extrabold text-brand-950 mt-0.5">{talentPool.length} hồ sơ</div>
            </Link>
            <Link to="/careers" className="p-3 rounded-xl bg-emerald-50/70 hover:bg-emerald-100/70 border border-emerald-100 transition-colors">
              <div className="text-[11px] font-semibold text-emerald-700">Tin đang đăng Web</div>
              <div className="text-lg font-extrabold text-emerald-950 mt-0.5">{metrics.publishedReqs.length} vị trí</div>
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom Operational Row */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 bg-white rounded-2xl border border-slate-200/80 shadow-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-brand-600" />
                <span>Lịch phỏng vấn hôm nay &amp; sắp tới</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Hôm nay: Thứ Năm, 17/12/2026</p>
            </div>
            <Link to="/interviews" className="text-xs font-bold text-brand-600 hover:underline">
              Mở lịch đầy đủ →
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingInterviews.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">Không có lịch phỏng vấn sắp tới phù hợp từ khóa.</div>
            ) : (
              upcomingInterviews.map((iv) => {
                const isToday = iv.date === todayDate;
                const dateParts = iv.date.split('-');
                const dateVn = `${dateParts[2]}/${dateParts[1]}`;
                return (
                  <div
                    key={iv.id}
                    className={`p-3.5 rounded-xl border ${
                      isToday ? 'border-brand-200 bg-brand-50/30' : 'border-slate-200/80 bg-slate-50/60'
                    } flex items-start justify-between gap-3`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className={`w-10 h-10 rounded-xl ${iv.avatarBg || 'bg-brand-600'} text-white font-bold text-xs flex items-center justify-center shrink-0`}>
                        {getInitials(iv.candidateName)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">{iv.candidateName}</span>
                          {isToday && <span className="px-1.5 py-0.5 rounded bg-brand-600 text-white text-[10px] font-bold">Hôm nay</span>}
                        </div>
                        <div className="text-xs text-slate-600 truncate">
                          {iv.position} • {iv.round}
                        </div>
                        <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[11px] text-slate-500">
                          <span className="font-semibold text-slate-700">
                            {dateVn} • {iv.startTime} - {iv.endTime}
                          </span>
                          <span>•</span>
                          <span className={iv.format === 'online' ? 'text-sky-600 font-semibold' : 'text-purple-600 font-semibold'}>
                            {iv.format === 'online' ? 'Google Meet' : 'Trực tiếp VP'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      {iv.status === 'confirmed' ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">Đã xác nhận</span>
                      ) : iv.status === 'completed' ? (
                        <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold">Hoàn thành</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">Chờ xác nhận</span>
                      )}
                      <Link to="/interviews" className="text-[11px] font-bold text-brand-600 hover:underline">
                        Chi tiết →
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="xl:col-span-7 space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-amber-600" />
                  <span>Đơn tuyển dụng &amp; Chờ duyệt đăng Web</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Theo dõi tiến độ chỉ tiêu và duyệt xuất bản nhanh lên Cổng Careers</p>
              </div>
              <Link to="/requisitions" className="text-xs font-bold text-brand-600 hover:underline">
                Quản lý tất cả →
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {quickRequisitions.map((req) => {
                const pct = req.headcount ? Math.min(100, Math.round((req.hiredCount / req.headcount) * 100)) : 0;
                return (
                  <div key={req.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-brand-600">{req.code}</span>
                        {req.isPublished ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                            Đang đăng Web
                          </span>
                        ) : req.approvalStatus === 'pending' ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold">
                            Chờ duyệt
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-bold">
                            Nháp / Ẩn
                          </span>
                        )}
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-slate-900 truncate mt-0.5">{req.titleVi}</div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-0.5">
                        <span>{req.department}</span>
                        <span>•</span>
                        <span>
                          Chỉ tiêu: <strong className="text-slate-700">{req.hiredCount}/{req.headcount}</strong> ({pct}%)
                        </span>
                        <span>•</span>
                        <span>
                          <strong className="text-slate-700">{req.cvCount}</strong> CV
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {req.approvalStatus === 'pending' ? (
                        <button
                          type="button"
                          onClick={() => approveAndPublish(req.id)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-colors"
                        >
                          Duyệt &amp; Đăng
                        </button>
                      ) : (
                        <Link
                          to={`/careers?job=${encodeURIComponent(req.titleVi)}`}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-brand-50 text-slate-700 hover:text-brand-700 text-[11px] font-bold transition-colors"
                        >
                          Xem Web
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-sky-600" />
                  <span>Hồ sơ ứng tuyển mới nhất (ATS)</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Tự động cập nhật khi ứng viên nộp đơn từ Cổng Careers</p>
              </div>
              <Link to="/candidates" className="text-xs font-bold text-brand-600 hover:underline">
                Xử lý hồ sơ →
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {recentApps.map((app) => {
                const st = ATS_STAGES.find((s) => s.key === app.stage) || ATS_STAGES[0];
                return (
                  <div key={app.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-xl ${app.avatarBg || 'bg-brand-600'} text-white font-bold text-xs flex items-center justify-center shrink-0`}>
                        {getInitials(app.fullName)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">{app.fullName}</span>
                          <span className="font-mono text-[10px] text-slate-400">{app.code}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {app.position} • Nguồn: {app.source} • {app.appliedDate}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-extrabold">
                        {app.aiMatch}% AI
                      </span>
                      <span className={`px-2 py-0.5 rounded-full border ${st.badgeClass} text-[10px] font-bold hidden sm:inline-flex`}>
                        {st.label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
