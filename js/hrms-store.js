/**
 * iHRONE HRMS - Recruitment Suite Shared Data Store (Vanilla JS + localStorage)
 * Đồng bộ dữ liệu thời gian thực giữa:
 * - Tổng quan Tuyển dụng (index.html)
 * - Đơn tuyển dụng & Đăng Web (requisitions.html)
 * - Hồ sơ ứng viên ATS (candidates.html)
 * - Lịch phỏng vấn (interviews.html)
 * - Ngân hàng ứng viên (talent-pool.html)
 * - Cổng Careers công khai (careers.html)
 */
(function (global) {
    'use strict';

    const STORAGE_KEY = 'ihrone_recruitment_suite_v2';
    const TODAY_DATE = '2026-12-17';

    const DEFAULT_COMPANY_INFO = {
        companyOverviewHtml: '<ul><li><strong>THLOne Vietnam</strong> (Hệ sinh thái <em>iHRONE HRMS</em> &amp; <em>BizOne Groupware</em>) là doanh nghiệp công nghệ hàng đầu chuyên phát triển giải pháp chuyển đổi số quản trị nguồn nhân lực, chấm công, tiền lương và phê duyệt điện tử cho các tập đoàn &amp; doanh nghiệp FDI.</li><li>Quy mô <strong>500+ nhân sự</strong> với trụ sở chính tại TP.HCM, chi nhánh Hà Nội, Đà Nẵng và trung tâm R&amp;D liên kết Seoul (Hàn Quốc).</li></ul>',
        workingHoursHtml: '<ul><li><strong>Thứ Hai – Thứ Sáu:</strong> 08:30 – 17:30 (Nghỉ trưa 12:00 – 13:30), nghỉ Thứ Bảy &amp; Chủ Nhật.</li><li>Hỗ trợ chế độ làm việc <strong>Hybrid linh hoạt</strong> theo đặc thù dự án.</li></ul>',
        contactInfoHtml: '<ul><li><strong>Bộ phận Thu hút Nhân tài (Talent Acquisition)</strong> — Công ty TNHH THLOne Việt Nam</li><li>Email nhận hồ sơ: <strong>careers@thlone.vn</strong> | Hotline / Zalo HR: <strong>(028) 7300 8899</strong> (Ext: 102)</li><li>Địa chỉ phỏng vấn: Tầng 12, Tòa nhà Enterprise Tower, TP. Thủ Đức, TP. Hồ Chí Minh</li></ul>'
    };

    const SEED_REQUISITIONS = [
        {
            id: 1,
            code: 'REQ-2026-014',
            titleVi: 'Senior Full-stack Developer (.NET Core / ReactJS)',
            titleEn: 'Senior Full-stack Developer (.NET Core / ReactJS)',
            titleKr: '시니어 풀스택 개발자 (.NET / React)',
            seoTitle: 'Senior Full-stack Developer (.NET Core / ReactJS) - Thu nhập tới 38 Triệu',
            department: 'Công nghệ thông tin',
            level: 'Senior',
            workType: 'Full-time',
            headcount: 4,
            hiredCount: 2,
            cvCount: 28,
            targetOnboardDate: '2027-01-10',
            reason: 'Mở rộng dự án / nhà máy',
            hiringManager: 'Nguyễn Hoàng Phúc',
            recruiter: 'Huỳnh Ngọc Yến',
            approver: 'Choi Jong Sou (Giám đốc)',
            locations: ['TP.HCM - Tòa nhà Enterprise Tower, TP. Thủ Đức', 'Hà Nội', 'Remote'],
            coverImage: '',
            coverImageName: '',
            coverImageSize: '',
            salaryDisplayMode: 'range',
            salaryFrom: '25',
            salaryTo: '38',
            salaryCurrency: 'Triệu VNĐ',
            approvalStatus: 'approved',
            isPublished: true,
            publishStartDate: '2026-12-01',
            deadline: '2027-01-25',
            isUrgent: true,
            isFeatured: true,
            requireCv: true,
            screeningQuestion: 'Bạn có bao nhiêu năm kinh nghiệm thực tế với ASP.NET Core và ReactJS?',
            tags: ['.NET 8', 'ReactJS', 'TypeScript', 'MS SQL Server', 'Microservices'],
            descriptionHtml: '<ul><li>Tham gia phát triển các phân hệ cốt lõi của hệ thống quản trị nhân sự doanh nghiệp <strong>iHRONE HRMS</strong> &amp; <strong>BizOne E-Approval</strong>.</li><li>Thiết kế và tối ưu RESTful API hiệu năng cao phục vụ hàng chục nghìn người dùng đồng thời.</li><li>Xây dựng giao diện Web Portal hiện đại, chuẩn Responsive bằng ReactJS, TypeScript và Tailwind CSS.</li></ul>',
            requirementsHtml: '<ul><li>Từ <strong>3 năm kinh nghiệm</strong> phát triển phần mềm với C# / .NET Core và ReactJS.</li><li>Nắm vững kiến trúc Clean Architecture, Entity Framework Core và tối ưu hóa truy vấn SQL Server.</li><li>Tư duy giải quyết vấn đề tốt, chủ động trong công việc nhóm Agile/Scrum.</li></ul>',
            benefitsHtml: '<ul><li>Mức lương <strong>25 - 38 Triệu VNĐ</strong> + Thưởng dự án quý &amp; Lương tháng 13.</li><li>Cấp MacBook Pro / Laptop cấu hình cao, làm việc Hybrid linh hoạt.</li><li>Bảo hiểm sức khỏe PVI Care và cơ hội công tác đào tạo tại Seoul, Hàn Quốc.</li></ul>',
            companyOverviewHtml: '<ul><li><strong>THLOne Vietnam</strong> (Hệ sinh thái iHRONE HRMS &amp; BizOne Groupware) là đơn vị tiên phong cung cấp giải pháp chuyển đổi số quản trị nguồn nhân lực cho các tập đoàn &amp; doanh nghiệp FDI.</li><li>Quy mô 500+ nhân sự tại TP.HCM, Hà Nội, Đà Nẵng và trung tâm R&amp;D liên kết Seoul (Hàn Quốc).</li></ul>',
            workingHoursHtml: '<ul><li>Thứ Hai – Thứ Sáu: <strong>08:30 – 17:30</strong> (Nghỉ trưa 12:00 – 13:30), nghỉ Thứ Bảy &amp; Chủ Nhật.</li><li>Hỗ trợ làm việc Hybrid linh hoạt 2 ngày/tháng.</li></ul>',
            contactInfoHtml: '<ul><li>Chuyên viên phụ trách: <strong>Ms. Huỳnh Ngọc Yến</strong> (Talent Acquisition Lead)</li><li>Email: <strong>careers@thlone.vn</strong> | Điện thoại: <strong>(028) 7300 8899</strong> (Ext: 102)</li><li>Địa điểm: Tầng 12, Tòa nhà Enterprise Tower, TP. Thủ Đức, TP.HCM</li></ul>'
        },
        {
            id: 2,
            code: 'REQ-2026-015',
            titleVi: 'Kỹ sư Quản lý Chất lượng (QC Engineer)',
            titleEn: 'Quality Control Engineer (QC)',
            titleKr: '품질관리 엔지니어 (QC)',
            seoTitle: 'Kỹ sư Quản lý Chất lượng (QC Engineer) - Nhà máy Đồng Nai',
            department: 'Sản xuất & Kỹ thuật',
            level: 'Middle',
            workType: 'Full-time',
            headcount: 6,
            hiredCount: 3,
            cvCount: 19,
            targetOnboardDate: '2027-01-05',
            reason: 'Mở rộng dự án / nhà máy',
            hiringManager: 'Park Sung Min',
            recruiter: 'Trần Thị Nhi',
            approver: 'Choi Jong Sou (Giám đốc)',
            locations: ['Nhà máy Đồng Nai - Lô B12, KCN Amata', 'TP.HCM'],
            coverImage: '',
            coverImageName: '',
            coverImageSize: '',
            salaryDisplayMode: 'range',
            salaryFrom: '16',
            salaryTo: '24',
            salaryCurrency: 'Triệu VNĐ',
            approvalStatus: 'approved',
            isPublished: true,
            publishStartDate: '2026-12-05',
            deadline: '2027-01-20',
            isUrgent: true,
            isFeatured: false,
            requireCv: true,
            screeningQuestion: 'Bạn đã từng làm việc tại nhà máy sản xuất linh kiện điện tử / cơ khí chính xác chưa?',
            tags: ['ISO 9001:2015', 'IQC / PQC / OQC', '7 QC Tools', 'FMEA / APQP'],
            descriptionHtml: '<ul><li>Kiểm soát chất lượng nguyên vật liệu đầu vào (IQC), trong quá trình sản xuất (PQC) và thành phẩm xuất xưởng (OQC) tại Nhà máy Đồng Nai.</li><li>Phân tích nguyên nhân lỗi sản phẩm bằng 7 công cụ QC, lập báo cáo 8D và theo dõi hành động khắc phục phòng ngừa (CAPA).</li><li>Phối hợp với bộ phận Sản xuất và Kỹ thuật duy trì tiêu chuẩn ISO 9001 &amp; IATF 16949.</li></ul>',
            requirementsHtml: '<ul><li>Tốt nghiệp Cao đẳng / Đại học chuyên ngành Kỹ thuật, Cơ khí, Điện tử hoặc Quản lý chất lượng.</li><li>Tối thiểu <strong>2 năm kinh nghiệm QC</strong> tại các nhà máy sản xuất FDI.</li><li>Đọc hiểu bản vẽ kỹ thuật và sử dụng thành thạo thiết bị đo lường (CMM, thước cặp, panme).</li></ul>',
            benefitsHtml: '<ul><li>Thu nhập <strong>16 - 24 Triệu VNĐ</strong> + Phụ cấp chuyên cần, phụ cấp nhà ở và xe đưa đón từ TP.HCM.</li><li>Đóng BHXH 100% lương chính thức, thưởng hiệu suất hàng quý.</li><li>Môi trường nhà máy hiện đại chuẩn Hàn Quốc, lộ trình thăng tiến lên QC Leader.</li></ul>',
            companyOverviewHtml: '<ul><li>Khối Sản xuất &amp; Kỹ thuật <strong>THLOne Manufacturing</strong> vận hành dây chuyền linh kiện chính xác chuẩn Hàn Quốc với quy mô 1.200+ CBCNV tại KCN Amata, Đồng Nai.</li></ul>',
            workingHoursHtml: '<ul><li>Thứ Hai – Thứ Bảy (nghỉ 2 ngày Thứ Bảy cách tuần): <strong>08:00 – 17:00</strong>.</li><li>Có xe đưa đón nhân viên hàng ngày từ TP.HCM và Biên Hòa.</li></ul>',
            contactInfoHtml: '<ul><li>Chuyên viên phụ trách: <strong>Ms. Trần Thị Nhi</strong> (Phòng Nhân sự Nhà máy)</li><li>Email: <strong>tuyendung.nhamay@thlone.vn</strong> | Điện thoại: <strong>(0251) 389 6688</strong></li><li>Địa chỉ: Lô B12, KCN Amata, TP. Biên Hòa, Tỉnh Đồng Nai</li></ul>'
        },
        {
            id: 3,
            code: 'REQ-2026-016',
            titleVi: 'Chuyên viên Nhân sự Tiền lương (C&B Specialist)',
            titleEn: 'Compensation & Benefits Specialist',
            titleKr: '인사/급여 담당자 (C&B)',
            seoTitle: 'Chuyên viên Nhân sự Tiền lương (C&B Specialist) - Vận hành HRMS',
            department: 'Nhân sự',
            level: 'Middle',
            workType: 'Full-time',
            headcount: 2,
            hiredCount: 1,
            cvCount: 24,
            targetOnboardDate: '2027-01-15',
            reason: 'Tuyển mới theo kế hoạch định biên',
            hiringManager: 'Nguyễn Văn Hùng',
            recruiter: 'Huỳnh Ngọc Yến',
            approver: 'Nguyễn Văn Hùng (GĐ Nhân sự)',
            locations: ['TP.HCM'],
            coverImage: '',
            coverImageName: '',
            coverImageSize: '',
            salaryDisplayMode: 'range',
            salaryFrom: '18',
            salaryTo: '24',
            salaryCurrency: 'Triệu VNĐ',
            approvalStatus: 'approved',
            isPublished: true,
            publishStartDate: '2026-12-08',
            deadline: '2027-01-18',
            isUrgent: false,
            isFeatured: true,
            requireCv: true,
            screeningQuestion: 'Quy mô nhân sự lớn nhất bạn từng trực tiếp tính lương hàng tháng là bao nhiêu?',
            tags: ['C&B Operations', 'Thuế TNCN & BHXH', 'Luật Lao động', 'HRMS'],
            descriptionHtml: '<ul><li>Vận hành nghiệp vụ chấm công, kiểm soát tăng ca và tính lương hàng tháng cho hơn 500 nhân sự trên hệ thống iHRONE HRMS.</li><li>Thực hiện kê khai BHXH, BHYT, BHTN, đăng ký người phụ thuộc và quyết toán thuế TNCN định kỳ.</li><li>Tư vấn chính sách phúc lợi, soạn thảo hợp đồng lao động và đảm bảo tuân thủ Luật Lao động Việt Nam.</li></ul>',
            requirementsHtml: '<ul><li>Từ 2 năm kinh nghiệm chuyên sâu mảng C&amp;B tại doanh nghiệp quy mô 250+ nhân sự.</li><li>Thành thạo Excel nâng cao và phần mềm quản trị nhân sự HRM/ERP.</li><li>Cẩn thận, bảo mật thông tin tuyệt đối và kỹ năng giao tiếp khéo léo.</li></ul>',
            benefitsHtml: '<ul><li>Mức lương 18 - 24 Triệu VNĐ + Thưởng KPI quý và lương tháng 13.</li><li>Bảo hiểm sức khỏe cao cấp, du lịch công ty 5 sao hàng năm.</li></ul>',
            companyOverviewHtml: '<ul><li>THLOne Vietnam là công ty công nghệ phần mềm quản trị nhân sự &amp; chuyển đổi số doanh nghiệp với môi trường trẻ trung, minh bạch và chuyên nghiệp.</li></ul>',
            workingHoursHtml: '<ul><li>Thứ Hai – Thứ Sáu: 08:30 – 17:30, nghỉ Thứ Bảy &amp; Chủ Nhật.</li></ul>',
            contactInfoHtml: '<ul><li>Liên hệ: Phòng Nhân sự THLOne — Email: careers@thlone.vn | SĐT: (028) 7300 8899</li><li>Địa chỉ: Tầng 12, Tòa nhà Enterprise Tower, TP. Thủ Đức, TP.HCM</li></ul>'
        },
        {
            id: 4,
            code: 'REQ-2026-017',
            titleVi: 'Senior Business Analyst (Giải pháp HRMS / ERP)',
            titleEn: 'Senior Business Analyst (HRMS / ERP)',
            titleKr: '시니어 비즈니스 애널리스트 (BA)',
            seoTitle: 'Senior Business Analyst (HRMS / ERP) - Tư vấn Chuyển đổi số',
            department: 'Công nghệ thông tin',
            level: 'Senior',
            workType: 'Full-time',
            headcount: 3,
            hiredCount: 1,
            cvCount: 15,
            targetOnboardDate: '2027-02-01',
            reason: 'Mở rộng dự án / nhà máy',
            hiringManager: 'Nguyễn Hoàng Phúc',
            recruiter: 'Huỳnh Ngọc Yến',
            approver: 'Choi Jong Sou (Giám đốc)',
            locations: ['Hà Nội - Keangnam Landmark 72', 'TP.HCM', 'Đà Nẵng'],
            coverImage: '',
            coverImageName: '',
            coverImageSize: '',
            salaryDisplayMode: 'range',
            salaryFrom: '28',
            salaryTo: '42',
            salaryCurrency: 'Triệu VNĐ',
            approvalStatus: 'approved',
            isPublished: true,
            publishStartDate: '2026-12-10',
            deadline: '2027-01-30',
            isUrgent: false,
            isFeatured: true,
            requireCv: true,
            screeningQuestion: 'Bạn đã từng viết tài liệu SRS cho phân hệ Chấm công hoặc Tính lương chưa?',
            tags: ['Business Analysis', 'BPMN 2.0', 'SRS / Figma', 'HRMS / Payroll'],
            descriptionHtml: '<ul><li>Khảo sát quy trình nghiệp vụ Nhân sự, Chấm công, Tiền lương và Phê duyệt điện tử tại khách hàng doanh nghiệp.</li><li>Phân tích GAP, thiết kế giải pháp và viết tài liệu đặc tả yêu cầu phần mềm (SRS).</li><li>Phối hợp cùng đội ngũ Dev/QC trong quá trình phát triển và hướng dẫn khách hàng nghiệm thu UAT.</li></ul>',
            requirementsHtml: '<ul><li>Tối thiểu 3 năm kinh nghiệm BA cho các hệ thống ERP, HRMS, HRM hoặc Kế toán.</li><li>Am hiểu quy trình tính lương, bảo hiểm, thuế TNCN và các biểu mẫu phê duyệt doanh nghiệp.</li><li>Sử dụng thành thạo Figma, Draw.io, Jira và truy vấn SQL cơ bản.</li></ul>',
            benefitsHtml: '<ul><li>Thu nhập 28 - 42 Triệu VNĐ + Thưởng nghiệm thu dự án.</li><li>Tài trợ 100% chi phí thi chứng chỉ CBAP / PMI-PBA.</li></ul>',
            companyOverviewHtml: '<ul><li>Chi nhánh THLOne Hà Nội là trung tâm tư vấn và triển khai giải pháp chuyển đổi số quản trị nguồn nhân lực cho khối tập đoàn &amp; doanh nghiệp FDI miền Bắc.</li></ul>',
            workingHoursHtml: '<ul><li>Thứ Hai – Thứ Sáu: 08:30 – 17:30, nghỉ Thứ Bảy &amp; Chủ Nhật.</li></ul>',
            contactInfoHtml: '<ul><li>Liên hệ: Bộ phận Tuyển dụng CN Hà Nội — Email: careers.hn@thlone.vn | SĐT: (024) 7300 6688</li><li>Địa chỉ: Tầng 24, Tòa nhà Keangnam Landmark 72, Nam Từ Liêm, Hà Nội</li></ul>'
        },
        {
            id: 5,
            code: 'REQ-2026-018',
            titleVi: 'Chuyên viên Kinh doanh Giải pháp Doanh nghiệp (B2B Sales)',
            titleEn: 'B2B Enterprise Sales Executive',
            titleKr: 'B2B 기업 솔루션 영업 담당자',
            seoTitle: 'Chuyên viên Kinh doanh B2B Enterprise (Thu nhập 20 - 50 Triệu)',
            department: 'Kinh doanh',
            level: 'Middle',
            workType: 'Full-time',
            headcount: 5,
            hiredCount: 1,
            cvCount: 12,
            targetOnboardDate: '2027-01-15',
            reason: 'Tuyển mới theo kế hoạch định biên',
            hiringManager: 'Đặng Quốc Bảo',
            recruiter: 'Trần Thị Nhi',
            approver: 'Choi Jong Sou (Giám đốc)',
            locations: ['Hà Nội', 'TP.HCM'],
            coverImage: '',
            coverImageName: '',
            coverImageSize: '',
            salaryDisplayMode: 'negotiable',
            salaryFrom: '',
            salaryTo: '',
            salaryCurrency: 'Triệu VNĐ',
            approvalStatus: 'pending',
            isPublished: false,
            publishStartDate: '2026-12-18',
            deadline: '2027-02-10',
            isUrgent: true,
            isFeatured: false,
            requireCv: true,
            screeningQuestion: 'Bạn có kinh nghiệm tư vấn giải pháp SaaS / ERP cho khách hàng doanh nghiệp không?',
            tags: ['B2B Sales', 'SaaS / ERP', 'Tư vấn giải pháp', 'Đàm phán hợp đồng'],
            descriptionHtml: '<ul><li>Phát triển mạng lưới khách hàng doanh nghiệp vừa và lớn có nhu cầu chuyển đổi số quản trị nhân sự (iHRONE HRMS) và văn phòng điện tử (BizOne).</li><li>Phối hợp đội ngũ Pre-sales tổ chức Demo giải pháp, lập Proposal và đàm phán ký kết hợp đồng.</li></ul>',
            requirementsHtml: '<ul><li>Từ 2 năm kinh nghiệm kinh doanh B2B trong lĩnh vực phần mềm, dịch vụ CNTT hoặc nhân sự.</li><li>Kỹ năng giao tiếp, thuyết trình tự tin trước cấp quản lý và Ban Giám đốc.</li></ul>',
            benefitsHtml: '<ul><li>Lương cứng cạnh tranh + Hoa hồng không giới hạn (Thu nhập trung bình 25 - 50+ Triệu/tháng).</li><li>Được cung cấp nguồn khách hàng tiềm năng (Marketing Leads) hàng tuần.</li></ul>',
            companyOverviewHtml: '<ul><li>THLOne Vietnam cung cấp bộ giải pháp phần mềm quản trị nhân sự iHRONE và văn phòng điện tử BizOne cho hơn 300+ doanh nghiệp hàng đầu.</li></ul>',
            workingHoursHtml: '<ul><li>Thứ Hai – Thứ Sáu: 08:30 – 17:30, nghỉ Thứ Bảy &amp; Chủ Nhật.</li></ul>',
            contactInfoHtml: '<ul><li>Liên hệ: Bộ phận Tuyển dụng CN Hà Nội — Email: careers.hn@thlone.vn | SĐT: (024) 7300 6688</li><li>Địa chỉ: Tầng 24, Tòa nhà Keangnam Landmark 72, Nam Từ Liêm, Hà Nội</li></ul>'
        },
        {
            id: 6,
            code: 'REQ-2026-019',
            titleVi: 'Kế toán Tổng hợp & Thuế Nội bộ',
            titleEn: 'General & Tax Accountant',
            titleKr: '종합 및 세무 회계 담당자',
            seoTitle: 'Kế toán Tổng hợp & Thuế Nội bộ - Làm việc tại TP.HCM',
            department: 'Tài chính Kế toán',
            level: 'Senior',
            workType: 'Full-time',
            headcount: 2,
            hiredCount: 0,
            cvCount: 7,
            targetOnboardDate: '2027-01-20',
            reason: 'Tuyển mới theo kế hoạch định biên',
            hiringManager: 'Lê Thị Thu Hà',
            recruiter: 'Huỳnh Ngọc Yến',
            approver: 'Choi Jong Sou (Giám đốc)',
            locations: ['TP.HCM'],
            coverImage: '',
            coverImageName: '',
            coverImageSize: '',
            salaryDisplayMode: 'range',
            salaryFrom: '20',
            salaryTo: '28',
            salaryCurrency: 'Triệu VNĐ',
            approvalStatus: 'pending',
            isPublished: false,
            publishStartDate: '2026-12-20',
            deadline: '2027-01-28',
            isUrgent: false,
            isFeatured: false,
            requireCv: true,
            screeningQuestion: 'Bạn đã từng trực tiếp tham gia kỳ quyết toán thuế với cơ quan Thuế chưa?',
            tags: ['Kế toán tổng hợp', 'Chuẩn mực VAS', 'AMnote / MISA', 'Báo cáo tài chính'],
            descriptionHtml: '<ul><li>Hạch toán các nghiệp vụ kinh tế phát sinh, kiểm soát chứng từ mua bán hàng, chi phí nhân công và tài sản cố định.</li><li>Lập báo cáo tài chính định kỳ theo chuẩn mực kế toán Việt Nam (VAS) và báo cáo hợp nhất gửi Trụ sở chính.</li><li>Kê khai thuế GTGT, thuế TNDN, thuế nhà thầu và làm việc với cơ quan Thuế.</li></ul>',
            requirementsHtml: '<ul><li>Tốt nghiệp Đại học chuyên ngành Kế toán / Kiểm toán; có chứng chỉ Kế toán trưởng là lợi thế.</li><li>Tối thiểu 3 năm kinh nghiệm ở vị trí Kế toán tổng hợp tại doanh nghiệp sản xuất hoặc công nghệ.</li></ul>',
            benefitsHtml: '<ul><li>Mức lương 20 - 28 Triệu VNĐ + Thưởng cuối năm và phụ cấp ăn trưa.</li><li>Làm việc từ Thứ 2 đến Thứ 6, nghỉ Thứ 7 &amp; Chủ nhật.</li></ul>',
            companyOverviewHtml: '<ul><li>THLOne Vietnam là doanh nghiệp công nghệ với hệ thống quản trị tài chính – kế toán minh bạch, chuẩn hóa theo quy định Việt Nam và Hàn Quốc.</li></ul>',
            workingHoursHtml: '<ul><li>Thứ Hai – Thứ Sáu: 08:30 – 17:30, nghỉ Thứ Bảy &amp; Chủ Nhật.</li></ul>',
            contactInfoHtml: '<ul><li>Liên hệ: Phòng Nhân sự THLOne — Email: careers@thlone.vn | SĐT: (028) 7300 8899</li><li>Địa chỉ: Tầng 12, Tòa nhà Enterprise Tower, TP. Thủ Đức, TP.HCM</li></ul>'
        },
        {
            id: 7,
            code: 'REQ-2026-020',
            titleVi: 'Product UI/UX Designer (Enterprise SaaS)',
            titleEn: 'Product UI/UX Designer',
            titleKr: '프로덕트 UI/UX 디자이너',
            seoTitle: 'Product UI/UX Designer (Enterprise SaaS) - Làm việc Remote',
            department: 'Công nghệ thông tin',
            level: 'Middle',
            workType: 'Remote',
            headcount: 2,
            hiredCount: 0,
            cvCount: 4,
            targetOnboardDate: '2027-02-01',
            reason: 'Tuyển mới theo kế hoạch định biên',
            hiringManager: 'Nguyễn Hoàng Phúc',
            recruiter: 'Lê Minh Quân',
            approver: 'Nguyễn Hoàng Phúc (GĐ Khối)',
            locations: ['Remote', 'TP.HCM'],
            coverImage: '',
            coverImageName: '',
            coverImageSize: '',
            salaryDisplayMode: 'range',
            salaryFrom: '22',
            salaryTo: '30',
            salaryCurrency: 'Triệu VNĐ',
            approvalStatus: 'draft',
            isPublished: false,
            publishStartDate: '2026-12-22',
            deadline: '2027-02-05',
            isUrgent: false,
            isFeatured: false,
            requireCv: true,
            screeningQuestion: 'Vui lòng đính kèm đường dẫn Portfolio (Behance / Dribbble / Figma) của bạn.',
            tags: ['Figma', 'Design System', 'UI/UX Enterprise', 'Prototyping'],
            descriptionHtml: '<ul><li>Thiết kế trải nghiệm người dùng và giao diện trực quan cho hệ thống Web Portal và Mobile App iHRONE.</li><li>Xây dựng và chuẩn hóa hệ thống Design System đồng bộ trên toàn bộ sản phẩm.</li></ul>',
            requirementsHtml: '<ul><li>Từ 2 năm kinh nghiệm thiết kế UI/UX cho các sản phẩm Web App / Mobile App.</li><li>Thành thạo Figma (Auto Layout, Components, Variables).</li></ul>',
            benefitsHtml: '<ul><li>Làm việc 100% Remote linh hoạt, thu nhập 22 - 30 Triệu VNĐ.</li></ul>',
            companyOverviewHtml: '<ul><li>Khối Product &amp; Design của THLOne quy tụ các chuyên gia thiết kế sản phẩm SaaS Enterprise tại Việt Nam và Hàn Quốc.</li></ul>',
            workingHoursHtml: '<ul><li>Làm việc Remote toàn thời gian: 08:30 – 17:30 (Thứ Hai – Thứ Sáu), họp đồng bộ Sprint qua Google Meet.</li></ul>',
            contactInfoHtml: '<ul><li>Liên hệ: Mr. Lê Minh Quân (IT Recruiter) — Email: careers@thlone.vn | SĐT: (028) 7300 8899</li></ul>'
        },
        {
            id: 8,
            code: 'REQ-2026-011',
            titleVi: 'Thực tập sinh Kỹ thuật Phần mềm & Kiểm thử (QA Intern)',
            titleEn: 'Software QA / Tester Intern',
            titleKr: '소프트웨어 QA 인턴',
            seoTitle: 'Thực tập sinh Kiểm thử Phần mềm (QA/QC Intern) - Có trợ cấp',
            department: 'Công nghệ thông tin',
            level: 'Intern',
            workType: 'Thực tập sinh',
            headcount: 4,
            hiredCount: 4,
            cvCount: 31,
            targetOnboardDate: '2026-12-01',
            reason: 'Tuyển mới theo kế hoạch định biên',
            hiringManager: 'Nguyễn Hoàng Phúc',
            recruiter: 'Lê Minh Quân',
            approver: 'Nguyễn Hoàng Phúc (GĐ Khối)',
            locations: ['TP.HCM'],
            coverImage: '',
            coverImageName: '',
            coverImageSize: '',
            salaryDisplayMode: 'range',
            salaryFrom: '5',
            salaryTo: '7',
            salaryCurrency: 'Triệu VNĐ',
            approvalStatus: 'expired',
            isPublished: false,
            publishStartDate: '2026-11-01',
            deadline: '2026-12-10',
            isUrgent: false,
            isFeatured: false,
            requireCv: true,
            screeningQuestion: '',
            tags: ['Manual Testing', 'Test Case', 'SQL Cơ bản', 'Sinh viên năm cuối'],
            descriptionHtml: '<ul><li>Tham gia viết Test Case và thực hiện kiểm thử chức năng cho các dự án phần mềm HRMS.</li><li>Phối hợp cùng đội ngũ Developer tái hiện và xác nhận sửa lỗi.</li></ul>',
            requirementsHtml: '<ul><li>Sinh viên năm cuối chuyên ngành CNTT / Hệ thống thông tin, làm việc tối thiểu 4 ngày/tuần.</li></ul>',
            benefitsHtml: '<ul><li>Trợ cấp thực tập 5 - 7 Triệu VNĐ/tháng và cơ hội trở thành nhân viên chính thức.</li></ul>',
            companyOverviewHtml: '<ul><li>Chương trình ươm mầm tài năng công nghệ THLOne Fresher &amp; Internship đồng hành cùng sinh viên năm cuối các trường đại học kỹ thuật.</li></ul>',
            workingHoursHtml: '<ul><li>Thứ Hai – Thứ Sáu: 08:30 – 17:30 (Linh hoạt lịch đăng ký tối thiểu 4 ngày/tuần theo lịch học).</li></ul>',
            contactInfoHtml: '<ul><li>Liên hệ: Mr. Lê Minh Quân — Email: careers@thlone.vn | Địa chỉ: Tầng 12, Enterprise Tower, TP. Thủ Đức, TP.HCM</li></ul>'
        }
    ];

    const SEED_APPLICATIONS = [
        {
            id: 101,
            code: 'APP-2026-84921',
            fullName: 'Lê Hoàng Minh',
            email: 'hoangminh.dev@gmail.com',
            phone: '0908 451 229',
            position: 'Senior Frontend Developer',
            department: 'Kỹ thuật / IT',
            experience: '4.5 năm',
            expectedSalary: '34 Triệu VNĐ',
            availableDate: '02/01/2027',
            source: 'Careers Portal',
            hrPic: 'Huỳnh Ngọc Yến',
            appliedDate: '15/12/2026',
            aiMatch: 94,
            stage: 'new',
            isOnboarded: false,
            employeeId: '',
            avatarBg: 'bg-brand-600',
            skills: ['ReactJS', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Micro-frontends'],
            scores: { tech: 5, attitude: 5, culture: 4, language: 4 },
            cvSummary: '4.5 năm phát triển các hệ thống Enterprise SaaS & ERP Dashboard quy mô lớn. Từng tối ưu hiệu năng bảng dữ liệu 50.000 dòng xuống dưới 120ms và xây dựng thư viện Design System chuẩn hóa.',
            aiNote: 'Độ khớp kỹ năng 94%. Kinh nghiệm làm sản phẩm B2B SaaS rất sát với kiến trúc cổng iHRONE HRMS.',
            interviewNotes: [
                { reviewer: 'Hệ thống AI Screening', date: '15/12/2026 09:15', comment: 'Hồ sơ đạt điểm chuẩn ưu tiên phỏng vấn trực tiếp.' }
            ],
            timeline: [
                { time: '15/12/2026 09:12', actor: 'Ứng viên', action: 'Nộp đơn trực tuyến qua THLOne Careers Portal', detail: 'Đính kèm CV_Le_Hoang_Minh.pdf' }
            ]
        },
        {
            id: 102,
            code: 'APP-2026-84918',
            fullName: 'Nguyễn Thị Thanh Thảo',
            email: 'thanhthao.hr@gmail.com',
            phone: '0912 784 310',
            position: 'Chuyên viên C&B',
            department: 'Nhân sự & C&B',
            experience: '3 năm',
            expectedSalary: '19 Triệu VNĐ',
            availableDate: '15/01/2027',
            source: 'TopCV',
            hrPic: 'Trần Thị Nhi',
            appliedDate: '14/12/2026',
            aiMatch: 91,
            stage: 'interview_2',
            isOnboarded: false,
            employeeId: '',
            avatarBg: 'bg-emerald-600',
            skills: ['Tính lương 500+ NV', 'BHXH & Thuế TNCN', 'Luật Lao động', 'HRMS Admin'],
            scores: { tech: 5, attitude: 5, culture: 5, language: 4 },
            cvSummary: '3 năm phụ trách trọn gói C&B cho nhà máy sản xuất 600 nhân sự tại Bình Dương. Thành thạo quyết toán thuế TNCN, đối soát BHXH điện tử và cấu hình công thức lương trên phần mềm HRM.',
            aiNote: 'Kinh nghiệm vận hành bảng lương quy mô lớn và am hiểu sâu nghiệp vụ BHXH/Thuế TNCN.',
            interviewNotes: [
                { reviewer: 'Trần Thị Nhi (HR)', date: '14/12/2026 15:00', comment: 'Giao tiếp chững chạc, nắm chắc quy định tính tăng ca và thuế lũy tiến.' }
            ],
            timeline: [
                { time: '14/12/2026 16:30', actor: 'Trần Thị Nhi', action: 'Chuyển sang Phỏng vấn Chuyên môn (Vòng 2)', detail: 'Đạt vòng phỏng vấn HR' },
                { time: '13/12/2026 10:20', actor: 'TopCV Sync', action: 'Tiếp nhận hồ sơ từ TopCV', detail: '' }
            ]
        },
        {
            id: 103,
            code: 'APP-2026-84910',
            fullName: 'Phạm Quốc Đạt',
            email: 'quocdat.ba@outlook.com',
            phone: '0938 992 104',
            position: 'Senior Business Analyst (HRMS)',
            department: 'Sản phẩm / BA',
            experience: '5 năm',
            expectedSalary: '36 Triệu VNĐ',
            availableDate: 'Sẵn sàng ngay',
            source: 'LinkedIn',
            hrPic: 'Huỳnh Ngọc Yến',
            appliedDate: '12/12/2026',
            aiMatch: 96,
            stage: 'offer',
            isOnboarded: false,
            employeeId: '',
            avatarBg: 'bg-indigo-600',
            skills: ['HRMS / Payroll BA', 'BPMN 2.0', 'SQL Server', 'Figma', 'E-Approval'],
            scores: { tech: 5, attitude: 5, culture: 5, language: 5 },
            cvSummary: '5 năm làm Product BA cho giải pháp ERP & HRM. Trực tiếp triển khai thành công 12 dự án chấm công đa chi nhánh và quy trình phê duyệt điện tử cho doanh nghiệp FDI Hàn Quốc.',
            aiNote: 'Ứng viên xuất sắc (Top 2%). Có kinh nghiệm triển khai thực chiến cho khối doanh nghiệp Hàn Quốc.',
            interviewNotes: [
                { reviewer: 'Choi Jong Sou (Director)', date: '14/12/2026 11:00', comment: 'Tư duy phân tích GAP rất sắc bén, đề xuất trình Offer ngay.' }
            ],
            timeline: [
                { time: '14/12/2026 14:00', actor: 'Huỳnh Ngọc Yến', action: 'Chuyển sang Đề xuất Offer', detail: 'Mức lương đề xuất: 35.000.000 VNĐ' },
                { time: '12/12/2026 08:45', actor: 'Huỳnh Ngọc Yến', action: 'Tạo hồ sơ từ nguồn LinkedIn', detail: '' }
            ]
        },
        {
            id: 104,
            code: 'APP-2026-84905',
            fullName: 'Trần Thị Bảo Ngọc',
            email: 'baongoc.tran@gmail.com',
            phone: '0977 321 654',
            position: 'Kế toán tổng hợp',
            department: 'Tài chính - Kế toán',
            experience: '4 năm',
            expectedSalary: '22 Triệu VNĐ',
            availableDate: '01/01/2027',
            source: 'Giới thiệu nội bộ',
            hrPic: 'Trần Thị Nhi',
            appliedDate: '10/12/2026',
            aiMatch: 89,
            stage: 'hired',
            isOnboarded: true,
            employeeId: 'KV0825',
            avatarBg: 'bg-teal-600',
            skills: ['Kế toán thuế VAS', 'MISA / AMnote', 'Báo cáo tài chính', 'Hạch toán lương'],
            scores: { tech: 5, attitude: 5, culture: 5, language: 4 },
            cvSummary: '4 năm kinh nghiệm Kế toán tổng hợp tại công ty công nghệ phần mềm. Thành thạo lập BCTC, quyết toán thuế và đối chiếu chứng từ chi phí nhân sự.',
            aiNote: 'Phù hợp 89%. Đã được nhân viên nội bộ bảo lãnh năng lực.',
            interviewNotes: [
                { reviewer: 'Kế toán trưởng', date: '12/12/2026 10:30', comment: 'Nắm vững chuẩn mực kế toán VAS và quy trình xuất hóa đơn điện tử.' }
            ],
            timeline: [
                { time: '14/12/2026 09:00', actor: 'Huỳnh Ngọc Yến', action: 'Chuyển sang Hồ sơ Nhân sự (Mã NV: KV0825)', detail: 'Đồng bộ thành công sang Core HR' },
                { time: '13/12/2026 16:00', actor: 'Ứng viên', action: 'Ký xác nhận Offer Letter', detail: '' }
            ]
        },
        {
            id: 105,
            code: 'APP-2026-84899',
            fullName: 'Vũ Đức Mạnh',
            email: 'ducmanh.sales@gmail.com',
            phone: '0903 661 882',
            position: 'Chuyên viên Kinh doanh B2B',
            department: 'Kinh doanh B2B',
            experience: '3.5 năm',
            expectedSalary: '20 Triệu + Hoa hồng',
            availableDate: '05/01/2027',
            source: 'Careers Portal',
            hrPic: 'Huỳnh Ngọc Yến',
            appliedDate: '13/12/2026',
            aiMatch: 86,
            stage: 'interview_1',
            isOnboarded: false,
            employeeId: '',
            avatarBg: 'bg-amber-600',
            skills: ['B2B Enterprise Sales', 'Tư vấn giải pháp SaaS', 'Đàm phán hợp đồng', 'CRM'],
            scores: { tech: 4, attitude: 5, culture: 4, language: 4 },
            cvSummary: '3.5 năm kinh nghiệm bán giải pháp phần mềm quản trị (CRM/ERP) cho khách hàng SME và Enterprise tại TP.HCM. Đạt 125% KPI doanh số năm 2025.',
            aiNote: 'Có tệp khách hàng doanh nghiệp sản xuất và chuỗi bán lẻ sẵn có.',
            interviewNotes: [
                { reviewer: 'Huỳnh Ngọc Yến', date: '14/12/2026 10:00', comment: 'Năng lượng tích cực, khả năng trình bày giá trị giải pháp thuyết phục.' }
            ],
            timeline: [
                { time: '14/12/2026 10:45', actor: 'Huỳnh Ngọc Yến', action: 'Lên lịch Phỏng vấn Vòng 1', detail: '' }
            ]
        },
        {
            id: 106,
            code: 'APP-2026-84892',
            fullName: 'Đặng Minh Tuấn',
            email: 'minhtuan.dotnet@gmail.com',
            phone: '0984 112 779',
            position: 'Full-stack Developer (.NET Core)',
            department: 'Kỹ thuật / IT',
            experience: '3 năm',
            expectedSalary: '30 Triệu VNĐ',
            availableDate: '10/01/2027',
            source: 'LinkedIn',
            hrPic: 'Huỳnh Ngọc Yến',
            appliedDate: '11/12/2026',
            aiMatch: 88,
            stage: 'screening',
            isOnboarded: false,
            employeeId: '',
            avatarBg: 'bg-sky-600',
            skills: ['.NET 8 / C#', 'MS SQL Server', 'ReactJS', 'Redis', 'Docker'],
            scores: { tech: 4, attitude: 4, culture: 4, language: 4 },
            cvSummary: '3 năm phát triển Backend .NET Core và Frontend ReactJS. Có kinh nghiệm xử lý dữ liệu thời gian thực từ thiết bị IoT và tối ưu Stored Procedure SQL Server.',
            aiNote: 'Tech stack trùng khớp 90% với hệ thống lõi iHRONE HRMS.',
            interviewNotes: [],
            timeline: [
                { time: '12/12/2026 09:30', actor: 'Huỳnh Ngọc Yến', action: 'Chuyển sang Sàng lọc CV', detail: 'Đã gửi bài test kỹ thuật ngắn' }
            ]
        },
        {
            id: 107,
            code: 'APP-2026-84885',
            fullName: 'Hoàng Thị Mai Anh',
            email: 'maianh.ba@gmail.com',
            phone: '0945 209 441',
            position: 'Senior Business Analyst (HRMS)',
            department: 'Sản phẩm / BA',
            experience: '2.5 năm',
            expectedSalary: '24 Triệu VNĐ',
            availableDate: '01/01/2027',
            source: 'Careers Portal',
            hrPic: 'Trần Thị Nhi',
            appliedDate: '15/12/2026',
            aiMatch: 82,
            stage: 'new',
            isOnboarded: false,
            employeeId: '',
            avatarBg: 'bg-purple-600',
            skills: ['SRS / User Story', 'Figma', 'UML / BPMN', 'Agile Scrum'],
            scores: { tech: 4, attitude: 4, culture: 4, language: 4 },
            cvSummary: '2.5 năm kinh nghiệm BA trong lĩnh vực EdTech và cổng thông tin nội bộ doanh nghiệp. Thành thạo viết tài liệu đặc tả và thiết kế Wireframe.',
            aiNote: 'Nền tảng phân tích quy trình tốt, cần kiểm tra thêm kiến thức chuyên sâu về tính lương.',
            interviewNotes: [],
            timeline: [
                { time: '15/12/2026 08:20', actor: 'Ứng viên', action: 'Nộp đơn qua THLOne Careers Portal', detail: '' }
            ]
        },
        {
            id: 108,
            code: 'APP-2026-84876',
            fullName: 'Bùi Quang Hải',
            email: 'quanghai.dev@gmail.com',
            phone: '0966 543 990',
            position: 'Senior Frontend Developer',
            department: 'Kỹ thuật / IT',
            experience: '2 năm',
            expectedSalary: '26 Triệu VNĐ',
            availableDate: 'Ngay lập tức',
            source: 'TopCV',
            hrPic: 'Huỳnh Ngọc Yến',
            appliedDate: '08/12/2026',
            aiMatch: 72,
            stage: 'rejected',
            isOnboarded: false,
            employeeId: '',
            avatarBg: 'bg-slate-600',
            skills: ['VueJS', 'JavaScript', 'HTML/CSS', 'REST API'],
            scores: { tech: 3, attitude: 4, culture: 3, language: 3 },
            cvSummary: '2 năm kinh nghiệm phát triển giao diện Web bằng VueJS và jQuery.',
            aiNote: 'Chưa đáp ứng yêu cầu 4+ năm kinh nghiệm ReactJS/TypeScript của vị trí Senior.',
            interviewNotes: [
                { reviewer: 'Tech Lead', date: '10/12/2026 14:00', comment: 'Kỹ năng phù hợp mức Junior/Middle hơn là Senior.' }
            ],
            timeline: [
                { time: '10/12/2026 16:00', actor: 'Huỳnh Ngọc Yến', action: 'Từ chối hồ sơ & Lưu Talent Pool', detail: 'Đã gửi thư cảm ơn' }
            ]
        },
        {
            id: 109,
            code: 'APP-2026-84870',
            fullName: 'Đỗ Ngọc Hân',
            email: 'ngochan.b2b@gmail.com',
            phone: '0932 817 553',
            position: 'Chuyên viên Kinh doanh B2B',
            department: 'Kinh doanh B2B',
            experience: '2 năm',
            expectedSalary: '17 Triệu + Hoa hồng',
            availableDate: '02/01/2027',
            source: 'Giới thiệu nội bộ',
            hrPic: 'Trần Thị Nhi',
            appliedDate: '12/12/2026',
            aiMatch: 84,
            stage: 'screening',
            isOnboarded: false,
            employeeId: '',
            avatarBg: 'bg-rose-600',
            skills: ['Tư vấn khách hàng B2B', 'Cold Calling', 'Demo sản phẩm', 'HubSpot CRM'],
            scores: { tech: 4, attitude: 5, culture: 4, language: 4 },
            cvSummary: '2 năm làm Account Executive mảng dịch vụ nhân sự & tuyển dụng trực tuyến. Khả năng khai thác khách hàng mới tốt.',
            aiNote: 'Am hiểu thị trường HR Tech tại Việt Nam.',
            interviewNotes: [],
            timeline: [
                { time: '13/12/2026 11:00', actor: 'Trần Thị Nhi', action: 'Sàng lọc CV đạt yêu cầu', detail: '' }
            ]
        },
        {
            id: 110,
            code: 'APP-2026-84862',
            fullName: 'Ngô Thành Trung',
            email: 'thanhtrung.net@gmail.com',
            phone: '0918 334 908',
            position: 'Full-stack Developer (.NET Core)',
            department: 'Kỹ thuật / IT',
            experience: '4 năm',
            expectedSalary: '35 Triệu VNĐ',
            availableDate: '15/01/2027',
            source: 'Careers Portal',
            hrPic: 'Huỳnh Ngọc Yến',
            appliedDate: '09/12/2026',
            aiMatch: 92,
            stage: 'interview_2',
            isOnboarded: false,
            employeeId: '',
            avatarBg: 'bg-cyan-600',
            skills: ['.NET Core', 'Microservices', 'ReactJS', 'Azure DevOps', 'SQL Tuning'],
            scores: { tech: 5, attitude: 4, culture: 5, language: 4 },
            cvSummary: '4 năm xây dựng hệ thống ERP & Kế toán doanh nghiệp trên nền tảng .NET Core và ReactJS. Có kinh nghiệm thiết kế API tích hợp ngân hàng và hóa đơn điện tử.',
            aiNote: 'Độ phù hợp kỹ thuật 92%, giải bài test thuật toán và tối ưu SQL đạt 95/100 điểm.',
            interviewNotes: [
                { reviewer: 'Huỳnh Ngọc Yến', date: '11/12/2026 09:30', comment: 'Đạt vòng 1, chuyển Tech Lead phỏng vấn chuyên sâu.' }
            ],
            timeline: [
                { time: '13/12/2026 14:20', actor: 'Huỳnh Ngọc Yến', action: 'Chuyển sang Phỏng vấn Chuyên môn (Vòng 2)', detail: '' }
            ]
        }
    ];

    const SEED_INTERVIEWS = [
        {
            id: 1,
            candidateCode: 'APP-2026-84921',
            candidateName: 'Lê Hoàng Minh',
            email: 'hoangminh.dev@gmail.com',
            phone: '0908 451 229',
            position: 'Senior Frontend Developer',
            department: 'Kỹ thuật / IT',
            round: 'Vòng 2 (Chuyên môn)',
            date: '2026-12-17',
            dayLabel: 'Thứ 5',
            startTime: '14:00',
            endTime: '15:00',
            format: 'online',
            meetingLink: 'https://meet.google.com/thl-fe-84921',
            locationRoom: '',
            prepNote: 'Chuẩn bị sẵn laptop & demo 1 dự án ReactJS/TypeScript nổi bật; tham gia phòng Meet trước 5 phút.',
            interviewers: ['Nguyễn Hoàng Phúc', 'Huỳnh Ngọc Yến'],
            status: 'confirmed',
            aiMatch: 94,
            avatarBg: 'bg-brand-600',
            scores: { tech: 5, attitude: 5, culture: 4, language: 4 },
            recommendation: 'offer',
            cvSummary: '4.5 năm phát triển hệ thống Enterprise SaaS & ERP Dashboard bằng ReactJS, TypeScript. Tối ưu hiệu năng bảng dữ liệu 50.000 dòng xuống dưới 120ms.',
            notes: 'Ứng viên đã xác nhận tham gia qua Email. Chuẩn bị bài kiểm tra kiến trúc Component & State Management.'
        },
        {
            id: 2,
            candidateCode: 'APP-2026-84862',
            candidateName: 'Ngô Thành Trung',
            email: 'thanhtrung.net@gmail.com',
            phone: '0918 334 908',
            position: 'Full-stack Developer (.NET Core)',
            department: 'Kỹ thuật / IT',
            round: 'Vòng 2 (Chuyên môn)',
            date: '2026-12-17',
            dayLabel: 'Thứ 5',
            startTime: '15:30',
            endTime: '16:30',
            format: 'offline',
            meetingLink: '',
            locationRoom: 'Phòng họp Seoul - Tầng 12, Enterprise Tower, TP.HCM',
            prepNote: 'Mang theo CCCD và CV bản cứng; có mặt trước 10 phút tại quầy Lễ tân tầng 12.',
            interviewers: ['Nguyễn Hoàng Phúc', 'Park Sung Min'],
            status: 'confirmed',
            aiMatch: 92,
            avatarBg: 'bg-cyan-600',
            scores: { tech: 5, attitude: 4, culture: 5, language: 4 },
            recommendation: 'offer',
            cvSummary: '4 năm xây dựng hệ thống ERP & Kế toán trên nền tảng .NET Core, Microservices và SQL Server. Bài test kỹ thuật đạt 95/100 điểm.',
            notes: 'Lễ tân tầng 12 đã được báo trước để tiếp đón ứng viên.'
        },
        {
            id: 3,
            candidateCode: 'APP-2026-84892',
            candidateName: 'Đặng Minh Tuấn',
            email: 'minhtuan.dotnet@gmail.com',
            phone: '0984 112 779',
            position: 'Full-stack Developer (.NET Core)',
            department: 'Kỹ thuật / IT',
            round: 'Vòng 1 (HR)',
            date: '2026-12-17',
            dayLabel: 'Thứ 5',
            startTime: '09:30',
            endTime: '10:15',
            format: 'online',
            meetingLink: 'https://meet.google.com/thl-hr-84892',
            locationRoom: '',
            prepNote: 'Chuẩn bị trao đổi về kinh nghiệm dự án thực tế, mức lương kỳ vọng và thời gian nhận việc.',
            interviewers: ['Huỳnh Ngọc Yến'],
            status: 'completed',
            aiMatch: 88,
            avatarBg: 'bg-sky-600',
            scores: { tech: 4, attitude: 5, culture: 4, language: 4 },
            recommendation: 'offer',
            cvSummary: '3 năm phát triển Backend .NET 8 và ReactJS, có kinh nghiệm xử lý dữ liệu máy chấm công thời gian thực.',
            notes: 'Giao tiếp rõ ràng, định hướng gắn bó sản phẩm HRMS lâu dài. Đề xuất chuyển Vòng 2 với Tech Lead.'
        },
        {
            id: 4,
            candidateCode: 'APP-2026-84910',
            candidateName: 'Phạm Quốc Đạt',
            email: 'quocdat.ba@outlook.com',
            phone: '0938 992 104',
            position: 'Senior Business Analyst (HRMS)',
            department: 'Sản phẩm / BA',
            round: 'Ban Giám đốc',
            date: '2026-12-16',
            dayLabel: 'Thứ 4',
            startTime: '10:00',
            endTime: '11:00',
            format: 'offline',
            meetingLink: '',
            locationRoom: 'Phòng họp Busan - Tầng 12, Enterprise Tower, TP.HCM',
            prepNote: 'Mang theo tài liệu SRS / Case Study dự án HRMS tiêu biểu đã triển khai.',
            interviewers: ['Choi Jong Sou', 'Huỳnh Ngọc Yến'],
            status: 'completed',
            aiMatch: 96,
            avatarBg: 'bg-indigo-600',
            scores: { tech: 5, attitude: 5, culture: 5, language: 5 },
            recommendation: 'offer',
            cvSummary: '5 năm làm Product BA cho giải pháp ERP & HRM. Trực tiếp triển khai thành công 12 dự án chấm công & E-Approval cho doanh nghiệp FDI Hàn Quốc.',
            notes: 'Giám đốc Choi Jong Sou đánh giá xuất sắc (5.0/5.0). Đề xuất phát hành Offer Letter ngay.'
        },
        {
            id: 5,
            candidateCode: 'APP-2026-84918',
            candidateName: 'Nguyễn Thị Thanh Thảo',
            email: 'thanhthao.hr@gmail.com',
            phone: '0912 784 310',
            position: 'Chuyên viên C&B',
            department: 'Nhân sự & C&B',
            round: 'Vòng 2 (Chuyên môn)',
            date: '2026-12-18',
            dayLabel: 'Thứ 6',
            startTime: '09:30',
            endTime: '10:30',
            format: 'offline',
            meetingLink: '',
            locationRoom: 'Phòng họp Seoul - Tầng 12, Enterprise Tower, TP.HCM',
            prepNote: 'Mang theo CV bản cứng & CCCD; có mặt trước 10 phút tại Lễ tân.',
            interviewers: ['Trần Thị Nhi', 'Huỳnh Ngọc Yến'],
            status: 'confirmed',
            aiMatch: 91,
            avatarBg: 'bg-emerald-600',
            scores: { tech: 5, attitude: 5, culture: 5, language: 4 },
            recommendation: 'offer',
            cvSummary: '3 năm phụ trách trọn gói C&B cho nhà máy 600 nhân sự. Thành thạo quyết toán thuế TNCN, BHXH điện tử và cấu hình công thức lương.',
            notes: 'Ứng viên xác nhận có mặt lúc 09:20 sáng Thứ 6.'
        },
        {
            id: 6,
            candidateCode: 'APP-2026-84885',
            candidateName: 'Hoàng Thị Mai Anh',
            email: 'maianh.ba@gmail.com',
            phone: '0945 209 441',
            position: 'Senior Business Analyst (HRMS)',
            department: 'Sản phẩm / BA',
            round: 'Vòng 1 (HR)',
            date: '2026-12-18',
            dayLabel: 'Thứ 6',
            startTime: '14:30',
            endTime: '15:15',
            format: 'online',
            meetingLink: 'https://meet.google.com/thl-ba-84885',
            locationRoom: '',
            prepNote: 'Kiểm tra kết nối micro/camera trước giờ phỏng vấn 10 phút.',
            interviewers: ['Trần Thị Nhi'],
            status: 'pending_confirm',
            aiMatch: 82,
            avatarBg: 'bg-purple-600',
            scores: { tech: 4, attitude: 4, culture: 4, language: 4 },
            recommendation: 'consider',
            cvSummary: '2.5 năm kinh nghiệm BA trong lĩnh vực cổng thông tin nội bộ doanh nghiệp, thành thạo SRS, Figma và BPMN.',
            notes: 'Đã gửi email mời phỏng vấn sáng nay, đang chờ ứng viên xác nhận lịch.'
        },
        {
            id: 7,
            candidateCode: 'APP-2026-84899',
            candidateName: 'Vũ Đức Mạnh',
            email: 'ducmanh.sales@gmail.com',
            phone: '0903 661 882',
            position: 'Chuyên viên Kinh doanh B2B',
            department: 'Kinh doanh B2B',
            round: 'Vòng 2 (Chuyên môn)',
            date: '2026-12-19',
            dayLabel: 'Thứ 7',
            startTime: '10:00',
            endTime: '11:00',
            format: 'online',
            meetingLink: 'https://meet.google.com/thl-b2b-84899',
            locationRoom: '',
            prepNote: 'Chuẩn bị kịch bản Demo / Pitching giải pháp phần mềm B2B trong 10 phút.',
            interviewers: ['Huỳnh Ngọc Yến', 'Choi Jong Sou'],
            status: 'pending_confirm',
            aiMatch: 86,
            avatarBg: 'bg-amber-600',
            scores: { tech: 4, attitude: 5, culture: 4, language: 4 },
            recommendation: 'offer',
            cvSummary: '3.5 năm kinh nghiệm bán giải pháp SaaS / ERP cho khách hàng doanh nghiệp tại TP.HCM, đạt 125% KPI doanh số.',
            notes: 'Ứng viên chuẩn bị phần Demo thuyết trình giải pháp iHRONE trong 15 phút.'
        },
        {
            id: 8,
            candidateCode: 'APP-2026-84870',
            candidateName: 'Đỗ Ngọc Hân',
            email: 'ngochan.b2b@gmail.com',
            phone: '0932 817 553',
            position: 'Chuyên viên Kinh doanh B2B',
            department: 'Kinh doanh B2B',
            round: 'Vòng 1 (HR)',
            date: '2026-12-15',
            dayLabel: 'Thứ 3',
            startTime: '15:00',
            endTime: '15:45',
            format: 'online',
            meetingLink: 'https://meet.google.com/thl-b2b-84870',
            locationRoom: '',
            prepNote: '',
            interviewers: ['Trần Thị Nhi'],
            status: 'cancelled',
            aiMatch: 84,
            avatarBg: 'bg-rose-600',
            scores: { tech: 4, attitude: 4, culture: 4, language: 4 },
            recommendation: 'consider',
            cvSummary: '2 năm làm Account Executive mảng dịch vụ nhân sự & giải pháp HR Tech.',
            notes: 'Ứng viên xin dời lịch sang tuần sau do công tác đột xuất.'
        }
    ];

    const SEED_TALENT_POOL = [
        {
            id: 901,
            code: 'TP-2026-001',
            fullName: 'Lý Thảo Vy',
            email: 'thaovy.ba@gmail.com',
            phone: '0919 663 402',
            city: 'TP. Hồ Chí Minh',
            targetRole: 'Senior Business Analyst (HRMS)',
            department: 'Sản phẩm / BA',
            level: 'Senior',
            experience: '4 năm',
            expectedSalary: '32 Triệu VNĐ',
            aiMatch: 93,
            availability: 'Sẵn sàng trao đổi',
            poolStatus: 'silver_medalist',
            source: 'LinkedIn',
            tags: ['Silver Medalist', 'HRMS / ERP', 'BPMN 2.0', 'Tiếng Anh tốt'],
            skills: ['BPMN 2.0', 'SQL Server', 'SRS', 'Figma', 'Payroll BA'],
            hrOwner: 'Huỳnh Ngọc Yến',
            lastContactDate: '12/12/2026',
            avatarBg: 'bg-emerald-600',
            summary: '4 năm kinh nghiệm BA chuyên sâu mảng HRM/ERP cho tập đoàn sản xuất. Đạt 4.5/5.0 điểm phỏng vấn chuyên môn đợt trước, chưa nhận việc do thời điểm báo nghỉ cũ chưa khớp.',
            notes: [
                { date: '12/12/2026', author: 'Huỳnh Ngọc Yến', content: 'Ứng viên rất tiềm năng, hẹn liên hệ lại cuối tháng 12 khi mở thêm headcount BA.' }
            ]
        },
        {
            id: 902,
            code: 'TP-2026-002',
            fullName: 'Trịnh Gia Huy',
            email: 'giahuy.dev@gmail.com',
            phone: '0909 552 118',
            city: 'TP. Hồ Chí Minh',
            targetRole: 'Full-stack Developer (.NET Core)',
            department: 'Kỹ thuật / IT',
            level: 'Middle',
            experience: '3 năm',
            expectedSalary: '29 Triệu VNĐ',
            aiMatch: 89,
            availability: 'Sẵn sàng ngay',
            poolStatus: 'ready_now',
            source: 'Careers Portal',
            tags: ['Sẵn sàng ngay', '.NET 8', 'ReactJS', 'SQL Tuning'],
            skills: ['.NET Core', 'C#', 'ReactJS', 'MS SQL Server', 'Redis'],
            hrOwner: 'Lê Minh Quân',
            lastContactDate: '14/12/2026',
            avatarBg: 'bg-brand-600',
            summary: '3 năm làm Full-stack .NET Core + ReactJS cho hệ thống kế toán & quản lý kho. Có thể nhận việc trong vòng 2 tuần.',
            notes: [
                { date: '14/12/2026', author: 'Lê Minh Quân', content: 'Đã xác nhận mức lương mong muốn 29M phù hợp ngân sách.' }
            ]
        },
        {
            id: 903,
            code: 'TP-2026-003',
            fullName: 'Nguyễn Minh Khôi',
            email: 'minhkhoi.ux@gmail.com',
            phone: '0902 771 334',
            city: 'Remote',
            targetRole: 'Product UI/UX Designer (Enterprise SaaS)',
            department: 'Kỹ thuật / IT',
            level: 'Senior',
            experience: '5 năm',
            expectedSalary: '35 Triệu VNĐ',
            aiMatch: 95,
            availability: 'Đang làm việc - cân nhắc cơ hội mới',
            poolStatus: 'passive',
            source: 'Headhunt / Referral',
            tags: ['Design System', 'Figma Expert', 'B2B SaaS', 'Top Talent'],
            skills: ['Figma', 'Design System', 'User Research', 'Prototyping', 'Tailwind Tokens'],
            hrOwner: 'Huỳnh Ngọc Yến',
            lastContactDate: '10/12/2026',
            avatarBg: 'bg-indigo-600',
            summary: 'Lead Product Designer từng xây dựng Design System cho nền tảng FinTech 2 triệu người dùng. Rất phù hợp định hướng chuẩn hóa UI/UX iHRONE.',
            notes: [
                { date: '10/12/2026', author: 'Huỳnh Ngọc Yến', content: 'Ưu tiên mời tham gia khi mở đơn tuyển Lead UI/UX Q1/2027.' }
            ]
        },
        {
            id: 904,
            code: 'TP-2026-004',
            fullName: 'Phan Thu Trang',
            email: 'thutrang.cb@gmail.com',
            phone: '0933 845 129',
            city: 'Đồng Nai / Bình Dương',
            targetRole: 'Chuyên viên C&B',
            department: 'Nhân sự & C&B',
            level: 'Middle',
            experience: '3.5 năm',
            expectedSalary: '21 Triệu VNĐ',
            aiMatch: 90,
            availability: 'Sẵn sàng trao đổi',
            poolStatus: 'ready_now',
            source: 'TopCV',
            tags: ['Nhà máy FDI', 'BHXH / Thuế TNCN', 'Tiếng Hàn sơ cấp'],
            skills: ['Tính lương 1000+ NV', 'BHXH Điện tử', 'Quyết toán Thuế', 'Excel Macro'],
            hrOwner: 'Trần Thị Nhi',
            lastContactDate: '11/12/2026',
            avatarBg: 'bg-teal-600',
            summary: '3.5 năm phụ trách C&B tại nhà máy Hàn Quốc khu vực Amata Đồng Nai. Thành thạo tính lương ca kíp 3 ca và báo cáo nhân sự tiếng Hàn cơ bản.',
            notes: [
                { date: '11/12/2026', author: 'Trần Thị Nhi', content: 'Hồ sơ dự phòng rất tốt cho khối Nhà máy Đồng Nai.' }
            ]
        },
        {
            id: 905,
            code: 'TP-2026-005',
            fullName: 'Bùi Quang Hải',
            email: 'quanghai.dev@gmail.com',
            phone: '0966 543 990',
            city: 'TP. Hồ Chí Minh',
            targetRole: 'Senior Frontend Developer',
            department: 'Kỹ thuật / IT',
            level: 'Middle',
            experience: '2 năm',
            expectedSalary: '24 Triệu VNĐ',
            aiMatch: 76,
            availability: 'Sẵn sàng ngay',
            poolStatus: 'archived',
            source: 'TopCV',
            tags: ['VueJS', 'Middle Frontend', 'Lưu trữ từ ATS'],
            skills: ['VueJS', 'JavaScript', 'Tailwind CSS', 'REST API'],
            hrOwner: 'Huỳnh Ngọc Yến',
            lastContactDate: '10/12/2026',
            avatarBg: 'bg-slate-600',
            summary: 'Ứng viên từ đợt tuyển Senior Frontend, phù hợp vị trí Middle Frontend hơn do mới có 2 năm kinh nghiệm.',
            notes: [
                { date: '10/12/2026', author: 'Huỳnh Ngọc Yến', content: 'Đã gửi thư cảm ơn & lưu vào Talent Pool cho đợt tuyển Middle Q1.' }
            ]
        },
        {
            id: 906,
            code: 'TP-2026-006',
            fullName: 'Đoàn Văn Khải',
            email: 'vankhai.qc@gmail.com',
            phone: '0978 220 415',
            city: 'Đồng Nai / Bình Dương',
            targetRole: 'Kỹ sư Quản lý Chất lượng (QC Engineer)',
            department: 'Sản xuất & Kỹ thuật',
            level: 'Senior',
            experience: '4.5 năm',
            expectedSalary: '23 Triệu VNĐ',
            aiMatch: 92,
            availability: 'Sẵn sàng ngay',
            poolStatus: 'ready_now',
            source: 'Giới thiệu nội bộ',
            tags: ['ISO 9001:2015', 'IATF 16949', '8D Report', 'KCN Amata'],
            skills: ['IQC / PQC / OQC', '7 QC Tools', 'FMEA / APQP', 'CMM'],
            hrOwner: 'Trần Thị Nhi',
            lastContactDate: '13/12/2026',
            avatarBg: 'bg-amber-600',
            summary: '4.5 năm kinh nghiệm QC Leader tại nhà máy linh kiện điện tử Nhật Bản & Hàn Quốc. Có chứng chỉ đánh giá nội bộ ISO 9001.',
            notes: [
                { date: '13/12/2026', author: 'Trần Thị Nhi', content: 'Quản lý sản xuất Park Sung Min đánh giá cao qua vòng sơ vấn.' }
            ]
        },
        {
            id: 907,
            code: 'TP-2026-007',
            fullName: 'Võ Hoàng Yến Nhi',
            email: 'yennnhi.b2b@gmail.com',
            phone: '0914 902 881',
            city: 'Hà Nội',
            targetRole: 'Chuyên viên Kinh doanh B2B',
            department: 'Kinh doanh B2B',
            level: 'Senior',
            experience: '4 năm',
            expectedSalary: '25 Triệu + Hoa hồng',
            aiMatch: 91,
            availability: 'Đang làm việc - cân nhắc cơ hội mới',
            poolStatus: 'silver_medalist',
            source: 'LinkedIn',
            tags: ['Enterprise SaaS', 'Hà Nội', 'Top Sales', 'HR Tech'],
            skills: ['B2B Sales', 'Enterprise Account', 'Proposal', 'CRM'],
            hrOwner: 'Huỳnh Ngọc Yến',
            lastContactDate: '09/12/2026',
            avatarBg: 'bg-rose-600',
            summary: '4 năm tư vấn giải pháp chuyển đổi số HRM/CRM cho tập đoàn phía Bắc. Quan hệ khách hàng rộng trong khối FDI.',
            notes: [
                { date: '09/12/2026', author: 'Huỳnh Ngọc Yến', content: 'Chờ duyệt REQ-2026-018 để mời phỏng vấn chính thức.' }
            ]
        },
        {
            id: 908,
            code: 'TP-2026-008',
            fullName: 'Lê Thanh Sơn',
            email: 'thanhson.acc@gmail.com',
            phone: '0981 447 612',
            city: 'TP. Hồ Chí Minh',
            targetRole: 'Kế toán tổng hợp',
            department: 'Tài chính - Kế toán',
            level: 'Senior',
            experience: '5 năm',
            expectedSalary: '27 Triệu VNĐ',
            aiMatch: 87,
            availability: 'Sẵn sàng trao đổi',
            poolStatus: 'passive',
            source: 'Careers Portal',
            tags: ['VAS / IFRS', 'AMnote', 'Quyết toán thuế'],
            skills: ['Kế toán tổng hợp', 'Báo cáo tài chính', 'AMnote / MISA', 'Thuế TNDN'],
            hrOwner: 'Huỳnh Ngọc Yến',
            lastContactDate: '06/12/2026',
            avatarBg: 'bg-cyan-600',
            summary: '5 năm kế toán tổng hợp tại doanh nghiệp phần mềm Hàn Quốc tại Q.7, sử dụng thành thạo AMnote và MISA.',
            notes: [
                { date: '06/12/2026', author: 'Huỳnh Ngọc Yến', content: 'Kế toán trưởng Lê Thị Thu Hà đánh giá phù hợp văn hóa.' }
            ]
        }
    ];

    const SEED_PORTAL_CONFIG = {
        portalName: 'THLOne Careers Portal',
        portalDomain: 'careers.thlone.vn',
        autoSyncAts: true,
        autoPublishApproved: false,
        requirePrivacyConsent: true,
        hrNotifyEmail: 'careers@thlone.vn'
    };

    function createInitialState() {
        return {
            version: 1,
            lang: 'VI',
            todayDate: TODAY_DATE,
            requisitions: JSON.parse(JSON.stringify(SEED_REQUISITIONS)),
            applications: JSON.parse(JSON.stringify(SEED_APPLICATIONS)),
            interviews: JSON.parse(JSON.stringify(SEED_INTERVIEWS)),
            talentPool: JSON.parse(JSON.stringify(SEED_TALENT_POOL)),
            portalConfig: JSON.parse(JSON.stringify(SEED_PORTAL_CONFIG))
        };
    }

    function loadState() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                const init = createInitialState();
                saveState(init);
                return init;
            }
            const parsed = JSON.parse(raw);
            const fallback = createInitialState();
            return {
                ...fallback,
                ...parsed,
                requisitions: Array.isArray(parsed.requisitions) ? parsed.requisitions : fallback.requisitions,
                applications: Array.isArray(parsed.applications) ? parsed.applications : fallback.applications,
                interviews: Array.isArray(parsed.interviews) ? parsed.interviews : fallback.interviews,
                talentPool: Array.isArray(parsed.talentPool) ? parsed.talentPool : fallback.talentPool,
                portalConfig: { ...fallback.portalConfig, ...(parsed.portalConfig || {}) }
            };
        } catch (err) {
            console.warn('[IHRONE_STORE] Failed to read localStorage, using seed data:', err);
            return createInitialState();
        }
    }

    function saveState(state) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            global.dispatchEvent(new CustomEvent('ihrone:store-updated', { detail: state }));
        } catch (err) {
            console.warn('[IHRONE_STORE] Failed to write localStorage:', err);
        }
    }

    function stripHtml(html) {
        const div = document.createElement('div');
        div.innerHTML = html || '';
        return (div.textContent || div.innerText || '').trim();
    }

    function extractListItems(html) {
        if (!html) return [];
        const div = document.createElement('div');
        div.innerHTML = html;
        const items = Array.from(div.querySelectorAll('li')).map(li => li.textContent.trim()).filter(Boolean);
        if (items.length > 0) return items;
        const txt = stripHtml(html);
        return txt ? [txt] : [];
    }

    const store = {
        TODAY_DATE,
        DEFAULT_COMPANY_INFO,

        getState: loadState,

        resetDemoData() {
            const init = createInitialState();
            saveState(init);
            return init;
        },

        getLang() {
            return loadState().lang || 'VI';
        },

        setLang(lang) {
            const state = loadState();
            state.lang = ['VI', 'EN', 'KR'].includes(lang) ? lang : 'VI';
            saveState(state);
            return state.lang;
        },

        getPortalConfig() {
            return loadState().portalConfig;
        },

        setPortalConfig(config) {
            const state = loadState();
            state.portalConfig = { ...state.portalConfig, ...config };
            saveState(state);
            return state.portalConfig;
        },

        getRequisitions() {
            return loadState().requisitions;
        },

        setRequisitions(list) {
            const state = loadState();
            state.requisitions = list;
            saveState(state);
        },

        getApplications() {
            return loadState().applications;
        },

        setApplications(list) {
            const state = loadState();
            state.applications = list;
            saveState(state);
        },

        addApplication(appPayload) {
            const state = loadState();
            state.applications.unshift(appPayload);

            // Sync CV count on matching open requisition
            const posLower = (appPayload.position || '').toLowerCase();
            const matchReq = state.requisitions.find(r =>
                (r.titleVi || '').toLowerCase() === posLower ||
                (r.titleEn || '').toLowerCase() === posLower ||
                (r.titleVi || '').toLowerCase().includes(posLower) ||
                posLower.includes((r.titleVi || '').split('(')[0].trim().toLowerCase())
            );
            if (matchReq) {
                matchReq.cvCount = Number(matchReq.cvCount || 0) + 1;
            }

            saveState(state);
            return appPayload;
        },

        getInterviews() {
            return loadState().interviews;
        },

        setInterviews(list) {
            const state = loadState();
            state.interviews = list;
            saveState(state);
        },

        addInterview(ivPayload) {
            const state = loadState();
            state.interviews.unshift(ivPayload);
            saveState(state);
            return ivPayload;
        },

        getTalentPool() {
            return loadState().talentPool;
        },

        setTalentPool(list) {
            const state = loadState();
            state.talentPool = list;
            saveState(state);
        },

        addToTalentPool(candidate) {
            const state = loadState();
            const exists = state.talentPool.some(t =>
                (t.email && candidate.email && t.email.toLowerCase() === candidate.email.toLowerCase()) ||
                (t.fullName && candidate.fullName && t.fullName.toLowerCase() === candidate.fullName.toLowerCase() && t.targetRole === candidate.targetRole)
            );
            if (!exists) {
                state.talentPool.unshift(candidate);
                saveState(state);
                return { added: true, record: candidate };
            }
            return { added: false, record: candidate };
        },

        getSidebarCounts() {
            const state = loadState();
            const todayInterviews = state.interviews.filter(i => i.date === TODAY_DATE && i.status !== 'cancelled').length;
            const publishedJobs = state.requisitions.filter(r => r.isPublished).length;
            const pendingReqs = state.requisitions.filter(r => r.approvalStatus === 'pending').length;
            return {
                requisitionsCount: state.requisitions.length,
                publishedCount: publishedJobs,
                pendingReqsCount: pendingReqs,
                applicationsCount: state.applications.length,
                todayInterviewsCount: todayInterviews,
                talentPoolCount: state.talentPool.length
            };
        },

        /**
         * Convert published requisitions into Careers Portal job objects
         */
        getPublishedJobsForCareers(fallbackJobs = []) {
            const state = loadState();
            const publishedReqs = state.requisitions.filter(r => r.isPublished);
            if (!publishedReqs.length) return fallbackJobs;

            const avatarPalette = ['bg-brand-600', 'bg-indigo-600', 'bg-emerald-600', 'bg-amber-600', 'bg-teal-600', 'bg-sky-600'];

            return publishedReqs.map((req, idx) => {
                const salary = (req.salaryDisplayMode === 'negotiable' || (!req.salaryFrom && !req.salaryTo))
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
                    location: (req.locations && req.locations.length) ? req.locations[0] : 'TP.HCM',
                    allLocations: req.locations || ['TP.HCM'],
                    workMode: req.workType || 'Full-time',
                    salaryRange: salary,
                    hrPic: req.recruiter || 'Huỳnh Ngọc Yến',
                    deadline: req.deadline || '2027-01-31',
                    isUrgent: Boolean(req.isUrgent),
                    isFeatured: Boolean(req.isFeatured),
                    headcount: req.headcount || 1,
                    cvCount: req.cvCount || 0,
                    avatarBg: avatarPalette[idx % avatarPalette.length],
                    summary: responsibilities[0] || req.seoTitle || req.titleVi,
                    suggestedSkills: (req.tags && req.tags.length) ? req.tags : ['HRMS', 'Enterprise'],
                    responsibilities: responsibilities.length ? responsibilities : ['Thực hiện các nhiệm vụ chuyên môn theo phân công của Trưởng bộ phận.'],
                    requirements: requirements.length ? requirements : ['Tốt nghiệp chuyên ngành phù hợp, chủ động và có tinh thần trách nhiệm cao.'],
                    benefits: benefits.length ? benefits : ['Thu nhập cạnh tranh, thưởng KPI & đầy đủ chế độ BHXH theo quy định.'],
                    companyOverviewHtml: req.companyOverviewHtml || DEFAULT_COMPANY_INFO.companyOverviewHtml,
                    workingHoursHtml: req.workingHoursHtml || DEFAULT_COMPANY_INFO.workingHoursHtml,
                    contactInfoHtml: req.contactInfoHtml || DEFAULT_COMPANY_INFO.contactInfoHtml
                };
            });
        }
    };

    global.IHRONE_STORE = store;
})(window);
