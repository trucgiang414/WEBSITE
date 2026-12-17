import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_COMPANY_INFO,
  SEED_APPLICATIONS,
  SEED_INTERVIEWS,
  SEED_REQUISITIONS,
  SEED_TALENT_POOL,
  TODAY_DATE,
} from '../data/seedData';
import { extractListItems } from '../utils/helpers';

const STORAGE_KEY = 'ihrone_recruitment_suite_v2';

function createInitialState() {
  return {
    version: 2,
    lang: 'VI',
    requisitions: JSON.parse(JSON.stringify(SEED_REQUISITIONS)),
    applications: JSON.parse(JSON.stringify(SEED_APPLICATIONS)),
    interviews: JSON.parse(JSON.stringify(SEED_INTERVIEWS)),
    talentPool: JSON.parse(JSON.stringify(SEED_TALENT_POOL)),
  };
}

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw);
    const fallback = createInitialState();
    return {
      ...fallback,
      ...parsed,
      requisitions: Array.isArray(parsed.requisitions) ? parsed.requisitions : fallback.requisitions,
      applications: Array.isArray(parsed.applications) ? parsed.applications : fallback.applications,
      interviews: Array.isArray(parsed.interviews) ? parsed.interviews : fallback.interviews,
      talentPool: Array.isArray(parsed.talentPool) ? parsed.talentPool : fallback.talentPool,
    };
  } catch {
    return createInitialState();
  }
}

const RecruitmentContext = createContext(null);

export function RecruitmentProvider({ children }) {
  const [state, setState] = useState(() => loadInitialState());
  const [toast, setToast] = useState({ show: false, message: '' });
  const toastTimerRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const showToast = useCallback((message) => {
    setToast({ show: true, message });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 3200);
  }, []);

  const setLang = useCallback((lang) => {
    const valid = ['VI', 'EN', 'KR'].includes(lang) ? lang : 'VI';
    setState((prev) => ({ ...prev, lang: valid }));
  }, []);

  const setRequisitions = useCallback((updater) => {
    setState((prev) => ({
      ...prev,
      requisitions: typeof updater === 'function' ? updater(prev.requisitions) : updater,
    }));
  }, []);

  const setApplications = useCallback((updater) => {
    setState((prev) => ({
      ...prev,
      applications: typeof updater === 'function' ? updater(prev.applications) : updater,
    }));
  }, []);

  const setInterviews = useCallback((updater) => {
    setState((prev) => ({
      ...prev,
      interviews: typeof updater === 'function' ? updater(prev.interviews) : updater,
    }));
  }, []);

  const setTalentPool = useCallback((updater) => {
    setState((prev) => ({
      ...prev,
      talentPool: typeof updater === 'function' ? updater(prev.talentPool) : updater,
    }));
  }, []);

  const addApplication = useCallback((appPayload) => {
    setState((prev) => {
      const posLower = (appPayload.position || '').toLowerCase();
      const updatedReqs = prev.requisitions.map((r) => {
        const titleVi = (r.titleVi || '').toLowerCase();
        const titleEn = (r.titleEn || '').toLowerCase();
        const isMatch =
          titleVi === posLower ||
          titleEn === posLower ||
          titleVi.includes(posLower) ||
          posLower.includes(titleVi.split('(')[0].trim());
        return isMatch ? { ...r, cvCount: Number(r.cvCount || 0) + 1 } : r;
      });
      return {
        ...prev,
        requisitions: updatedReqs,
        applications: [appPayload, ...prev.applications],
      };
    });
  }, []);

  const addInterview = useCallback((ivPayload) => {
    setState((prev) => ({
      ...prev,
      interviews: [ivPayload, ...prev.interviews],
    }));
  }, []);

  const addToTalentPool = useCallback((candidate) => {
    let added = false;
    setState((prev) => {
      const exists = prev.talentPool.some(
        (t) =>
          (t.email && candidate.email && t.email.toLowerCase() === candidate.email.toLowerCase()) ||
          (t.fullName &&
            candidate.fullName &&
            t.fullName.toLowerCase() === candidate.fullName.toLowerCase() &&
            t.targetRole === candidate.targetRole)
      );
      if (exists) return prev;
      added = true;
      return {
        ...prev,
        talentPool: [candidate, ...prev.talentPool],
      };
    });
    return added;
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    showToast('Đã khôi phục toàn bộ dữ liệu Tuyển dụng về trạng thái mẫu!');
  }, [showToast]);

  const sidebarCounts = useMemo(() => {
    const todayInterviewsCount = state.interviews.filter(
      (i) => i.date === TODAY_DATE && i.status !== 'cancelled'
    ).length;
    const publishedCount = state.requisitions.filter((r) => r.isPublished).length;
    return {
      requisitionsCount: state.requisitions.length,
      publishedCount,
      applicationsCount: state.applications.length,
      todayInterviewsCount,
      talentPoolCount: state.talentPool.length,
    };
  }, [state.applications.length, state.interviews, state.requisitions, state.talentPool.length]);

  const publishedCareersJobs = useMemo(() => {
    const publishedReqs = state.requisitions.filter((r) => r.isPublished);
    const avatarPalette = [
      'bg-brand-600',
      'bg-indigo-600',
      'bg-emerald-600',
      'bg-amber-600',
      'bg-teal-600',
      'bg-sky-600',
    ];
    return publishedReqs.map((req, idx) => {
      const salary =
        req.salaryDisplayMode === 'negotiable' || (!req.salaryFrom && !req.salaryTo)
          ? 'Cạnh tranh / Thỏa thuận'
          : `${req.salaryFrom || ''} - ${req.salaryTo || ''} ${req.salaryCurrency || 'Triệu VNĐ'}`.trim();
      const responsibilities = extractListItems(req.descriptionHtml);
      const requirements = extractListItems(req.requirementsHtml);
      const benefits = extractListItems(req.benefitsHtml);
      return {
        reqCode: req.code,
        title: req.titleVi,
        titleEn: req.titleEn || req.titleVi,
        titleKr: req.titleKr || req.titleVi,
        department: req.department,
        level: req.level || 'Middle',
        location: req.locations && req.locations.length ? req.locations[0] : 'TP.HCM',
        allLocations: req.locations || ['TP.HCM'],
        workMode: req.workType || 'Full-time',
        salaryRange: salary,
        hrPic: req.recruiter || 'Huỳnh Ngọc Yến',
        deadline: req.deadline || '2027-01-31',
        isUrgent: Boolean(req.isUrgent),
        isFeatured: Boolean(req.isFeatured),
        avatarBg: avatarPalette[idx % avatarPalette.length],
        summary: responsibilities[0] || req.seoTitle || req.titleVi,
        suggestedSkills: req.tags && req.tags.length ? req.tags : ['HRMS', 'Enterprise'],
        responsibilities: responsibilities.length
          ? responsibilities
          : ['Thực hiện các nhiệm vụ chuyên môn theo phân công của Trưởng bộ phận.'],
        requirements: requirements.length
          ? requirements
          : ['Tốt nghiệp chuyên ngành phù hợp, chủ động và có tinh thần trách nhiệm cao.'],
        benefits: benefits.length
          ? benefits
          : ['Thu nhập cạnh tranh, thưởng KPI & đầy đủ chế độ BHXH theo quy định.'],
        companyOverviewHtml: req.companyOverviewHtml || DEFAULT_COMPANY_INFO.companyOverviewHtml,
        workingHoursHtml: req.workingHoursHtml || DEFAULT_COMPANY_INFO.workingHoursHtml,
        contactInfoHtml: req.contactInfoHtml || DEFAULT_COMPANY_INFO.contactInfoHtml,
      };
    });
  }, [state.requisitions]);

  const value = useMemo(
    () => ({
      todayDate: TODAY_DATE,
      lang: state.lang,
      setLang,
      requisitions: state.requisitions,
      setRequisitions,
      applications: state.applications,
      setApplications,
      interviews: state.interviews,
      setInterviews,
      talentPool: state.talentPool,
      setTalentPool,
      addApplication,
      addInterview,
      addToTalentPool,
      resetDemoData,
      sidebarCounts,
      publishedCareersJobs,
      toast,
      showToast,
    }),
    [
      state,
      setLang,
      setRequisitions,
      setApplications,
      setInterviews,
      setTalentPool,
      addApplication,
      addInterview,
      addToTalentPool,
      resetDemoData,
      sidebarCounts,
      publishedCareersJobs,
      toast,
      showToast,
    ]
  );

  return <RecruitmentContext.Provider value={value}>{children}</RecruitmentContext.Provider>;
}

export function useRecruitment() {
  const ctx = useContext(RecruitmentContext);
  if (!ctx) throw new Error('useRecruitment must be used inside RecruitmentProvider');
  return ctx;
}
