package com.italent.config;

import com.italent.model.entity.*;
import com.italent.model.entity.OvertimeRecord;
import com.italent.model.entity.BusinessTrip;
import com.italent.model.entity.WorkHourRecord;
import com.italent.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final DepartmentRepository departmentRepository;
    private final PositionRepository positionRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRepository leaveRepository;
    private final ContractRepository contractRepository;
    private final EducationRepository educationRepository;
    private final WorkExperienceRepository workExperienceRepository;
    private final ScheduleRepository scheduleRepository;
    private final ApplicationRepository applicationRepository;
    private final SignRecordRepository signRecordRepository;
    private final RecruitDemandRepository recruitDemandRepository;
    private final RecruitResumeRepository recruitResumeRepository;
    private final RecruitInterviewRepository recruitInterviewRepository;
    private final OperationLogRepository operationLogRepository;
    private final IntegrationTaskRepository integrationTaskRepository;
    private final AnnouncementRepository announcementRepository;
    private final EnterpriseMedalRepository enterpriseMedalRepository;
    private final BlessingRecordRepository blessingRecordRepository;
    private final EnterpriseTagRepository enterpriseTagRepository;
    private final RewardRecordRepository rewardRecordRepository;
    private final OrgFieldConfigRepository orgFieldConfigRepository;
    private final PermissionConfigRepository permissionConfigRepository;
    private final ReportSubscriptionRepository reportSubscriptionRepository;
    private final SystemRoleRepository systemRoleRepository;
    private final NotificationSettingRepository notificationSettingRepository;
    private final IntegrationAppRepository integrationAppRepository;
    private final AppFieldMappingRepository appFieldMappingRepository;
    private final AppSyncLogRepository appSyncLogRepository;
    private final ApprovalFlowRepository approvalFlowRepository;
    private final FeedPostRepository feedPostRepository;
    private final ApprovalItemRepository approvalItemRepository;
    private final ApprovalDelegateRepository approvalDelegateRepository;
    private final ApprovalOpinionRepository approvalOpinionRepository;
    private final CertificateRepository certificateRepository;
    private final FamilyMemberRepository familyMemberRepository;
    private final SalaryRecordRepository salaryRecordRepository;
    private final TransferRecordRepository transferRecordRepository;
    private final HeadcountPlanRepository headcountPlanRepository;
    private final FeedChannelRepository feedChannelRepository;
    private final ActionTypeRepository actionTypeRepository;
    private final AttmanConfigRepository attmanConfigRepository;
    private final QuickAppRepository quickAppRepository;
    private final HandoverChecklistRepository handoverChecklistRepository;
    private final OnboardingStepRepository onboardingStepRepository;
    private final ScheduleTypeRepository scheduleTypeRepository;
    private final BlessingTypeRepository blessingTypeRepository;
    private final MedalGradeRepository medalGradeRepository;
    private final SystemSettingRepository systemSettingRepository;
    private final DictionaryRepository dictionaryRepository;
    private final AICoachSessionRepository aiCoachSessionRepository;
    private final MrsenQARepository mrsenQARepository;
    private final SurveyRepository surveyRepository;
    private final SurveyTemplateRepository surveyTemplateRepository;
    private final OceanThemeRepository oceanThemeRepository;
    private final DomainMappingRepository domainMappingRepository;
    private final ApiEndpointRepository apiEndpointRepository;
    private final QuestionnaireRepository questionnaireRepository;
    private final ArchiveRecordRepository archiveRecordRepository;
    private final AmbassadorRepository ambassadorRepository;
    private final ReferralRecordRepository referralRecordRepository;
    private final LearningResourceRepository learningResourceRepository;
    private final TrainingPlanRepository trainingPlanRepository;
    private final TrainingImplementationRepository trainingImplementationRepository;
    private final ExamRepository examRepository;
    private final CadreProfileRepository cadreProfileRepository;
    private final InterviewStandardRepository interviewStandardRepository;
    private final InterviewerEmpowermentRepository interviewerEmpowermentRepository;
    private final KnowledgeArticleRepository knowledgeArticleRepository;
    private final BudgetItemRepository budgetItemRepository;
    private final CampusJobRepository campusJobRepository;
    private final JdbcTemplate jdbcTemplate;
    private final PasswordEncoder passwordEncoder;
    private final SelfServiceItemRepository selfServiceItemRepository;
    private final UserNotificationRepository userNotificationRepository;
    private final TemplateRepository templateRepository;
    private final BusinessRuleRepository businessRuleRepository;
    private final ReportCatalogRepository reportCatalogRepository;
    private final PunchRecordRepository punchRecordRepository;
    private final ShiftRepository shiftRepository;
    private final JobPostingRepository jobPostingRepository;
    private final OnboardingChecklistRepository onboardingChecklistRepository;
    private final ContractTemplateRepository contractTemplateRepository;
    private final OvertimeRecordRepository overtimeRecordRepository;
    private final BusinessTripRepository businessTripRepository;
    private final WorkHourRecordRepository workHourRecordRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final ScheduleGroupRepository scheduleGroupRepository;
    private final SwapRequestRepository swapRequestRepository;
    private final SupportRecordRepository supportRecordRepository;
    private final HomeOfficeRecordRepository homeOfficeRecordRepository;
    private final OutingRecordRepository outingRecordRepository;
    private final MealSubsidyRecordRepository mealSubsidyRecordRepository;
    private final CompLeaveDetailRepository compLeaveDetailRepository;
    private final CompLeaveApplicationRepository compLeaveApplicationRepository;
    private final CompSettlementRecordRepository compSettlementRecordRepository;
    private final ScheduleEventRepository scheduleEventRepository;
    private final BlacklistRepository blacklistRepository;
    private final EmployeeInfoChangeRepository employeeInfoChangeRepository;
    private final EmploymentRecordRepository employmentRecordRepository;
    private final ApprovalChainRepository approvalChainRepository;
    private final LeavePolicyRepository leavePolicyRepository;
    private final MentorRepository mentorRepository;
    private final LanguageSkillRepository languageSkillRepository;
    private final LicenseInfoRepository licenseInfoRepository;
    private final ProjectExperienceRepository projectExperienceRepository;
    private final RankLabelRepository rankLabelRepository;
    private final RecruitmentProjectRepository recruitmentProjectRepository;
    private final ReportRepository reportRepository;
    private final SubsetRepository subsetRepository;
    private final SubsetTypeRepository subsetTypeRepository;
    private final TalentPoolEntryRepository talentPoolEntryRepository;
    private final AttmanSettingRepository attmanSettingRepository;
    private final OpenAccountRepository openAccountRepository;
    private final NotificationRuleRepository notificationRuleRepository;
    private final SubsetRecordRepository subsetRecordRepository;
    private final OfferRepository offerRepository;

    @Override
    public void run(String... args) {
        seedDepartments();
        seedPositions();
        seedEmployees();
        seedUsers();
        seedAttendanceRecords();
        seedAttendanceRecordsEnhanced();
        seedLeaveRecords();
        seedContracts();
        migrateContractStatuses();
        seedEducations();
        seedWorkExperiences();
        seedSchedules();
        seedApplications();
        seedSignRecords();
        seedRecruitDemands();
        seedRecruitResumes();
        seedRecruitInterviews();
        seedOperationLogs();
        seedPunchRecords();
        seedShifts();
        seedJobPostings();
        seedIntegrationTasks();
        seedAnnouncements();
        seedCultureData();
        seedOrgFields();
        seedPermissionConfigs();
        seedReportSubscriptions();
        seedSystemRoles();
        seedNotificationSettings();
        seedIntegrationApps();
        seedAppFieldMappings();
        seedAppSyncLogs();
        seedApprovalFlows();
        seedFeedPosts();
        seedApprovalItems();
        seedApprovalDelegates();
        seedApprovalOpinions();
        seedCertificates();
        seedFamilyMembers();
        seedSalaryRecords();
        seedTransferRecords();
        seedHeadcountPlans();
        seedFeedChannels();
        seedActionTypes();
        seedAttmanConfig();
        seedQuickApps();
        seedHandoverChecklist();
        seedOnboardingSteps();
        seedScheduleTypes();
        seedBlessingTypes();
        seedMedalGrades();
        seedSystemSettings();
        seedOceanThemes();
        seedDomainMappings();
        seedApiEndpoints();
        seedQuestionnaires();
        seedArchiveRecords();
        seedDictionary();
        seedAICoachSessions();
        seedMrsenQAs();
        seedSurveys();
        seedSurveyTemplates();
        seedAmbassadors();
        seedReferralRecords();
        seedLearningResources();
        seedTrainingPlans();
        seedTrainingImplementations();
        seedExams();
        seedCadreProfiles();
        seedInterviewStandards();
        seedInterviewerEmpowerments();
        seedKnowledgeArticles();
        seedBudgetItems();
        seedCampusJobs();
        seedSelfServiceItems();
        seedUserNotifications();
        seedTemplates();
        seedBusinessRules();
        seedReportCatalogs();
        seedOnboardingChecklists();
        seedContractTemplates();
        seedOvertimeRecords();
        seedBusinessTrips();
        seedWorkHourRecords();
        seedLeaveBalances();
        seedAttmanScheduleGroups();
        seedAttmanShiftSwaps();
        seedSupportRecords();
        seedHomeOfficeRecords();
        seedOutingRecords();
        seedMealSubsidyRecords();
        seedCompLeaveDetails();
        seedCompLeaveApplications();
        seedCompSettlementRecords();
        seedLeaveRecordsEnhanced();
        seedPunchRecordsEnhanced();
        seedOvertimeRecordsEnhanced();
        seedBusinessTripsEnhanced();
        seedContractsEnhanced();
        seedScheduleEvents();
        seedBlacklist();
        seedEmployeeInfoChanges();
        seedEmploymentRecords();
        seedApprovalChains();
        seedLeavePolicies();
        seedMentors();
        seedLanguageSkills();
        seedLicenseInfos();
        seedProjectExperiences();
        seedRankLabels();
        seedRecruitmentProjects();
        seedReports();
        seedSubsets();
        seedSubsetTypes();
        seedSubsetRecords();
        seedOffers();
        seedTalentPoolEntries();
        seedAttmanSettings();
        seedOpenAccounts();
        seedNotificationRules();
        log.info("Seed data loaded: {} employees", employeeRepository.count());
    }

    private void seedDepartments() {
        if (departmentRepository.count() > 0) return;

        List<Department> depts = new ArrayList<>();
        depts.add(Department.builder().id(1L).name("公司").code("ROOT").parentId(null).sortOrder(0).build());
        depts.add(Department.builder().id(2L).name("研发中心").code("RD").parentId(1L).sortOrder(1).build());
        depts.add(Department.builder().id(3L).name("产品部").code("PD").parentId(2L).sortOrder(1).build());
        depts.add(Department.builder().id(4L).name("设计部").code("DES").parentId(2L).sortOrder(2).build());
        depts.add(Department.builder().id(5L).name("前端开发部").code("FE").parentId(2L).sortOrder(3).build());
        depts.add(Department.builder().id(6L).name("后端开发部").code("BE").parentId(2L).sortOrder(4).build());
        depts.add(Department.builder().id(7L).name("营销中心").code("MKT").parentId(1L).sortOrder(2).build());
        depts.add(Department.builder().id(8L).name("市场部").code("MKT-DEPT").parentId(7L).sortOrder(1).build());
        depts.add(Department.builder().id(9L).name("销售部").code("SALES").parentId(7L).sortOrder(2).build());
        depts.add(Department.builder().id(10L).name("运营中心").code("OPS").parentId(1L).sortOrder(3).build());
        depts.add(Department.builder().id(11L).name("人力资源部").code("HR").parentId(10L).sortOrder(1).build());
        depts.add(Department.builder().id(12L).name("行政管理部").code("ADMIN").parentId(10L).sortOrder(2).build());

        departmentRepository.saveAll(depts);
    }

    private void seedPositions() {
        if (positionRepository.count() > 0) return;

        List<Position> positions = new ArrayList<>();
        // Existing positions 1-13
        positions.add(Position.builder().id(1L).name("高级工程师").departmentId(5L).rank(7).category("技术").build());
        positions.add(Position.builder().id(2L).name("资深工程师").departmentId(6L).rank(8).category("技术").build());
        positions.add(Position.builder().id(3L).name("主管").departmentId(4L).rank(7).category("管理").build());
        positions.add(Position.builder().id(4L).name("经理").departmentId(8L).rank(7).category("管理").build());
        positions.add(Position.builder().id(5L).name("总监").departmentId(2L).rank(9).category("管理").build());
        positions.add(Position.builder().id(6L).name("副总裁").departmentId(1L).rank(10).category("管理").build());
        positions.add(Position.builder().id(7L).name("产品经理").departmentId(3L).rank(7).category("产品").build());
        positions.add(Position.builder().id(8L).name("设计师").departmentId(4L).rank(6).category("设计").build());
        positions.add(Position.builder().id(9L).name("前端工程师").departmentId(5L).rank(6).category("技术").build());
        positions.add(Position.builder().id(10L).name("后端工程师").departmentId(6L).rank(6).category("技术").build());
        positions.add(Position.builder().id(11L).name("市场专员").departmentId(8L).rank(5).category("市场").build());
        positions.add(Position.builder().id(12L).name("销售代表").departmentId(9L).rank(5).category("销售").build());
        positions.add(Position.builder().id(13L).name("HR专员").departmentId(11L).rank(5).category("人事").build());

        // New positions 14-39 for expanded departments
        positions.add(Position.builder().id(14L).name("技术经理").departmentId(2L).rank(8).category("管理").build());
        positions.add(Position.builder().id(15L).name("架构师").departmentId(6L).rank(8).category("技术").build());
        positions.add(Position.builder().id(16L).name("初级工程师").departmentId(5L).rank(5).category("技术").build());
        positions.add(Position.builder().id(17L).name("初级工程师").departmentId(6L).rank(5).category("技术").build());
        positions.add(Position.builder().id(18L).name("测试工程师").departmentId(6L).rank(6).category("技术").build());
        positions.add(Position.builder().id(19L).name("高级产品经理").departmentId(3L).rank(8).category("产品").build());
        positions.add(Position.builder().id(20L).name("产品助理").departmentId(3L).rank(5).category("产品").build());
        positions.add(Position.builder().id(21L).name("高级设计师").departmentId(4L).rank(7).category("设计").build());
        positions.add(Position.builder().id(22L).name("UI设计师").departmentId(4L).rank(6).category("设计").build());
        positions.add(Position.builder().id(23L).name("市场经理").departmentId(8L).rank(7).category("市场").build());
        positions.add(Position.builder().id(24L).name("品牌专员").departmentId(8L).rank(5).category("市场").build());
        positions.add(Position.builder().id(25L).name("销售经理").departmentId(9L).rank(7).category("销售").build());
        positions.add(Position.builder().id(26L).name("大客户经理").departmentId(9L).rank(7).category("销售").build());
        positions.add(Position.builder().id(27L).name("HR经理").departmentId(11L).rank(7).category("人事").build());
        positions.add(Position.builder().id(28L).name("HR助理").departmentId(11L).rank(4).category("人事").build());
        positions.add(Position.builder().id(29L).name("行政经理").departmentId(12L).rank(7).category("行政").build());
        positions.add(Position.builder().id(30L).name("行政专员").departmentId(12L).rank(5).category("行政").build());
        positions.add(Position.builder().id(31L).name("运营经理").departmentId(10L).rank(7).category("运营").build());
        positions.add(Position.builder().id(32L).name("运营专员").departmentId(10L).rank(5).category("运营").build());
        positions.add(Position.builder().id(33L).name("财务经理").departmentId(10L).rank(7).category("财务").build());
        positions.add(Position.builder().id(34L).name("财务专员").departmentId(10L).rank(5).category("财务").build());
        positions.add(Position.builder().id(35L).name("前端架构师").departmentId(5L).rank(8).category("技术").build());
        positions.add(Position.builder().id(36L).name("数据分析师").departmentId(6L).rank(6).category("技术").build());
        positions.add(Position.builder().id(37L).name("总裁").departmentId(1L).rank(10).category("管理").build());
        positions.add(Position.builder().id(38L).name("营销总监").departmentId(7L).rank(9).category("营销").build());
        positions.add(Position.builder().id(39L).name("运营总监").departmentId(10L).rank(9).category("管理").build());

        positionRepository.saveAll(positions);
    }

    private void seedEmployees() {
        if (employeeRepository.count() > 0) return;

        try {
            jdbcTemplate.execute("ALTER TABLE employees ADD COLUMN IF NOT EXISTS phone VARCHAR(20)");
        } catch (Exception ex) {
            try {
                jdbcTemplate.execute("ALTER TABLE employees ADD phone VARCHAR(20)");
            } catch (Exception ignored) { /* column already exists */ }
        }

        List<Employee> employees = new ArrayList<>();

        // ========== Existing 26 employees (EMP001-EMP026) kept exactly as-is ==========
        employees.add(createEmployee("EMP001", "王建国", "男", "12345678_433025@qq.com", "13901010001",
                "110101199001011234", 1L, 6L, "正式", "在职", LocalDate.of(2018, 3, 15), "管理"));
        employees.add(createEmployee("EMP002", "李明", "男", "liming@italent.cn", "13901010002",
                "110101199102021235", 2L, 5L, "正式", "在职", LocalDate.of(2019, 6, 1), "技术"));
        employees.add(createEmployee("EMP003", "张小红", "女", "zhangxh@italent.cn", "13901010003",
                "110101199203031236", 5L, 1L, "正式", "在职", LocalDate.of(2020, 1, 10), "技术"));
        employees.add(createEmployee("EMP004", "陈伟", "男", "chenwei@italent.cn", "13901010004",
                "110101199304041237", 6L, 2L, "正式", "在职", LocalDate.of(2019, 9, 20), "技术"));
        employees.add(createEmployee("EMP005", "刘芳", "女", "liufang@italent.cn", "13901010005",
                "110101199405051238", 6L, 10L, "正式", "在职", LocalDate.of(2021, 3, 1), "技术"));
        employees.add(createEmployee("EMP006", "赵强", "男", "zhaoqiang@italent.cn", "13901010006",
                "110101199506061239", 3L, 7L, "正式", "在职", LocalDate.of(2020, 7, 15), "产品"));
        employees.add(createEmployee("EMP007", "孙丽", "女", "sunli@italent.cn", "13901010007",
                "110101199607071240", 4L, 8L, "正式", "在职", LocalDate.of(2021, 5, 20), "设计"));
        employees.add(createEmployee("EMP008", "周涛", "男", "zhoutao@italent.cn", "13901010008",
                "110101199708081241", 5L, 9L, "正式", "在职", LocalDate.of(2020, 11, 1), "技术"));
        employees.add(createEmployee("EMP009", "吴婷", "女", "wuting@italent.cn", "13901010009",
                "110101199809091242", 11L, 13L, "正式", "在职", LocalDate.of(2019, 4, 10), "人事"));
        employees.add(createEmployee("EMP010", "郑浩", "男", "zhenghao@italent.cn", "13901010010",
                "110101199910101243", 8L, 11L, "正式", "在职", LocalDate.of(2021, 9, 1), "市场"));
        employees.add(createEmployee("EMP011", "冯雪", "女", "fengxue@italent.cn", "13901010011",
                "110101199011111244", 11L, 13L, "正式", "在职", LocalDate.of(2020, 12, 15), "人事"));
        employees.add(createEmployee("EMP012", "马超", "男", "machao@italent.cn", "13901010012",
                "110101199112121245", 5L, 1L, "正式", "在职", LocalDate.of(2017, 8, 1), "技术"));
        employees.add(createEmployee("EMP013", "黄丽华", "女", "huanglh@italent.cn", "13901010013",
                "110101199213131246", 6L, 2L, "正式", "在职", LocalDate.of(2018, 5, 20), "技术"));
        employees.add(createEmployee("EMP014", "何勇", "男", "heyong@italent.cn", "13901010014",
                "110101199314141247", 8L, 4L, "正式", "在职", LocalDate.of(2021, 2, 15), "市场"));
        employees.add(createEmployee("EMP015", "蒋雪梅", "女", "jiangxm@italent.cn", "13901010015",
                "110101199415151248", 12L, 13L, "正式", "在职", LocalDate.of(2020, 6, 1), "行政"));
        employees.add(createEmployee("EMP016", "宋磊", "男", "songlei@italent.cn", "15801230016",
                "110101199516161249", 9L, 12L, "正式", "在职", LocalDate.of(2021, 4, 20), "销售"));
        employees.add(createEmployee("EMP017", "朱敏", "女", "zhumin@italent.cn", "15801230017",
                "110101199617171250", 5L, 9L, "实习", "在职", LocalDate.of(2025, 1, 5), "技术"));
        employees.add(createEmployee("EMP018", "徐鹏", "男", "xupeng@italent.cn", "15801230018",
                "110101199718181251", 6L, 10L, "实习", "在职", LocalDate.of(2025, 1, 5), "技术"));
        employees.add(createEmployee("EMP019", "韩冰", "女", "hanbing@italent.cn", "15801230019",
                "110101199819191252", 5L, 9L, "实习", "在职", LocalDate.of(2025, 2, 10), "技术"));
        employees.add(createEmployee("EMP020", "田宇", "男", "tianyu@italent.cn", "15801230020",
                "110101199920201253", 6L, 10L, "实习", "在职", LocalDate.of(2025, 2, 10), "技术"));
        employees.add(createEmployee("EMP021", "曹敏", "女", "caomin@italent.cn", "15801230021",
                "110101199021211254", 11L, 13L, "正式", "在职", LocalDate.of(2020, 9, 1), "人事"));
        employees.add(createEmployee("EMP022", "罗伟", "男", "luowei@italent.cn", "15801230022",
                "110101199122221255", 9L, 12L, "外包", "在职", LocalDate.of(2023, 8, 15), "销售"));
        employees.add(createEmployee("EMP023", "魏娟", "女", "weijuan@italent.cn", "15801230023",
                "110101199223231256", 8L, 11L, "正式", "在职", LocalDate.of(2021, 7, 1), "市场"));
        employees.add(createEmployee("EMP024", "段强", "男", "duanqiang@italent.cn", "15801230024",
                "110101199324241257", 4L, 8L, "正式", "在职", LocalDate.of(2020, 10, 1), "设计"));
        employees.add(createEmployee("EMP025", "杜欣", "女", "duxin@italent.cn", "15801230025",
                "110101199425251258", 6L, 10L, "正式", "试用期", LocalDate.of(2026, 3, 1), "技术"));
        employees.add(createEmployee("EMP026", "范军", "男", "fanjun@italent.cn", "15801230026",
                "110101199526261259", 5L, 9L, "正式", "离职", LocalDate.of(2019, 1, 1), "技术"));

        // ========== New employees (EMP027-EMP105): 79 additional ==========

        // --- Dept 1 (公司): 2 new ---
        employees.add(createEmployee("EMP027", "楚天雄", "男", "chutx@italent.cn", "15801230027",
                "110101197503151234", 1L, 37L, "正式", "在职", LocalDate.of(2018, 1, 1), "管理"));
        employees.add(createEmployee("EMP028", "沈玉兰", "女", "shenyl@italent.cn", "15801230028",
                "110101198008201235", 1L, 6L, "正式", "在职", LocalDate.of(2018, 5, 1), "管理"));

        // --- Dept 2 (研发中心): 3 new ---
        employees.add(createEmployee("EMP029", "郭志强", "男", "guozq@italent.cn", "15801230029",
                "110101198812011236", 2L, 5L, "正式", "在职", LocalDate.of(2019, 4, 1), "技术"));
        employees.add(createEmployee("EMP030", "林建", "男", "linjian@italent.cn", "15801230030",
                "110101199006151237", 2L, 14L, "正式", "在职", LocalDate.of(2020, 3, 1), "技术"));
        employees.add(createEmployee("EMP031", "蔡晓红", "女", "caixh@italent.cn", "13603570031",
                "110101198905201238", 2L, 14L, "正式", "在职", LocalDate.of(2021, 6, 15), "技术"));

        // --- Dept 3 (产品部): 9 new ---
        employees.add(createEmployee("EMP032", "方俊杰", "男", "fangjj@italent.cn", "13603570032",
                "110101199207101239", 3L, 19L, "正式", "在职", LocalDate.of(2021, 1, 10), "产品"));
        employees.add(createEmployee("EMP033", "贺春梅", "女", "hecm@italent.cn", "13603570033",
                "110101199311081240", 3L, 7L, "正式", "在职", LocalDate.of(2021, 5, 20), "产品"));
        employees.add(createEmployee("EMP034", "傅国强", "男", "fugq@italent.cn", "13603570034",
                "110101199409221241", 3L, 7L, "正式", "在职", LocalDate.of(2021, 8, 1), "产品"));
        employees.add(createEmployee("EMP035", "谭秀梅", "女", "tanxm@italent.cn", "13603570035",
                "110101199501141242", 3L, 7L, "正式", "在职", LocalDate.of(2022, 2, 14), "产品"));
        employees.add(createEmployee("EMP036", "石磊", "男", "shilei@italent.cn", "13603570036",
                "110101199605061243", 3L, 20L, "正式", "在职", LocalDate.of(2022, 6, 1), "产品"));
        employees.add(createEmployee("EMP037", "武静", "女", "wujing@italent.cn", "13603570037",
                "110101199312151244", 3L, 20L, "正式", "在职", LocalDate.of(2022, 9, 5), "产品"));
        employees.add(createEmployee("EMP038", "侯辉", "男", "houhui@italent.cn", "13603570038",
                "110101199707031245", 3L, 20L, "实习", "在职", LocalDate.of(2025, 7, 1), "产品"));
        employees.add(createEmployee("EMP039", "龙玲", "女", "longling@italent.cn", "13603570039",
                "110101199611181246", 3L, 20L, "正式", "在职", LocalDate.of(2023, 1, 9), "产品"));
        employees.add(createEmployee("EMP040", "万建华", "男", "wanjh@italent.cn", "13603570040",
                "110101199304251247", 3L, 7L, "正式", "在职", LocalDate.of(2023, 5, 15), "产品"));

        // --- Dept 4 (设计部): 6 new ---
        employees.add(createEmployee("EMP041", "秦伟", "男", "qinwei@italent.cn", "13603570041",
                "110101199201131248", 4L, 21L, "正式", "在职", LocalDate.of(2020, 4, 1), "设计"));
        employees.add(createEmployee("EMP042", "夏艳", "女", "xiayan@italent.cn", "13603570042",
                "110101199404191249", 4L, 22L, "正式", "在职", LocalDate.of(2021, 3, 15), "设计"));
        employees.add(createEmployee("EMP043", "贾明", "男", "jiaming@italent.cn", "13603570043",
                "110101199306281250", 4L, 22L, "正式", "在职", LocalDate.of(2021, 9, 1), "设计"));
        employees.add(createEmployee("EMP044", "廖娟", "女", "liaojuan@italent.cn", "13603570044",
                "110101199506131251", 4L, 8L, "正式", "在职", LocalDate.of(2022, 3, 20), "设计"));
        employees.add(createEmployee("EMP045", "尹飞", "男", "yinfei@italent.cn", "13603570045",
                "110101199705201252", 4L, 8L, "实习", "在职", LocalDate.of(2025, 7, 15), "设计"));
        employees.add(createEmployee("EMP046", "白淑珍", "女", "baisz@italent.cn", "13706820046",
                "110101199410121253", 4L, 22L, "正式", "在职", LocalDate.of(2023, 7, 1), "设计"));

        // --- Dept 5 (前端开发部): 10 new ---
        employees.add(createEmployee("EMP047", "姚杰", "男", "yaojie@italent.cn", "13706820047",
                "110101199108151254", 5L, 35L, "正式", "在职", LocalDate.of(2019, 8, 1), "技术"));
        employees.add(createEmployee("EMP048", "崔刚", "男", "cuigang@italent.cn", "13706820048",
                "110101199212011255", 5L, 1L, "正式", "在职", LocalDate.of(2020, 2, 17), "技术"));
        employees.add(createEmployee("EMP049", "邹秀英", "女", "zouxy@italent.cn", "13706820049",
                "110101199309131256", 5L, 1L, "正式", "在职", LocalDate.of(2020, 6, 1), "技术"));
        employees.add(createEmployee("EMP050", "戴峰", "男", "daifeng@italent.cn", "13706820050",
                "110101199411221257", 5L, 9L, "正式", "在职", LocalDate.of(2021, 1, 4), "技术"));
        employees.add(createEmployee("EMP051", "潘婷", "女", "panting@italent.cn", "13706820051",
                "110101199208091258", 5L, 9L, "正式", "在职", LocalDate.of(2021, 4, 15), "技术"));
        employees.add(createEmployee("EMP052", "许超", "男", "xuchao@italent.cn", "13706820052",
                "110101199508181259", 5L, 9L, "正式", "在职", LocalDate.of(2021, 7, 1), "技术"));
        employees.add(createEmployee("EMP053", "邱霞", "女", "qiuxia@italent.cn", "13706820053",
                "110101199610251260", 5L, 9L, "正式", "在职", LocalDate.of(2022, 1, 10), "技术"));
        employees.add(createEmployee("EMP054", "苏建华", "男", "sujh@italent.cn", "13706820054",
                "110101199312081261", 5L, 16L, "正式", "在职", LocalDate.of(2022, 4, 1), "技术"));
        employees.add(createEmployee("EMP055", "姜雪", "女", "jiangxue@italent.cn", "13706820055",
                "110101199704151262", 5L, 16L, "正式", "在职", LocalDate.of(2022, 8, 15), "技术"));
        employees.add(createEmployee("EMP056", "余飞", "男", "yufei@italent.cn", "13706820056",
                "110101199703201263", 5L, 16L, "劳务", "在职", LocalDate.of(2023, 9, 1), "技术"));

        // --- Dept 6 (后端开发部): 12 new ---
        employees.add(createEmployee("EMP057", "叶辉", "男", "yehui@italent.cn", "13706820057",
                "110101198905221264", 6L, 15L, "正式", "在职", LocalDate.of(2018, 7, 1), "技术"));
        employees.add(createEmployee("EMP058", "汪建", "男", "wangjian@italent.cn", "13706820058",
                "110101199107181265", 6L, 2L, "正式", "在职", LocalDate.of(2019, 10, 10), "技术"));
        employees.add(createEmployee("EMP059", "顾丽华", "女", "gulh@italent.cn", "13706820059",
                "110101199211081266", 6L, 2L, "正式", "在职", LocalDate.of(2020, 1, 6), "技术"));
        employees.add(createEmployee("EMP060", "毛磊", "男", "maolei@italent.cn", "13706820060",
                "110101199309171267", 6L, 10L, "正式", "在职", LocalDate.of(2020, 5, 18), "技术"));
        employees.add(createEmployee("EMP061", "钱敏", "女", "qianmin@italent.cn", "15909160061",
                "110101199407231268", 6L, 10L, "正式", "在职", LocalDate.of(2020, 8, 1), "技术"));
        employees.add(createEmployee("EMP062", "蒋浩", "男", "jianghao@italent.cn", "15909160062",
                "110101199501111269", 6L, 10L, "正式", "在职", LocalDate.of(2021, 2, 1), "技术"));
        employees.add(createEmployee("EMP063", "金秀英", "女", "jinxy@italent.cn", "15909160063",
                "110101199210191270", 6L, 18L, "正式", "在职", LocalDate.of(2021, 6, 20), "技术"));
        employees.add(createEmployee("EMP064", "汤刚", "男", "tangang@italent.cn", "15909160064",
                "110101199312121271", 6L, 18L, "正式", "在职", LocalDate.of(2021, 10, 1), "技术"));
        employees.add(createEmployee("EMP065", "熊玲", "女", "xiongling@italent.cn", "15909160065",
                "110101199508091272", 6L, 10L, "正式", "在职", LocalDate.of(2022, 1, 4), "技术"));
        employees.add(createEmployee("EMP066", "莫伟", "男", "mowei@italent.cn", "15909160066",
                "110101199604251273", 6L, 36L, "正式", "在职", LocalDate.of(2022, 5, 9), "技术"));
        employees.add(createEmployee("EMP067", "龚红", "女", "gonghong@italent.cn", "15909160067",
                "110101199708101274", 6L, 17L, "劳务", "在职", LocalDate.of(2023, 2, 1), "技术"));
        employees.add(createEmployee("EMP068", "孔勇", "男", "kongyong@italent.cn", "15909160068",
                "110101199605141275", 6L, 17L, "劳务", "在职", LocalDate.of(2023, 11, 1), "技术"));

        // --- Dept 7 (营销中心): 2 new ---
        employees.add(createEmployee("EMP069", "卢志强", "男", "luzq@italent.cn", "15909160069",
                "110101198212081276", 7L, 38L, "正式", "在职", LocalDate.of(2019, 2, 1), "市场"));
        employees.add(createEmployee("EMP070", "丁玉兰", "女", "dingyl@italent.cn", "15909160070",
                "110101198805191277", 7L, 38L, "正式", "在职", LocalDate.of(2020, 7, 1), "市场"));

        // --- Dept 8 (市场部): 7 new ---
        employees.add(createEmployee("EMP071", "薛勇", "男", "xueyong@italent.cn", "15909160071",
                "110101199004141278", 8L, 23L, "正式", "在职", LocalDate.of(2020, 3, 9), "市场"));
        employees.add(createEmployee("EMP072", "庞丽", "女", "pangli@italent.cn", "15909160072",
                "110101199307221279", 8L, 11L, "正式", "在职", LocalDate.of(2021, 1, 15), "市场"));
        employees.add(createEmployee("EMP073", "倪宇", "男", "niyu@italent.cn", "15909160073",
                "110101199506181280", 8L, 11L, "正式", "在职", LocalDate.of(2021, 5, 10), "市场"));
        employees.add(createEmployee("EMP074", "康雪梅", "女", "kangxm@italent.cn", "15909160074",
                "110101199308151281", 8L, 11L, "正式", "在职", LocalDate.of(2021, 9, 20), "市场"));
        employees.add(createEmployee("EMP075", "韦玲", "女", "weiling@italent.cn", "15909160075",
                "110101199602121282", 8L, 24L, "正式", "在职", LocalDate.of(2022, 3, 1), "市场"));
        employees.add(createEmployee("EMP076", "常鹏", "男", "changpeng@italent.cn", "15010430076",
                "110101199412191283", 8L, 24L, "正式", "在职", LocalDate.of(2022, 7, 1), "市场"));
        employees.add(createEmployee("EMP077", "欧阳婷", "女", "ouyting@italent.cn", "15010430077",
                "110101199701081284", 8L, 11L, "外包", "在职", LocalDate.of(2024, 1, 5), "市场"));

        // --- Dept 9 (销售部): 10 new ---
        employees.add(createEmployee("EMP078", "付强", "男", "fuqiang@italent.cn", "15010430078",
                "110101199010121285", 9L, 25L, "正式", "在职", LocalDate.of(2019, 11, 1), "销售"));
        employees.add(createEmployee("EMP079", "陶霞", "女", "taoxia@italent.cn", "15010430079",
                "110101199306141286", 9L, 26L, "正式", "在职", LocalDate.of(2020, 5, 18), "销售"));
        employees.add(createEmployee("EMP080", "孟刚", "男", "menggang@italent.cn", "15010430080",
                "110101199408011287", 9L, 12L, "正式", "在职", LocalDate.of(2021, 1, 4), "销售"));
        employees.add(createEmployee("EMP081", "任丽华", "女", "renlh@italent.cn", "15010430081",
                "110101199111231288", 9L, 12L, "正式", "在职", LocalDate.of(2021, 3, 15), "销售"));
        employees.add(createEmployee("EMP082", "姜涛", "男", "jiangtao@italent.cn", "15010430082",
                "110101199301151289", 9L, 12L, "正式", "在职", LocalDate.of(2021, 6, 1), "销售"));
        employees.add(createEmployee("EMP083", "姚芳", "女", "yaofang@italent.cn", "15010430083",
                "110101199509081290", 9L, 12L, "正式", "在职", LocalDate.of(2021, 9, 13), "销售"));
        employees.add(createEmployee("EMP084", "邓超", "男", "dengchao@italent.cn", "15010430084",
                "110101199404221291", 9L, 12L, "正式", "在职", LocalDate.of(2022, 1, 10), "销售"));
        employees.add(createEmployee("EMP085", "邵静", "女", "shaojing@italent.cn", "15010430085",
                "110101199701011292", 9L, 12L, "正式", "在职", LocalDate.of(2022, 4, 1), "销售"));
        employees.add(createEmployee("EMP086", "葛勇", "男", "geyong@italent.cn", "15010430086",
                "110101199503201293", 9L, 12L, "正式", "试用期", LocalDate.of(2026, 4, 1), "销售"));
        employees.add(createEmployee("EMP087", "霍雪", "女", "huoxue@italent.cn", "15010430087",
                "110101199602141294", 9L, 12L, "劳务", "在职", LocalDate.of(2023, 6, 1), "销售"));

        // --- Dept 10 (运营中心): 4 new ---
        employees.add(createEmployee("EMP088", "江建华", "男", "jiangjh@italent.cn", "15010430088",
                "110101198512071295", 10L, 39L, "正式", "在职", LocalDate.of(2018, 9, 1), "运营"));
        employees.add(createEmployee("EMP089", "董春梅", "女", "dongcm@italent.cn", "15010430089",
                "110101198904151296", 10L, 33L, "正式", "在职", LocalDate.of(2020, 4, 1), "财务"));
        employees.add(createEmployee("EMP090", "萧飞", "男", "xiaofei@italent.cn", "15010430090",
                "110101199309201297", 10L, 34L, "正式", "在职", LocalDate.of(2022, 1, 10), "财务"));
        employees.add(createEmployee("EMP091", "黎秀英", "女", "lixy@italent.cn", "18812870091",
                "110101199507081298", 10L, 32L, "正式", "在职", LocalDate.of(2022, 5, 20), "运营"));

        // --- Dept 11 (人力资源部): 7 new ---
        employees.add(createEmployee("EMP092", "陆建", "男", "lujian@italent.cn", "18812870092",
                "110101199107121299", 11L, 27L, "正式", "在职", LocalDate.of(2019, 9, 1), "人事"));
        employees.add(createEmployee("EMP093", "乔芬", "女", "qiaofen@italent.cn", "18812870093",
                "110101199305081300", 11L, 13L, "正式", "在职", LocalDate.of(2021, 2, 15), "人事"));
        employees.add(createEmployee("EMP094", "庄小雪", "女", "zhuangxx@italent.cn", "18812870094",
                "110101199501141301", 11L, 13L, "正式", "在职", LocalDate.of(2021, 7, 1), "人事"));
        employees.add(createEmployee("EMP095", "阮忠", "男", "ruanzhong@italent.cn", "18812870095",
                "110101199412101302", 11L, 13L, "正式", "在职", LocalDate.of(2022, 2, 1), "人事"));
        employees.add(createEmployee("EMP096", "管丽", "女", "guanli@italent.cn", "18812870096",
                "110101199608191303", 11L, 28L, "正式", "在职", LocalDate.of(2022, 6, 15), "人事"));
        employees.add(createEmployee("EMP097", "欧红", "女", "ouhong@italent.cn", "18812870097",
                "110101199311221304", 11L, 28L, "正式", "在职", LocalDate.of(2022, 10, 1), "人事"));
        employees.add(createEmployee("EMP098", "巫伟", "男", "wuwei@italent.cn", "18812870098",
                "110101199705081305", 11L, 28L, "劳务", "在职", LocalDate.of(2024, 3, 1), "人事"));

        // --- Dept 12 (行政管理部): 7 new ---
        employees.add(createEmployee("EMP099", "彭宇", "男", "pengyu@italent.cn", "18812870099",
                "110101198908091306", 12L, 29L, "正式", "在职", LocalDate.of(2019, 7, 1), "行政"));
        employees.add(createEmployee("EMP100", "覃娟", "女", "qinjuan@italent.cn", "18812870100",
                "110101199201101307", 12L, 30L, "正式", "在职", LocalDate.of(2020, 9, 1), "行政"));
        employees.add(createEmployee("EMP101", "侯永", "男", "houyong@italent.cn", "18812870101",
                "110101199409171308", 12L, 30L, "正式", "在职", LocalDate.of(2021, 3, 8), "行政"));
        employees.add(createEmployee("EMP102", "史学", "男", "shixue@italent.cn", "18812870102",
                "110101199212031309", 12L, 30L, "正式", "在职", LocalDate.of(2021, 11, 1), "行政"));
        employees.add(createEmployee("EMP103", "向雪梅", "女", "xiangxm@italent.cn", "18812870103",
                "110101199506141310", 12L, 30L, "正式", "在职", LocalDate.of(2022, 4, 1), "行政"));
        employees.add(createEmployee("EMP104", "易明", "男", "yiming@italent.cn", "18812870104",
                "110101199308221311", 12L, 30L, "正式", "在职", LocalDate.of(2022, 9, 15), "行政"));
        employees.add(createEmployee("EMP105", "桂芬", "女", "guifen@italent.cn", "18812870105",
                "110101199706011312", 12L, 30L, "外包", "在职", LocalDate.of(2024, 5, 1), "行政"));

        // ========== Onboarding employees (EMP106-EMP117): 12 new ==========
        employees.add(createEmployee("EMP106", "崔文博", "男", "cuiwb@italent.cn", "18812870106",
                "110101199805151313", 2L, 14L, "正式", "试用期", LocalDate.of(2026, 4, 1), "技术"));
        employees.add(createEmployee("EMP107", "龚晓燕", "女", "gongxy@italent.cn", "18812870107",
                "110101199706201314", 3L, 7L, "正式", "试用期", LocalDate.of(2026, 4, 15), "产品"));
        employees.add(createEmployee("EMP108", "申建华", "男", "shenjh@italent.cn", "18812870108",
                "110101199808101315", 5L, 9L, "正式", "试用期", LocalDate.of(2026, 3, 15), "设计"));
        employees.add(createEmployee("EMP109", "兰秀兰", "女", "lanxl@italent.cn", "18812870109",
                "110101199609251316", 6L, 10L, "正式", "试用期", LocalDate.of(2026, 5, 1), "技术"));
        employees.add(createEmployee("EMP110", "傅亮", "男", "fuliang@italent.cn", "18812870110",
                "110101199707181317", 8L, 11L, "正式", "试用期", LocalDate.of(2026, 4, 10), "市场"));
        employees.add(createEmployee("EMP111", "沈洁", "女", "shenjie@italent.cn", "18812870111",
                "110101199803221318", 9L, 25L, "正式", "试用期", LocalDate.of(2026, 5, 8), "销售"));
        employees.add(createEmployee("EMP112", "贺斌", "男", "hebin@italent.cn", "18812870112",
                "110101199509141319", 11L, 13L, "正式", "试用期", LocalDate.of(2026, 4, 20), "人事"));
        employees.add(createEmployee("EMP113", "廖婷", "女", "liaoting@italent.cn", "18812870113",
                "110101199611031320", 12L, 30L, "正式", "试用期", LocalDate.of(2026, 5, 1), "行政"));
        employees.add(createEmployee("EMP114", "邹明辉", "男", "zoumh@italent.cn", "18812870114",
                "110101199804281321", 2L, 14L, "正式", "待入职", LocalDate.of(2026, 6, 1), "技术"));
        employees.add(createEmployee("EMP115", "田雅", "女", "tianya@italent.cn", "18812870115",
                "110101199712061322", 3L, 19L, "正式", "待入职", LocalDate.of(2026, 6, 15), "产品"));
        employees.add(createEmployee("EMP116", "顾志伟", "男", "guzw@italent.cn", "18812870116",
                "110101199608301323", 5L, 9L, "正式", "待入职", LocalDate.of(2026, 7, 1), "设计"));
        employees.add(createEmployee("EMP117", "戴晓丹", "女", "daixd@italent.cn", "18812870117",
                "110101199710151324", 8L, 11L, "正式", "待入职", LocalDate.of(2026, 7, 15), "市场"));

        employeeRepository.saveAll(employees);
    }

    private Employee createEmployee(String employeeNumber, String realName, String gender,
                                     String email, String phone, String idNumber,
                                     Long departmentId, Long positionId,
                                     String employmentType, String employeeStatus,
                                     LocalDate hireDate, String jobCategory) {
        String personnelType;
        if ("实习".equals(employmentType)) {
            personnelType = "实习生";
        } else if ("外包".equals(employmentType)) {
            personnelType = "外部人员";
        } else if ("劳务".equals(employmentType)) {
            personnelType = "劳务人员";
        } else {
            personnelType = "正式员工";
        }
        String nickname = realName.length() > 1 ? realName.substring(1) : realName;
        return Employee.builder()
                .employeeNumber(employeeNumber)
                .realName(realName)
                .nickname(nickname)
                .gender(gender)
                .email(email)
                .phone(phone)
                .idNumber(idNumber)
                .idType("身份证")
                .departmentId(departmentId)
                .positionId(positionId)
                .employmentType(employmentType)
                .employeeStatus(employeeStatus)
                .hireDate(hireDate)
                .jobCategory(jobCategory)
                .personnelType(personnelType)
                .workLocation("北京")
                .education("本科")
                .birthday(hireDate.minusYears(25))
                .build();
    }

    private void seedUsers() {
        if (userRepository.count() > 0) return;

        User admin = User.builder()
                .username("12345678_433025@qq.com")
                .passwordHash(passwordEncoder.encode("abc123456"))
                .employeeId(1L)
                .role("ADMIN")
                .enabled(true)
                .build();

        User user = User.builder()
                .username("user@italent.cn")
                .passwordHash(passwordEncoder.encode("user123"))
                .employeeId(2L)
                .role("USER")
                .enabled(true)
                .build();

        userRepository.save(admin);
        userRepository.save(user);
    }

    private void seedAttendanceRecords() {
        // Only run as fallback when no data exists at all
        if (attendanceRepository.count() > 0) return;

        LocalDate today = LocalDate.now();
        List<AttendanceRecord> records = new ArrayList<>();

        // Generate attendance for all employees (ID 1-105) for last 90 calendar days (~60 working days)
        long totalEmployees = employeeRepository.count();
        if (totalEmployees == 0) {
            // Fallback: use 105 if employees haven't been saved yet
            // (they were saved above, so this shouldn't happen)
            return;
        }

        for (int dayOffset = 89; dayOffset >= 0; dayOffset--) {
            LocalDate date = today.minusDays(dayOffset);
            // Skip weekends
            if (date.getDayOfWeek().getValue() >= 6) continue;

            for (long empId = 1; empId <= totalEmployees; empId++) {
                int hash = (int) ((empId * 13 + dayOffset * 7) % 20);
                String status;
                LocalTime checkIn;
                LocalTime checkOut;

                if (hash == 0) {
                    status = "absent";
                    checkIn = null;
                    checkOut = null;
                } else if (hash == 1) {
                    status = "leave";
                    checkIn = null;
                    checkOut = null;
                } else if (hash >= 2 && hash <= 4) {
                    status = "late";
                    checkIn = LocalTime.of(9, 10 + (int) (empId % 50));
                    checkOut = LocalTime.of(18, (int) (empId % 30));
                } else if (hash >= 5 && hash <= 7) {
                    status = "early";
                    checkIn = LocalTime.of(7, 50 + (int) (empId % 10));
                    checkOut = LocalTime.of(17, (int) (empId % 20));
                } else {
                    status = "normal";
                    checkIn = LocalTime.of(8, 30 + (int) (empId % 29));
                    checkOut = LocalTime.of(17, 50 + (int) (empId % 9));
                }

                records.add(AttendanceRecord.builder()
                        .employeeId(empId)
                        .date(date)
                        .checkIn(checkIn)
                        .checkOut(checkOut)
                        .status(status)
                        .type("考勤")
                        .source("系统")
                        .build());
            }
        }

        attendanceRepository.saveAll(records);
        log.info("Generated {} attendance records for {} employees over ~{} working days", records.size(), totalEmployees, records.size() / totalEmployees);

        // Overtime, travel, out records for current user (employee 1)
        List<AttendanceRecord> specialRecords = new ArrayList<>();
        // Overtime records (this month)
        specialRecords.add(AttendanceRecord.builder().employeeId(1L).date(today.minusDays(3)).checkIn(LocalTime.of(9, 0)).checkOut(LocalTime.of(21, 0)).status("normal").type("加班").source("工作日加班").build());
        specialRecords.add(AttendanceRecord.builder().employeeId(1L).date(today.minusDays(8)).checkIn(LocalTime.of(9, 0)).checkOut(LocalTime.of(20, 0)).status("normal").type("加班").source("休息日加班").build());
        // Travel records (this month)
        int thisMonth = today.getMonthValue();
        LocalDate travelStart = LocalDate.of(today.getYear(), thisMonth, Math.max(1, today.getDayOfMonth() - 10));
        specialRecords.add(AttendanceRecord.builder().employeeId(1L).date(travelStart).checkIn(null).checkOut(null).status("normal").type("出差").source("上海·客户拜访").build());
        specialRecords.add(AttendanceRecord.builder().employeeId(1L).date(travelStart.plusDays(1)).checkIn(null).checkOut(null).status("normal").type("出差").source("上海·客户拜访").build());
        specialRecords.add(AttendanceRecord.builder().employeeId(1L).date(travelStart.plusDays(2)).checkIn(null).checkOut(null).status("normal").type("出差").source("上海·客户拜访").build());
        // Out records (this month)
        specialRecords.add(AttendanceRecord.builder().employeeId(1L).date(today.minusDays(6)).checkIn(LocalTime.of(9, 0)).checkOut(LocalTime.of(17, 0)).status("normal").type("公出").source("银行办理业务").build());
        specialRecords.add(AttendanceRecord.builder().employeeId(1L).date(today.minusDays(4)).checkIn(LocalTime.of(9, 0)).checkOut(LocalTime.of(12, 0)).status("normal").type("公出").source("客户现场支持").build());
        attendanceRepository.saveAll(specialRecords);
        log.info("Generated {} overtime/travel/out records", specialRecords.size());
    }

    private void seedAttendanceRecordsEnhanced() {
        if (attendanceRepository.count() > 0) {
            log.info("Clearing attendance data ({} records) for re-seed", attendanceRepository.count());
            attendanceRepository.deleteAll();
        }

        LocalDate startDate = LocalDate.of(2026, 1, 1);
        LocalDate endDate = LocalDate.of(2026, 5, 18);
        long totalEmployees = employeeRepository.count();
        if (totalEmployees == 0) return;

        Random random = new Random(42); // fixed seed for reproducible generation
        List<AttendanceRecord> batch = new ArrayList<>();
        int batchSize = 500;
        String[] leaveTypes = {"年假", "事假", "病假", "调休", "婚假", "产假", "陪产假"};

        for (long empId = 1; empId <= totalEmployees; empId++) {
            LocalDate empStartDate = getEmployeeAttendanceStartDate(empId);

            LocalDate date = startDate;
            while (!date.isAfter(endDate)) {
                // Skip weekends
                if (date.getDayOfWeek().getValue() >= 6) {
                    date = date.plusDays(1);
                    continue;
                }

                // Skip dates before employee joined (or skip entirely for future hires / departed)
                if (date.isBefore(empStartDate)) {
                    date = date.plusDays(1);
                    continue;
                }

                int r = random.nextInt(100);
                String status;
                LocalTime checkIn;
                LocalTime checkOut;
                String type = "考勤";
                String source = "系统";

                if (r < 3) {
                    // ~3% absence (旷工)
                    status = "旷工";
                    checkIn = null;
                    checkOut = null;
                } else if (r < 6) {
                    // ~3% leave (various types)
                    status = "请假";
                    checkIn = null;
                    checkOut = null;
                    type = leaveTypes[random.nextInt(leaveTypes.length)];
                    source = type;
                } else if (r < 16) {
                    // ~10% late arrival (checkIn 08:45-10:00)
                    status = "迟到";
                    checkIn = LocalTime.of(8, 45).plusMinutes(random.nextInt(76));
                    if (random.nextInt(100) < 15) {
                        // ~15% of late arrivals also leave early
                        checkOut = LocalTime.of(16, 0).plusMinutes(random.nextInt(61));
                    } else {
                        checkOut = LocalTime.of(17, 30).plusMinutes(random.nextInt(61));
                    }
                } else if (r < 21) {
                    // ~5% early departure (checkOut 16:00-17:00)
                    status = "早退";
                    checkIn = LocalTime.of(8, random.nextInt(46));
                    checkOut = LocalTime.of(16, 0).plusMinutes(random.nextInt(61));
                } else {
                    // ~79% normal attendance
                    status = "正常";
                    checkIn = LocalTime.of(8, random.nextInt(46)); // 08:00-08:45
                    checkOut = LocalTime.of(17, 30).plusMinutes(random.nextInt(61)); // 17:30-18:30

                    // ~10% overtime on normal days
                    if (random.nextInt(100) < 10) {
                        int otHour = 19 + random.nextInt(3); // 19:00-21:00
                        int otMinute = random.nextInt(60);
                        checkOut = LocalTime.of(otHour, otMinute);
                        type = "加班";
                        source = "工作日加班";
                    }
                }

                batch.add(AttendanceRecord.builder()
                        .employeeId(empId)
                        .date(date)
                        .checkIn(checkIn)
                        .checkOut(checkOut)
                        .status(status)
                        .type(type)
                        .source(source)
                        .build());

                if (batch.size() >= batchSize) {
                    attendanceRepository.saveAll(batch);
                    batch.clear();
                }

                date = date.plusDays(1);
            }
        }

        // Save remaining batch
        if (!batch.isEmpty()) {
            attendanceRepository.saveAll(batch);
        }

        long totalRecords = attendanceRepository.count();
        log.info("Enhanced attendance seeding complete. Total attendance records now: {}", totalRecords);
    }

    /**
     * Returns the first date an employee should have attendance records for.
     * Employees hired before 2026 start from Jan 1, 2026.
     * Employees hired in 2026 (up to May 18) start from their hire date.
     * Future hires and departed employees return a date after endDate (effectively skipped).
     */
    private LocalDate getEmployeeAttendanceStartDate(long empId) {
        // Employee 26 (范军) is 离职 - no attendance needed
        if (empId == 26L) return LocalDate.of(2026, 12, 31);

        // EMP025 (杜欣): hired 2026-03-01
        if (empId == 25L) return LocalDate.of(2026, 3, 1);
        // EMP086 (葛勇): hired 2026-04-01
        if (empId == 86L) return LocalDate.of(2026, 4, 1);
        // EMP106 (崔文博): hired 2026-04-01
        if (empId == 106L) return LocalDate.of(2026, 4, 1);
        // EMP107 (龚晓燕): hired 2026-04-15
        if (empId == 107L) return LocalDate.of(2026, 4, 15);
        // EMP108 (申建华): hired 2026-03-15
        if (empId == 108L) return LocalDate.of(2026, 3, 15);
        // EMP109 (兰秀兰): hired 2026-05-01
        if (empId == 109L) return LocalDate.of(2026, 5, 1);
        // EMP110 (傅亮): hired 2026-04-10
        if (empId == 110L) return LocalDate.of(2026, 4, 10);
        // EMP111 (沈洁): hired 2026-05-08
        if (empId == 111L) return LocalDate.of(2026, 5, 8);
        // EMP112 (贺斌): hired 2026-04-20
        if (empId == 112L) return LocalDate.of(2026, 4, 20);
        // EMP113 (廖婷): hired 2026-05-01
        if (empId == 113L) return LocalDate.of(2026, 5, 1);

        // EMP114-117: 待入职 (future hires: June-July 2026) - skip
        if (empId >= 114L && empId <= 117L) return LocalDate.of(2026, 12, 31);

        // All other employees hired before 2026: start from Jan 1, 2026
        return LocalDate.of(2026, 1, 1);
    }

    private void seedLeaveRecords() {
        if (leaveRepository.count() > 0) return;

        LocalDate today = LocalDate.now();
        List<LeaveRecord> leaves = new ArrayList<>();

        // Existing 10 leave records kept intact
        leaves.add(createLeave(1L, "年假", LocalDate.of(today.getYear(), today.getMonthValue(), 15),
                LocalDate.of(today.getYear(), today.getMonthValue(), 17), 3.0, "家庭旅行", "已通过"));
        leaves.add(createLeave(3L, "事假", LocalDate.of(today.getYear(), today.getMonthValue(), 12),
                LocalDate.of(today.getYear(), today.getMonthValue(), 12), 1.0, "个人事务", "已通过"));
        leaves.add(createLeave(4L, "病假", LocalDate.of(today.getYear(), today.getMonthValue(), 8),
                LocalDate.of(today.getYear(), today.getMonthValue(), 9), 2.0, "感冒发烧", "已通过"));
        leaves.add(createLeave(5L, "年假", LocalDate.of(today.getYear(), 6, 1),
                LocalDate.of(today.getYear(), 6, 5), 5.0, "出国旅游", "待审批"));
        leaves.add(createLeave(7L, "年假", LocalDate.of(today.getYear(), today.getMonthValue(), 20),
                LocalDate.of(today.getYear(), today.getMonthValue(), 20), 1.0, "加班调休", "已通过"));
        leaves.add(createLeave(10L, "婚假", LocalDate.of(today.getYear(), 6, 15),
                LocalDate.of(today.getYear(), 6, 25), 10.0, "结婚", "待审批"));
        leaves.add(createLeave(2L, "年假", LocalDate.of(2026, 4, 20),
                LocalDate.of(2026, 4, 22), 3.0, "回家探亲", "已通过"));
        leaves.add(createLeave(6L, "事假", LocalDate.of(today.getYear(), today.getMonthValue(), 10),
                LocalDate.of(today.getYear(), today.getMonthValue(), 10), 0.5, "上午有事", "已拒绝"));
        leaves.add(createLeave(8L, "病假", LocalDate.of(today.getYear(), today.getMonthValue(), 1),
                LocalDate.of(today.getYear(), today.getMonthValue(), 3), 3.0, "住院治疗", "已通过"));
        leaves.add(createLeave(9L, "产假", LocalDate.of(today.getYear(), 7, 1),
                LocalDate.of(today.getYear(), 7, 15), 15.0, "产假休息", "待审批"));

        // Additional 15 leave records for expanded employee set
        leaves.add(createLeave(12L, "年假", LocalDate.of(today.getYear(), 5, 10),
                LocalDate.of(today.getYear(), 5, 12), 3.0, "回老家", "已通过"));
        leaves.add(createLeave(15L, "病假", LocalDate.of(today.getYear(), 5, 5),
                LocalDate.of(today.getYear(), 5, 5), 1.0, "牙科就诊", "已通过"));
        leaves.add(createLeave(18L, "事假", LocalDate.of(today.getYear(), 5, 8),
                LocalDate.of(today.getYear(), 5, 8), 1.0, "孩子家长会", "已通过"));
        leaves.add(createLeave(22L, "年假", LocalDate.of(today.getYear(), 6, 3),
                LocalDate.of(today.getYear(), 6, 7), 5.0, "云南旅游", "待审批"));
        leaves.add(createLeave(25L, "婚假", LocalDate.of(today.getYear(), 8, 1),
                LocalDate.of(today.getYear(), 8, 10), 10.0, "新婚蜜月", "待审批"));
        leaves.add(createLeave(30L, "事假", LocalDate.of(today.getYear(), 5, 15),
                LocalDate.of(today.getYear(), 5, 15), 0.5, "下午搬家", "已通过"));
        leaves.add(createLeave(33L, "病假", LocalDate.of(today.getYear(), 4, 20),
                LocalDate.of(today.getYear(), 4, 22), 3.0, "手术休养", "已通过"));
        leaves.add(createLeave(41L, "年假", LocalDate.of(today.getYear(), 6, 10),
                LocalDate.of(today.getYear(), 6, 12), 3.0, "家庭出游", "已通过"));
        leaves.add(createLeave(45L, "事假", LocalDate.of(today.getYear(), 5, 18),
                LocalDate.of(today.getYear(), 5, 18), 0.5, "办理手续", "待审批"));
        leaves.add(createLeave(50L, "年假", LocalDate.of(today.getYear(), 7, 20),
                LocalDate.of(today.getYear(), 7, 24), 5.0, "自驾旅行", "待审批"));
        leaves.add(createLeave(57L, "病假", LocalDate.of(today.getYear(), 5, 2),
                LocalDate.of(today.getYear(), 5, 3), 2.0, "流感", "已通过"));
        leaves.add(createLeave(61L, "年假", LocalDate.of(today.getYear(), 4, 15),
                LocalDate.of(today.getYear(), 4, 17), 3.0, "探亲", "已通过"));
        leaves.add(createLeave(69L, "事假", LocalDate.of(today.getYear(), 5, 20),
                LocalDate.of(today.getYear(), 5, 20), 1.0, "私人事务", "待审批"));
        leaves.add(createLeave(78L, "婚假", LocalDate.of(today.getYear(), 9, 1),
                LocalDate.of(today.getYear(), 9, 7), 7.0, "婚礼筹备", "待审批"));
        leaves.add(createLeave(88L, "病假", LocalDate.of(today.getYear(), 5, 12),
                LocalDate.of(today.getYear(), 5, 13), 2.0, "急性肠胃炎", "已通过"));
        leaves.add(createLeave(11L, "年假", LocalDate.of(today.getYear(), 5, 5),
                LocalDate.of(today.getYear(), 5, 7), 3.0, "家庭旅游", "已通过"));
        leaves.add(createLeave(23L, "事假", LocalDate.of(today.getYear(), 5, 14),
                LocalDate.of(today.getYear(), 5, 14), 1.0, "办理户口", "待审批"));
        leaves.add(createLeave(41L, "病假", LocalDate.of(today.getYear(), 5, 8),
                LocalDate.of(today.getYear(), 5, 8), 0.5, "下午体检", "已通过"));
        leaves.add(createLeave(57L, "年假", LocalDate.of(today.getYear(), 6, 15),
                LocalDate.of(today.getYear(), 6, 19), 5.0, "出国旅行", "待审批"));
        leaves.add(createLeave(69L, "年假", LocalDate.of(today.getYear(), 7, 1),
                LocalDate.of(today.getYear(), 7, 3), 3.0, "回家", "待审批"));
        leaves.add(createLeave(73L, "病假", LocalDate.of(today.getYear(), 5, 3),
                LocalDate.of(today.getYear(), 5, 3), 1.0, "感冒", "已通过"));
        leaves.add(createLeave(82L, "事假", LocalDate.of(today.getYear(), 5, 10),
                LocalDate.of(today.getYear(), 5, 10), 0.5, "上午有事", "已拒绝"));
        leaves.add(createLeave(92L, "年假", LocalDate.of(today.getYear(), 4, 10),
                LocalDate.of(today.getYear(), 4, 12), 3.0, "清明回家", "已通过"));
        leaves.add(createLeave(102L, "婚假", LocalDate.of(today.getYear(), 8, 15),
                LocalDate.of(today.getYear(), 8, 22), 8.0, "婚假", "待审批"));
        // Additional varied leave types
        leaves.add(createLeave(14L, "陪产假", LocalDate.of(today.getYear(), 6, 10),
                LocalDate.of(today.getYear(), 6, 24), 15.0, "妻子分娩陪护", "已通过"));
        leaves.add(createLeave(19L, "丧假", LocalDate.of(today.getYear(), 4, 5),
                LocalDate.of(today.getYear(), 4, 7), 3.0, "祖父去世", "已通过"));
        leaves.add(createLeave(27L, "调休", LocalDate.of(today.getYear(), 5, 22),
                LocalDate.of(today.getYear(), 5, 22), 1.0, "周末加班调休", "已通过"));
        leaves.add(createLeave(35L, "陪产假", LocalDate.of(today.getYear(), 9, 1),
                LocalDate.of(today.getYear(), 9, 7), 7.0, "陪产", "已通过"));
        leaves.add(createLeave(44L, "调休", LocalDate.of(today.getYear(), 5, 25),
                LocalDate.of(today.getYear(), 5, 25), 0.5, "加班调休半天", "待审批"));
        leaves.add(createLeave(53L, "丧假", LocalDate.of(today.getYear(), 5, 5),
                LocalDate.of(today.getYear(), 5, 7), 3.0, "祖母去世", "已通过"));
        leaves.add(createLeave(65L, "陪产假", LocalDate.of(today.getYear(), 7, 15),
                LocalDate.of(today.getYear(), 7, 29), 15.0, "陪护", "待审批"));
        leaves.add(createLeave(77L, "调休", LocalDate.of(today.getYear(), 5, 18),
                LocalDate.of(today.getYear(), 5, 19), 2.0, "项目上线调休", "已通过"));
        leaves.add(createLeave(85L, "丧假", LocalDate.of(today.getYear(), 6, 1),
                LocalDate.of(today.getYear(), 6, 2), 2.0, "外祖母", "已通过"));
        leaves.add(createLeave(96L, "调休", LocalDate.of(today.getYear(), 5, 28),
                LocalDate.of(today.getYear(), 5, 28), 1.0, "周末值班调休", "待审批"));
        leaves.add(createLeave(39L, "事假", LocalDate.of(today.getYear(), 5, 22),
                LocalDate.of(today.getYear(), 5, 22), 1.0, "房屋过户", "已通过"));
        leaves.add(createLeave(48L, "病假", LocalDate.of(today.getYear(), 5, 15),
                LocalDate.of(today.getYear(), 5, 16), 2.0, "腰椎治疗", "已通过"));
        leaves.add(createLeave(56L, "年假", LocalDate.of(today.getYear(), 6, 20),
                LocalDate.of(today.getYear(), 6, 24), 5.0, "新疆旅游", "待审批"));
        leaves.add(createLeave(63L, "事假", LocalDate.of(today.getYear(), 6, 5),
                LocalDate.of(today.getYear(), 6, 5), 1.0, "法院出庭", "待审批"));
        leaves.add(createLeave(72L, "病假", LocalDate.of(today.getYear(), 4, 25),
                LocalDate.of(today.getYear(), 4, 26), 2.0, "食物中毒", "已通过"));
        leaves.add(createLeave(84L, "年假", LocalDate.of(today.getYear(), 6, 8),
                LocalDate.of(today.getYear(), 6, 10), 3.0, "带父母体检", "待审批"));

        leaveRepository.saveAll(leaves);
    }

    private LeaveRecord createLeave(Long employeeId, String leaveType, LocalDate startDate,
                                     LocalDate endDate, Double days, String reason, String status) {
        return LeaveRecord.builder()
                .employeeId(employeeId)
                .leaveType(leaveType)
                .startDate(startDate)
                .endDate(endDate)
                .days(days)
                .reason(reason)
                .status(status)
                .approverId(1L)
                .build();
    }

    private void seedContracts() {
        if (contractRepository.count() > 0) return;

        List<Contract> contracts = new ArrayList<>();

        // Existing contracts
        contracts.add(createContract(1L, "固定期限", "CT-2024-001", LocalDate.of(2021, 3, 15), LocalDate.of(2024, 3, 14), "3年", "expired", LocalDate.of(2021, 3, 10), ""));
        contracts.add(createContract(1L, "固定期限", "CT-2024-002", LocalDate.of(2024, 3, 15), LocalDate.of(2027, 3, 14), "3年", "active", LocalDate.of(2024, 3, 1), "续签"));
        contracts.add(createContract(2L, "固定期限", "CT-2024-003", LocalDate.of(2019, 6, 1), LocalDate.of(2022, 5, 31), "3年", "expired", LocalDate.of(2019, 5, 25), ""));
        contracts.add(createContract(2L, "无固定期限", "CT-2024-004", LocalDate.of(2022, 6, 1), null, "无固定期限", "active", LocalDate.of(2022, 5, 20), "续签"));
        contracts.add(createContract(4L, "固定期限", "CT-2024-005", LocalDate.of(2019, 9, 20), LocalDate.of(2022, 9, 19), "3年", "expired", LocalDate.of(2019, 9, 15), ""));
        contracts.add(createContract(4L, "固定期限", "CT-2024-006", LocalDate.of(2022, 9, 20), LocalDate.of(2025, 9, 19), "3年", "active", LocalDate.of(2022, 9, 10), "续签"));
        contracts.add(createContract(5L, "固定期限", "CT-2024-007", LocalDate.of(2021, 3, 1), LocalDate.of(2024, 2, 28), "3年", "active", LocalDate.of(2021, 2, 20), ""));
        contracts.add(createContract(5L, "固定期限", "CT-2025-025", LocalDate.of(2024, 3, 1), LocalDate.of(2027, 2, 28), "3年", "active", LocalDate.of(2024, 2, 15), "续签"));
        contracts.add(createContract(5L, "无固定期限", "CT-2025-026", LocalDate.of(2027, 3, 1), null, "无固定期限", "active", LocalDate.of(2027, 2, 15), "转无固定期限"));
        contracts.add(createContract(6L, "固定期限", "CT-2024-008", LocalDate.of(2020, 7, 15), LocalDate.of(2023, 7, 14), "3年", "expired", LocalDate.of(2020, 7, 10), ""));
        contracts.add(createContract(6L, "无固定期限", "CT-2024-009", LocalDate.of(2023, 7, 15), null, "无固定期限", "active", LocalDate.of(2023, 7, 5), "续签"));
        contracts.add(createContract(17L, "实习协议", "INT-2024-001", LocalDate.of(2025, 1, 5), LocalDate.of(2025, 7, 4), "6个月", "active", LocalDate.of(2024, 12, 25), "实习期协议"));

        // New contracts for expanded employee set
        contracts.add(createContract(27L, "无固定期限", "CT-2025-001", LocalDate.of(2018, 1, 1), null, "无固定期限", "active", LocalDate.of(2017, 12, 15), ""));
        contracts.add(createContract(29L, "固定期限", "CT-2025-002", LocalDate.of(2022, 4, 1), LocalDate.of(2025, 3, 31), "3年", "active", LocalDate.of(2022, 3, 15), ""));
        contracts.add(createContract(30L, "固定期限", "CT-2025-003", LocalDate.of(2023, 3, 1), LocalDate.of(2026, 5, 25), "3年", "expiring", LocalDate.of(2023, 2, 15), ""));
        contracts.add(createContract(32L, "固定期限", "CT-2025-004", LocalDate.of(2021, 1, 10), LocalDate.of(2024, 1, 9), "3年", "expired", LocalDate.of(2020, 12, 20), ""));
        contracts.add(createContract(32L, "固定期限", "CT-2025-005", LocalDate.of(2024, 1, 10), LocalDate.of(2027, 1, 9), "3年", "active", LocalDate.of(2024, 1, 1), "续签"));
        contracts.add(createContract(38L, "实习协议", "INT-2025-001", LocalDate.of(2025, 7, 1), LocalDate.of(2026, 6, 1), "7个月", "expiring", LocalDate.of(2025, 6, 20), "实习期协议"));
        contracts.add(createContract(47L, "固定期限", "CT-2025-006", LocalDate.of(2022, 8, 1), LocalDate.of(2026, 6, 10), "3年", "expiring", LocalDate.of(2022, 7, 15), ""));
        contracts.add(createContract(57L, "固定期限", "CT-2025-007", LocalDate.of(2021, 7, 1), LocalDate.of(2024, 6, 30), "3年", "expired", LocalDate.of(2021, 6, 15), ""));
        contracts.add(createContract(57L, "固定期限", "CT-2025-008", LocalDate.of(2024, 7, 1), LocalDate.of(2027, 6, 30), "3年", "active", LocalDate.of(2024, 6, 15), "续签"));
        contracts.add(createContract(69L, "固定期限", "CT-2025-009", LocalDate.of(2022, 2, 1), LocalDate.of(2026, 5, 20), "3年", "expiring", LocalDate.of(2022, 1, 15), ""));
        contracts.add(createContract(78L, "固定期限", "CT-2025-010", LocalDate.of(2022, 11, 1), LocalDate.of(2026, 5, 28), "3年", "expiring", LocalDate.of(2022, 10, 15), ""));
        contracts.add(createContract(88L, "固定期限", "CT-2025-011", LocalDate.of(2021, 9, 1), LocalDate.of(2024, 8, 31), "3年", "expired", LocalDate.of(2021, 8, 15), ""));
        contracts.add(createContract(88L, "固定期限", "CT-2025-012", LocalDate.of(2024, 9, 1), LocalDate.of(2027, 8, 31), "3年", "active", LocalDate.of(2024, 8, 15), "续签"));
        contracts.add(createContract(92L, "固定期限", "CT-2025-013", LocalDate.of(2022, 9, 1), LocalDate.of(2025, 8, 31), "3年", "active", LocalDate.of(2022, 8, 15), ""));
        contracts.add(createContract(99L, "固定期限", "CT-2025-014", LocalDate.of(2022, 7, 1), LocalDate.of(2025, 6, 30), "3年", "active", LocalDate.of(2022, 6, 15), ""));
        contracts.add(createContract(3L, "固定期限", "CT-2025-015", LocalDate.of(2021, 8, 1), LocalDate.of(2024, 7, 31), "3年", "expired", LocalDate.of(2021, 7, 15), ""));
        contracts.add(createContract(3L, "无固定期限", "CT-2025-016", LocalDate.of(2024, 8, 1), null, "无固定期限", "active", LocalDate.of(2024, 7, 15), "续签"));
        contracts.add(createContract(7L, "固定期限", "CT-2025-017", LocalDate.of(2020, 11, 1), LocalDate.of(2023, 10, 31), "3年", "expired", LocalDate.of(2020, 10, 15), ""));
        contracts.add(createContract(7L, "固定期限", "CT-2025-018", LocalDate.of(2023, 11, 1), LocalDate.of(2026, 10, 31), "3年", "active", LocalDate.of(2023, 10, 15), "续签"));
        contracts.add(createContract(10L, "固定期限", "CT-2025-019", LocalDate.of(2021, 6, 1), LocalDate.of(2024, 5, 31), "3年", "active", LocalDate.of(2021, 5, 15), ""));
        contracts.add(createContract(104L, "固定期限", "CT-2025-020", LocalDate.of(2024, 2, 1), LocalDate.of(2027, 1, 31), "3年", "active", LocalDate.of(2024, 1, 15), ""));
        contracts.add(createContract(105L, "实习协议", "INT-2025-002", LocalDate.of(2025, 9, 1), LocalDate.of(2026, 6, 5), "7个月", "expiring", LocalDate.of(2025, 8, 20), "应届生实习"));
        contracts.add(createContract(62L, "固定期限", "CT-2025-021", LocalDate.of(2022, 3, 1), LocalDate.of(2025, 2, 28), "3年", "active", LocalDate.of(2022, 2, 15), ""));
        contracts.add(createContract(73L, "固定期限", "CT-2025-022", LocalDate.of(2022, 5, 1), LocalDate.of(2025, 4, 30), "3年", "active", LocalDate.of(2022, 4, 15), ""));
        contracts.add(createContract(82L, "固定期限", "CT-2025-023", LocalDate.of(2021, 12, 1), LocalDate.of(2024, 11, 30), "3年", "expired", LocalDate.of(2021, 11, 15), ""));
        contracts.add(createContract(82L, "固定期限", "CT-2025-024", LocalDate.of(2024, 12, 1), LocalDate.of(2027, 11, 30), "3年", "active", LocalDate.of(2024, 11, 15), "续签"));

        // Additional contracts with diverse types, companies, and terms
        // 固定期限 with different terms
        contracts.add(createContract(8L, "固定期限", "CT-2026-027", LocalDate.of(2023, 11, 1), LocalDate.of(2026, 10, 31), "3年", "active", LocalDate.of(2023, 10, 15), "深圳腾讯科技"));
        contracts.add(createContract(9L, "固定期限", "CT-2026-028", LocalDate.of(2022, 4, 10), LocalDate.of(2025, 4, 9), "3年", "expired", LocalDate.of(2022, 3, 25), "北京百度网讯科技"));
        contracts.add(createContract(9L, "固定期限", "CT-2026-029", LocalDate.of(2025, 4, 10), LocalDate.of(2028, 4, 9), "3年", "active", LocalDate.of(2025, 3, 25), "续签-北京百度网讯科技"));
        contracts.add(createContract(11L, "固定期限", "CT-2026-030", LocalDate.of(2022, 12, 15), LocalDate.of(2025, 12, 14), "3年", "active", LocalDate.of(2022, 11, 30), "杭州阿里巴巴"));
        contracts.add(createContract(12L, "固定期限", "CT-2026-031", LocalDate.of(2021, 8, 1), LocalDate.of(2023, 7, 31), "2年", "expired", LocalDate.of(2021, 7, 15), "上海华为技术"));
        contracts.add(createContract(12L, "固定期限", "CT-2026-032", LocalDate.of(2023, 8, 1), LocalDate.of(2026, 7, 31), "3年", "active", LocalDate.of(2023, 7, 15), "续签-上海华为技术"));
        contracts.add(createContract(13L, "固定期限", "CT-2026-033", LocalDate.of(2021, 5, 20), LocalDate.of(2024, 5, 19), "3年", "expired", LocalDate.of(2021, 4, 30), "北京美团点评"));
        contracts.add(createContract(14L, "固定期限", "CT-2026-034", LocalDate.of(2022, 3, 15), LocalDate.of(2025, 3, 14), "3年", "active", LocalDate.of(2022, 2, 28), "北京字节跳动"));
        contracts.add(createContract(21L, "固定期限", "CT-2026-035", LocalDate.of(2024, 9, 1), LocalDate.of(2027, 8, 31), "3年", "active", LocalDate.of(2024, 8, 15), "深圳小米科技"));
        contracts.add(createContract(22L, "固定期限", "CT-2026-036", LocalDate.of(2024, 1, 15), LocalDate.of(2025, 1, 14), "1年", "expired", LocalDate.of(2023, 12, 28), "北京京东集团-外包合同"));
        contracts.add(createContract(25L, "固定期限", "CT-2026-037", LocalDate.of(2025, 1, 15), LocalDate.of(2026, 6, 15), "1年", "expiring", LocalDate.of(2025, 1, 5), "续签-北京京东集团"));
        contracts.add(createContract(26L, "固定期限", "CT-2026-038", LocalDate.of(2024, 6, 1), LocalDate.of(2027, 5, 31), "3年", "active", LocalDate.of(2024, 5, 15), "广州网易计算机"));

        // 无固定期限 (open-ended)
        contracts.add(createContract(8L, "无固定期限", "CT-2026-039", LocalDate.of(2026, 11, 1), null, "无固定期限", "active", LocalDate.of(2026, 10, 15), "深圳腾讯科技-转为无固定期限"));
        contracts.add(createContract(11L, "无固定期限", "CT-2026-040", LocalDate.of(2025, 12, 15), null, "无固定期限", "active", LocalDate.of(2025, 12, 1), "杭州阿里巴巴"));
        contracts.add(createContract(14L, "无固定期限", "CT-2026-041", LocalDate.of(2025, 3, 15), null, "无固定期限", "active", LocalDate.of(2025, 3, 1), "北京字节跳动-第三次续签转长期"));

        // 实习协议
        contracts.add(createContract(20L, "实习协议", "INT-2026-004", LocalDate.of(2025, 9, 1), LocalDate.of(2026, 6, 12), "6个月", "expiring", LocalDate.of(2025, 8, 25), "武汉大学·计算机学院"));
        contracts.add(createContract(45L, "实习协议", "INT-2026-005", LocalDate.of(2025, 7, 15), LocalDate.of(2026, 1, 14), "6个月", "expired", LocalDate.of(2025, 7, 10), "中国美术学院·设计系"));

        // 劳务合同
        contracts.add(createContract(56L, "劳务合同", "LW-2026-003", LocalDate.of(2023, 9, 1), LocalDate.of(2024, 8, 31), "1年", "expired", LocalDate.of(2023, 8, 20), "前端开发外包项目-A公司"));
        contracts.add(createContract(56L, "劳务合同", "LW-2026-004", LocalDate.of(2024, 9, 1), LocalDate.of(2025, 8, 31), "1年", "active", LocalDate.of(2024, 8, 15), "续签-前端开发外包项目-A公司"));
        contracts.add(createContract(67L, "劳务合同", "LW-2026-005", LocalDate.of(2023, 2, 1), LocalDate.of(2024, 1, 31), "1年", "expired", LocalDate.of(2023, 1, 20), "后端测试外包-B公司"));
        contracts.add(createContract(67L, "劳务合同", "LW-2026-006", LocalDate.of(2024, 2, 1), LocalDate.of(2025, 1, 31), "1年", "expired", LocalDate.of(2024, 1, 20), "续签-后端测试外包-B公司"));
        contracts.add(createContract(67L, "劳务合同", "LW-2026-007", LocalDate.of(2025, 2, 1), LocalDate.of(2026, 1, 31), "1年", "active", LocalDate.of(2025, 1, 20), "续签-后端测试外包-B公司"));
        contracts.add(createContract(87L, "劳务合同", "LW-2026-008", LocalDate.of(2025, 6, 1), LocalDate.of(2026, 5, 31), "1年", "expiring", LocalDate.of(2025, 5, 20), "销售业务外包-C公司"));

        contractRepository.saveAll(contracts);
    }

    private Contract createContract(Long employeeId, String contractType, String contractNumber,
                                     LocalDate startDate, LocalDate endDate, String term,
                                     String status, LocalDate signDate, String remarks) {
        return Contract.builder()
                .employeeId(employeeId)
                .contractType(contractType)
                .contractNumber(contractNumber)
                .startDate(startDate)
                .endDate(endDate)
                .term(term)
                .status(status)
                .signDate(signDate)
                .remarks(remarks)
                .build();
    }

    private void migrateContractStatuses() {
        var contracts = contractRepository.findAll();
        int expiringCount = 0;
        LocalDate thirtyDaysFromNow = LocalDate.now().plusDays(30);
        for (var c : contracts) {
            String s = c.getStatus();
            if ("生效中".equals(s)) c.setStatus("active");
            else if ("已到期".equals(s)) c.setStatus("expired");
            if (c.getEndDate() != null && c.getEndDate().isBefore(thirtyDaysFromNow) && "active".equals(c.getStatus()) && expiringCount < 10) {
                c.setStatus("expiring");
                expiringCount++;
            }
        }
        contractRepository.saveAll(contracts);
    }

    private void seedEducations() {
        if (educationRepository.count() > 0) return;

        List<Education> educations = new ArrayList<>();

        // Existing educations
        educations.add(createEducation(1L, "清华大学", "计算机科学与技术", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), "研究方向：软件工程"));
        educations.add(createEducation(2L, "北京大学", "软件工程", "本科",
                LocalDate.of(2011, 9, 1), LocalDate.of(2015, 7, 1), ""));
        educations.add(createEducation(3L, "浙江大学", "计算机应用技术", "硕士",
                LocalDate.of(2016, 9, 1), LocalDate.of(2019, 7, 1), ""));
        educations.add(createEducation(4L, "华中科技大学", "信息安全", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(5L, "复旦大学", "软件工程", "硕士",
                LocalDate.of(2017, 9, 1), LocalDate.of(2020, 7, 1), ""));
        educations.add(createEducation(6L, "武汉大学", "工业设计", "本科",
                LocalDate.of(2015, 9, 1), LocalDate.of(2019, 7, 1), ""));
        educations.add(createEducation(7L, "中国美术学院", "视觉传达", "本科",
                LocalDate.of(2014, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(1L, "北京理工大学", "计算机科学与技术", "本科",
                LocalDate.of(2011, 9, 1), LocalDate.of(2015, 7, 1), ""));

        // New educations for expanded employee set
        educations.add(createEducation(27L, "上海交通大学", "工商管理", "硕士",
                LocalDate.of(2010, 9, 1), LocalDate.of(2013, 7, 1), "EMBA"));
        educations.add(createEducation(29L, "南京大学", "计算机科学", "博士",
                LocalDate.of(2011, 9, 1), LocalDate.of(2016, 7, 1), "研究方向：分布式系统"));
        educations.add(createEducation(30L, "哈尔滨工业大学", "计算机科学与技术", "硕士",
                LocalDate.of(2014, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(32L, "同济大学", "产品设计", "硕士",
                LocalDate.of(2016, 9, 1), LocalDate.of(2019, 7, 1), ""));
        educations.add(createEducation(41L, "中央美术学院", "艺术设计", "硕士",
                LocalDate.of(2014, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(47L, "北京航空航天大学", "软件工程", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(57L, "西安交通大学", "计算机科学与技术", "硕士",
                LocalDate.of(2012, 9, 1), LocalDate.of(2015, 7, 1), ""));
        educations.add(createEducation(69L, "中国人民大学", "市场营销", "硕士",
                LocalDate.of(2009, 9, 1), LocalDate.of(2012, 7, 1), ""));
        educations.add(createEducation(78L, "南开大学", "工商管理", "本科",
                LocalDate.of(2012, 9, 1), LocalDate.of(2016, 7, 1), ""));
        educations.add(createEducation(88L, "中山大学", "管理学", "硕士",
                LocalDate.of(2013, 9, 1), LocalDate.of(2016, 7, 1), ""));
        educations.add(createEducation(92L, "北京师范大学", "人力资源管理", "硕士",
                LocalDate.of(2014, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(99L, "吉林大学", "行政管理", "本科",
                LocalDate.of(2011, 9, 1), LocalDate.of(2015, 7, 1), ""));
        educations.add(createEducation(10L, "华中科技大学", "电子工程", "硕士",
                LocalDate.of(2013, 9, 1), LocalDate.of(2016, 7, 1), ""));
        educations.add(createEducation(16L, "北京邮电大学", "通信工程", "本科",
                LocalDate.of(2012, 9, 1), LocalDate.of(2016, 7, 1), ""));
        educations.add(createEducation(20L, "东南大学", "信息管理", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(35L, "华南理工大学", "软件工程", "本科",
                LocalDate.of(2014, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(45L, "电子科技大学", "网络工程", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(55L, "湖南大学", "会计学", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(65L, "四川大学", "法学", "硕士",
                LocalDate.of(2014, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(75L, "重庆大学", "机械工程", "本科",
                LocalDate.of(2012, 9, 1), LocalDate.of(2016, 7, 1), ""));
        educations.add(createEducation(85L, "大连理工大学", "数据科学", "硕士",
                LocalDate.of(2016, 9, 1), LocalDate.of(2019, 7, 1), ""));

        // Expanded educations covering more employees
        educations.add(createEducation(8L, "杭州电子科技大学", "电子信息工程", "本科",
                LocalDate.of(2012, 9, 1), LocalDate.of(2016, 7, 1), ""));
        educations.add(createEducation(9L, "上海大学", "统计学", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(11L, "南京航空航天大学", "工商管理", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(12L, "合肥工业大学", "机械设计", "硕士",
                LocalDate.of(2014, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(13L, "西安电子科技大学", "网络工程", "本科",
                LocalDate.of(2012, 9, 1), LocalDate.of(2016, 7, 1), ""));
        educations.add(createEducation(14L, "北京交通大学", "会计学", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), "CPA"));
        educations.add(createEducation(15L, "西南交通大学", "交通运输", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(17L, "暨南大学", "新闻学", "硕士",
                LocalDate.of(2016, 9, 1), LocalDate.of(2019, 7, 1), ""));
        educations.add(createEducation(18L, "华南师范大学", "心理学", "硕士",
                LocalDate.of(2014, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(19L, "东北大学", "冶金工程", "本科",
                LocalDate.of(2011, 9, 1), LocalDate.of(2015, 7, 1), ""));
        educations.add(createEducation(21L, "兰州大学", "化学", "博士",
                LocalDate.of(2012, 9, 1), LocalDate.of(2017, 7, 1), "研究方向：有机合成"));
        educations.add(createEducation(22L, "西北工业大学", "飞行器设计", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(23L, "中国科学技术大学", "物理学", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(24L, "华东师范大学", "教育学", "硕士",
                LocalDate.of(2014, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(25L, "上海财经大学", "金融学", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), "CFA持证人"));
        educations.add(createEducation(26L, "中央财经大学", "财政学", "本科",
                LocalDate.of(2012, 9, 1), LocalDate.of(2016, 7, 1), ""));
        educations.add(createEducation(28L, "中国政法大学", "法学", "硕士",
                LocalDate.of(2014, 9, 1), LocalDate.of(2017, 7, 1), "通过司法考试"));
        educations.add(createEducation(31L, "对外经济贸易大学", "国际贸易", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(33L, "中国传媒大学", "广告学", "硕士",
                LocalDate.of(2016, 9, 1), LocalDate.of(2019, 7, 1), ""));
        educations.add(createEducation(34L, "北京理工大学", "车辆工程", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(36L, "哈尔滨工程大学", "船舶工程", "本科",
                LocalDate.of(2012, 9, 1), LocalDate.of(2016, 7, 1), ""));
        educations.add(createEducation(37L, "北京邮电大学", "信息安全", "硕士",
                LocalDate.of(2014, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(38L, "华中师范大学", "汉语言文学", "本科",
                LocalDate.of(2015, 9, 1), LocalDate.of(2019, 7, 1), ""));
        educations.add(createEducation(39L, "西南财经大学", "财务管理", "硕士",
                LocalDate.of(2016, 9, 1), LocalDate.of(2019, 7, 1), ""));
        educations.add(createEducation(40L, "南京理工大学", "自动化", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(42L, "武汉理工大学", "材料科学", "硕士",
                LocalDate.of(2014, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(43L, "中南大学", "土木工程", "本科",
                LocalDate.of(2012, 9, 1), LocalDate.of(2016, 7, 1), ""));
        educations.add(createEducation(44L, "中国农业大学", "农业经济", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(46L, "中国地质大学", "地质学", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(48L, "中国石油大学", "石油工程", "硕士",
                LocalDate.of(2014, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(49L, "中国海洋大学", "海洋科学", "本科",
                LocalDate.of(2012, 9, 1), LocalDate.of(2016, 7, 1), ""));
        educations.add(createEducation(50L, "华北电力大学", "电气工程", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(51L, "北京工业大学", "信息管理与信息系统", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(52L, "深圳大学", "电子商务", "本科",
                LocalDate.of(2014, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(53L, "苏州大学", "纺织工程", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(54L, "西北大学", "考古学", "本科",
                LocalDate.of(2012, 9, 1), LocalDate.of(2016, 7, 1), ""));
        educations.add(createEducation(56L, "河海大学", "水利工程", "硕士",
                LocalDate.of(2014, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(58L, "中国矿业大学", "采矿工程", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(59L, "江南大学", "食品科学", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(60L, "南京师范大学", "学前教育", "本科",
                LocalDate.of(2014, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(61L, "东北师范大学", "数学", "硕士",
                LocalDate.of(2016, 9, 1), LocalDate.of(2019, 7, 1), ""));
        educations.add(createEducation(62L, "陕西师范大学", "地理科学", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(63L, "华中农业大学", "生物科学", "博士",
                LocalDate.of(2013, 9, 1), LocalDate.of(2018, 7, 1), "研究方向：分子生物学"));
        educations.add(createEducation(64L, "南京农业大学", "植物保护", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(66L, "华南农业大学", "园艺", "本科",
                LocalDate.of(2012, 9, 1), LocalDate.of(2016, 7, 1), ""));
        educations.add(createEducation(67L, "北京林业大学", "园林设计", "硕士",
                LocalDate.of(2014, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(68L, "华东理工大学", "化学工程", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(70L, "福州大学", "电气自动化", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(71L, "南昌大学", "食品质量与安全", "本科",
                LocalDate.of(2014, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(72L, "郑州大学", "临床医学", "硕士",
                LocalDate.of(2016, 9, 1), LocalDate.of(2019, 7, 1), ""));
        educations.add(createEducation(73L, "广西大学", "新闻传播", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(74L, "海南大学", "旅游管理", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(76L, "贵州大学", "大数据", "本科",
                LocalDate.of(2014, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(77L, "云南大学", "生态学", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(79L, "新疆大学", "资源勘查", "本科",
                LocalDate.of(2012, 9, 1), LocalDate.of(2016, 7, 1), ""));
        educations.add(createEducation(80L, "内蒙古大学", "草原科学", "硕士",
                LocalDate.of(2014, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(81L, "宁夏大学", "农学", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(82L, "青海大学", "环境工程", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(83L, "西藏大学", "藏语言文学", "本科",
                LocalDate.of(2014, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(84L, "石河子大学", "农业工程", "硕士",
                LocalDate.of(2016, 9, 1), LocalDate.of(2019, 7, 1), ""));
        educations.add(createEducation(86L, "燕山大学", "机械制造", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(87L, "湘潭大学", "数学与应用数学", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(89L, "河南大学", "历史学", "本科",
                LocalDate.of(2012, 9, 1), LocalDate.of(2016, 7, 1), ""));
        educations.add(createEducation(90L, "河北大学", "教育学", "硕士",
                LocalDate.of(2014, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(91L, "山西大学", "哲学", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(93L, "黑龙江大学", "俄语", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(94L, "安徽大学", "汉语言文字学", "本科",
                LocalDate.of(2014, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(95L, "湖北大学", "材料化学", "硕士",
                LocalDate.of(2016, 9, 1), LocalDate.of(2019, 7, 1), ""));
        educations.add(createEducation(96L, "湖南师范大学", "英语", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), "TEM8"));
        educations.add(createEducation(97L, "辽宁大学", "经济学", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(98L, "西南大学", "心理学", "本科",
                LocalDate.of(2012, 9, 1), LocalDate.of(2016, 7, 1), ""));
        educations.add(createEducation(100L, "西北农林科技大学", "农林经济管理", "硕士",
                LocalDate.of(2014, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(101L, "东华大学", "服装设计", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(102L, "上海外国语大学", "日语", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), "N1"));
        educations.add(createEducation(103L, "外交学院", "国际关系", "本科",
                LocalDate.of(2014, 9, 1), LocalDate.of(2018, 7, 1), ""));
        educations.add(createEducation(104L, "中国科学院大学", "人工智能", "博士",
                LocalDate.of(2016, 9, 1), LocalDate.of(2021, 7, 1), "研究方向：深度学习"));
        educations.add(createEducation(105L, "南方科技大学", "生物医学工程", "本科",
                LocalDate.of(2015, 9, 1), LocalDate.of(2019, 7, 1), ""));
        educations.add(createEducation(5L, "上海交通大学", "MBA", "硕士",
                LocalDate.of(2020, 9, 1), LocalDate.of(2022, 7, 1), "在职MBA"));
        educations.add(createEducation(2L, "浙江大学", "软件工程", "硕士",
                LocalDate.of(2015, 9, 1), LocalDate.of(2018, 7, 1), "研究方向：软件架构设计"));
        // Additional educations for employees 1-10
        educations.add(createEducation(3L, "浙江大学", "计算机科学与技术", "本科",
                LocalDate.of(2012, 9, 1), LocalDate.of(2016, 7, 1), ""));
        educations.add(createEducation(4L, "武汉大学", "信息安全", "硕士",
                LocalDate.of(2017, 9, 1), LocalDate.of(2020, 7, 1), ""));
        educations.add(createEducation(6L, "湖南大学", "工业设计", "硕士",
                LocalDate.of(2019, 9, 1), LocalDate.of(2022, 7, 1), ""));
        educations.add(createEducation(7L, "中央美术学院", "视觉传达", "硕士",
                LocalDate.of(2018, 9, 1), LocalDate.of(2021, 7, 1), ""));
        educations.add(createEducation(8L, "浙江大学", "电子信息工程", "硕士",
                LocalDate.of(2017, 9, 1), LocalDate.of(2020, 7, 1), ""));
        educations.add(createEducation(9L, "华东理工大学", "统计学", "本科",
                LocalDate.of(2013, 9, 1), LocalDate.of(2017, 7, 1), ""));
        educations.add(createEducation(10L, "武汉理工大学", "电子工程", "本科",
                LocalDate.of(2009, 9, 1), LocalDate.of(2013, 7, 1), ""));

        educationRepository.saveAll(educations);
    }

    private Education createEducation(Long employeeId, String school, String major, String degree,
                                       LocalDate startDate, LocalDate endDate, String description) {
        return Education.builder()
                .employeeId(employeeId)
                .school(school)
                .major(major)
                .degree(degree)
                .startDate(startDate)
                .endDate(endDate)
                .description(description)
                .build();
    }

    private void seedWorkExperiences() {
        if (workExperienceRepository.count() > 0) return;

        List<WorkExperience> experiences = new ArrayList<>();

        // Existing work experiences
        experiences.add(createWorkExperience(1L, "阿里巴巴", "高级开发工程师",
                LocalDate.of(2015, 7, 1), LocalDate.of(2018, 2, 1), "电商平台后端开发"));
        experiences.add(createWorkExperience(2L, "腾讯", "前端开发工程师",
                LocalDate.of(2015, 7, 1), LocalDate.of(2019, 5, 1), "微信小程序开发"));
        experiences.add(createWorkExperience(3L, "网易", "UI设计师",
                LocalDate.of(2019, 7, 1), LocalDate.of(2020, 1, 1), "游戏界面设计"));
        experiences.add(createWorkExperience(4L, "字节跳动", "后端开发工程师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 8, 1), "推荐系统开发"));
        experiences.add(createWorkExperience(5L, "美团", "Java开发工程师",
                LocalDate.of(2020, 7, 1), LocalDate.of(2021, 2, 1), "外卖配送系统"));
        experiences.add(createWorkExperience(6L, "百度", "产品助理",
                LocalDate.of(2019, 7, 1), LocalDate.of(2020, 6, 1), "AI产品线"));

        // New work experiences for expanded employee set
        experiences.add(createWorkExperience(27L, "华为", "技术副总裁",
                LocalDate.of(2010, 3, 1), LocalDate.of(2017, 12, 1), "云计算事业部"));
        experiences.add(createWorkExperience(29L, "小米", "技术经理",
                LocalDate.of(2016, 7, 1), LocalDate.of(2019, 3, 1), "IoT平台研发"));
        experiences.add(createWorkExperience(32L, "京东", "高级产品经理",
                LocalDate.of(2019, 7, 1), LocalDate.of(2020, 12, 1), "电商中台产品"));
        experiences.add(createWorkExperience(41L, "新浪", "资深设计师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2020, 3, 1), "微博设计团队"));
        experiences.add(createWorkExperience(47L, "360", "前端开发工程师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 7, 1), "浏览器前端开发"));
        experiences.add(createWorkExperience(57L, "滴滴", "后端架构师",
                LocalDate.of(2015, 7, 1), LocalDate.of(2018, 6, 1), "出行平台后端服务"));
        experiences.add(createWorkExperience(69L, "联想", "市场总监助理",
                LocalDate.of(2012, 7, 1), LocalDate.of(2018, 12, 1), "品牌营销"));
        experiences.add(createWorkExperience(78L, "用友", "销售经理",
                LocalDate.of(2014, 7, 1), LocalDate.of(2019, 10, 1), "ERP软件销售"));
        experiences.add(createWorkExperience(88L, "中兴", "运营经理",
                LocalDate.of(2013, 7, 1), LocalDate.of(2018, 8, 1), "运营商合作"));
        experiences.add(createWorkExperience(92L, "万科", "招聘经理",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 8, 1), "集团招聘"));
        experiences.add(createWorkExperience(8L, "携程", "测试工程师",
                LocalDate.of(2016, 7, 1), LocalDate.of(2018, 5, 1), "酒店业务线测试"));
        experiences.add(createWorkExperience(9L, "拼多多", "数据分析师",
                LocalDate.of(2015, 7, 1), LocalDate.of(2017, 12, 1), "用户增长分析"));
        experiences.add(createWorkExperience(55L, "快手", "UI设计师",
                LocalDate.of(2018, 7, 1), LocalDate.of(2020, 9, 1), "短视频产品设计"));
        experiences.add(createWorkExperience(33L, "科大讯飞", "算法工程师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 6, 1), "语音识别算法"));
        experiences.add(createWorkExperience(45L, "大疆", "嵌入式工程师",
                LocalDate.of(2015, 7, 1), LocalDate.of(2017, 8, 1), "无人机飞控开发"));
        experiences.add(createWorkExperience(65L, "顺丰", "物流系统开发",
                LocalDate.of(2014, 7, 1), LocalDate.of(2017, 3, 1), "仓储管理系统"));
        experiences.add(createWorkExperience(75L, "B站", "内容运营",
                LocalDate.of(2016, 7, 1), LocalDate.of(2018, 9, 1), "番剧引进与运营"));
        experiences.add(createWorkExperience(85L, "商汤科技", "研究员",
                LocalDate.of(2019, 7, 1), LocalDate.of(2021, 6, 1), "计算机视觉研究"));
        experiences.add(createWorkExperience(95L, "蔚来汽车", "软件开发",
                LocalDate.of(2018, 7, 1), LocalDate.of(2020, 5, 1), "车载系统开发"));

        // Expanded work experiences covering more employees
        experiences.add(createWorkExperience(10L, "蚂蚁集团", "高级Java开发",
                LocalDate.of(2016, 7, 1), LocalDate.of(2019, 8, 1), "支付系统后端开发"));
        experiences.add(createWorkExperience(11L, "京东物流", "运营主管",
                LocalDate.of(2017, 7, 1), LocalDate.of(2020, 3, 1), "仓储运营管理"));
        experiences.add(createWorkExperience(12L, "格力电器", "结构工程师",
                LocalDate.of(2015, 7, 1), LocalDate.of(2018, 12, 1), "空调结构设计"));
        experiences.add(createWorkExperience(13L, "海康威视", "嵌入式开发",
                LocalDate.of(2016, 7, 1), LocalDate.of(2019, 5, 1), "安防设备固件开发"));
        experiences.add(createWorkExperience(14L, "德勤", "审计经理",
                LocalDate.of(2014, 7, 1), LocalDate.of(2020, 9, 1), "上市公司审计"));
        experiences.add(createWorkExperience(15L, "中软国际", "Java开发",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 7, 1), "外包项目开发"));
        experiences.add(createWorkExperience(16L, "思科", "网络工程师",
                LocalDate.of(2016, 7, 1), LocalDate.of(2018, 6, 1), "企业网络架构设计"));
        experiences.add(createWorkExperience(17L, "澎湃新闻", "编辑",
                LocalDate.of(2019, 7, 1), LocalDate.of(2021, 3, 1), "时政新闻报道"));
        experiences.add(createWorkExperience(18L, "好未来", "课程设计",
                LocalDate.of(2017, 7, 1), LocalDate.of(2020, 6, 1), "在线教育课程开发"));
        experiences.add(createWorkExperience(19L, "宝钢股份", "工艺工程师",
                LocalDate.of(2015, 7, 1), LocalDate.of(2019, 3, 1), "钢铁冶炼工艺优化"));
        experiences.add(createWorkExperience(20L, "中兴通讯", "Java后端",
                LocalDate.of(2018, 7, 1), LocalDate.of(2021, 2, 1), "网管系统开发"));
        experiences.add(createWorkExperience(21L, "药明康德", "研发科学家",
                LocalDate.of(2017, 7, 1), LocalDate.of(2020, 8, 1), "药物合成研发"));
        experiences.add(createWorkExperience(22L, "航天科技", "系统工程师",
                LocalDate.of(2018, 7, 1), LocalDate.of(2021, 5, 1), "卫星系统设计"));
        experiences.add(createWorkExperience(23L, "中科院", "研究助理",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 9, 1), "量子物理研究"));
        experiences.add(createWorkExperience(24L, "新东方", "教师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 8, 1), "考研数学教学"));
        experiences.add(createWorkExperience(25L, "平安银行", "风控分析师",
                LocalDate.of(2018, 7, 1), LocalDate.of(2020, 12, 1), "信用风险评估"));
        experiences.add(createWorkExperience(26L, "中信证券", "研究员",
                LocalDate.of(2016, 7, 1), LocalDate.of(2019, 7, 1), "行业研究分析"));
        experiences.add(createWorkExperience(28L, "金杜律师事务所", "律师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2020, 6, 1), "公司法务咨询"));
        experiences.add(createWorkExperience(30L, "SAP", "软件开发工程师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2020, 5, 1), "ERP系统研发"));
        experiences.add(createWorkExperience(31L, "中化集团", "外贸专员",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 12, 1), "国际贸易业务"));
        experiences.add(createWorkExperience(33L, "奥美广告", "文案策划",
                LocalDate.of(2019, 7, 1), LocalDate.of(2021, 3, 1), "品牌广告文案"));
        experiences.add(createWorkExperience(34L, "上汽集团", "汽车工程师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2020, 8, 1), "新能源汽车研发"));
        experiences.add(createWorkExperience(35L, "网易游戏", "后端开发",
                LocalDate.of(2018, 7, 1), LocalDate.of(2021, 1, 1), "游戏服务器开发"));
        experiences.add(createWorkExperience(36L, "中船重工", "船舶设计师",
                LocalDate.of(2016, 7, 1), LocalDate.of(2019, 6, 1), "船体结构设计"));
        experiences.add(createWorkExperience(37L, "奇安信", "安全工程师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 9, 1), "网络安全防护"));
        experiences.add(createWorkExperience(38L, "阅文集团", "内容编辑",
                LocalDate.of(2019, 7, 1), LocalDate.of(2020, 12, 1), "网络文学内容审核"));
        experiences.add(createWorkExperience(39L, "毕马威", "财务顾问",
                LocalDate.of(2019, 7, 1), LocalDate.of(2021, 6, 1), "企业财务咨询"));
        experiences.add(createWorkExperience(40L, "西门子", "自动化工程师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 8, 1), "工业自动化系统"));
        experiences.add(createWorkExperience(42L, "宁德时代", "材料工程师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2020, 4, 1), "电池材料研发"));
        experiences.add(createWorkExperience(43L, "中建三局", "土木工程师",
                LocalDate.of(2016, 7, 1), LocalDate.of(2019, 7, 1), "超高层建筑施工"));
        experiences.add(createWorkExperience(44L, "中粮集团", "供应链管理",
                LocalDate.of(2017, 7, 1), LocalDate.of(2020, 3, 1), "农产品供应链"));
        experiences.add(createWorkExperience(46L, "中石油", "地质工程师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 8, 1), "油气勘探"));
        experiences.add(createWorkExperience(48L, "中海油", "钻井工程师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 9, 1), "海上钻井作业"));
        experiences.add(createWorkExperience(49L, "国家海洋局", "研究员",
                LocalDate.of(2016, 7, 1), LocalDate.of(2018, 12, 1), "海洋环境监测"));
        experiences.add(createWorkExperience(50L, "国家电网", "电气工程师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2020, 5, 1), "智能电网建设"));
        experiences.add(createWorkExperience(51L, "太极计算机", "系统分析师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 7, 1), "政务系统分析"));
        experiences.add(createWorkExperience(52L, "Shopee", "电商运营",
                LocalDate.of(2018, 7, 1), LocalDate.of(2020, 9, 1), "东南亚电商平台"));
        experiences.add(createWorkExperience(53L, "波司登", "服装设计师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 10, 1), "羽绒服设计"));
        experiences.add(createWorkExperience(54L, "故宫博物院", "文物保护",
                LocalDate.of(2016, 7, 1), LocalDate.of(2019, 3, 1), "文物修复与保护"));
        experiences.add(createWorkExperience(56L, "三峡集团", "水利工程师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2020, 2, 1), "水电站运维"));
        experiences.add(createWorkExperience(58L, "神华集团", "采矿工程师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 6, 1), "煤矿开采管理"));
        experiences.add(createWorkExperience(59L, "伊利集团", "食品研发",
                LocalDate.of(2017, 7, 1), LocalDate.of(2020, 5, 1), "乳制品研发"));
        experiences.add(createWorkExperience(60L, "金宝贝", "早教顾问",
                LocalDate.of(2018, 7, 1), LocalDate.of(2020, 8, 1), "幼儿教育咨询"));
        experiences.add(createWorkExperience(61L, "学而思", "数学教师",
                LocalDate.of(2019, 7, 1), LocalDate.of(2021, 2, 1), "高中数学教学"));
        experiences.add(createWorkExperience(62L, "中科院地理所", "研究员",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 9, 1), "地理信息系统"));
        experiences.add(createWorkExperience(63L, "华大基因", "生物信息员",
                LocalDate.of(2018, 7, 1), LocalDate.of(2021, 1, 1), "基因测序分析"));
        experiences.add(createWorkExperience(64L, "隆平高科", "育种研究员",
                LocalDate.of(2017, 7, 1), LocalDate.of(2020, 3, 1), "水稻育种研究"));
        experiences.add(createWorkExperience(66L, "百果园", "农业技术员",
                LocalDate.of(2016, 7, 1), LocalDate.of(2018, 9, 1), "水果种植技术"));
        experiences.add(createWorkExperience(67L, "东方园林", "景观设计师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 10, 1), "城市公园设计"));
        experiences.add(createWorkExperience(68L, "万华化学", "化工工程师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 8, 1), "聚氨酯材料研发"));
        experiences.add(createWorkExperience(70L, "施耐德电气", "电气工程师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2020, 2, 1), "配电系统设计"));
        experiences.add(createWorkExperience(71L, "蒙牛乳业", "质量工程师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 9, 1), "乳品质量管理"));
        experiences.add(createWorkExperience(72L, "美年大健康", "体检医生",
                LocalDate.of(2019, 7, 1), LocalDate.of(2021, 3, 1), "健康体检与诊断"));
        experiences.add(createWorkExperience(73L, "广西广电", "新闻记者",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 6, 1), "民生新闻采访"));
        experiences.add(createWorkExperience(74L, "携程旅行", "产品运营",
                LocalDate.of(2017, 7, 1), LocalDate.of(2020, 1, 1), "酒店预订产品"));
        experiences.add(createWorkExperience(76L, "满帮集团", "前端开发",
                LocalDate.of(2018, 7, 1), LocalDate.of(2020, 9, 1), "物流平台前端"));
        experiences.add(createWorkExperience(77L, "云南白药", "研发工程师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 12, 1), "中药研发"));
        experiences.add(createWorkExperience(79L, "中石油新疆", "勘探技术员",
                LocalDate.of(2016, 7, 1), LocalDate.of(2018, 8, 1), "油气资源勘探"));
        experiences.add(createWorkExperience(80L, "蒙草生态", "生态修复",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 7, 1), "草原生态修复"));
        experiences.add(createWorkExperience(81L, "宁夏红", "酿酒师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 6, 1), "枸杞酒酿造"));
        experiences.add(createWorkExperience(82L, "盐湖股份", "化工技术员",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 9, 1), "钾肥生产管理"));
        experiences.add(createWorkExperience(83L, "西藏旅游", "导游",
                LocalDate.of(2018, 7, 1), LocalDate.of(2020, 5, 1), "西藏文化旅游"));
        experiences.add(createWorkExperience(84L, "隆平高科新疆", "技术推广",
                LocalDate.of(2019, 7, 1), LocalDate.of(2021, 2, 1), "棉花种植推广"));
        experiences.add(createWorkExperience(86L, "中国重汽", "机械工程师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 8, 1), "重型卡车设计"));
        experiences.add(createWorkExperience(87L, "国防科大", "算法研究员",
                LocalDate.of(2018, 7, 1), LocalDate.of(2021, 3, 1), "数值计算研究"));
        experiences.add(createWorkExperience(89L, "河南博物院", "研究员",
                LocalDate.of(2016, 7, 1), LocalDate.of(2019, 5, 1), "文物研究与鉴定"));
        experiences.add(createWorkExperience(90L, "河北师大", "讲师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 8, 1), "教育学课程教学"));
        experiences.add(createWorkExperience(91L, "五台山管委会", "研究助理",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 6, 1), "佛教文化遗产"));
        experiences.add(createWorkExperience(93L, "中国国际广播电台", "翻译",
                LocalDate.of(2018, 7, 1), LocalDate.of(2020, 9, 1), "俄语新闻翻译"));
        experiences.add(createWorkExperience(94L, "安徽出版集团", "编辑",
                LocalDate.of(2018, 7, 1), LocalDate.of(2020, 6, 1), "图书编辑出版"));
        experiences.add(createWorkExperience(96L, "新东方在线", "英语教师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 9, 1), "在线英语教学"));
        experiences.add(createWorkExperience(97L, "辽宁证券", "行业研究员",
                LocalDate.of(2018, 7, 1), LocalDate.of(2020, 12, 1), "行业分析报告"));
        experiences.add(createWorkExperience(98L, "西南心理咨询中心", "咨询师",
                LocalDate.of(2016, 7, 1), LocalDate.of(2018, 9, 1), "心理咨询服务"));
        experiences.add(createWorkExperience(99L, "华夏幸福", "行政主管",
                LocalDate.of(2015, 7, 1), LocalDate.of(2018, 12, 1), "行政事务管理"));
        experiences.add(createWorkExperience(100L, "新希望集团", "农业经理",
                LocalDate.of(2017, 7, 1), LocalDate.of(2020, 4, 1), "养殖场管理"));
        experiences.add(createWorkExperience(101L, "太平鸟", "服装设计师",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 10, 1), "时尚女装设计"));
        experiences.add(createWorkExperience(102L, "丰田中国", "翻译",
                LocalDate.of(2018, 7, 1), LocalDate.of(2020, 6, 1), "中日技术交流翻译"));
        experiences.add(createWorkExperience(103L, "外交部服务中心", "项目助理",
                LocalDate.of(2018, 7, 1), LocalDate.of(2020, 7, 1), "国际交流项目管理"));
        experiences.add(createWorkExperience(104L, "DeepMind中国", "研究员",
                LocalDate.of(2021, 7, 1), LocalDate.of(2022, 8, 1), "强化学习研究"));
        experiences.add(createWorkExperience(105L, "微创医疗", "研发助理",
                LocalDate.of(2019, 7, 1), LocalDate.of(2021, 6, 1), "医疗器械研发"));
        experiences.add(createWorkExperience(7L, "洛可可设计", "设计总监助理",
                LocalDate.of(2018, 7, 1), LocalDate.of(2020, 3, 1), "工业设计项目管理"));
        experiences.add(createWorkExperience(4L, "华为", "软件开发",
                LocalDate.of(2017, 7, 1), LocalDate.of(2019, 6, 1), "鸿蒙系统开发"));
        // Additional work experiences for employees 1-10
        experiences.add(createWorkExperience(1L, "华为", "高级技术专家",
                LocalDate.of(2018, 3, 1), LocalDate.of(2021, 2, 1), "云计算基础架构"));
        experiences.add(createWorkExperience(2L, "字节跳动", "高级前端工程师",
                LocalDate.of(2019, 6, 1), LocalDate.of(2021, 8, 1), "抖音前端架构"));
        experiences.add(createWorkExperience(3L, "阿里巴巴", "资深UI设计师",
                LocalDate.of(2020, 2, 1), LocalDate.of(2021, 6, 1), "淘宝设计团队"));
        experiences.add(createWorkExperience(5L, "滴滴出行", "高级Java开发",
                LocalDate.of(2018, 7, 1), LocalDate.of(2020, 6, 1), "出行服务后端"));
        experiences.add(createWorkExperience(6L, "小米", "产品经理",
                LocalDate.of(2020, 7, 1), LocalDate.of(2021, 9, 1), "智能硬件产品线"));
        experiences.add(createWorkExperience(7L, "腾讯", "视觉设计师",
                LocalDate.of(2020, 4, 1), LocalDate.of(2021, 9, 1), "社交产品设计"));
        experiences.add(createWorkExperience(8L, "美团", "高级测试工程师",
                LocalDate.of(2018, 6, 1), LocalDate.of(2021, 3, 1), "外卖业务测试"));
        experiences.add(createWorkExperience(9L, "字节跳动", "数据分析师",
                LocalDate.of(2018, 1, 1), LocalDate.of(2021, 6, 1), "用户增长分析"));
        experiences.add(createWorkExperience(10L, "腾讯", "高级Java开发",
                LocalDate.of(2019, 9, 1), LocalDate.of(2021, 3, 1), "微信支付后端"));

        workExperienceRepository.saveAll(experiences);
    }

    private WorkExperience createWorkExperience(Long employeeId, String company, String position,
                                                 LocalDate startDate, LocalDate endDate, String description) {
        return WorkExperience.builder()
                .employeeId(employeeId)
                .company(company)
                .position(position)
                .startDate(startDate)
                .endDate(endDate)
                .description(description)
                .build();
    }

    private void seedSchedules() {
        if (scheduleRepository.count() > 0) return;

        List<Schedule> schedules = new ArrayList<>();

        schedules.add(Schedule.builder()
                .name("标准工时制")
                .scheduleType("固定")
                .dailyHours(8.0)
                .startDate(LocalDate.of(2020, 1, 1))
                .endDate(null)
                .status("启用")
                .build());

        schedules.add(Schedule.builder()
                .name("研发弹性工作制")
                .departmentId(2L)
                .departmentName("研发中心")
                .scheduleType("弹性")
                .dailyHours(8.0)
                .startDate(LocalDate.of(2022, 1, 1))
                .endDate(null)
                .status("启用")
                .build());

        schedules.add(Schedule.builder()
                .name("营销中心标准排班")
                .departmentId(7L)
                .departmentName("营销中心")
                .scheduleType("固定")
                .dailyHours(8.0)
                .startDate(LocalDate.of(2021, 6, 1))
                .endDate(null)
                .status("启用")
                .build());

        schedules.add(Schedule.builder()
                .name("运营中心排班")
                .departmentId(10L)
                .departmentName("运营中心")
                .scheduleType("固定")
                .dailyHours(8.0)
                .startDate(LocalDate.of(2021, 6, 1))
                .endDate(null)
                .status("启用")
                .build());

        schedules.add(Schedule.builder()
                .name("早班")
                .departmentId(9L)
                .departmentName("销售部")
                .scheduleType("轮班")
                .dailyHours(8.0)
                .startDate(LocalDate.of(2023, 1, 1))
                .endDate(null)
                .status("启用")
                .build());

        schedules.add(Schedule.builder()
                .name("晚班")
                .departmentId(9L)
                .departmentName("销售部")
                .scheduleType("轮班")
                .dailyHours(7.5)
                .startDate(LocalDate.of(2023, 1, 1))
                .endDate(null)
                .status("启用")
                .build());

        schedules.add(Schedule.builder()
                .name("2022年冬季排班")
                .scheduleType("固定")
                .dailyHours(7.5)
                .startDate(LocalDate.of(2022, 11, 1))
                .endDate(LocalDate.of(2023, 2, 28))
                .status("已停用")
                .build());

        schedules.add(Schedule.builder()
                .name("实习生排班")
                .departmentId(5L)
                .departmentName("前端开发部")
                .scheduleType("固定")
                .dailyHours(6.0)
                .startDate(LocalDate.of(2024, 1, 1))
                .endDate(null)
                .status("启用")
                .build());

        schedules.add(Schedule.builder()
                .name("财务部排班")
                .departmentId(6L)
                .departmentName("财务部")
                .scheduleType("固定")
                .dailyHours(8.0)
                .startDate(LocalDate.of(2023, 3, 1))
                .endDate(null)
                .status("启用")
                .build());

        schedules.add(Schedule.builder()
                .name("人力资源部弹性排班")
                .departmentId(8L)
                .departmentName("人力资源部")
                .scheduleType("弹性")
                .dailyHours(8.0)
                .startDate(LocalDate.of(2024, 1, 1))
                .endDate(null)
                .status("启用")
                .build());

        schedules.add(Schedule.builder()
                .name("设计部弹性排班")
                .departmentId(3L)
                .departmentName("设计部")
                .scheduleType("弹性")
                .dailyHours(8.0)
                .startDate(LocalDate.of(2024, 3, 1))
                .endDate(null)
                .status("启用")
                .build());

        schedules.add(Schedule.builder()
                .name("中班")
                .departmentId(9L)
                .departmentName("销售部")
                .scheduleType("轮班")
                .dailyHours(7.5)
                .startDate(LocalDate.of(2023, 1, 1))
                .endDate(null)
                .status("启用")
                .build());

        // Current-week shift schedules for various departments
        LocalDate monday = LocalDate.now().with(java.time.DayOfWeek.MONDAY);
        LocalDate friday = monday.plusDays(4);

        schedules.add(Schedule.builder()
                .name("白班（本周）")
                .departmentId(5L)
                .departmentName("前端开发部")
                .scheduleType("白班")
                .dailyHours(8.0)
                .startDate(monday)
                .endDate(friday)
                .status("启用")
                .build());

        schedules.add(Schedule.builder()
                .name("中班（本周）")
                .departmentId(5L)
                .departmentName("前端开发部")
                .scheduleType("中班")
                .dailyHours(8.0)
                .startDate(monday)
                .endDate(friday)
                .status("启用")
                .build());

        schedules.add(Schedule.builder()
                .name("夜班（本周）")
                .departmentId(6L)
                .departmentName("后端开发部")
                .scheduleType("夜班")
                .dailyHours(8.0)
                .startDate(monday)
                .endDate(friday)
                .status("启用")
                .build());

        schedules.add(Schedule.builder()
                .name("白班（本周）")
                .departmentId(6L)
                .departmentName("后端开发部")
                .scheduleType("白班")
                .dailyHours(8.0)
                .startDate(monday)
                .endDate(friday)
                .status("启用")
                .build());

        schedules.add(Schedule.builder()
                .name("白班（本周）")
                .departmentId(12L)
                .departmentName("行政管理部")
                .scheduleType("白班")
                .dailyHours(8.0)
                .startDate(monday)
                .endDate(friday)
                .status("启用")
                .build());

        schedules.add(Schedule.builder()
                .name("中班（本周）")
                .departmentId(9L)
                .departmentName("销售部")
                .scheduleType("中班")
                .dailyHours(7.5)
                .startDate(monday)
                .endDate(friday)
                .status("启用")
                .build());

        schedules.add(Schedule.builder()
                .name("夜班（本周）")
                .departmentId(12L)
                .departmentName("行政管理部")
                .scheduleType("夜班")
                .dailyHours(8.0)
                .startDate(monday)
                .endDate(friday)
                .status("启用")
                .build());

        scheduleRepository.saveAll(schedules);
    }

    private void seedApplications() {
        if (applicationRepository.count() > 0) return;

        LocalDate today = LocalDate.now();
        List<ApplicationRecord> apps = new ArrayList<>();

        apps.add(createApp(1L, "请假申请", "年假", today.minusDays(2), today.plusDays(1), "家庭旅行", "已通过"));
        apps.add(createApp(3L, "请假申请", "事假", today, today, "个人事务", "审批中"));
        apps.add(createApp(5L, "出差申请", "短期出差", today.plusDays(5), today.plusDays(7), "客户拜访", "已通过"));
        apps.add(createApp(7L, "加班申请", "工作日加班", today.minusDays(3), today.minusDays(3), "项目上线", "已通过"));
        apps.add(createApp(10L, "转正申请", "试用期转正", today.minusDays(5), null, "试用期考核通过", "审批中"));
        apps.add(createApp(2L, "补卡申请", "上班漏打卡", today.minusDays(4), null, "地铁故障迟到", "已驳回"));
        apps.add(createApp(15L, "调动申请", "部门调动", today.plusDays(10), null, "个人发展需求", "审批中"));
        apps.add(createApp(22L, "用章申请", "公章使用", today.minusDays(1), today.minusDays(1), "合同盖章", "已通过"));
        apps.add(createApp(8L, "证明开具", "在职证明", today.minusDays(7), null, "贷款需要", "已通过"));
        apps.add(createApp(33L, "物资申领", "办公用品", today.minusDays(2), null, "申请显示器一台", "审批中"));
        apps.add(createApp(41L, "会议室预约", "小型会议室", today.plusDays(1), today.plusDays(1), "项目评审会", "已通过"));
        apps.add(createApp(50L, "公出申请", "外出办事", today.minusDays(1), today.minusDays(1), "税务局办税", "已通过"));
        apps.add(createApp(57L, "加班申请", "周末加班", today.minusDays(6), today.minusDays(6), "系统迁移", "已通过"));
        apps.add(createApp(4L, "请假申请", "病假", today.minusDays(5), today.minusDays(3), "感冒发烧", "已通过"));
        apps.add(createApp(69L, "出差申请", "长期出差", today.plusDays(14), today.plusDays(28), "分公司支持", "审批中"));
        // Additional applications for richer demo
        apps.add(createApp(11L, "请假申请", "年假", today.plusDays(3), today.plusDays(5), "家庭旅行计划", "审批中"));
        apps.add(createApp(13L, "补卡申请", "下班漏打卡", today.minusDays(1), null, "加班忘记打卡", "已通过"));
        apps.add(createApp(18L, "加班申请", "节假日加班", today.minusDays(10), today.minusDays(10), "节日值班", "已通过"));
        apps.add(createApp(25L, "出差申请", "短期出差", today.plusDays(8), today.plusDays(10), "供应商考察", "审批中"));
        apps.add(createApp(35L, "会议室预约", "大型培训室", today.plusDays(3), today.plusDays(3), "新员工入职培训", "已通过"));
        apps.add(createApp(45L, "证明开具", "收入证明", today.minusDays(3), null, "购房贷款需要", "已通过"));
        apps.add(createApp(55L, "物资申领", "IT设备", today, null, "申请笔记本电脑一台", "审批中"));
        apps.add(createApp(60L, "用章申请", "合同章", today.minusDays(4), today.minusDays(4), "供应商合同盖章", "已通过"));
        apps.add(createApp(72L, "公出申请", "外出学习", today.plusDays(2), today.plusDays(2), "参加技术研讨会", "已通过"));
        apps.add(createApp(80L, "调动申请", "岗位调动", today.plusDays(15), null, "职业发展需要", "审批中"));
        apps.add(createApp(88L, "转正申请", "试用期转正", today.minusDays(8), null, "试用期表现优秀", "已通过"));
        apps.add(createApp(95L, "请假申请", "婚假", today.plusDays(10), today.plusDays(20), "回老家结婚", "审批中"));
        apps.add(createApp(42L, "加班申请", "工作日加班", today.minusDays(2), today.minusDays(2), "紧急发布", "已驳回"));
        apps.add(createApp(27L, "请假申请", "事假", today, today.plusDays(1), "搬家", "已通过"));
        apps.add(createApp(100L, "出差申请", "短期出差", today.plusDays(4), today.plusDays(6), "参加行业峰会", "审批中"));

        applicationRepository.saveAll(apps);
    }

    private ApplicationRecord createApp(Long employeeId, String appType, String subType,
                                        LocalDate startDate, LocalDate endDate, String reason, String status) {
        return ApplicationRecord.builder()
                .employeeId(employeeId)
                .applicationType(appType)
                .subType(subType)
                .startDate(startDate)
                .endDate(endDate)
                .reason(reason)
                .status(status)
                .approverId(1L)
                .build();
    }

    private void seedSignRecords() {
        if (signRecordRepository.count() > 0) return;

        LocalDate today = LocalDate.now();
        List<SignRecord> signs = new ArrayList<>();

        signs.add(createSign(1L, "2026年度劳动合同续签", "劳动合同", "待签署", null, today.plusDays(15)));
        signs.add(createSign(2L, "保密协议", "保密协议", "已完成", today.minusDays(3), today.minusDays(3)));
        signs.add(createSign(3L, "员工手册确认书", "确认书", "已完成", today.minusDays(7), today.minusDays(7)));
        signs.add(createSign(5L, "绩效考核确认单", "确认书", "待签署", null, today.plusDays(5)));
        signs.add(createSign(1L, "廉洁承诺书", "承诺书", "已完成", today.minusDays(30), today.minusDays(30)));
        signs.add(createSign(8L, "知识产权协议", "协议", "已过期", null, today.minusDays(1)));
        signs.add(createSign(15L, "竞业限制协议", "协议", "待签署", null, today.plusDays(30)));
        signs.add(createSign(4L, "安全责任书", "责任书", "已完成", today.minusDays(14), today.minusDays(14)));
        signs.add(createSign(22L, "入职承诺书", "承诺书", "已完成", today.minusDays(60), today.minusDays(60)));
        signs.add(createSign(7L, "岗位调整确认书", "确认书", "待签署", null, today.plusDays(7)));
        signs.add(createSign(10L, "培训协议", "协议", "已过期", null, today.minusDays(3)));
        signs.add(createSign(33L, "实习协议", "协议", "待签署", null, today.plusDays(10)));

        // Additional 6 sign records for variety
        signs.add(createSign(12L, "2026年度绩效考核目标书", "目标书", "已完成", today.minusDays(20), today.minusDays(20)));
        signs.add(createSign(18L, "部门调动确认函", "确认书", "已完成", today.minusDays(15), today.minusDays(15)));
        signs.add(createSign(25L, "外派协议", "协议", "待签署", null, today.plusDays(20)));
        signs.add(createSign(30L, "离职交接确认书", "确认书", "待签署", null, today.plusDays(3)));
        signs.add(createSign(40L, "股权激励协议", "协议", "已完成", today.minusDays(45), today.minusDays(45)));
        signs.add(createSign(6L, "薪酬调整确认单", "确认书", "待签署", null, today.plusDays(8)));

        signRecordRepository.saveAll(signs);
    }

    private SignRecord createSign(Long employeeId, String documentName, String documentType,
                                   String status, LocalDate signDate, LocalDate expireDate) {
        return SignRecord.builder()
                .employeeId(employeeId)
                .documentName(documentName)
                .documentType(documentType)
                .status(status)
                .signDate(signDate)
                .expireDate(expireDate)
                .build();
    }

    private void seedRecruitDemands() {
        if (recruitDemandRepository.count() > 0) return;
        LocalDate today = LocalDate.now();
        List<RecruitDemand> demands = new ArrayList<>();
        demands.add(RecruitDemand.builder().employeeId(1L).departmentName("技术部").positionName("高级前端工程师").count(2).urgency("紧急").status("招聘中").deadline(today.plusDays(30)).build());
        demands.add(RecruitDemand.builder().employeeId(6L).departmentName("产品部").positionName("产品经理").count(1).urgency("普通").status("招聘中").deadline(today.plusDays(45)).build());
        demands.add(RecruitDemand.builder().employeeId(7L).departmentName("设计部").positionName("UI设计师").count(1).urgency("紧急").status("已关闭").deadline(today.minusDays(10)).build());
        demands.add(RecruitDemand.builder().employeeId(4L).departmentName("技术部").positionName("Java后端").count(3).urgency("普通").status("招聘中").deadline(today.plusDays(60)).build());
        demands.add(RecruitDemand.builder().employeeId(10L).departmentName("市场部").positionName("市场专员").count(2).urgency("紧急").status("招聘中").deadline(today.plusDays(20)).build());
        demands.add(RecruitDemand.builder().employeeId(16L).departmentName("销售部").positionName("大客户经理").count(1).urgency("紧急").status("招聘中").deadline(today.plusDays(25)).build());
        demands.add(RecruitDemand.builder().employeeId(5L).departmentName("技术部").positionName("测试工程师").count(2).urgency("普通").status("审批中").deadline(today.plusDays(40)).build());
        demands.add(RecruitDemand.builder().employeeId(8L).departmentName("运营部").positionName("运营专员").count(1).urgency("普通").status("招聘中").deadline(today.plusDays(35)).build());
        demands.add(RecruitDemand.builder().employeeId(11L).departmentName("人力资源部").positionName("HRBP").count(1).urgency("紧急").status("招聘中").deadline(today.plusDays(15)).build());
        demands.add(RecruitDemand.builder().employeeId(12L).departmentName("财务部").positionName("财务主管").count(1).urgency("普通").status("审批中").deadline(today.plusDays(50)).build());
        demands.add(RecruitDemand.builder().employeeId(9L).departmentName("设计部").positionName("交互设计师").count(1).urgency("紧急").status("招聘中").deadline(today.plusDays(18)).build());
        demands.add(RecruitDemand.builder().employeeId(14L).departmentName("技术部").positionName("数据分析师").count(2).urgency("普通").status("已关闭").deadline(today.minusDays(5)).build());
        demands.add(RecruitDemand.builder().employeeId(15L).departmentName("营销中心").positionName("SEO优化师").count(1).urgency("紧急").status("招聘中").deadline(today.plusDays(22)).build());
        demands.add(RecruitDemand.builder().employeeId(18L).departmentName("运营中心").positionName("客服主管").count(1).urgency("普通").status("招聘中").deadline(today.plusDays(30)).build());
        recruitDemandRepository.saveAll(demands);
    }

    private void seedRecruitResumes() {
        if (recruitResumeRepository.count() > 0) return;
        LocalDate today = LocalDate.now();
        List<RecruitResume> resumes = new ArrayList<>();
        resumes.add(RecruitResume.builder().candidateName("张小明").gender("男").education("本科").applyPosition("高级前端工程师").status("筛选通过").source("BOSS直聘").createdAt(LocalDateTime.of(today.getYear(), today.getMonthValue(), 8, 10, 30)).build());
        resumes.add(RecruitResume.builder().candidateName("李小红").gender("女").education("硕士").applyPosition("产品经理").status("待筛选").source("猎头推荐").createdAt(LocalDateTime.of(today.getYear(), today.getMonthValue(), 7, 14, 15)).build());
        resumes.add(RecruitResume.builder().candidateName("王大伟").gender("男").education("本科").applyPosition("UI设计师").status("面试中").source("前程无忧").createdAt(LocalDateTime.of(today.getYear(), today.getMonthValue(), 6, 9, 0)).build());
        resumes.add(RecruitResume.builder().candidateName("陈小芳").gender("女").education("硕士").applyPosition("Java后端").status("已录用").source("拉勾网").createdAt(LocalDateTime.of(today.getYear(), today.getMonthValue(), 5, 16, 20)).build());
        resumes.add(RecruitResume.builder().candidateName("刘建国").gender("男").education("本科").applyPosition("高级前端工程师").status("待筛选").source("内推").createdAt(LocalDateTime.of(today.getYear(), today.getMonthValue(), 4, 11, 0)).build());
        resumes.add(RecruitResume.builder().candidateName("赵雪梅").gender("女").education("硕士").applyPosition("测试工程师").status("待筛选").source("BOSS直聘").createdAt(LocalDateTime.of(today.getYear(), today.getMonthValue(), 3, 8, 30)).build());
        resumes.add(RecruitResume.builder().candidateName("周建华").gender("男").education("本科").applyPosition("市场专员").status("筛选通过").source("猎头推荐").createdAt(LocalDateTime.of(today.getYear(), today.getMonthValue(), 2, 15, 0)).build());
        resumes.add(RecruitResume.builder().candidateName("吴丽华").gender("女").education("硕士").applyPosition("大客户经理").status("面试中").source("前程无忧").createdAt(LocalDateTime.of(today.getYear(), today.getMonthValue(), 1, 13, 45)).build());
        resumes.add(RecruitResume.builder().candidateName("孙浩然").gender("男").education("本科").applyPosition("运营专员").status("待筛选").source("BOSS直聘").createdAt(LocalDateTime.of(today.getYear(), today.getMonthValue(), 8, 9, 15)).build());
        resumes.add(RecruitResume.builder().candidateName("黄婷婷").gender("女").education("硕士").applyPosition("HRBP").status("筛选通过").source("猎头推荐").createdAt(LocalDateTime.of(today.getYear(), today.getMonthValue(), 6, 11, 30)).build());
        resumes.add(RecruitResume.builder().candidateName("马国强").gender("男").education("本科").applyPosition("财务主管").status("已淘汰").source("前程无忧").createdAt(LocalDateTime.of(today.getYear(), today.getMonthValue(), 5, 14, 0)).build());
        resumes.add(RecruitResume.builder().candidateName("林小燕").gender("女").education("本科").applyPosition("交互设计师").status("面试中").source("内推").createdAt(LocalDateTime.of(today.getYear(), today.getMonthValue(), 4, 16, 20)).build());
        resumes.add(RecruitResume.builder().candidateName("郑国强").gender("男").education("硕士").applyPosition("数据分析师").status("待筛选").source("BOSS直聘").createdAt(LocalDateTime.of(today.getYear(), today.getMonthValue(), 3, 10, 0)).build());
        resumes.add(RecruitResume.builder().candidateName("何美丽").gender("女").education("本科").applyPosition("SEO优化师").status("已录用").source("猎头推荐").createdAt(LocalDateTime.of(today.getYear(), today.getMonthValue(), 2, 8, 30)).build());
        recruitResumeRepository.saveAll(resumes);
    }

    private void seedRecruitInterviews() {
        if (recruitInterviewRepository.count() > 0) return;
        LocalDate today = LocalDate.now();
        List<RecruitInterview> interviews = new ArrayList<>();
        interviews.add(RecruitInterview.builder().candidateName("张小明").positionName("高级前端工程师").interviewDate(today.plusDays(2)).interviewTime(LocalTime.of(10, 0)).interviewer("李总监").status("待面试").build());
        interviews.add(RecruitInterview.builder().candidateName("王大伟").positionName("UI设计师").interviewDate(today.minusDays(1)).interviewTime(LocalTime.of(14, 30)).interviewer("王总监").status("待面试").build());
        interviews.add(RecruitInterview.builder().candidateName("陈小芳").positionName("Java后端").interviewDate(today.minusDays(5)).interviewTime(LocalTime.of(9, 0)).interviewer("张总").status("已完成").feedback("技术基础扎实，项目经验丰富，沟通能力强，建议录用").build());
        interviews.add(RecruitInterview.builder().candidateName("吴丽华").positionName("大客户经理").interviewDate(today.plusDays(3)).interviewTime(LocalTime.of(15, 0)).interviewer("付强").status("待面试").build());
        interviews.add(RecruitInterview.builder().candidateName("周建华").positionName("市场专员").interviewDate(today.minusDays(3)).interviewTime(LocalTime.of(11, 0)).interviewer("薛勇").status("待面试").build());
        interviews.add(RecruitInterview.builder().candidateName("黄婷婷").positionName("HRBP").interviewDate(today.plusDays(1)).interviewTime(LocalTime.of(14, 0)).interviewer("陆建").status("待面试").build());
        interviews.add(RecruitInterview.builder().candidateName("林小燕").positionName("交互设计师").interviewDate(today.minusDays(2)).interviewTime(LocalTime.of(10, 30)).interviewer("孙丽").status("已完成").feedback("设计感强，有丰富的B端产品设计经验，推荐录用").build());
        interviews.add(RecruitInterview.builder().candidateName("李小红").positionName("产品经理").interviewDate(today.plusDays(5)).interviewTime(LocalTime.of(9, 30)).interviewer("赵强").status("待面试").build());
        interviews.add(RecruitInterview.builder().candidateName("何美丽").positionName("SEO优化师").interviewDate(today.minusDays(7)).interviewTime(LocalTime.of(15, 0)).interviewer("蒋建军").status("已完成").feedback("SEO经验丰富，有大型网站优化案例，建议发放offer").build());
        interviews.add(RecruitInterview.builder().candidateName("马国强").positionName("财务主管").interviewDate(today.minusDays(4)).interviewTime(LocalTime.of(13, 30)).interviewer("余婷").status("未通过").feedback("财务基础一般，管理经验不足，不符合岗位要求").build());

        // Additional 10 interviews for richer variety
        interviews.add(RecruitInterview.builder().candidateName("刘建国").positionName("高级前端工程师").interviewDate(today.plusDays(4)).interviewTime(LocalTime.of(10, 0)).interviewer("李总监").status("待面试").build());
        interviews.add(RecruitInterview.builder().candidateName("赵雪梅").positionName("测试工程师").interviewDate(today.minusDays(6)).interviewTime(LocalTime.of(9, 30)).interviewer("刘经理").status("已完成").feedback("测试理论基础扎实，自动化测试经验丰富，有性能测试实际项目经验，建议录用").build());
        interviews.add(RecruitInterview.builder().candidateName("孙浩然").positionName("运营专员").interviewDate(today.plusDays(6)).interviewTime(LocalTime.of(14, 0)).interviewer("薛勇").status("待面试").build());
        interviews.add(RecruitInterview.builder().candidateName("郑国强").positionName("数据分析师").interviewDate(today.minusDays(8)).interviewTime(LocalTime.of(11, 0)).interviewer("陈总监").status("已完成").feedback("精通Python和SQL，有电商数据分析实战经验，思维清晰，推荐录用").build());
        interviews.add(RecruitInterview.builder().candidateName("董明辉").positionName("Java后端工程师").interviewDate(today.plusDays(7)).interviewTime(LocalTime.of(9, 0)).interviewer("张总").status("待面试").build());
        interviews.add(RecruitInterview.builder().candidateName("肖丽娜").positionName("市场营销经理").interviewDate(today.minusDays(3)).interviewTime(LocalTime.of(15, 30)).interviewer("马经理").status("未通过").feedback("行业经验不足，对B2B营销策略理解较浅，与岗位需求匹配度不高").build());
        interviews.add(RecruitInterview.builder().candidateName("彭涛").positionName("产品经理").interviewDate(today.plusDays(8)).interviewTime(LocalTime.of(10, 30)).interviewer("赵强").status("待面试").build());
        interviews.add(RecruitInterview.builder().candidateName("夏晓雨").positionName("UI/UX设计师").interviewDate(today.minusDays(2)).interviewTime(LocalTime.of(13, 0)).interviewer("王总监").status("已完成").feedback("设计作品集质量高，有B端产品设计经验，Figma和Sketch熟练，沟通表达能力强，强烈推荐").build());
        interviews.add(RecruitInterview.builder().candidateName("谭志远").positionName("DevOps工程师").interviewDate(today.plusDays(3)).interviewTime(LocalTime.of(14, 30)).interviewer("孙经理").status("待面试").build());
        interviews.add(RecruitInterview.builder().candidateName("方晓敏").positionName("人力资源专员").interviewDate(today.minusDays(5)).interviewTime(LocalTime.of(10, 0)).interviewer("陆建").status("已完成").feedback("HR专业知识全面，有薪酬绩效实操经验，亲和力好，建议进入下一轮").build());

        recruitInterviewRepository.saveAll(interviews);
    }

    private void seedOperationLogs() {
        if (operationLogRepository.count() > 0) return;
        LocalDate today = LocalDate.now();
        int y = today.getYear();
        int m = today.getMonthValue();
        List<OperationLog> logs = new ArrayList<>();

        // Day 10 (today)
        logs.add(OperationLog.builder().employeeId(1L).category("data").module("员工管理").action("修改").detail("修改李四的部门信息").targetType("Employee").targetId(4L).ip("192.168.1.100").createdAt(LocalDateTime.of(y, m, 10, 10, 30, 15)).build());
        logs.add(OperationLog.builder().employeeId(2L).category("data").module("考勤管理").action("新增").detail("批量导入5月份考勤数据").targetType("Attendance").targetId(null).ip("192.168.1.101").createdAt(LocalDateTime.of(y, m, 10, 9, 45, 22)).build());
        logs.add(OperationLog.builder().employeeId(9L).category("data").module("假期管理").action("删除").detail("删除已撤回的假期申请").targetType("Leave").targetId(6L).ip("192.168.1.102").createdAt(LocalDateTime.of(y, m, 10, 9, 12, 8)).build());
        logs.add(OperationLog.builder().employeeId(3L).category("data").module("合同管理").action("新增").detail("为赵六创建新劳动合同").targetType("Contract").targetId(8L).ip("192.168.1.100").createdAt(LocalDateTime.of(y, m, 10, 8, 20, 0)).build());
        logs.add(OperationLog.builder().employeeId(12L).category("auth").module("权限管理").action("修改").detail("调整王敏的菜单访问权限").targetType("Permission").targetId(12L).ip("192.168.1.108").createdAt(LocalDateTime.of(y, m, 10, 8, 5, 30)).build());

        // Day 9
        logs.add(OperationLog.builder().employeeId(5L).category("data").module("员工管理").action("新增").detail("新员工陈丽丽入职信息录入").targetType("Employee").targetId(51L).ip("192.168.1.100").createdAt(LocalDateTime.of(y, m, 9, 17, 30, 0)).build());
        logs.add(OperationLog.builder().employeeId(8L).category("data").module("薪酬管理").action("导出").detail("导出4月份薪酬汇总报表").targetType("Report").targetId(null).ip("192.168.1.103").createdAt(LocalDateTime.of(y, m, 9, 16, 45, 10)).build());
        logs.add(OperationLog.builder().employeeId(7L).category("data").module("招聘管理").action("修改").detail("更新Java开发工程师职位要求").targetType("RecruitJob").targetId(3L).ip("192.168.1.105").createdAt(LocalDateTime.of(y, m, 9, 15, 0, 0)).build());
        logs.add(OperationLog.builder().employeeId(16L).category("auth").module("系统登录").action("登录").detail("用户登录系统").targetType("User").targetId(null).ip("223.104.3.15").createdAt(LocalDateTime.of(y, m, 9, 8, 55, 0)).build());
        logs.add(OperationLog.builder().employeeId(null).category("system").module("系统任务").action("备份").detail("自动备份数据库到OSS存储").targetType("System").targetId(null).ip("10.0.0.1").createdAt(LocalDateTime.of(y, m, 9, 2, 0, 0)).build());

        // Day 8
        logs.add(OperationLog.builder().employeeId(11L).category("data").module("员工管理").action("修改").detail("更新员工合同信息").targetType("Contract").targetId(3L).ip("192.168.1.100").createdAt(LocalDateTime.of(y, m, 8, 15, 20, 10)).build());
        logs.add(OperationLog.builder().employeeId(4L).category("data").module("培训管理").action("新增").detail("创建Q2新员工入职培训计划").targetType("Training").targetId(null).ip("192.168.1.106").createdAt(LocalDateTime.of(y, m, 8, 14, 0, 0)).build());
        logs.add(OperationLog.builder().employeeId(14L).category("data").module("考勤管理").action("修改").detail("修正陈小红5月7日打卡异常记录").targetType("Attendance").targetId(127L).ip("192.168.1.101").createdAt(LocalDateTime.of(y, m, 8, 11, 30, 0)).build());
        logs.add(OperationLog.builder().employeeId(null).category("system").module("组织架构").action("同步").detail("从企业微信同步组织架构数据").targetType("Department").targetId(null).ip("10.0.0.1").createdAt(LocalDateTime.of(y, m, 8, 8, 0, 0)).build());
        logs.add(OperationLog.builder().employeeId(19L).category("auth").module("系统登录").action("登出").detail("用户异常登出（会话过期）").targetType("User").targetId(null).ip("58.33.12.77").createdAt(LocalDateTime.of(y, m, 8, 12, 0, 5)).build());

        // Day 7
        logs.add(OperationLog.builder().employeeId(6L).category("auth").module("系统登录").action("登录").detail("用户登录系统").targetType("User").targetId(null).ip("223.104.3.15").createdAt(LocalDateTime.of(y, m, 7, 8, 55, 0)).build());
        logs.add(OperationLog.builder().employeeId(10L).category("data").module("假期管理").action("审批").detail("审批通过周强5月15日年假申请").targetType("Leave").targetId(1L).ip("192.168.1.102").createdAt(LocalDateTime.of(y, m, 7, 10, 15, 0)).build());
        logs.add(OperationLog.builder().employeeId(2L).category("data").module("培训管理").action("修改").detail("更新培训课程《项目管理实战》大纲").targetType("Training").targetId(null).ip("192.168.1.106").createdAt(LocalDateTime.of(y, m, 7, 13, 45, 0)).build());
        logs.add(OperationLog.builder().employeeId(20L).category("data").module("招聘管理").action("新增").detail("添加候选人张伟的面试评价").targetType("RecruitInterview").targetId(4L).ip("192.168.1.105").createdAt(LocalDateTime.of(y, m, 7, 16, 0, 0)).build());
        logs.add(OperationLog.builder().employeeId(18L).category("auth").module("权限管理").action("修改").detail("为新任部门主管刘洋配置审批权限").targetType("Permission").targetId(18L).ip("192.168.1.108").createdAt(LocalDateTime.of(y, m, 7, 14, 30, 0)).build());

        // Day 6
        logs.add(OperationLog.builder().employeeId(13L).category("data").module("招聘管理").action("新增").detail("发布招聘需求：高级前端工程师").targetType("RecruitDemand").targetId(1L).ip("192.168.1.105").createdAt(LocalDateTime.of(y, m, 6, 11, 0, 0)).build());
        logs.add(OperationLog.builder().employeeId(17L).category("data").module("员工管理").action("修改").detail("批量更新技术部员工职位等级").targetType("Employee").targetId(null).ip("192.168.1.100").createdAt(LocalDateTime.of(y, m, 6, 10, 0, 0)).build());
        logs.add(OperationLog.builder().employeeId(3L).category("data").module("合同管理").action("删除").detail("删除已过期实习协议").targetType("Contract").targetId(2L).ip("192.168.1.100").createdAt(LocalDateTime.of(y, m, 6, 9, 30, 0)).build());
        logs.add(OperationLog.builder().employeeId(null).category("system").module("系统任务").action("同步").detail("自动同步考勤数据").targetType("Attendance").targetId(null).ip("10.0.0.1").createdAt(LocalDateTime.of(y, m, 6, 3, 0, 0)).build());
        logs.add(OperationLog.builder().employeeId(21L).category("data").module("薪酬管理").action("修改").detail("调整实习生补贴标准").targetType("Salary").targetId(null).ip("192.168.1.103").createdAt(LocalDateTime.of(y, m, 6, 16, 0, 0)).build());

        // Day 5
        logs.add(OperationLog.builder().employeeId(15L).category("auth").module("系统登录").action("登录").detail("用户登录系统").targetType("User").targetId(null).ip("117.128.4.80").createdAt(LocalDateTime.of(y, m, 5, 9, 5, 30)).build());
        logs.add(OperationLog.builder().employeeId(5L).category("data").module("组织架构").action("修改").detail("调整研发部组织架构，新增AI研发组").targetType("Department").targetId(4L).ip("192.168.1.107").createdAt(LocalDateTime.of(y, m, 5, 15, 0, 0)).build());
        logs.add(OperationLog.builder().employeeId(1L).category("data").module("员工管理").action("导出").detail("导出全部在职员工花名册").targetType("Employee").targetId(null).ip("192.168.1.100").createdAt(LocalDateTime.of(y, m, 5, 14, 0, 0)).build());
        logs.add(OperationLog.builder().employeeId(22L).category("data").module("考勤管理").action("审批").detail("审批通过孙建国5月加班申请").targetType("Attendance").targetId(55L).ip("192.168.1.101").createdAt(LocalDateTime.of(y, m, 5, 11, 0, 0)).build());
        logs.add(OperationLog.builder().employeeId(8L).category("data").module("培训管理").action("新增").detail("发布线上课程《Python数据分析》").targetType("Training").targetId(null).ip("192.168.1.106").createdAt(LocalDateTime.of(y, m, 5, 10, 0, 0)).build());

        operationLogRepository.saveAll(logs);
    }

    private void seedIntegrationTasks() {
        if (integrationTaskRepository.count() > 0) return;
        LocalDate today = LocalDate.now();
        List<IntegrationTask> tasks = new ArrayList<>();
        tasks.add(IntegrationTask.builder().employeeId(1L).taskName("了解公司文化与规章制度").description("学习并了解公司的文化价值观和基本规章制度").status("已完成").category("文化融入").dueDate(today.minusDays(20)).build());
        tasks.add(IntegrationTask.builder().employeeId(1L).taskName("完成个人信息登记").description("完善个人档案信息，包括教育经历、工作经历等").status("已完成").category("信息完善").dueDate(today.minusDays(18)).build());
        tasks.add(IntegrationTask.builder().employeeId(1L).taskName("参加新员工入职培训").description("参与公司组织的新员工培训课程").status("进行中").category("培训发展").dueDate(today.minusDays(15)).build());
        tasks.add(IntegrationTask.builder().employeeId(1L).taskName("与导师进行首次面谈").description("与指定导师沟通，了解岗位职责和成长路径").status("待完成").category("导师辅导").dueDate(today).build());
        tasks.add(IntegrationTask.builder().employeeId(1L).taskName("制定个人发展计划").description("结合岗位要求，制定个人短期和长期发展计划").status("待完成").category("职业规划").dueDate(today.plusDays(5)).build());
        tasks.add(IntegrationTask.builder().employeeId(1L).taskName("完成30天转正评估").description("入职30天后进行转正初步评估").status("待完成").category("考核评估").dueDate(today.plusDays(21)).build());
        integrationTaskRepository.saveAll(tasks);
    }

    private void seedAnnouncements() {
        if (announcementRepository.count() > 0) return;

        LocalDateTime now = LocalDateTime.now();
        List<Announcement> announcements = new ArrayList<>();

        announcements.add(Announcement.builder()
                .title("关于2026年端午节放假安排的通知")
                .content("根据国家法定节假日安排，经公司研究决定，2026年端午节放假时间为6月19日（周五）至6月21日（周日），共3天。请各部门提前做好工作安排，祝大家节日愉快！")
                .category("公司公告")
                .publisher("行政部")
                .publishDate(now)
                .createdAt(now)
                .build());

        announcements.add(Announcement.builder()
                .title("关于启用新版考勤系统的通知")
                .content("公司将于2026年5月15日正式启用新版考勤系统。新系统支持移动端打卡、实时数据同步、异常自动提醒等功能。请全体员工于5月14日前完成系统注册和人脸信息录入，如有问题请联系HR部门。")
                .category("系统通知")
                .publisher("人力资源部")
                .publishDate(now)
                .createdAt(now)
                .build());

        announcements.add(Announcement.builder()
                .title("2026年Q2绩效考核启动通知")
                .content("请各部门负责人于5月20日前提交Q2绩效考核目标。考核周期为2026年4月1日至6月30日，请确保目标设定符合SMART原则，并完成与团队成员的沟通确认。")
                .category("部门公告")
                .publisher("人力资源部")
                .publishDate(now)
                .createdAt(now)
                .build());

        announcements.add(Announcement.builder()
                .title("关于办公区装修施工的通知")
                .content("为改善办公环境，公司决定对3层进行装修升级改造。施工时间为2026年5月20日至6月5日，期间3层办公区暂时封闭，请相关同事提前做好工作安排，临时工位已协调至2层会议室区域。施工期间请注意安全。")
                .category("公司公告")
                .publisher("行政部")
                .publishDate(now)
                .createdAt(now)
                .build());

        announcements.add(Announcement.builder()
                .title("新人入职培训计划（2026年5月）")
                .content("欢迎新同事加入！本月入职培训安排如下：5月12日 公司文化与规章制度（9:00-12:00）、5月13日 岗位技能培训（9:00-17:00）、5月14日 团队融入活动（14:00-17:00）。请新入职同事准时参加，如有特殊情况请提前联系HR。")
                .category("部门公告")
                .publisher("人力资源部")
                .publishDate(now)
                .createdAt(now)
                .build());

        // Additional announcements
        announcements.add(Announcement.builder()
                .title("关于2026年Q1表彰大会的通知")
                .content("经各部门推荐评审，2026年Q1表彰大会将于5月15日14:00在5楼大会议室举行。届时将表彰优秀员工、技术创新团队和优秀导师，请各部门负责人及获奖同事提前做好准备。")
                .category("公司公告")
                .publisher("行政部")
                .publishDate(now.minusDays(3))
                .createdAt(now.minusDays(3))
                .build());

        announcements.add(Announcement.builder()
                .title("关于公司健身房升级开放的通知")
                .content("为了提升员工福利体验，公司健身房已完成全面升级，新增力量训练区和瑜伽室，并配备专业教练。健身房即日起正式开放，开放时间为工作日7:00-9:00、12:00-14:00、17:30-21:00。欢迎各位同事前来体验！")
                .category("公司公告")
                .publisher("行政部")
                .publishDate(now.minusDays(5))
                .createdAt(now.minusDays(5))
                .build());

        announcements.add(Announcement.builder()
                .title("关于开展2026年度体检的通知")
                .content("关心员工健康，公司定于2026年5月25日至6月15日组织年度健康体检。体检地点为合作医院体检中心，请各部门于5月18日前将参检名单报送HR部门。体检项目包含基础检查、血常规、心电图、B超、放射科等。")
                .category("公司公告")
                .publisher("人力资源部")
                .publishDate(now.minusDays(7))
                .createdAt(now.minusDays(7))
                .build());

        announcements.add(Announcement.builder()
                .title("API网关升级维护通知")
                .content("技术部计划于2026年5月13日（周三）凌晨2:00-4:00进行API网关版本升级，届时部分服务可能出现短暂不可用。请相关业务部门提前做好预案及通知工作。如有紧急需求请联系技术值班人员。")
                .category("系统通知")
                .publisher("技术部")
                .publishDate(now.minusDays(1))
                .createdAt(now.minusDays(1))
                .build());

        announcements.add(Announcement.builder()
                .title("关于加强信息安全管理的重要通知")
                .content("近期行业内发生了多起数据泄露事件，为保障公司及客户信息安全，请全体员工严格遵守信息安全管理制度：1）不得将公司数据存储到个人设备 2）离开工位时必须锁屏 3）禁止在社交媒体分享公司内部信息 4）发现可疑情况立即上报。信息安全部将不定期抽查。")
                .category("系统通知")
                .publisher("信息安全部")
                .publishDate(now.minusDays(10))
                .createdAt(now.minusDays(10))
                .build());

        announcements.add(Announcement.builder()
                .title("关于开展代码评审技能提升培训的通知")
                .content("为提升团队代码质量和技术水平，技术部将于5月18日-5月22日开展为期一周的代码评审专项培训。培训内容包括：代码评审最佳实践、自动化代码审查工具使用、常见代码缺陷识别等。欢迎全体技术同事踊跃报名，报名截止5月16日。")
                .category("部门公告")
                .publisher("技术部")
                .publishDate(now.minusDays(2))
                .createdAt(now.minusDays(2))
                .build());

        // Additional 9 announcements for richer variety
        announcements.add(Announcement.builder()
                .title("关于2026年度企业年金缴纳基数调整的通知")
                .content("根据国家社保政策和公司福利制度，2026年度企业年金缴纳基数将于7月1日起进行调整。调整后，企业年金个人缴纳比例维持4%不变，单位缴纳比例由8%提升至10%。具体调整方案已通过内部邮件下发，如有疑问请联系薪酬福利组。")
                .category("公司公告")
                .publisher("人力资源部")
                .publishDate(now.minusDays(12))
                .createdAt(now.minusDays(12))
                .build());

        announcements.add(Announcement.builder()
                .title("关于公司班车路线调整的通知")
                .content("为进一步优化员工通勤体验，行政部根据问卷调查结果对班车路线进行了优化调整。新增了地铁2号线望京西站接驳线和回龙观专线，同时对原有通州线和亦庄线发车时间做出了微调。新路线将于2026年5月15日起试运行，请各位同事查看最新线路图。")
                .category("公司公告")
                .publisher("行政部")
                .publishDate(now.minusDays(8))
                .createdAt(now.minusDays(8))
                .build());

        announcements.add(Announcement.builder()
                .title("关于组织2026年Q2团建活动的通知")
                .content("为增强团队凝聚力，各部门将于2026年5月20日至6月15日期间分批组织Q2团建活动。每部门预算150元/人，活动形式不限。请各部门于5月18日前提交团建方案至HR部门审核，报销需提供活动签到表和照片。")
                .category("部门公告")
                .publisher("人力资源部")
                .publishDate(now.minusDays(6))
                .createdAt(now.minusDays(6))
                .build());

        announcements.add(Announcement.builder()
                .title("关于公司内部文档平台上线试运行的通知")
                .content("为方便各部门沉淀和共享知识，技术部自研的内部文档平台（wiki.italent.cn）已搭建完成，即日起进入试运行阶段。平台支持Markdown编辑、全文检索、权限管理等功能。请各部门指定文档管理员，于5月25日前完成部门核心文档的迁移工作。")
                .category("系统通知")
                .publisher("技术部")
                .publishDate(now.minusDays(4))
                .createdAt(now.minusDays(4))
                .build());

        announcements.add(Announcement.builder()
                .title("关于2026年度优秀导师评选活动的通知")
                .content("为弘扬公司传帮带文化，表彰在人才培养方面做出突出贡献的同事，公司决定开展2026年度优秀导师评选活动。评选标准包括：带教人数、新人留存率、新人绩效表现等。提名通道将于5月15日开启，截止5月31日。获奖导师将获得丰厚奖励。")
                .category("公司公告")
                .publisher("人力资源部")
                .publishDate(now.minusDays(9))
                .createdAt(now.minusDays(9))
                .build());

        announcements.add(Announcement.builder()
                .title("关于公司停车位管理新规的通知")
                .content("随着公司员工人数的增长，现有停车位资源日趋紧张。为公平合理分配停车资源，即日起实施新的停车位管理办法：1）实行摇号分配制度，每季度摇号一次 2）优先保障孕妇、残疾人员工 3）提倡绿色出行，乘坐班车或公共交通的员工可获得每月200元交通补贴。")
                .category("公司公告")
                .publisher("行政部")
                .publishDate(now.minusDays(11))
                .createdAt(now.minusDays(11))
                .build());

        announcements.add(Announcement.builder()
                .title("关于启用新版费用报销系统的通知")
                .content("为提高费用报销效率，公司将于2026年5月18日正式切换至新版费用报销系统（expense.italent.cn）。新系统支持OCR发票识别、移动端审批、银企直连自动打款等功能。旧系统数据已全部迁移，5月15日至17日为系统切换期，期间暂停提交新的报销申请。")
                .category("系统通知")
                .publisher("财务部")
                .publishDate(now.minusDays(4))
                .createdAt(now.minusDays(4))
                .build());

        announcements.add(Announcement.builder()
                .title("关于开展安全生产月活动的通知")
                .content("根据国家应急管理部要求，公司定于2026年6月开展'安全生产月'主题活动。活动包括：消防安全演练（6月5日）、急救知识培训（6月12日）、安全隐患排查（6月全月）、安全生产知识竞赛（6月20日）。请各部门高度重视，确保全员参与。")
                .category("公司公告")
                .publisher("行政部")
                .publishDate(now.minusDays(14))
                .createdAt(now.minusDays(14))
                .build());

        announcements.add(Announcement.builder()
                .title("关于2026年H1技术分享大会的通知")
                .content("公司2026年上半年技术分享大会定于5月28日（周四）13:30-18:00在5楼多功能厅举行。本次大会主题为'AI驱动的效率革命'，设置了AI应用实践、架构演进、DevOps提效、数据治理四个分论坛。欢迎全体同事踊跃报名分享，分享嘉宾将获得精美礼品。")
                .category("部门公告")
                .publisher("技术部")
                .publishDate(now.minusDays(3))
                .createdAt(now.minusDays(3))
                .build());

        // 人事公告 category
        announcements.add(Announcement.builder()
                .title("关于2026年5月新员工入职培训安排的通知")
                .content("欢迎本月新加入的同事！人力资源部将于5月15日至16日在培训室举办新员工入职培训。培训内容包括企业文化、规章制度、系统操作、团队破冰等环节。请各部门入职引导人提前做好工作交接安排，确保新员工全程参与。")
                .category("人事公告")
                .publisher("人力资源部")
                .publishDate(now.minusDays(1))
                .createdAt(now.minusDays(1))
                .build());

        announcements.add(Announcement.builder()
                .title("关于2026年度岗位竞聘工作启动的通知")
                .content("为优化人才配置，激发组织活力，公司定于2026年5月中旬启动本年度岗位竞聘工作。本次竞聘面向全员开放，涵盖技术、产品、管理等多个序列的初中高级岗位。有意向的同事请于5月20日前提交竞聘申请至HR部门，竞聘答辩将于5月25日至30日进行。")
                .category("人事公告")
                .publisher("人力资源部")
                .publishDate(now.minusDays(3))
                .createdAt(now.minusDays(3))
                .build());

        announcements.add(Announcement.builder()
                .title("关于2026年Q2晋升评审结果公示的通知")
                .content("经部门推荐、评审委员会评议，2026年Q2晋升评审结果已确定。本次共有23位同事获得晋升，其中高级工程师12人、技术经理5人、产品总监3人、运营经理3人。公示期为2026年5月12日至5月18日，如有异议请在此期间实名反馈至HR部门。")
                .category("人事公告")
                .publisher("人力资源部")
                .publishDate(now.minusDays(5))
                .createdAt(now.minusDays(5))
                .build());

        // 活动公告 category
        announcements.add(Announcement.builder()
                .title("关于举办2026年春季运动会的通知")
                .content("为丰富员工业余生活，增强体质，公司定于2026年5月24日（周六）在奥体中心举办春季运动会。比赛项目包括：篮球3V3、羽毛球双打、乒乓球单打、4x100米接力、拔河比赛、趣味障碍赛等。各项目前三名将获得丰厚奖品和积分奖励。请各部门于5月18日前将参赛名单报送至行政部。")
                .category("活动公告")
                .publisher("行政部")
                .publishDate(now.minusDays(2))
                .createdAt(now.minusDays(2))
                .build());

        announcements.add(Announcement.builder()
                .title("关于组织端午节包粽子活动的通知")
                .content("端午节即将来临，为弘扬传统文化，公司将于5月30日（周五）15:00-17:00在员工食堂举办'粽叶飘香'包粽子活动。现场将有师傅指导教学，参与者可带走自己包的粽子。活动限额60人，先到先得，请于5月25日前通过企业App报名。")
                .category("活动公告")
                .publisher("行政部")
                .publishDate(now.minusDays(4))
                .createdAt(now.minusDays(4))
                .build());

        announcements.add(Announcement.builder()
                .title("关于开展'随手拍·最美工位'摄影比赛的通知")
                .content("为展现员工风采，营造温馨办公环境，公司举办'随手拍·最美工位'摄影比赛。参赛者拍摄自己的工位照片并附一段创意说明，上传至企业App活动专区。投票时间为5月12日至5月22日，获奖作品将获得精美礼品并在公司文化墙展示。")
                .category("活动公告")
                .publisher("行政部")
                .publishDate(now.minusDays(6))
                .createdAt(now.minusDays(6))
                .build());

        // 系统公告 category
        announcements.add(Announcement.builder()
                .title("关于企业App V4.2版本发布的公告")
                .content("企业App V4.2版本已于2026年5月10日正式发布。本次更新新增了智能审批提醒、语音打卡、自助打印机对接等功能，优化了消息推送体验，修复了若干已知问题。请各位同事及时更新至最新版本，如有使用问题请反馈至IT支持邮箱。")
                .category("系统公告")
                .publisher("技术部")
                .publishDate(now.minusDays(2))
                .createdAt(now.minusDays(2))
                .build());

        announcements.add(Announcement.builder()
                .title("关于数据中心例行维护的公告")
                .content("为确保IT基础设施稳定运行，技术部计划于2026年5月18日（周日）凌晨0:00-6:00对数据中心进行例行维护。维护期间所有业务系统将暂停服务，请各部门提前做好工作安排。维护完成后各系统将恢复正常，如有异常请及时联系IT值班人员。")
                .category("系统公告")
                .publisher("技术部")
                .publishDate(now.minusDays(4))
                .createdAt(now.minusDays(4))
                .build());

        announcementRepository.saveAll(announcements);
    }

    private void seedCultureData() {
        LocalDateTime now = LocalDateTime.now();

        // Medals
        if (enterpriseMedalRepository.count() == 0) {
            List<EnterpriseMedal> medals = new ArrayList<>();
            medals.add(EnterpriseMedal.builder().name("最佳新人").level("金").employeeCount(5).icon("最佳新人").description("授予表现突出的新员工").createdAt(now).build());
            medals.add(EnterpriseMedal.builder().name("优秀员工").level("金").employeeCount(12).icon("优秀员工").description("授予年度表现优秀的员工").createdAt(now).build());
            medals.add(EnterpriseMedal.builder().name("技术创新").level("银").employeeCount(3).icon("技术创新").description("授予有技术突破的团队").createdAt(now).build());
            medals.add(EnterpriseMedal.builder().name("团队合作").level("银").employeeCount(8).icon("团队合作").description("授予跨部门合作标杆").createdAt(now).build());
            medals.add(EnterpriseMedal.builder().name("服务之星").level("铜").employeeCount(20).icon("服务之星").description("授予客户服务优秀的员工").createdAt(now).build());
            medals.add(EnterpriseMedal.builder().name("管理先锋").level("金").employeeCount(3).icon("管理先锋").description("授予卓越管理贡献者").createdAt(now).build());
            medals.add(EnterpriseMedal.builder().name("销售冠军").level("银").employeeCount(4).icon("销售冠军").description("授予季度销售冠军").createdAt(now).build());
            medals.add(EnterpriseMedal.builder().name("安全卫士").level("铜").employeeCount(7).icon("安全卫士").description("授予安全合规突出贡献者").createdAt(now).build());
            medals.add(EnterpriseMedal.builder().name("最佳导师").level("银").employeeCount(6).icon("最佳导师").description("授予优秀新人导师").createdAt(now).build());
            medals.add(EnterpriseMedal.builder().name("创新先锋").level("金").employeeCount(2).icon("创新先锋").description("授予年度创新突破团队").createdAt(now).build());
            enterpriseMedalRepository.saveAll(medals);
        }

        // Blessings
        if (blessingRecordRepository.count() == 0) {
            List<BlessingRecord> blessings = new ArrayList<>();
            Object[][] blessingData = {
                {1L, "张三", "生日快乐", "birthday", "祝工作顺利，生活美满！"},
                {2L, "李四", "入职周年", "anniversary", "感谢你3年的贡献与付出！"},
                {3L, "王五", "晋升", "promotion", "恭喜晋升为高级工程师！"},
                {4L, "赵六", "入职周年", "anniversary", "感谢你5年的辛勤工作！"},
                {5L, "陈七", "生日快乐", "birthday", "愿你新的一岁更加精彩！"},
                {6L, "周八", "晋升", "promotion", "恭喜晋升为技术总监！"},
                {7L, "吴九", "入职周年", "anniversary", "感谢你8年的坚守与付出！"},
                {8L, "郑十", "生日快乐", "birthday", "祝事业有成，幸福安康！"},
                {9L, "刘明", "入职周年", "anniversary", "感谢你2年的努力与成长！"},
                {10L, "黄丽", "晋升", "promotion", "恭喜晋升为部门经理！"},
                {11L, "杨强", "生日快乐", "birthday", "祝在新的一年里再创佳绩！"},
                {12L, "孙静", "入职周年", "anniversary", "感谢你1年的陪伴与贡献！"},
            };
            for (Object[] b : blessingData) {
                blessings.add(BlessingRecord.builder()
                    .employeeId((Long) b[0]).employeeName((String) b[1]).event((String) b[2])
                    .type((String) b[3]).message((String) b[4])
                    .eventDate(now.minusDays((long)(Math.random() * 30))).createdAt(now).build());
            }
            blessingRecordRepository.saveAll(blessings);
        }

        // Tags
        if (enterpriseTagRepository.count() == 0) {
            List<EnterpriseTag> tags = new ArrayList<>();
            Object[][] tagData = {
                {"技术专家", "#3370ff", 15, "具备深厚技术功底的核心人才"},
                {"金牌导师", "#ff7d00", 8, "积极参与新人培养的优秀导师"},
                {"创新先锋", "#00b42a", 5, "勇于创新突破的业务先锋"},
                {"服务之星", "#722ed1", 12, "客户服务满意度最高的员工"},
                {"安全卫士", "#f53f3f", 3, "安全合规领域的守护者"},
                {"代码诗人", "#14c9c9", 7, "代码质量与美学的追求者"},
                {"敏捷教练", "#f7ba1e", 4, "推动敏捷实践的先行者"},
                {"质量守护者", "#0fc6c2", 6, "产品质量的坚定维护者"},
                {"开源贡献者", "#e865b7", 9, "积极参与开源社区的技术达人"},
                {"架构大师", "#7b61ff", 2, "系统架构设计的中流砥柱"},
            };
            for (Object[] t : tagData) {
                tags.add(EnterpriseTag.builder()
                    .name((String) t[0]).color((String) t[1]).userCount((int) t[2])
                    .description((String) t[3]).createdAt(now).build());
            }
            enterpriseTagRepository.saveAll(tags);
        }

        // Rewards
        if (rewardRecordRepository.count() == 0) {
            List<RewardRecord> rewards = new ArrayList<>();
            Object[][] rewardData = {
                {1L, "张三", 2L, "李四", 50, "协助解决技术难题"},
                {3L, "王五", 4L, "赵六", 30, "优秀的客户服务"},
                {2L, "李四", 1L, "张三", 100, "项目攻坚贡献突出"},
                {1L, "admin", 3L, "王五", 88, "年度技术创新奖"},
                {5L, "陈七", 6L, "周八", 20, "热心帮助新人融入团队"},
                {7L, "吴九", 8L, "郑十", 66, "攻克关键技术难点"},
                {1L, "admin", 9L, "刘明", 100, "季度优秀分享奖"},
                {10L, "黄丽", 11L, "杨强", 30, "协助完善文档体系"},
                {12L, "孙静", 13L, "马超", 50, "积极组织团队活动"},
                {1L, "admin", 14L, "林峰", 88, "月度代码质量之星"},
                {15L, "何伟", 5L, "陈七", 20, "分享实用开发工具"},
                {4L, "赵六", 10L, "黄丽", 40, "协助处理紧急故障"},
                {1L, "admin", 15L, "何伟", 66, "新人成长进步奖"},
                {3L, "王五", 12L, "孙静", 30, "优化测试流程效率"},
                {2L, "李四", 11L, "杨强", 50, "跨团队协作贡献"},
            };
            for (Object[] r : rewardData) {
                rewards.add(RewardRecord.builder()
                    .fromEmployeeId((Long) r[0]).fromEmployeeName((String) r[1])
                    .toEmployeeId((Long) r[2]).toEmployeeName((String) r[3])
                    .amount((int) r[4]).reason((String) r[5])
                    .rewardTime(now.minusDays((long)(Math.random() * 30))).createdAt(now).build());
            }
            rewardRecordRepository.saveAll(rewards);
        }

        log.info("Culture seed data loaded: {} medals, {} blessings, {} tags, {} rewards",
            enterpriseMedalRepository.count(), blessingRecordRepository.count(),
            enterpriseTagRepository.count(), rewardRecordRepository.count());
    }

    private void seedOrgFields() {
        if (orgFieldConfigRepository.count() > 0) return;
        List<OrgFieldConfig> fields = new ArrayList<>();
        fields.add(OrgFieldConfig.builder().fieldName("花名").fieldType("文本").fieldGroup("基本信息").required(true).enabled(true).sortOrder(1).build());
        fields.add(OrgFieldConfig.builder().fieldName("真实姓名").fieldType("文本").fieldGroup("基本信息").required(true).enabled(true).sortOrder(2).build());
        fields.add(OrgFieldConfig.builder().fieldName("手机号").fieldType("电话").fieldGroup("联系方式").required(true).enabled(true).sortOrder(3).build());
        fields.add(OrgFieldConfig.builder().fieldName("邮箱").fieldType("邮箱").fieldGroup("联系方式").required(false).enabled(true).sortOrder(4).build());
        fields.add(OrgFieldConfig.builder().fieldName("部门").fieldType("下拉选择").fieldGroup("组织信息").required(true).enabled(true).sortOrder(5).build());
        fields.add(OrgFieldConfig.builder().fieldName("职位").fieldType("文本").fieldGroup("组织信息").required(true).enabled(true).sortOrder(6).build());
        fields.add(OrgFieldConfig.builder().fieldName("入职日期").fieldType("日期").fieldGroup("入职信息").required(true).enabled(true).sortOrder(7).build());
        fields.add(OrgFieldConfig.builder().fieldName("员工状态").fieldType("下拉选择").fieldGroup("状态信息").required(true).enabled(true).sortOrder(8).build());
        fields.add(OrgFieldConfig.builder().fieldName("人员类别").fieldType("下拉选择").fieldGroup("分类信息").required(true).enabled(true).sortOrder(9).build());
        orgFieldConfigRepository.saveAll(fields);
    }

    private void seedPermissionConfigs() {
        if (permissionConfigRepository.count() > 0) return;
        // Default permissions: admin role has write access to all fields,
        // hr_manager role has read access, employee role can only see basic info
        String[] roles = {"admin", "hr_manager", "employee"};
        String[][] fieldPerms = {
            {"花名", "基本信息"}, {"真实姓名", "基本信息"}, {"手机号", "联系方式"},
            {"邮箱", "联系方式"}, {"部门", "组织信息"}, {"职位", "组织信息"},
            {"入职日期", "入职信息"}, {"员工状态", "状态信息"}, {"人员类别", "分类信息"},
        };
        for (String role : roles) {
            for (String[] fp : fieldPerms) {
                String fieldName = fp[0];
                boolean visible;
                boolean editable;
                if ("admin".equals(role)) {
                    visible = true;
                    editable = true;
                } else if ("hr_manager".equals(role)) {
                    visible = true;
                    editable = !"真实姓名".equals(fieldName) && !"手机号".equals(fieldName);
                } else {
                    // employee: can only see basic info, cannot edit
                    visible = true;
                    editable = false;
                }
                PermissionConfig pc = PermissionConfig.builder()
                    .configKey(role + ":" + fieldName)
                    .fieldName(fieldName)
                    .visible(visible)
                    .editable(editable)
                    .roleName(role)
                    .build();
                permissionConfigRepository.save(pc);
            }
        }
    }

    private void seedReportSubscriptions() {
        if (reportSubscriptionRepository.count() > 0) return;
        String[][] data = {
            {"员工花名册", "每月", "admin, zhangsan", "Excel", "启用", "2026-06-01"},
            {"考勤统计报表", "每周", "lisi, wangwu", "PDF", "启用", "2026-05-18"},
            {"薪酬汇总报表", "每月", "admin", "Excel", "暂停", "-"},
            {"招聘漏斗报表", "每季度", "zhaoliu", "PDF", "启用", "2026-07-01"},
            {"入职离职报表", "每月", "admin, hrteam", "Excel", "启用", "2026-06-01"},
            {"加班统计报表", "每月", "dept_managers", "PDF", "启用", "2026-06-01"},
            {"出勤率报表", "每周", "admin, lisi", "Excel", "暂停", "-"},
            {"个税申报报表", "每月", "finance", "Excel", "启用", "2026-06-05"},
            {"社保公积金报表", "每月", "hrteam, finance", "Excel", "启用", "2026-06-05"},
            {"培训完成率报表", "每季度", "training_dept", "PDF", "启用", "2026-07-01"},
        };
        for (String[] row : data) {
            ReportSubscription s = new ReportSubscription();
            s.setReportName(row[0]); s.setFrequency(row[1]); s.setRecipients(row[2]);
            s.setFormat(row[3]); s.setStatus(row[4]); s.setNextRun(row[5]);
            s.setCreatedAt(LocalDateTime.now());
            reportSubscriptionRepository.save(s);
        }
    }

    private void seedSystemRoles() {
        if (systemRoleRepository.count() > 0) return;
        String[][] data = {
            {"超级管理员", "3", "系统最高权限，拥有全部功能访问权限", "用户管理,权限管理,组织架构,企业安全,日志审计,许可管理,系统设置,数据导入,流程管理"},
            {"HR管理员", "5", "人力资源全模块管理权限", "员工档案,薪酬管理,招聘管理,考勤管理,培训管理,合同管理,组织管理,数据分析"},
            {"部门主管", "12", "本部门员工管理和审批权限", "部门员工,部门审批,部门报表,排班管理,绩效考核"},
            {"普通员工", "131", "基本功能访问权限", "个人中心,自助申请,我的审批,我的日程,我的假勤,我的档案"},
            {"招聘专员", "4", "招聘流程管理权限", "招聘需求,简历筛选,面试安排,录用管理,人才库"},
            {"薪酬专员", "3", "薪酬核算与管理权限", "薪资档案,薪酬核算,社保管理,个税申报,薪酬报表"},
            {"培训管理员", "2", "培训资源与计划管理权限", "培训计划,课程管理,讲师管理,考试管理,培训报表"},
            {"考勤管理员", "2", "考勤数据管理与统计权限", "考勤查询,排班管理,假期管理,加班审批,考勤报表"},
        };
        for (String[] row : data) {
            SystemRole r = new SystemRole();
            r.setName(row[0]); r.setUserCount(Integer.parseInt(row[1]));
            r.setDescription(row[2]); r.setPermissions(row[3]);
            systemRoleRepository.save(r);
        }
    }

    private void seedNotificationSettings() {
        if (notificationSettingRepository.count() > 0) return;
        String[][] data = {
            {"审批通知", "待审批事项到达时通知", "true", "false", "true"},
            {"公告通知", "公司公告发布时通知", "true", "true", "true"},
            {"打卡提醒", "上下班打卡前提醒", "false", "false", "true"},
            {"薪酬通知", "工资单生成时通知", "true", "false", "true"},
            {"动态提醒", "有人@我或回复我的动态时通知", "false", "false", "true"},
            {"系统通知", "系统升级或维护通知", "true", "true", "true"},
        };
        for (String[] row : data) {
            NotificationSetting s = new NotificationSetting();
            s.setLabel(row[0]); s.setDescription(row[1]);
            s.setEmailEnabled(Boolean.parseBoolean(row[2]));
            s.setSmsEnabled(Boolean.parseBoolean(row[3]));
            s.setAppEnabled(Boolean.parseBoolean(row[4]));
            notificationSettingRepository.save(s);
        }
    }

    private void seedIntegrationApps() {
        if (integrationAppRepository.count() > 0) return;
        String[][] data = {
            {"企业微信", "办公协同平台集成", "💬", "已连接"},
            {"钉钉", "钉钉开放平台对接", "📌", "已连接"},
            {"飞书", "飞书应用集成", "🐦", "未连接"},
            {"微信服务号", "企业微信服务号对接", "📱", "已连接"},
            {"SSO单点登录", "统一身份认证集成", "🔑", "已连接"},
            {"AD域", "微软AD域控集成", "🖥", "未连接"},
            {"HR系统", "第三方HR系统数据同步", "📊", "已连接"},
            {"财务系统", "财务数据接口对接", "💰", "未连接"},
        };
        for (String[] row : data) {
            integrationAppRepository.save(new IntegrationApp(row[0], row[1], row[2], row[3]));
        }
    }

    private void seedAppFieldMappings() {
        if (appFieldMappingRepository.count() > 0) return;
        String[][] data = {
            {"员工编号", "employeeId", "企业微信", "双向同步"},
            {"姓名", "name", "钉钉", "单向推送"},
            {"部门", "department", "企业微信", "双向同步"},
            {"手机号", "mobile", "飞书", "单向拉取"},
            {"邮箱", "email", "钉钉", "双向同步"},
            {"职位", "position", "企业微信", "单向推送"},
            {"入职日期", "hireDate", "HR系统", "双向同步"},
            {"身份证号", "idNumber", "AD域", "单向拉取"},
        };
        for (String[] row : data) {
            appFieldMappingRepository.save(new AppFieldMapping(row[0], row[1], row[2], row[3]));
        }
    }

    private void seedAppSyncLogs() {
        if (appSyncLogRepository.count() > 0) return;
        String[] times = {"2026-05-11T08:00:15", "2026-05-10T18:30:00", "2026-05-10T09:45:02", "2026-05-09T14:12:33",
            "2026-05-08T18:30:00", "2026-05-08T10:23:15", "2026-05-07T15:45:30", "2026-05-06T11:00:00"};
        String[][] actions = {
            {"定时同步完成", "企业微信 - 用户数据同步 156条", "success"},
            {"数据同步完成", "钉钉 - 组织架构同步 12个部门", "success"},
            {"映射表更新", "更新员工编号映射规则", "info"},
            {"数据同步完成", "HR系统 - 员工档案同步 203条", "success"},
            {"应用连接断开", "飞书应用Token过期，需重新授权", "error"},
            {"手动同步完成", "AD域 - 组织架构增量同步", "success"},
            {"映射表更新", "新增职位字段映射规则", "info"},
            {"连接测试失败", "财务系统接口连接超时", "error"},
        };
        for (int i = 0; i < actions.length; i++) {
            AppSyncLog log = new AppSyncLog(actions[i][0], actions[i][1], actions[i][2]);
            log.setCreatedAt(LocalDateTime.parse(times[i]));
            appSyncLogRepository.save(log);
        }
    }

    private void seedApprovalFlows() {
        if (approvalFlowRepository.count() > 0) return;
        String[][] data = {
            {"请假审批流程", "5", "启用中", "2026-05-01"},
            {"报销审批流程", "7", "启用中", "2026-04-28"},
            {"合同审批流程", "6", "草稿", "2026-04-20"},
            {"入职审批流程", "4", "启用中", "2026-04-15"},
            {"离职审批流程", "8", "已停用", "2026-03-10"},
            {"加班审批流程", "4", "启用中", "2026-05-05"},
            {"出差审批流程", "5", "启用中", "2026-05-03"},
            {"调岗审批流程", "7", "草稿", "2026-04-25"},
            {"转正审批流程", "6", "启用中", "2026-04-18"},
            {"招聘审批流程", "5", "启用中", "2026-04-12"},
            {"采购审批流程", "6", "已停用", "2026-03-28"},
            {"用章审批流程", "3", "启用中", "2026-05-08"},
        };
        for (String[] row : data) {
            approvalFlowRepository.save(new ApprovalFlow(row[0], Integer.parseInt(row[1]), row[2], row[3]));
        }
    }

    private void seedFeedPosts() {
        if (feedPostRepository.count() > 0) return;
        List<FeedPost> posts = new ArrayList<>();
        Object[][] data = {
            {"张三", "技术部", "Z", "今天完成了新版本的性能优化，页面加载速度提升了40%！", "10分钟前", 12, 3, "分享"},
            {"李四", "产品部", "L", "新版需求文档已更新到知识库，欢迎大家查阅并提出意见。", "30分钟前", 8, 5, "动态"},
            {"王五", "设计部", "W", "分享了一组最新的UI设计规范文档", "1小时前", 15, 2, "分享"},
            {"admin", "技术部", "A", "完成了本月的代码审查报告，整体质量良好。", "2小时前", 20, 7, "工作计划"},
            {"赵六", "市场部", "Z", "本周五下午2点在大会议室进行Q2市场策略讨论，请大家准时参加。", "3小时前", 6, 12, "动态"},
            {"HR小助手", "人事部", "H", "【招聘】高级前端工程师岗位已发布，欢迎内推优秀候选人！", "4小时前", 25, 8, "招聘"},
            {"陈八", "技术部", "C", "明天开始休年假5天，期间工作已交接给张三。", "5小时前", 10, 3, "假勤"},
            {"财务小助手", "财务部", "F", "5月份工资单已生成，请各位同事登录系统查看。", "昨天 16:30", 30, 15, "薪酬"},
            {"李总监", "技术部", "L", "Q2技术规划已提交审批，请大家关注审批进度。", "昨天 15:20", 18, 6, "审批中心"},
            {"周九", "技术部", "Z", "Ocean数据平台已上线新版数据看板，欢迎体验反馈！", "昨天 11:00", 22, 9, "Ocean"},
            {"孙七", "运营部", "S", "下周团建活动方案投票开始啦，请大家在群里投票选择。", "昨天 10:15", 35, 20, "其他"},
            {"吴十", "人事部", "W", "【招聘】产品经理岗位本周已收到15份简历，初筛进行中。", "前天 09:00", 14, 4, "招聘"},
        };
        for (Object[] row : data) {
            posts.add(FeedPost.builder()
                .author((String) row[0]).dept((String) row[1]).avatar((String) row[2])
                .content((String) row[3]).timeStr((String) row[4]).likes((int) row[5])
                .comments((int) row[6]).type((String) row[7]).build());
        }
        feedPostRepository.saveAll(posts);
    }

    private void seedApprovalItems() {
        if (approvalItemRepository.count() > 0) return;
        List<ApprovalItem> items = new ArrayList<>();
        Object[][] data = {
            // ===== 请假审批 (leave) =====
            {"请假审批", "pending",  "王建国的年假申请（5天）",           "王建国", "管理部",   "2026-05-15", "urgent", 1L},
            {"请假审批", "pending",  "张小红的事假申请（1天）",           "张小红", "前端开发部","2026-05-14", "normal", 3L},
            {"请假审批", "done",     "刘芳的年假申请（3天）",             "刘芳",   "后端开发部","2026-05-10", "normal", 5L},
            {"请假审批", "done",     "孙丽的婚假申请（10天）",            "孙丽",   "设计部",   "2026-05-08", "urgent", 7L},
            {"请假审批", "done",     "吴婷的产假申请（128天）",           "吴婷",   "人力资源部","2026-05-06", "urgent", 9L},
            {"请假审批", "applied",  "朱敏的年假申请（2天）",             "朱敏",   "前端开发部","2026-05-04", "normal", 17L},
            {"请假审批", "rejected", "韩冰的事假申请（1天）",             "韩冰",   "前端开发部","2026-05-02", "normal", 19L},
            {"请假审批", "pending",  "楚天雄的年假申请（7天）",           "楚天雄", "管理部",   "2026-05-12", "urgent", 27L},
            {"请假审批", "done",     "郭志强的年假申请（5天）",           "郭志强", "研发中心", "2026-05-09", "normal", 29L},
            {"请假审批", "pending",  "蔡晓红的病假申请（2天）",           "蔡晓红", "研发中心", "2026-05-13", "normal", 31L},
            {"请假审批", "done",     "方俊杰的事假申请（0.5天）",         "方俊杰", "产品部",   "2026-05-08", "normal", 32L},
            {"请假审批", "rejected", "秦伟的年假申请（10天）",            "秦伟",   "设计部",   "2026-05-05", "urgent", 41L},
            {"请假审批", "pending",  "姚杰的调休申请（1天）",             "姚杰",   "前端开发部","2026-05-11", "normal", 47L},
            {"请假审批", "done",     "叶辉的年假申请（3天）",             "叶辉",   "后端开发部","2026-05-07", "normal", 57L},
            {"请假审批", "pending",  "陆建的陪产假申请（7天）",           "陆建",   "人力资源部","2026-05-10", "urgent", 92L},

            // ===== 报销审批 (expense) =====
            {"报销审批", "pending",  "李明的差旅报销申请（￥3,200）",      "李明",   "研发中心", "2026-05-16", "normal", 2L},
            {"报销审批", "pending",  "赵强的招待费报销（￥1,800）",        "赵强",   "产品部",   "2026-05-15", "normal", 6L},
            {"报销审批", "done",     "陈伟的培训费报销（￥5,000）",        "陈伟",   "后端开发部","2026-05-10", "urgent", 4L},
            {"报销审批", "done",     "蒋雪梅的办公用品报销（￥860）",       "蒋雪梅", "行政管理部","2026-05-09", "normal", 15L},
            {"报销审批", "done",     "郑浩的活动经费报销（￥12,500）",      "郑浩",   "市场部",   "2026-05-08", "urgent", 10L},
            {"报销审批", "applied",  "何勇的差旅报销申请（￥2,400）",      "何勇",   "市场部",   "2026-05-04", "normal", 14L},
            {"报销审批", "rejected", "宋磊的招待费报销（￥8,000）",        "宋磊",   "销售部",   "2026-05-03", "urgent", 16L},
            {"报销审批", "pending",  "杜欣的培训费报销（￥3,500）",        "杜欣",   "后端开发部","2026-05-12", "normal", 25L},
            {"报销审批", "done",     "卢志强的差旅报销（￥6,800）",        "卢志强", "营销中心", "2026-05-11", "urgent", 69L},
            {"报销审批", "pending",  "江建华的招待费报销（￥2,100）",      "江建华", "运营中心", "2026-05-13", "normal", 88L},
            {"报销审批", "done",     "董春梅的财务培训费报销（￥2,800）",  "董春梅", "运营中心", "2026-05-12", "normal", 89L},

            // ===== 出差审批 (business trip) =====
            {"出差审批", "pending",  "马超的出差申请（深圳3天）",         "马超",   "前端开发部","2026-05-18", "urgent", 12L},
            {"出差审批", "pending",  "沈玉兰的出差申请（上海2天）",       "沈玉兰", "管理部",   "2026-05-17", "normal", 28L},
            {"出差审批", "done",     "黄丽华的出差申请（广州5天）",        "黄丽华", "后端开发部","2026-05-08", "urgent", 13L},
            {"出差审批", "done",     "薛勇的出差申请（杭州3天）",         "薛勇",   "市场部",   "2026-05-06", "normal", 71L},
            {"出差审批", "rejected", "彭宇的出差申请（西安3天）",         "彭宇",   "行政管理部","2026-05-05", "normal", 99L},
            {"出差审批", "applied",  "付强的出差申请（成都5天）",         "付强",   "销售部",   "2026-05-03", "urgent", 78L},
            {"出差审批", "pending",  "顾丽华的出差申请（深圳2天）",        "顾丽华", "后端开发部","2026-05-14", "normal", 59L},

            // ===== 加班审批 (overtime) =====
            {"加班审批", "pending",  "方俊杰的加班申请（5/17-5/18）",     "方俊杰", "产品部",   "2026-05-16", "urgent", 32L},
            {"加班审批", "done",     "周涛的加班申请（5/11）",            "周涛",   "前端开发部","2026-05-10", "normal", 8L},
            {"加班审批", "done",     "叶辉的加班申请（5/10-5/11）",       "叶辉",   "后端开发部","2026-05-09", "urgent", 57L},
            {"加班审批", "applied",  "石磊的加班申请（5/6）",             "石磊",   "产品部",   "2026-05-05", "normal", 12L}, // empId 36
            {"加班审批", "rejected", "戴峰的加班申请（5/4-5/5）",         "戴峰",   "前端开发部","2026-05-03", "normal", 50L},
            {"加班审批", "pending",  "孟刚的加班申请（5/18）",            "孟刚",   "销售部",   "2026-05-14", "normal", 80L},

            // ===== 转正审批 (probation → regular) =====
            {"转正审批", "pending",  "杜欣的转正申请",                    "杜欣",   "后端开发部","2026-05-20", "urgent", 25L},
            {"转正审批", "done",     "曹敏的转正申请",                    "曹敏",   "人力资源部","2026-05-08", "normal", 21L},
            {"转正审批", "applied",  "葛勇的转正申请",                    "葛勇",   "销售部",   "2026-05-04", "urgent", 86L},

            // ===== 调动审批 (transfer) =====
            {"调动审批", "pending",  "贺春梅的调岗申请（产品部→市场部）",    "贺春梅", "产品部",   "2026-05-15", "normal", 33L},
            {"调动审批", "done",     "黎秀英的调岗申请（运营→财务）",      "黎秀英", "运营中心", "2026-05-07", "urgent", 91L},

            // ===== 合同审批 (contract) =====
            {"合同审批", "pending",  "林建的合同续签审批",                 "林建",   "研发中心", "2026-05-19", "urgent", 30L},
            {"合同审批", "done",     "蔡晓红的合同续签审批",               "蔡晓红", "研发中心", "2026-05-09", "urgent", 31L},
            {"合同审批", "rejected", "谭秀梅的合同变更审批",               "谭秀梅", "产品部",   "2026-05-06", "normal", 35L},
        };
        for (Object[] row : data) {
            items.add(ApprovalItem.builder()
                .type((String) row[0]).status((String) row[1]).title((String) row[2])
                .applicant((String) row[3]).dept((String) row[4]).time((String) row[5])
                .urgency((String) row[6]).employeeId((Long) row[7]).build());
        }
        approvalItemRepository.saveAll(items);
    }

    private void seedApprovalDelegates() {
        if (approvalDelegateRepository.count() > 0) return;
        List<ApprovalDelegate> delegates = new ArrayList<>();
        ApprovalDelegate d1 = ApprovalDelegate.builder()
            .delegator("李总监").delegate("admin").types("请假审批")
            .startDate("2026-05-10").endDate("2026-05-15")
            .status("active").employeeId(1L).build();
        ApprovalDelegate d2 = ApprovalDelegate.builder()
            .delegator("张总").delegate("admin").types("全部审批")
            .startDate("2026-04-20").endDate("2026-04-25")
            .status("已过期").employeeId(1L).build();
        delegates.add(d1);
        delegates.add(d2);
        approvalDelegateRepository.saveAll(delegates);
    }

    private void seedApprovalOpinions() {
        if (approvalOpinionRepository.count() > 0) return;
        List<ApprovalOpinion> opinions = new ArrayList<>();
        String[][] data = {
            {"同意，请按流程执行", "通用", "23"},
            {"已审核，建议批准", "通用", "18"},
            {"材料齐全，予以通过", "通用", "15"},
            {"请补充相关证明材料后重新提交", "通用", "12"},
            {"建议进一步评估后决定", "通用", "8"},
        };
        for (String[] row : data) {
            opinions.add(ApprovalOpinion.builder()
                .text(row[0]).category(row[1]).usedCount(Integer.parseInt(row[2])).build());
        }
        approvalOpinionRepository.saveAll(opinions);
    }

    private void seedCertificates() {
        if (certificateRepository.count() > 0) return;
        List<Certificate> certs = new ArrayList<>();
        Object[][] data = {
            // Professional certifications (existing)
            {"PMP项目管理认证", "PMI", "2025", 1L},
            {"AWS Solutions Architect", "Amazon", "2024", 1L},
            {"信息系统项目管理师", "人社部", "2023", 1L},
            // Professional certs for more employees
            {"Java高级开发工程师认证", "Oracle", "2024", 4L},
            {"数据科学专业认证", "Coursera", "2025", 66L},
            {"阿里云ACP认证", "阿里云", "2025", 47L},
            {"CISP信息安全认证", "中国信息安全测评中心", "2024", 37L},
            {"CFA特许金融分析师Level 2", "CFA Institute", "2025", 25L},
            {"CPA注册会计师", "中国注册会计师协会", "2023", 14L},
            {"Scrum Master敏捷教练", "Scrum Alliance", "2024", 32L},
            {"TOGAF企业架构师", "The Open Group", "2024", 57L},
            {"Redis Certified Developer", "Redis Labs", "2025", 60L},
            {"Kubernetes管理员认证CKA", "CNCF", "2025", 68L},
            // HR & Admin certs
            {"人力资源管理师二级", "人社部", "2023", 92L},
            {"心理咨询师三级", "人社部", "2024", 98L},
            {"劳动关系协调员", "人社部", "2024", 93L},
            // Company-issued certificates (in the requested types)
            {"在职证明", "公司", "2026", 1L},
            {"在职证明", "公司", "2026", 2L},
            {"收入证明", "公司", "2026", 3L},
            {"收入证明", "公司", "2026", 50L},
            {"离职证明", "公司", "2019", 26L},
            {"实习证明", "公司", "2025", 17L},
            {"实习证明", "公司", "2025", 18L},
            {"实习证明", "公司", "2025", 45L},
            {"工作年限证明", "公司", "2026", 12L},
            {"工作年限证明", "公司", "2026", 13L},
            {"社保缴纳证明", "公司", "2026", 88L},
            {"社保缴纳证明", "公司", "2026", 99L},
        };
        for (Object[] row : data) {
            certs.add(Certificate.builder()
                .name((String) row[0]).org((String) row[1]).year((String) row[2]).employeeId((Long) row[3]).build());
        }
        certificateRepository.saveAll(certs);
    }

    private void seedFamilyMembers() {
        if (familyMemberRepository.count() > 0) return;
        List<FamilyMember> members = new ArrayList<>();
        Object[][] data = {
            {"张父", "父亲", "139****9999", "退休", 1L},
            {"李母", "母亲", "136****8888", "退休", 1L},
            {"张小明的配偶", "配偶", "137****7777", "某金融公司", 1L},
            {"小小张", "子女", "——", "北京大学", 1L},
        };
        for (Object[] row : data) {
            members.add(FamilyMember.builder()
                .name((String) row[0]).relation((String) row[1]).phone((String) row[2]).company((String) row[3])
                .employeeId((Long) row[4]).build());
        }
        familyMemberRepository.saveAll(members);
    }

    private void seedSalaryRecords() {
        if (salaryRecordRepository.count() > 0) return;
        List<SalaryRecord> records = new ArrayList<>();

        // Helper to add salary records for an employee across months
        // Format: {month, gross, net, base, bonus, allowance, insurance, tax, employeeId}
        Object[][] data = {
            // ===== Management / 高层 (emp 1, 27, 28) =====
            {"2026-04", "18500.00", "15230.50", "12000.00", "3500.00", "2000.00", "2569.50", "700.00", 1L},
            {"2026-03", "17800.00", "14680.00", "12000.00", "2800.00", "2000.00", "2469.00", "651.00", 1L},
            {"2026-02", "16500.00", "13590.00", "12000.00", "1500.00", "2000.00", "2310.00", "600.00", 1L},
            {"2026-01", "20000.00", "16400.00", "12000.00", "5000.00", "2000.00", "2800.00", "800.00", 1L},
            {"2025-12", "17200.00", "14150.00", "12000.00", "2200.00", "2000.00", "2420.00", "630.00", 1L},
            // CEO 楚天雄 emp27
            {"2026-04", "55000.00", "43500.00", "35000.00", "12000.00", "5000.00", "8200.00", "3300.00", 27L},
            {"2026-03", "52000.00", "41300.00", "35000.00", "10000.00", "5000.00", "7900.00", "2800.00", 27L},
            {"2026-02", "48000.00", "38200.00", "35000.00", "6000.00", "5000.00", "7500.00", "2300.00", 27L},
            // VP 沈玉兰 emp28
            {"2026-04", "42000.00", "33800.00", "28000.00", "8000.00", "4000.00", "6200.00", "2000.00", 28L},
            {"2026-03", "40000.00", "32200.00", "28000.00", "6500.00", "4000.00", "6000.00", "1800.00", 28L},

            // ===== 研发中心 / Tech Leadership (emp 2, 29, 30, 31) =====
            {"2026-04", "32000.00", "26100.00", "22000.00", "5500.00", "3000.00", "4850.00", "1550.00", 2L},
            {"2026-03", "30000.00", "24500.00", "22000.00", "4000.00", "3000.00", "4600.00", "1400.00", 2L},
            {"2026-02", "31000.00", "25300.00", "22000.00", "4800.00", "3000.00", "4700.00", "1500.00", 2L},
            {"2026-04", "35000.00", "28300.00", "24000.00", "6000.00", "3500.00", "5300.00", "1900.00", 29L},
            {"2026-03", "33000.00", "26800.00", "24000.00", "5000.00", "3500.00", "5050.00", "1650.00", 29L},
            {"2026-04", "34000.00", "27500.00", "23500.00", "5500.00", "3400.00", "5200.00", "1700.00", 30L},
            {"2026-03", "32000.00", "25900.00", "23500.00", "4500.00", "3400.00", "4950.00", "1550.00", 30L},
            {"2026-04", "33000.00", "26700.00", "23000.00", "5200.00", "3300.00", "5050.00", "1650.00", 31L},
            {"2026-03", "31000.00", "25100.00", "23000.00", "4200.00", "3300.00", "4800.00", "1400.00", 31L},

            // ===== 产品部 (emp 6, 32, 33, 34) =====
            {"2026-04", "25000.00", "20600.00", "17000.00", "4500.00", "2500.00", "3800.00", "1100.00", 6L},
            {"2026-03", "24000.00", "19800.00", "17000.00", "3500.00", "2500.00", "3700.00", "1000.00", 6L},
            {"2026-04", "28000.00", "22900.00", "19000.00", "5000.00", "2800.00", "4250.00", "1450.00", 32L},
            {"2026-03", "26000.00", "21300.00", "19000.00", "4000.00", "2800.00", "3950.00", "1250.00", 32L},
            {"2026-04", "22000.00", "18200.00", "15000.00", "3800.00", "2200.00", "3300.00", "900.00", 33L},
            {"2026-03", "20000.00", "16600.00", "15000.00", "2800.00", "2200.00", "3050.00", "750.00", 33L},
            {"2026-04", "21000.00", "17400.00", "14500.00", "3500.00", "2100.00", "3150.00", "850.00", 34L},
            {"2026-03", "19500.00", "16200.00", "14500.00", "2500.00", "2100.00", "2950.00", "750.00", 34L},

            // ===== 设计部 (emp 7, 41, 44) =====
            {"2026-04", "23000.00", "19000.00", "16000.00", "4000.00", "2200.00", "3450.00", "950.00", 7L},
            {"2026-03", "21000.00", "17400.00", "16000.00", "2800.00", "2200.00", "3200.00", "800.00", 7L},
            {"2026-04", "25000.00", "20600.00", "17500.00", "4200.00", "2500.00", "3750.00", "1150.00", 41L},
            {"2026-03", "23000.00", "19000.00", "17500.00", "3200.00", "2500.00", "3500.00", "1000.00", 41L},
            {"2026-04", "18000.00", "15000.00", "12500.00", "2800.00", "1900.00", "2700.00", "700.00", 44L},
            {"2026-03", "17000.00", "14200.00", "12500.00", "2300.00", "1900.00", "2580.00", "620.00", 44L},

            // ===== 前端开发部 (emp 3, 47, 48, 50) =====
            {"2026-04", "28000.00", "22900.00", "19500.00", "5000.00", "2800.00", "4250.00", "1350.00", 3L},
            {"2026-03", "26000.00", "21300.00", "19500.00", "4000.00", "2800.00", "3950.00", "1200.00", 3L},
            {"2026-04", "30000.00", "24400.00", "21000.00", "5500.00", "3000.00", "4600.00", "1500.00", 47L},
            {"2026-03", "28000.00", "22800.00", "21000.00", "4500.00", "3000.00", "4300.00", "1300.00", 47L},
            {"2026-04", "26000.00", "21300.00", "18000.00", "4500.00", "2600.00", "3950.00", "1250.00", 48L},
            {"2026-03", "24000.00", "19700.00", "18000.00", "3500.00", "2600.00", "3700.00", "1100.00", 48L},
            {"2026-04", "19000.00", "15800.00", "13000.00", "3200.00", "2000.00", "2850.00", "750.00", 50L},
            {"2026-03", "18000.00", "15000.00", "13000.00", "2700.00", "2000.00", "2700.00", "680.00", 50L},

            // ===== 后端开发部 (emp 4, 5, 57, 58, 60) =====
            {"2026-04", "27000.00", "22100.00", "18500.00", "4800.00", "2700.00", "4100.00", "1300.00", 4L},
            {"2026-03", "25000.00", "20500.00", "18500.00", "3800.00", "2700.00", "3800.00", "1100.00", 4L},
            {"2026-04", "22000.00", "18200.00", "15000.00", "3800.00", "2200.00", "3300.00", "900.00", 5L},
            {"2026-03", "20000.00", "16600.00", "15000.00", "2800.00", "2200.00", "3050.00", "750.00", 5L},
            {"2026-04", "32000.00", "26000.00", "22500.00", "5800.00", "3200.00", "4900.00", "1600.00", 57L},
            {"2026-03", "30000.00", "24400.00", "22500.00", "4800.00", "3200.00", "4600.00", "1400.00", 57L},
            {"2026-04", "28000.00", "22900.00", "19500.00", "5000.00", "2800.00", "4250.00", "1350.00", 58L},
            {"2026-03", "26000.00", "21300.00", "19500.00", "4000.00", "2800.00", "3950.00", "1200.00", 58L},
            {"2026-04", "20000.00", "16600.00", "13500.00", "3400.00", "2100.00", "3000.00", "800.00", 60L},
            {"2026-03", "19000.00", "15800.00", "13500.00", "2900.00", "2100.00", "2880.00", "720.00", 60L},

            // ===== 营销中心 (emp 69, 70) =====
            {"2026-04", "35000.00", "28300.00", "24000.00", "6000.00", "3500.00", "5300.00", "1900.00", 69L},
            {"2026-03", "33000.00", "26800.00", "24000.00", "5000.00", "3500.00", "5050.00", "1650.00", 69L},
            {"2026-04", "32000.00", "26000.00", "22500.00", "5800.00", "3200.00", "4900.00", "1550.00", 70L},
            {"2026-03", "30000.00", "24400.00", "22500.00", "4500.00", "3200.00", "4600.00", "1400.00", 70L},

            // ===== 市场部 (emp 10, 71, 72, 73) =====
            {"2026-04", "20000.00", "16600.00", "14000.00", "3200.00", "2000.00", "3000.00", "800.00", 10L},
            {"2026-03", "18500.00", "15400.00", "14000.00", "2500.00", "2000.00", "2820.00", "680.00", 10L},
            {"2026-04", "24000.00", "19700.00", "17000.00", "4000.00", "2400.00", "3650.00", "1050.00", 71L},
            {"2026-03", "22000.00", "18100.00", "17000.00", "3000.00", "2400.00", "3380.00", "920.00", 71L},
            {"2026-04", "17000.00", "14200.00", "11500.00", "2800.00", "1900.00", "2550.00", "650.00", 72L},
            {"2026-03", "15500.00", "13000.00", "11500.00", "2200.00", "1900.00", "2380.00", "520.00", 72L},
            {"2026-04", "16000.00", "13400.00", "11000.00", "2500.00", "1800.00", "2400.00", "600.00", 73L},
            {"2026-03", "15000.00", "12600.00", "11000.00", "2000.00", "1800.00", "2280.00", "520.00", 73L},

            // ===== 销售部 (emp 16, 78, 79, 80) =====
            {"2026-04", "22000.00", "18200.00", "12000.00", "5500.00", "3000.00", "3300.00", "900.00", 16L},
            {"2026-03", "19000.00", "15800.00", "12000.00", "4000.00", "3000.00", "2900.00", "700.00", 16L},
            {"2026-04", "26000.00", "21300.00", "15000.00", "6500.00", "3200.00", "3950.00", "1250.00", 78L},
            {"2026-03", "24000.00", "19700.00", "15000.00", "5000.00", "3200.00", "3650.00", "1050.00", 78L},
            {"2026-04", "23000.00", "19000.00", "14000.00", "5500.00", "2800.00", "3450.00", "950.00", 79L},
            {"2026-03", "21000.00", "17400.00", "14000.00", "4500.00", "2800.00", "3200.00", "800.00", 79L},
            {"2026-04", "18000.00", "15000.00", "11000.00", "4000.00", "2300.00", "2700.00", "700.00", 80L},
            {"2026-03", "16000.00", "13400.00", "11000.00", "3000.00", "2300.00", "2450.00", "550.00", 80L},

            // ===== 运营中心 (emp 88, 89, 90, 91) =====
            {"2026-04", "30000.00", "24400.00", "21000.00", "5500.00", "3000.00", "4600.00", "1450.00", 88L},
            {"2026-03", "28000.00", "22800.00", "21000.00", "4500.00", "3000.00", "4300.00", "1300.00", 88L},
            {"2026-04", "25000.00", "20600.00", "17500.00", "4200.00", "2500.00", "3750.00", "1150.00", 89L},
            {"2026-03", "23000.00", "19000.00", "17500.00", "3200.00", "2500.00", "3500.00", "1000.00", 89L},
            {"2026-04", "15000.00", "12600.00", "10000.00", "2300.00", "1800.00", "2280.00", "520.00", 90L},
            {"2026-03", "14000.00", "11800.00", "10000.00", "1800.00", "1800.00", "2150.00", "450.00", 90L},
            {"2026-04", "16000.00", "13400.00", "10800.00", "2600.00", "1900.00", "2400.00", "600.00", 91L},
            {"2026-03", "15000.00", "12600.00", "10800.00", "2100.00", "1900.00", "2280.00", "520.00", 91L},

            // ===== 人力资源部 (emp 9, 92, 93, 94) =====
            {"2026-04", "16000.00", "13400.00", "11000.00", "2500.00", "1800.00", "2400.00", "600.00", 9L},
            {"2026-03", "15000.00", "12600.00", "11000.00", "2000.00", "1800.00", "2280.00", "520.00", 9L},
            {"2026-04", "22000.00", "18200.00", "15500.00", "3800.00", "2200.00", "3300.00", "900.00", 92L},
            {"2026-03", "20000.00", "16600.00", "15500.00", "2800.00", "2200.00", "3050.00", "750.00", 92L},
            {"2026-04", "15500.00", "13000.00", "10500.00", "2400.00", "1800.00", "2350.00", "550.00", 93L},
            {"2026-03", "14500.00", "12200.00", "10500.00", "1900.00", "1800.00", "2200.00", "480.00", 93L},
            {"2026-04", "15000.00", "12600.00", "10200.00", "2300.00", "1750.00", "2280.00", "520.00", 94L},
            {"2026-03", "14000.00", "11800.00", "10200.00", "1800.00", "1750.00", "2150.00", "450.00", 94L},

            // ===== 行政管理部 (emp 15, 99, 100, 101) =====
            {"2026-04", "14000.00", "11800.00", "9500.00", "2200.00", "1600.00", "2150.00", "450.00", 15L},
            {"2026-03", "13000.00", "11000.00", "9500.00", "1700.00", "1600.00", "1980.00", "420.00", 15L},
            {"2026-04", "20000.00", "16600.00", "14000.00", "3500.00", "2000.00", "3000.00", "800.00", 99L},
            {"2026-03", "18000.00", "15000.00", "14000.00", "2500.00", "2000.00", "2750.00", "650.00", 99L},
            {"2026-04", "13000.00", "11000.00", "8800.00", "2000.00", "1550.00", "1980.00", "420.00", 100L},
            {"2026-03", "12000.00", "10200.00", "8800.00", "1500.00", "1550.00", "1830.00", "370.00", 100L},
            {"2026-04", "13500.00", "11400.00", "9000.00", "2200.00", "1600.00", "2050.00", "430.00", 101L},
            {"2026-03", "12500.00", "10600.00", "9000.00", "1700.00", "1600.00", "1910.00", "380.00", 101L},

            // ===== Interns (emp 17, 18, 19, 20) =====
            {"2026-04", "8000.00", "7200.00", "6000.00", "500.00", "1500.00", "800.00", "0.00", 17L},
            {"2026-03", "8000.00", "7200.00", "6000.00", "500.00", "1500.00", "800.00", "0.00", 17L},
            {"2026-04", "8000.00", "7200.00", "6000.00", "500.00", "1500.00", "800.00", "0.00", 18L},
            {"2026-03", "8000.00", "7200.00", "6000.00", "500.00", "1500.00", "800.00", "0.00", 18L},
            {"2026-04", "7500.00", "6750.00", "5500.00", "500.00", "1500.00", "750.00", "0.00", 19L},
            {"2026-03", "7500.00", "6750.00", "5500.00", "500.00", "1500.00", "750.00", "0.00", 19L},
            {"2026-04", "7500.00", "6750.00", "5500.00", "500.00", "1500.00", "750.00", "0.00", 20L},
            {"2026-03", "7500.00", "6750.00", "5500.00", "500.00", "1500.00", "750.00", "0.00", 20L},

            // ===== Additional employees for broader coverage (emp 8, 12, 63, 66, 85, 96, 104) =====
            {"2026-04", "19000.00", "15800.00", "13000.00", "3200.00", "2000.00", "2850.00", "750.00", 8L},
            {"2026-03", "18000.00", "15000.00", "13000.00", "2700.00", "2000.00", "2700.00", "680.00", 8L},
            {"2026-04", "28000.00", "22900.00", "19500.00", "5000.00", "2800.00", "4250.00", "1350.00", 12L},
            {"2026-03", "26000.00", "21300.00", "19500.00", "4000.00", "2800.00", "3950.00", "1200.00", 12L},
            {"2026-04", "21000.00", "17400.00", "14500.00", "3500.00", "2100.00", "3150.00", "850.00", 63L},
            {"2026-03", "19500.00", "16200.00", "14500.00", "2500.00", "2100.00", "2950.00", "750.00", 63L},
            {"2026-04", "22000.00", "18200.00", "15500.00", "3800.00", "2200.00", "3300.00", "900.00", 66L},
            {"2026-03", "20000.00", "16600.00", "15500.00", "2800.00", "2200.00", "3050.00", "750.00", 66L},
            {"2026-04", "17000.00", "14200.00", "11500.00", "2800.00", "1900.00", "2550.00", "650.00", 85L},
            {"2026-03", "15500.00", "13000.00", "11500.00", "2200.00", "1900.00", "2380.00", "520.00", 85L},
            {"2026-04", "14500.00", "12200.00", "10000.00", "2100.00", "1700.00", "2200.00", "480.00", 96L},
            {"2026-03", "13500.00", "11400.00", "10000.00", "1600.00", "1700.00", "2050.00", "430.00", 96L},
            {"2026-04", "25000.00", "20600.00", "17500.00", "4200.00", "2500.00", "3750.00", "1150.00", 104L},
            {"2026-03", "23000.00", "19000.00", "17500.00", "3200.00", "2500.00", "3500.00", "1000.00", 104L},

            // ===== 12-month historical salary for key employees (2025-05 to 2026-02) =====
            // 王建国 emp1 (VP, base 12000, various bonuses)
            {"2025-05", "15800.00", "13050.00", "12000.00", "800.00",  "2000.00", "2100.00", "450.00",  1L},
            {"2025-06", "16200.00", "13380.00", "12000.00", "1200.00", "2000.00", "2180.00", "480.00",  1L},
            {"2025-07", "16000.00", "13200.00", "12000.00", "1000.00", "2000.00", "2150.00", "470.00",  1L},
            {"2025-08", "17000.00", "14050.00", "12000.00", "1800.00", "2000.00", "2290.00", "550.00",  1L},
            {"2025-09", "16500.00", "13620.00", "12000.00", "1500.00", "2000.00", "2220.00", "510.00",  1L},
            {"2025-10", "17500.00", "14440.00", "12000.00", "2500.00", "2000.00", "2380.00", "600.00",  1L},
            {"2025-11", "16800.00", "13880.00", "12000.00", "1800.00", "2000.00", "2260.00", "530.00",  1L},
            {"2026-01", "16000.00", "13230.00", "12000.00", "1000.00", "2000.00", "2140.00", "430.00",  2L},
            {"2026-02", "16500.00", "13620.00", "12000.00", "1500.00", "2000.00", "2220.00", "510.00",  2L},

            // 李明 emp2 (Tech Director, base 22000)
            {"2025-05", "28000.00", "23000.00", "22000.00", "3000.00", "3000.00", "4200.00", "1100.00", 2L},
            {"2025-06", "28500.00", "23450.00", "22000.00", "3500.00", "3000.00", "4270.00", "1150.00", 2L},
            {"2025-07", "29000.00", "23800.00", "22000.00", "4000.00", "3000.00", "4350.00", "1200.00", 2L},
            {"2025-08", "30000.00", "24600.00", "22000.00", "5000.00", "3000.00", "4500.00", "1300.00", 2L},
            {"2025-09", "29500.00", "24200.00", "22000.00", "4500.00", "3000.00", "4430.00", "1250.00", 2L},
            {"2025-10", "31000.00", "25400.00", "22000.00", "6000.00", "3000.00", "4700.00", "1450.00", 2L},
            {"2025-11", "30500.00", "25000.00", "22000.00", "5500.00", "3000.00", "4600.00", "1400.00", 2L},
            {"2025-12", "32000.00", "26200.00", "22000.00", "7000.00", "3000.00", "4900.00", "1550.00", 2L},
            {"2026-01", "30000.00", "24600.00", "22000.00", "5000.00", "3000.00", "4500.00", "1300.00", 2L},

            // 张小红 emp3 (Senior FE Engineer, base 19500)
            {"2025-05", "24000.00", "19800.00", "19500.00", "2500.00", "2800.00", "3650.00", "1000.00", 3L},
            {"2025-06", "24500.00", "20200.00", "19500.00", "3000.00", "2800.00", "3720.00", "1050.00", 3L},
            {"2025-07", "25000.00", "20600.00", "19500.00", "3500.00", "2800.00", "3800.00", "1100.00", 3L},
            {"2025-08", "26000.00", "21400.00", "19500.00", "4500.00", "2800.00", "3950.00", "1200.00", 3L},
            {"2025-09", "25500.00", "21000.00", "19500.00", "4000.00", "2800.00", "3880.00", "1150.00", 3L},
            {"2025-10", "27000.00", "22200.00", "19500.00", "5500.00", "2800.00", "4100.00", "1300.00", 3L},
            {"2025-11", "26500.00", "21800.00", "19500.00", "5000.00", "2800.00", "4030.00", "1250.00", 3L},
            {"2025-12", "27500.00", "22600.00", "19500.00", "6000.00", "2800.00", "4180.00", "1350.00", 3L},
            {"2026-01", "26000.00", "21400.00", "19500.00", "4500.00", "2800.00", "3950.00", "1200.00", 3L},
            {"2026-02", "25000.00", "20600.00", "19500.00", "3500.00", "2800.00", "3800.00", "1100.00", 3L},

            // 赵强 emp6 (Product Manager, base 17000)
            {"2025-05", "21000.00", "17400.00", "17000.00", "2000.00", "2500.00", "3200.00", "800.00",  6L},
            {"2025-06", "21500.00", "17800.00", "17000.00", "2500.00", "2500.00", "3270.00", "850.00",  6L},
            {"2025-07", "22000.00", "18200.00", "17000.00", "3000.00", "2500.00", "3350.00", "900.00",  6L},
            {"2025-08", "23000.00", "19000.00", "17000.00", "4000.00", "2500.00", "3500.00", "1000.00", 6L},
            {"2025-09", "22500.00", "18600.00", "17000.00", "3500.00", "2500.00", "3430.00", "950.00",  6L},
            {"2025-10", "24000.00", "19800.00", "17000.00", "5000.00", "2500.00", "3650.00", "1100.00", 6L},
            {"2025-11", "23500.00", "19400.00", "17000.00", "4500.00", "2500.00", "3580.00", "1050.00", 6L},
            {"2025-12", "24500.00", "20200.00", "17000.00", "5500.00", "2500.00", "3720.00", "1150.00", 6L},
            {"2026-01", "23000.00", "19000.00", "17000.00", "4000.00", "2500.00", "3500.00", "1000.00", 6L},
            {"2026-02", "22000.00", "18200.00", "17000.00", "3000.00", "2500.00", "3350.00", "900.00",  6L},

            // 楚天雄 emp27 (CEO, base 35000)
            {"2025-05", "48000.00", "38000.00", "35000.00", "8000.00",  "5000.00", "7500.00", "2500.00", 27L},
            {"2025-06", "49000.00", "38800.00", "35000.00", "9000.00",  "5000.00", "7600.00", "2600.00", 27L},
            {"2025-07", "47000.00", "37200.00", "35000.00", "7000.00",  "5000.00", "7400.00", "2400.00", 27L},
            {"2025-08", "50000.00", "39600.00", "35000.00", "10000.00", "5000.00", "7700.00", "2700.00", 27L},
            {"2025-09", "52000.00", "41200.00", "35000.00", "12000.00", "5000.00", "7900.00", "2900.00", 27L},
            {"2025-10", "51000.00", "40400.00", "35000.00", "11000.00", "5000.00", "7800.00", "2800.00", 27L},
            {"2025-11", "46000.00", "36500.00", "35000.00", "6000.00",  "5000.00", "7300.00", "2200.00", 27L},
            {"2025-12", "53000.00", "42000.00", "35000.00", "13000.00", "5000.00", "8100.00", "2900.00", 27L},
            {"2026-01", "50000.00", "39700.00", "35000.00", "10000.00", "5000.00", "7700.00", "2600.00", 27L},

            // 陈伟 emp4 (Senior BE Engineer, base 18500)
            {"2025-05", "23000.00", "19000.00", "18500.00", "2500.00", "2700.00", "3500.00", "950.00",  4L},
            {"2025-06", "23500.00", "19400.00", "18500.00", "3000.00", "2700.00", "3580.00", "1000.00", 4L},
            {"2025-07", "24000.00", "19800.00", "18500.00", "3500.00", "2700.00", "3650.00", "1050.00", 4L},
            {"2025-08", "25000.00", "20600.00", "18500.00", "4500.00", "2700.00", "3800.00", "1150.00", 4L},
            {"2025-09", "24500.00", "20200.00", "18500.00", "4000.00", "2700.00", "3730.00", "1100.00", 4L},
            {"2025-10", "26000.00", "21400.00", "18500.00", "5500.00", "2700.00", "3950.00", "1250.00", 4L},
            {"2025-11", "25500.00", "21000.00", "18500.00", "5000.00", "2700.00", "3880.00", "1200.00", 4L},
            {"2025-12", "26500.00", "21800.00", "18500.00", "6000.00", "2700.00", "4030.00", "1300.00", 4L},
            {"2026-01", "25000.00", "20600.00", "18500.00", "4500.00", "2700.00", "3800.00", "1150.00", 4L},
            {"2026-02", "24000.00", "19800.00", "18500.00", "3500.00", "2700.00", "3500.00", "950.00",  4L},
        };
        for (Object[] row : data) {
            records.add(SalaryRecord.builder()
                .month((String) row[0])
                .gross(new BigDecimal((String) row[1]))
                .net(new BigDecimal((String) row[2]))
                .base(new BigDecimal((String) row[3]))
                .bonus(new BigDecimal((String) row[4]))
                .allowance(new BigDecimal((String) row[5]))
                .insurance(new BigDecimal((String) row[6]))
                .tax(new BigDecimal((String) row[7]))
                .employeeId((Long) row[8]).build());
        }
        salaryRecordRepository.saveAll(records);
    }

    private void seedTransferRecords() {
        if (transferRecordRepository.count() > 0) return;

        LocalDateTime now = LocalDateTime.now();
        List<TransferRecord> records = new ArrayList<>();

        records.add(TransferRecord.builder()
                .employeeId(1L).employeeName("赵一").nickname("小赵")
                .fromDept("技术部").toDept("产品部")
                .fromPosition("前端工程师").toPosition("高级前端工程师")
                .transferDate("2025-03-15").type("调动").status("已完成")
                .createdAt(now.minusDays(30)).build());
        records.add(TransferRecord.builder()
                .employeeId(2L).employeeName("钱二").nickname("老钱")
                .fromDept("产品部").toDept("技术部")
                .fromPosition("产品经理").toPosition("高级产品经理")
                .transferDate("2025-04-20").type("晋升").status("已完成")
                .createdAt(now.minusDays(25)).build());
        records.add(TransferRecord.builder()
                .employeeId(3L).employeeName("孙三").nickname("阿三")
                .fromDept("市场部").toDept("运营部")
                .fromPosition("市场专员").toPosition("市场经理")
                .transferDate("2025-02-10").type("转岗").status("已完成")
                .createdAt(now.minusDays(40)).build());
        records.add(TransferRecord.builder()
                .employeeId(4L).employeeName("李四").nickname("四哥")
                .fromDept("设计部").toDept("产品部")
                .fromPosition("UI设计师").toPosition("高级UI设计师")
                .transferDate("2025-05-01").type("晋升").status("已完成")
                .createdAt(now.minusDays(20)).build());
        records.add(TransferRecord.builder()
                .employeeId(7L).employeeName("周七").nickname("小周")
                .fromDept("运营部").toDept("市场部")
                .fromPosition("运营专员").toPosition("运营经理")
                .transferDate("2025-01-15").type("调动").status("已完成")
                .createdAt(now.minusDays(50)).build());
        records.add(TransferRecord.builder()
                .employeeId(8L).employeeName("吴八").nickname("阿八")
                .fromDept("技术部").toDept("技术部")
                .fromPosition("后端工程师").toPosition("架构师")
                .transferDate("2025-06-01").type("晋升").status("已完成")
                .createdAt(now.minusDays(10)).build());
        records.add(TransferRecord.builder()
                .employeeId(9L).employeeName("郑九").nickname("小郑")
                .fromDept("财务部").toDept("财务部")
                .fromPosition("会计").toPosition("财务主管")
                .transferDate("2025-03-01").type("晋升").status("审批中")
                .createdAt(now.minusDays(35)).build());
        records.add(TransferRecord.builder()
                .employeeId(10L).employeeName("王十").nickname("老王")
                .fromDept("设计部").toDept("技术部")
                .fromPosition("交互设计师").toPosition("产品设计师")
                .transferDate("2025-04-15").type("转岗").status("审批中")
                .createdAt(now.minusDays(28)).build());

        transferRecordRepository.saveAll(records);
    }

    private void seedHeadcountPlans() {
        if (headcountPlanRepository.count() > 0) return;

        LocalDateTime now = LocalDateTime.now();
        List<HeadcountPlan> plans = new ArrayList<>();

        plans.add(HeadcountPlan.builder()
                .orgName("技术部").approved(42).filled(38).vacant(4).budgeted(36).year(2025)
                .status("正常").createdAt(now).build());
        plans.add(HeadcountPlan.builder()
                .orgName("产品部").approved(15).filled(14).vacant(1).budgeted(13).year(2025)
                .status("接近满编").createdAt(now).build());
        plans.add(HeadcountPlan.builder()
                .orgName("市场部").approved(25).filled(22).vacant(3).budgeted(21).year(2025)
                .status("正常").createdAt(now).build());
        plans.add(HeadcountPlan.builder()
                .orgName("设计部").approved(12).filled(10).vacant(2).budgeted(10).year(2025)
                .status("正常").createdAt(now).build());
        plans.add(HeadcountPlan.builder()
                .orgName("运营部").approved(18).filled(17).vacant(1).budgeted(15).year(2025)
                .status("接近满编").createdAt(now).build());
        plans.add(HeadcountPlan.builder()
                .orgName("财务部").approved(8).filled(8).vacant(0).budgeted(7).year(2025)
                .status("满编").createdAt(now).build());

        headcountPlanRepository.saveAll(plans);
    }

    private void seedFeedChannels() {
        if (feedChannelRepository.count() > 0) return;
        String[] channels = {"我的动态", "公开动态", "工作计划", "招聘", "假勤", "薪酬", "审批中心", "Ocean", "其他"};
        for (int i = 0; i < channels.length; i++)
            feedChannelRepository.save(new FeedChannel(channels[i], i));
    }

    private void seedActionTypes() {
        if (actionTypeRepository.count() > 0) return;
        String[][] types = {
            {"修改", "#ff7d00"}, {"新增", "#00b42a"}, {"删除", "#f53f3f"},
            {"同步", "#3370ff"}, {"导出", "#722ed1"}, {"登录", "#00b42a"},
        };
        for (String[] t : types)
            actionTypeRepository.save(new ActionType(t[0], t[1]));
    }

    private void seedAttmanConfig() {
        if (attmanConfigRepository.count() > 0) return;
        String[][] entries = {
            {"attendance_rule", "标准考勤"}, {"attendance_rule", "弹性考勤"}, {"attendance_rule", "项目制考勤"}, {"attendance_rule", "高管考勤"},
            {"attendance_method", "GPS打卡"}, {"attendance_method", "WiFi打卡"}, {"attendance_method", "考勤机"}, {"attendance_method", "蓝牙打卡"},
            {"attendance_group", "A组"}, {"attendance_group", "B组"}, {"attendance_group", "C组"}, {"attendance_group", "D组"},
            {"work_hour_system", "标准工时制"}, {"work_hour_system", "综合工时制"}, {"work_hour_system", "不定时工时制"},
            {"attendance_plan", "标准方案"}, {"attendance_plan", "弹性方案"}, {"attendance_plan", "项目方案"},
            {"work_system", "标准工作制"}, {"work_system", "轮班制"}, {"work_system", "弹性工作制"},
            {"shift", "白班"}, {"shift", "中班"}, {"shift", "夜班"}, {"shift", "行政班"},
            {"cycle_template", "固定模板"}, {"cycle_template", "轮转模板"}, {"cycle_template", "自定义模板"},
            {"calendar_group", "标准日历"}, {"calendar_group", "特殊日历"}, {"calendar_group", "项目日历"},
            {"work_hour_rule", "标准工时规则"}, {"work_hour_rule", "弹性工时规则"}, {"work_hour_rule", "综合工时规则"},
            {"parent_org", "集团总部"}, {"parent_org", "华东区域"}, {"parent_org", "华南区域"}, {"parent_org", "华北区域"}, {"parent_org", "西南区域"},
        };
        Map<String, Integer> counters = new HashMap<>();
        for (String[] e : entries) {
            int idx = counters.getOrDefault(e[0], 0);
            attmanConfigRepository.save(new AttmanConfig(e[0], e[1], idx));
            counters.put(e[0], idx + 1);
        }
    }

    private void seedQuickApps() {
        if (quickAppRepository.count() > 0) return;
        String[][] myApps = {
            {"组织员工", "#3370ff", "org", "/org/employee", "my"},
            {"干部管理2.0", "#00b42a", "cadre", "/cadre/profile", "my"},
            {"薪酬社保", "#ff7d00", "payroll", "/payroll/profile", "my"},
            {"预算成本", "#722ed1", "budget", "/budget/mgmt", "my"},
            {"假勤管理", "#3370ff", "attman", "/attman/query", "my"},
            {"知识库", "#00b42a", "kb", "/kb/mgmt", "my"},
            {"招聘管理系统", "#ff7d00", "recruit", "/recruit/home", "my"},
            {"校招管理系统", "#722ed1", "campus", "/campus/home", "my"},
            {"面试运营系统", "#14c9c9", "interview", "/ivo/standard", "my"},
            {"审批中心", "#f77234", "approval", "/approval-center/monitor", "my"},
            {"流程管理", "#f53f3f", "flow", "/approval-admin/flow", "my"},
            {"文化激励", "#ff7d00", "culture", "/culture/blessing", "my"},
        };
        String[][] employeeApps = {
            {"动态", "#3370ff", "dynamic", "/dynamic", "employee"},
            {"日程", "#00b42a", "schedule", "/schedule", "employee"},
            {"我的工资", "#ff7d00", "salary", "/salary", "employee"},
            {"我的审批", "#722ed1", "approval", "/approval", "employee"},
            {"我的档案", "#14c9c9", "profile", "/profile", "employee"},
            {"我的假勤", "#f77234", "attendance", "/attendance", "employee"},
            {"自助申请", "#3370ff", "self-service", "/self-service", "employee"},
            {"我的招聘", "#00b42a", "recruitment", "/recruitment", "employee"},
            {"我的签署", "#ff7d00", "sign", "/sign", "employee"},
            {"常用功能", "#722ed1", "common", "/common", "employee"},
            {"我的融入计划", "#14c9c9", "integration", "/integration", "employee"},
            {"报表", "#f77234", "reports", "/reports", "employee"},
        };
        String[][] shortcutApps = {
            {"日程", "#3370ff", "schedule", "/schedule", "shortcut"},
            {"我要休假", "#00b42a", "vacation", "/common/vacation", "shortcut"},
            {"我要公出", "#ff7d00", "out", "/common/out", "shortcut"},
            {"我要出差", "#722ed1", "travel", "/common/travel", "shortcut"},
            {"我要调动", "#14c9c9", "transfer", "/common/transfer", "shortcut"},
            {"人事申请", "#f77234", "hr", "/self-service/hr", "shortcut"},
            {"我的工资", "#f53f3f", "salary", "/salary", "shortcut"},
        };
        String[][] homeActionApps = {
            {"请假", "#3370ff", "vacation", "/common/vacation", "home-action"},
            {"出差", "#00b42a", "travel", "/common/travel", "home-action"},
            {"公出", "#ff7d00", "out", "/common/out", "home-action"},
            {"签到", "#722ed1", "clock", "/attman/clock", "home-action"},
            {"工资", "#f77234", "salary", "/salary", "home-action"},
            {"审批", "#14c9c9", "approval", "/approval", "home-action"},
        };
        int sortOrder = 0;
        for (String[][] group : new String[][][]{myApps, employeeApps, shortcutApps, homeActionApps}) {
            for (String[] row : group) {
                sortOrder++;
                quickAppRepository.save(QuickApp.builder()
                    .name(row[0]).color(row[1]).icon(row[2]).url(row[3])
                    .category(row[4]).sortOrder(sortOrder).build());
            }
        }
    }

    private void seedHandoverChecklist() {
        if (handoverChecklistRepository.count() > 0) return;
        String[] items = {"工作文档交接", "项目进度说明", "客户关系移交", "系统权限变更", "财务事项清算", "物品归还确认"};
        for (int i = 0; i < items.length; i++) {
            handoverChecklistRepository.save(new HandoverChecklist(items[i], i));
        }
    }

    private void seedOnboardingSteps() {
        if (onboardingStepRepository.count() > 0) return;
        String[][] steps = {
            {"1", "信息采集", "收集员工基本信息", "true"},
            {"2", "合同签署", "签订劳动合同", "true"},
            {"3", "部门确认", "部门负责人确认", "false"},
            {"4", "账号开通", "开通系统账号", "false"},
            {"5", "入职培训", "完成入职培训", "false"},
        };
        for (int i = 0; i < steps.length; i++) {
            onboardingStepRepository.save(new OnboardingStep(
                Integer.parseInt(steps[i][0]), steps[i][1], steps[i][2],
                Boolean.parseBoolean(steps[i][3]), i));
        }
    }

    private void seedScheduleTypes() {
        if (scheduleTypeRepository.count() > 0) return;
        String[] types = {"固定班制", "弹性工作制", "排班制", "轮班制"};
        for (int i = 0; i < types.length; i++) {
            scheduleTypeRepository.save(new ScheduleType(types[i], i));
        }
    }

    private void seedBlessingTypes() {
        if (blessingTypeRepository.count() > 0) return;
        String[] types = {"生日祝福", "入职周年", "晋升祝贺"};
        for (int i = 0; i < types.length; i++) {
            blessingTypeRepository.save(new BlessingType(types[i], i));
        }
    }

    private void seedMedalGrades() {
        if (medalGradeRepository.count() > 0) return;
        String[] grades = {"金", "银", "铜"};
        for (int i = 0; i < grades.length; i++) {
            medalGradeRepository.save(new MedalGrade(grades[i], i));
        }
    }

    private void seedSystemSettings() {
        String[][] settings = {
            // Core system
            {"app_name", "iTalent"},
            {"default_language", "简体中文"},
            {"timezone", "(GMT+08:00) 北京时间"},
            {"password_complexity", "中（8位以上含字母数字）"},
            {"lock_policy", "5次失败后锁定30分钟"},
            {"session_timeout", "4小时"},
            // KB / 词库管理
            {"kb-dict.enableSynonyms", "true"},
            {"kb-dict.autoTag", "true"},
            {"kb-dict.maxTermsPerCategory", "1000"},
            {"kb-dict.searchMode", "模糊匹配"},
            {"kb-dict.dictionaryCategories", "人力资源管理\n财务管理\n技术开发\n市场营销\n法律法规"},
            // Approval / 管理员委托
            {"approval-delegate.enableAutoDelegate", "true"},
            {"approval-delegate.autoDelegateOnLeave", "true"},
            {"approval-delegate.delegateTimeoutDays", "7"},
            {"approval-delegate.remindDelegate", "true"},
            // Ambassador / 奖励规则
            {"ambassador-rules.bonusPerReferral", "300"},
            {"ambassador-rules.bonusOnHire", "1500"},
            {"ambassador-rules.pointsPerReferral", "80"},
            {"ambassador-rules.pointsPerHire", "200"},
            {"ambassador-rules.minReferralsForBonus", "3"},
            // Ambassador / 设置
            {"ambassador.openRecruitment", "true"},
            {"ambassador.requireApproval", "true"},
            {"ambassador.maxAmbassadors", "50"},
            {"ambassador.campaignRegions", "华北\n华东\n华南\n华中\n西南\n西北"},
            // Referral / 设置
            {"referral.bonusOnPassInterview", "500"},
            {"referral.bonusOnJoin", "2000"},
            {"referral.bonusOnPassProbation", "3000"},
            {"referral.requireApproval", "true"},
            {"referral.pointsPerReferral", "100"},
            {"referral.maxActiveReferrals", "10"},
            // Campus / 设置
            {"campus.interviewRounds", "3轮"},
            {"campus.autoScreen", "true"},
            {"campus.targetSchools", "清华大学\n北京大学\n复旦大学\n上海交通大学\n浙江大学"},
            {"campus.batchName", "2026秋季校招"},
            {"campus.maxOffersPerDay", "20"},
            {"campus.evaluationTemplate", "技术岗位模板"},
            // Feed / 动态设置
            {"feed.requireApproval", "true"},
            {"feed.allowAnonymous", "false"},
            {"feed.sensitiveFilter", "true"},
            {"feed.maxPostLength", "5000"},
            {"feed.pushEnabled", "true"},
            {"feed.dailyDigest", "false"},
            // Ocean / 主题设置
            {"ocean.defaultTheme", "经典蓝"},
            {"ocean.defaultLayout", "sidebar"},
            {"ocean.enableCustomThemes", "true"},
            {"ocean.autoSwitchDark", "false"},
            {"ocean.fontScale", "标准"},
            // Survey / 设置
            {"survey.allowAnonymous", "true"},
            {"survey.showResults", "调查结束后可见"},
            {"survey.defaultDuration", "30"},
            {"survey.reminderEnabled", "true"},
            {"survey.maxQuestionsPerSurvey", "50"},
            // Budget / 设置
            {"budget.approvalRequired", "true"},
            {"budget.alertThreshold", "80"},
            {"budget.fiscalYearStart", "1月"},
            {"budget.defaultCurrency", "CNY"},
            {"budget.budgetCategories", "人力成本\n办公费用\n差旅费用\n培训费用\nIT设备"},
            // ExtRef / 奖励规则
            {"extref-rules.bonusPerReferral", "500"},
            {"extref-rules.bonusOnHire", "2000"},
            {"extref-rules.bonusOnPassProbation", "3000"},
            {"extref-rules.maxBonusPerYear", "50000"},
            {"extref-rules.pointsPerReferral", "100"},
            // ExtRef / 设置
            {"extref.openRegistration", "true"},
            {"extref.requireApproval", "true"},
            {"extref.autoNotify", "true"},
            {"extref.maxRecommendations", "20"},
            // Service / 设置
            {"service.autoApproval", "true"},
            {"service.autoStamp", "false"},
            {"service.maxDailyCertificates", "50"},
            {"service.approvalRequired", "收入证明,离职证明"},
            {"service.defaultValidDays", "90"},
            {"service.templateEngine", "标准引擎"},
            // Payroll / 社保
            {"payroll-social.pensionBase", "12000"},
            {"payroll-social.medicalBase", "12000"},
            {"payroll-social.unemploymentRate", "0.5%"},
            {"payroll-social.housingFundRate", "12%"},
            // Payroll / 薪酬支付
            {"payroll-payment.paymentDay", "10"},
            {"payroll-payment.paymentMethod", "银行代发"},
            {"payroll-payment.autoGeneratePayslip", "true"},
            {"payroll-payment.payslipTemplate", "标准模板"},
            // Payroll / 激励
            {"payroll-incentive.performanceBonusEnabled", "true"},
            {"payroll-incentive.projectBonusEnabled", "true"},
            {"payroll-incentive.yearEndBonusEnabled", "true"},
            {"payroll-incentive.bonusPoolPercent", "10"},
            {"payroll-incentive.minPerformanceScore", "70"},
            // Payroll / 设置
            {"payroll.salaryStructure", "底薪+绩效"},
            {"payroll.probationSalaryPercent", "80"},
            {"payroll.overtimeEnabled", "true"},
            {"payroll.salaryConfidential", "true"},
            // Learning / 师资
            {"learning-teacher.enableCertification", "true"},
            {"learning-teacher.minTeachingHours", "20"},
            {"learning-teacher.autoEvaluate", "true"},
            {"learning-teacher.teacherLevels", "高级"},
            // Learning / 报表
            {"learning-reports.autoGenerateReport", "true"},
            {"learning-reports.reportFrequency", "每月"},
            {"learning-reports.includeCompletionRate", "true"},
            {"learning-reports.includeSatisfaction", "true"},
            // Learning / 运营
            {"learning-ops.enablePushNotification", "true"},
            {"learning-ops.enableEmailDigest", "true"},
            {"learning-ops.digestFrequency", "每周"},
            {"learning-ops.enableCommunity", "true"},
            // Learning / 设置
            {"learning.requireManagerApprove", "true"},
            {"learning.maxCoursesPerEmployee", "10"},
            {"learning.defaultTrainingHours", "40"},
            {"learning.enableSelfRegistration", "true"},
        };
        for (String[] s : settings) {
            if (systemSettingRepository.findBySettingKey(s[0]).isEmpty()) {
                systemSettingRepository.save(new SystemSetting(s[0], s[1]));
            }
        }
    }

    private void seedDictionary() {
        if (dictionaryRepository.count() > 0) return;
        List<Dictionary> items = new ArrayList<>();
        int sort = 0;

        for (String s : new String[]{"内部员工", "实习生", "劳务人员", "外部人员"})
            items.add(new Dictionary("employmentType", s, sort++));

        sort = 0;
        for (String s : new String[]{"在职", "离职", "退休", "试用", "停薪留职"})
            items.add(new Dictionary("employeeStatus", s, sort++));

        sort = 0;
        for (String s : new String[]{"北京", "上海", "广州", "深圳", "杭州", "成都", "武汉"})
            items.add(new Dictionary("workLocation", s, sort++));

        sort = 0;
        for (String s : new String[]{"固定期限", "无固定期限", "实习协议", "保密协议", "竞业协议"})
            items.add(new Dictionary("contractType", s, sort++));

        sort = 0;
        for (String s : new String[]{"active", "expired", "已终止", "待签订"})
            items.add(new Dictionary("contractStatus", s, sort++));

        sort = 0;
        for (String s : new String[]{"技术", "产品", "设计", "运营", "市场", "销售", "人事", "财务", "行政"})
            items.add(new Dictionary("jobCategory", s, sort++));

        sort = 0;
        for (String s : new String[]{"博士", "硕士", "本科", "大专", "高中", "其他"})
            items.add(new Dictionary("educationLevel", s, sort++));

        sort = 0;
        for (String s : new String[]{"身份证", "护照", "港澳通行证", "台胞证"})
            items.add(new Dictionary("idType", s, sort++));

        sort = 0;
        for (String s : new String[]{"公司", "部门", "小组", "中心", "事业部"})
            items.add(new Dictionary("orgUnitType", s, sort++));

        sort = 0;
        for (String s : new String[]{"正式员工", "外包"})
            items.add(new Dictionary("personnelType", s, sort++));

        sort = 0;
        for (String s : new String[]{"调动", "晋升", "转岗", "借调"})
            items.add(new Dictionary("transferType", s, sort++));

        sort = 0;
        for (String s : new String[]{"正常", "加班", "出差", "请假"})
            items.add(new Dictionary("attendanceType", s, sort++));

        sort = 0;
        for (String s : new String[]{"正常", "迟到", "早退", "缺勤", "请假"})
            items.add(new Dictionary("attendanceStatus", s, sort++));

        sort = 0;
        for (String s : new String[]{"年假", "事假", "病假", "婚假", "产假", "陪产假", "丧假", "调休"})
            items.add(new Dictionary("leaveType", s, sort++));

        sort = 0;
        for (String s : new String[]{"启用中", "已停用", "已归档"})
            items.add(new Dictionary("scheduleStatus", s, sort++));

        sort = 0;
        for (String s : new String[]{"待审批", "已通过", "已拒绝"})
            items.add(new Dictionary("leaveStatus", s, sort++));

        sort = 0;
        for (String s : new String[]{"正式员工", "实习生", "劳务工", "外包人员", "退休返聘", "兼职"})
            items.add(new Dictionary("personnelCategory", s, sort++));

        sort = 0;
        for (String s : new String[]{"标准工时制", "综合工时制", "不定时工时制"})
            items.add(new Dictionary("workHourSystem", s, sort++));

        sort = 0;
        for (String s : new String[]{"GPS打卡", "WiFi打卡", "考勤机", "蓝牙打卡"})
            items.add(new Dictionary("attendanceMethod", s, sort++));

        sort = 0;
        for (String s : new String[]{"男", "女"})
            items.add(new Dictionary("gender", s, sort++));

        dictionaryRepository.saveAll(items);
    }

    private void seedOceanThemes() {
        if (oceanThemeRepository.count() > 0) return;
        List<OceanTheme> themes = new ArrayList<>();
        themes.add(OceanTheme.builder().name("经典蓝").description("清爽专业的经典蓝色主题，适合日常办公").themeType("我的主题").primaryColor("#1890ff").layout("sidebar").isDefault(true).status("启用").creator("系统").build());
        themes.add(OceanTheme.builder().name("暗夜模式").description("护眼的深色主题，适合长时间工作").themeType("我的主题").primaryColor("#1a1a2e").layout("sidebar").isDefault(false).status("启用").creator("王建国").build());
        themes.add(OceanTheme.builder().name("清新绿").description("自然舒适的绿色主题，缓解视觉疲劳").themeType("我的主题").primaryColor("#4caf50").layout("top").isDefault(false).status("启用").creator("李明").build());
        themes.add(OceanTheme.builder().name("中国红").description("喜庆热烈的红色主题").themeType("系统主题").primaryColor("#e74c3c").layout("sidebar").isDefault(false).status("启用").creator("系统").build());
        themes.add(OceanTheme.builder().name("科技紫").description("富有科技感的紫色主题").themeType("系统主题").primaryColor("#7c3aed").layout("sidebar").isDefault(false).status("启用").creator("系统").build());
        themes.add(OceanTheme.builder().name("日落橙").description("温暖活力的橙色主题，激发创造力").themeType("系统主题").primaryColor("#f59e0b").layout("sidebar").isDefault(false).status("启用").creator("系统").build());
        themes.add(OceanTheme.builder().name("深海蓝").description("沉稳大气的深蓝主题，适合商务场景").themeType("系统主题").primaryColor("#1e3a5f").layout("top").isDefault(false).status("启用").creator("系统").build());
        themes.add(OceanTheme.builder().name("极简白").description("干净利落的白色主题，减少视觉干扰").themeType("系统主题").primaryColor("#ffffff").layout("sidebar").isDefault(false).status("启用").creator("系统").build());
        oceanThemeRepository.saveAll(themes);
    }

    private void seedDomainMappings() {
        if (domainMappingRepository.count() > 0) return;
        List<DomainMapping> mappings = new ArrayList<>();
        mappings.add(DomainMapping.builder().domain("api.italent.cn").targetUrl("http://192.168.1.100:8080").protocol("http").port(8080).environment("生产环境").description("内部API网关").status("启用").build());
        mappings.add(DomainMapping.builder().domain("oa.italent.cn").targetUrl("https://oa.internal.cn").protocol("https").port(443).environment("生产环境").description("OA系统").status("启用").build());
        mappings.add(DomainMapping.builder().domain("cdn.italent.cn").targetUrl("https://cdn.italent.cn").protocol("https").port(443).environment("生产环境").description("CDN资源").status("启用").build());
        mappings.add(DomainMapping.builder().domain("smtp.italent.cn").targetUrl("smtp://mail.italent.cn:25").protocol("smtp").port(25).environment("生产环境").description("邮件服务").status("启用").build());
        mappings.add(DomainMapping.builder().domain("sso.italent.cn").targetUrl("https://auth.italent.cn/sso").protocol("https").port(443).environment("生产环境").description("单点登录").status("启用").build());
        mappings.add(DomainMapping.builder().domain("wiki.italent.cn").targetUrl("http://192.168.1.101:3000").protocol("http").port(3000).environment("生产环境").description("内部文档Wiki平台").status("启用").build());
        mappings.add(DomainMapping.builder().domain("expense.italent.cn").targetUrl("https://expense.internal.cn").protocol("https").port(443).environment("生产环境").description("费用报销系统").status("启用").build());
        mappings.add(DomainMapping.builder().domain("dev.api.italent.cn").targetUrl("http://192.168.2.100:8080").protocol("http").port(8080).environment("开发环境").description("开发环境API网关").status("启用").build());
        domainMappingRepository.saveAll(mappings);
    }

    private void seedApiEndpoints() {
        if (apiEndpointRepository.count() > 0) return;
        List<ApiEndpointEntity> endpoints = new ArrayList<>();
        endpoints.add(ApiEndpointEntity.builder().name("获取员工列表").path("/api/employees").method("GET").module("员工管理").description("分页查询员工信息").version("v1.0").status("启用").build());
        endpoints.add(ApiEndpointEntity.builder().name("创建员工").path("/api/employees").method("POST").module("员工管理").description("新增员工记录").version("v1.0").status("启用").build());
        endpoints.add(ApiEndpointEntity.builder().name("更新员工信息").path("/api/employees/{id}").method("PUT").module("员工管理").description("修改员工基本信息").version("v1.0").status("启用").build());
        endpoints.add(ApiEndpointEntity.builder().name("删除员工").path("/api/employees/{id}").method("DELETE").module("员工管理").description("删除员工记录").version("v1.0").status("启用").build());
        endpoints.add(ApiEndpointEntity.builder().name("获取考勤记录").path("/api/attendance").method("GET").module("考勤管理").description("查询考勤打卡数据").version("v1.0").status("启用").build());
        endpoints.add(ApiEndpointEntity.builder().name("打卡签到").path("/api/attendance/check-in").method("POST").module("考勤管理").description("员工打卡签到").version("v1.0").status("启用").build());
        endpoints.add(ApiEndpointEntity.builder().name("提交请假申请").path("/api/attendance/leaves").method("POST").module("假期管理").description("提交请假申请记录").version("v1.0").status("启用").build());
        endpoints.add(ApiEndpointEntity.builder().name("获取组织架构").path("/api/organization/tree").method("GET").module("组织管理").description("获取公司组织架构树").version("v1.0").status("启用").build());
        endpoints.add(ApiEndpointEntity.builder().name("获取薪酬记录").path("/api/salary").method("GET").module("薪酬管理").description("查询员工薪资明细").version("v1.0").status("启用").build());
        endpoints.add(ApiEndpointEntity.builder().name("导出薪酬报表").path("/api/salary/export").method("GET").module("薪酬管理").description("导出指定月份薪酬汇总报表").version("v1.0").status("启用").build());
        endpoints.add(ApiEndpointEntity.builder().name("获取合同列表").path("/api/contracts").method("GET").module("合同管理").description("分页查询员工合同信息").version("v1.0").status("启用").build());
        endpoints.add(ApiEndpointEntity.builder().name("获取招聘需求").path("/api/recruit/demands").method("GET").module("招聘管理").description("查询招聘需求列表").version("v1.0").status("启用").build());
        endpoints.add(ApiEndpointEntity.builder().name("审批请假申请").path("/api/attendance/leaves/{id}/approve").method("PUT").module("假期管理").description("审批员工的请假申请").version("v1.0").status("启用").build());
        endpoints.add(ApiEndpointEntity.builder().name("获取动态列表").path("/api/feed/posts").method("GET").module("动态管理").description("分页获取企业动态").version("v1.0").status("启用").build());
        endpoints.add(ApiEndpointEntity.builder().name("获取审批流程").path("/api/approval/flows").method("GET").module("审批管理").description("获取审批流程配置列表").version("v1.0").status("启用").build());
        apiEndpointRepository.saveAll(endpoints);
    }

    private void seedQuestionnaires() {
        if (questionnaireRepository.count() > 0) return;
        List<Questionnaire> questionnaires = new ArrayList<>();
        questionnaires.add(Questionnaire.builder().name("入职满意度调查").description("新员工入职一个月后对岗位、团队、文化的满意度调查").questionnaireType("入职评估").questionCount(20).targetAudience("入职1-3个月新员工").deadline("2026-06-30").status("启用").build());
        questionnaires.add(Questionnaire.builder().name("培训效果评估").description("培训结束后对课程内容、讲师水平、组织安排的反馈").questionnaireType("培训评估").questionCount(15).targetAudience("参加培训员工").deadline("2026-07-15").status("启用").build());
        questionnaires.add(Questionnaire.builder().name("360度评估问卷").description("多维度领导力和能力评估，包括上级、同级、下级评价").questionnaireType("综合评估").questionCount(30).targetAudience("经理级以上").deadline("2026-08-01").status("启用").build());
        questionnaires.add(Questionnaire.builder().name("离职面谈问卷").description("了解员工离职原因、对公司的建议和意见").questionnaireType("离职评估").questionCount(12).targetAudience("离职员工").deadline("2026-12-31").status("启用").build());
        questionnaires.add(Questionnaire.builder().name("试用期考核评价").description("试用期员工工作表现、能力态度、发展潜力评估").questionnaireType("考核评估").questionCount(18).targetAudience("试用期员工").deadline("2026-09-30").status("启用").build());
        questionnaires.add(Questionnaire.builder().name("管理能力自评问卷").description("管理者对自身领导力、决策力、沟通能力的自我评估").questionnaireType("管理评估").questionCount(25).targetAudience("主管级以上").deadline("2026-07-31").status("启用").build());
        questionnaires.add(Questionnaire.builder().name("员工敬业度调查").description("评估员工对组织的敬业程度和工作投入感，识别影响敬业度的关键因素").questionnaireType("敬业度调查").questionCount(28).targetAudience("全体员工").deadline("2026-08-31").status("启用").build());
        questionnaires.add(Questionnaire.builder().name("跨部门协作评估").description("评估跨部门项目协作中的沟通效率、资源协调和协作效果").questionnaireType("协作评估").questionCount(16).targetAudience("跨部门项目成员").deadline("2026-09-15").status("启用").build());
        questionnaireRepository.saveAll(questionnaires);
    }

    private void seedArchiveRecords() {
        if (archiveRecordRepository.count() > 0) return;
        List<ArchiveRecord> records = new ArrayList<>();
        records.add(ArchiveRecord.builder().archiveName("员工档案2025").sourceModule("员工管理").dataType("基础信息").recordCount(500L).archiveDate("2025-12-31").retentionPeriod("永久").storageLocation("/data/archive/employee_2025").status("已完成").operator("王建国").build());
        records.add(ArchiveRecord.builder().archiveName("薪酬历史2024").sourceModule("薪酬管理").dataType("薪资记录").recordCount(6000L).archiveDate("2024-12-31").retentionPeriod("10年").storageLocation("/data/archive/salary_2024").status("已完成").operator("吴婷").build());
        records.add(ArchiveRecord.builder().archiveName("考勤记录2025H1").sourceModule("考勤管理").dataType("打卡数据").recordCount(50000L).archiveDate("2025-06-30").retentionPeriod("5年").storageLocation("/data/archive/attendance_2025h1").status("已完成").operator("李明").build());
        records.add(ArchiveRecord.builder().archiveName("合同归档2025").sourceModule("合同管理").dataType("劳动合同").recordCount(200L).archiveDate("2025-12-31").retentionPeriod("离职后2年").storageLocation("/data/archive/contract_2025").status("进行中").operator("冯雪").build());
        records.add(ArchiveRecord.builder().archiveName("招聘记录2025Q4").sourceModule("招聘管理").dataType("招聘数据").recordCount(1200L).archiveDate("2025-12-31").retentionPeriod("3年").storageLocation("/data/archive/recruit_2025q4").status("已完成").operator("孙丽").build());
        records.add(ArchiveRecord.builder().archiveName("培训记录2025").sourceModule("培训管理").dataType("培训数据").recordCount(800L).archiveDate("2025-12-31").retentionPeriod("5年").storageLocation("/data/archive/training_2025").status("已完成").operator("张小红").build());
        records.add(ArchiveRecord.builder().archiveName("操作日志2025H2").sourceModule("系统管理").dataType("操作日志").recordCount(35000L).archiveDate("2025-12-31").retentionPeriod("3年").storageLocation("/data/archive/oplog_2025h2").status("已完成").operator("赵强").build());
        records.add(ArchiveRecord.builder().archiveName("审批记录2025年度").sourceModule("审批管理").dataType("审批数据").recordCount(8500L).archiveDate("2025-12-31").retentionPeriod("5年").storageLocation("/data/archive/approval_2025").status("已完成").operator("冯雪").build());
        records.add(ArchiveRecord.builder().archiveName("绩效数据2024").sourceModule("绩效管理").dataType("绩效记录").recordCount(2400L).archiveDate("2024-12-31").retentionPeriod("永久").storageLocation("/data/archive/performance_2024").status("已完成").operator("陆建").build());
        records.add(ArchiveRecord.builder().archiveName("社保数据2024年度").sourceModule("薪酬管理").dataType("社保记录").recordCount(7200L).archiveDate("2024-12-31").retentionPeriod("15年").storageLocation("/data/archive/social_insurance_2024").status("已完成").operator("乔芬").build());
        archiveRecordRepository.saveAll(records);
    }

    private void seedAICoachSessions() {
        if (aiCoachSessionRepository.count() > 0) return;

        List<AICoachSession> sessions = new ArrayList<>();

        sessions.add(AICoachSession.builder()
                .title("面试技巧训练").scenario("模拟真实面试场景")
                .description("通过AI模拟面试官，帮助学员提升面试应对能力，涵盖常见问题、行为面试、压力面试等多种场景")
                .difficulty("中级").duration(60).tags("面试,技巧,模拟").status("已发布").build());
        sessions.add(AICoachSession.builder()
                .title("管理沟通").scenario("管理沟通场景演练")
                .description("模拟管理者与下属的一对一沟通、绩效面谈、冲突处理等场景，提升管理者的沟通能力")
                .difficulty("高级").duration(45).tags("管理,沟通,领导力").status("已发布").build());
        sessions.add(AICoachSession.builder()
                .title("团队协作").scenario("跨部门协作场景")
                .description("模拟跨部门项目协作中的沟通与协调场景，培养团队合作精神和解决冲突的能力")
                .difficulty("初级").duration(30).tags("团队,协作,沟通").status("已发布").build());
        sessions.add(AICoachSession.builder()
                .title("技术面试模拟").scenario("技术面试场景")
                .description("模拟技术面试流程，包括算法题、系统设计、代码审查等环节，提供实时反馈和改进建议")
                .difficulty("高级").duration(90).tags("技术,面试,算法").status("已发布").build());
        sessions.add(AICoachSession.builder()
                .title("职业规划辅导").scenario("职业发展规划场景")
                .description("通过AI对话引导学员梳理个人优势、职业兴趣和发展方向，制定个性化的职业发展规划")
                .difficulty("初级").duration(40).tags("职业规划,发展,辅导").status("草稿").build());

        aiCoachSessionRepository.saveAll(sessions);
    }

    private void seedMrsenQAs() {
        if (mrsenQARepository.count() > 0) return;

        List<MrsenQA> qas = new ArrayList<>();

        qas.add(MrsenQA.builder()
                .question("公司年假如何计算？")
                .answer("根据公司规定，员工入职满1年后享有5天年假，满5年后每年增加1天，最多不超过15天。年假按自然年计算，当年未休完的年假可延期至次年3月31日。")
                .category("HR政策").tags("年假,休假,HR政策").author("HR管理员").viewCount(320).status("已发布").build());
        qas.add(MrsenQA.builder()
                .question("加班工资如何计算？")
                .answer("工作日加班按1.5倍工资计算，休息日加班按2倍工资计算，法定节假日加班按3倍工资计算。加班需提前申请并经直属上级审批。")
                .category("薪酬福利").tags("加班,工资,薪酬").author("薪酬专员").viewCount(480).status("已发布").build());
        qas.add(MrsenQA.builder()
                .question("绩效考核结果如何影响晋升？")
                .answer("绩效考核结果是晋升的重要参考依据。连续两个季度绩效评定为A级的员工，将进入晋升候选池。晋升还需结合能力评估、岗位空缺和部门推荐等因素综合评定。")
                .category("绩效考核").tags("绩效,晋升,考核").author("绩效经理").viewCount(250).status("已发布").build());
        qas.add(MrsenQA.builder()
                .question("公司提供哪些培训资源？")
                .answer("公司为员工提供丰富的培训资源，包括：线上学习平台2000+课程、定期内部讲座、外部培训机会（年度预算内）、导师辅导计划、认证考试费用补贴等。员工可通过OA系统申请培训。")
                .category("培训发展").tags("培训,学习,发展").author("培训专员").viewCount(180).status("已发布").build());
        qas.add(MrsenQA.builder()
                .question("招聘流程需要多久？")
                .answer("标准招聘流程从发布职位到发出offer通常需要2-4周。流程包括：需求确认(1-2天)、简历筛选(3-5天)、初试(3-5天)、复试(3-5天)、背景调查(2-3天)、offer审批(2-3天)。")
                .category("招聘流程").tags("招聘,流程,面试").author("招聘专员").viewCount(150).status("已发布").build());
        qas.add(MrsenQA.builder()
                .question("企业文化活动有哪些？")
                .answer("公司定期组织各类文化活动：每季度一次团建活动、月度生日会、年度年会、节日庆祝活动、兴趣社团（篮球、羽毛球、瑜伽等）、公益活动（每半年一次）。欢迎积极报名参加！")
                .category("企业文化").tags("文化,活动,团建").author("企业文化专员").viewCount(210).status("已发布").build());

        mrsenQARepository.saveAll(qas);
    }

    private void seedSurveys() {
        if (surveyRepository.count() > 0) return;

        List<Survey> surveys = new ArrayList<>();

        surveys.add(Survey.builder()
                .title("年度员工满意度调查").description("全面了解员工对公司管理、工作环境、薪酬福利、职业发展等方面的满意度，为改进管理提供依据")
                .surveyType("满意度调查").startDate("2025-12-01").endDate("2025-12-31")
                .targetAudience("全体员工").questionCount(50).responseCount(856).status("进行中").build());
        surveys.add(Survey.builder()
                .title("季度工作状态调查").description("了解员工当前的工作状态、压力水平和工作负荷，及时发现潜在问题并提供支持")
                .surveyType("工作状态调查").startDate("2025-10-01").endDate("2025-10-15")
                .targetAudience("全体员工").questionCount(20).responseCount(920).status("已结束").build());
        surveys.add(Survey.builder()
                .title("培训需求调查").description("收集员工对培训内容、形式和时间安排的需求，为制定下一年度培训计划提供参考")
                .surveyType("需求调查").startDate("2025-11-01").endDate("2025-11-20")
                .targetAudience("全体员工").questionCount(15).responseCount(680).status("已结束").build());
        surveys.add(Survey.builder()
                .title("团队协作评估调查").description("评估各部门内部的团队协作状况，包括沟通效率、分工协作、相互支持等维度")
                .surveyType("评估调查").startDate("2025-09-15").endDate("2025-09-30")
                .targetAudience("研发中心,产品部").questionCount(25).responseCount(340).status("已结束").build());
        surveys.add(Survey.builder()
                .title("领导力评估调查").description("对中高层管理者进行360度领导力评估，包括战略思维、团队建设、决策能力等维度")
                .surveyType("评估调查").startDate("2025-11-15").endDate("2025-12-05")
                .targetAudience("经理及以上").questionCount(40).responseCount(120).status("进行中").build());
        surveys.add(Survey.builder()
                .title("薪酬福利满意度调查").description("了解员工对当前薪酬水平、福利政策、激励机制的满意度，对标行业水平提出优化建议")
                .surveyType("满意度调查").startDate("2025-10-20").endDate("2025-11-10")
                .targetAudience("全体员工").questionCount(30).responseCount(750).status("已结束").build());
        surveys.add(Survey.builder()
                .title("组织文化感知调查").description("了解员工对公司使命愿景、价值观的理解和认同程度，评估企业文化落地效果")
                .surveyType("文化调查").startDate("2026-01-05").endDate("2026-01-20")
                .targetAudience("全体员工").questionCount(22).responseCount(610).status("已结束").build());
        surveys.add(Survey.builder()
                .title("远程办公体验调查").description("收集员工对混合办公模式的反馈，包括远程协作工具、效率和Work-Life Balance等方面")
                .surveyType("办公体验调查").startDate("2026-02-01").endDate("2026-02-15")
                .targetAudience("全体员工").questionCount(18).responseCount(780).status("已结束").build());
        surveys.add(Survey.builder()
                .title("绩效管理优化调查").description("了解员工对当前绩效管理体系的意见，包括目标设定、评估公正性、反馈及时性等")
                .surveyType("优化建议调查").startDate("2026-03-10").endDate("2026-03-25")
                .targetAudience("全体员工").questionCount(25).responseCount(540).status("已结束").build());
        surveys.add(Survey.builder()
                .title("DEI多元化包容性调查").description("评估公司在多元化、公平性和包容性方面的现状，收集员工真实感受和改进建议")
                .surveyType("文化调查").startDate("2026-04-01").endDate("2026-04-20")
                .targetAudience("全体员工").questionCount(32).responseCount(430).status("进行中").build());

        surveyRepository.saveAll(surveys);
    }

    private void seedSurveyTemplates() {
        if (surveyTemplateRepository.count() > 0) return;

        List<SurveyTemplate> templates = new ArrayList<>();

        templates.add(SurveyTemplate.builder()
                .name("员工满意度调查模板").description("标准化的员工满意度调查问卷模板，涵盖工作环境、薪酬福利、职业发展、管理效能、企业文化等维度")
                .category("满意度").questionCount(50).useCount(120).status("已发布").build());
        templates.add(SurveyTemplate.builder()
                .name("新员工入职体验调查模板").description("针对入职三个月内新员工的体验调查，了解入职培训、团队融入、工作适应等方面的情况")
                .category("入职体验").questionCount(20).useCount(85).status("已发布").build());
        templates.add(SurveyTemplate.builder()
                .name("培训效果评估模板").description("培训后的效果评估问卷，包括培训内容实用性、讲师水平、组织安排、学习收获等评价维度")
                .category("培训评估").questionCount(15).useCount(200).status("已发布").build());
        templates.add(SurveyTemplate.builder()
                .name("离职面谈问卷模板").description("标准化的离职面谈问卷，了解离职原因、工作体验、改进建议等，为公司优化管理提供参考")
                .category("离职访谈").questionCount(25).useCount(60).status("已发布").build());
        templates.add(SurveyTemplate.builder()
                .name("绩效面谈反馈模板").description("绩效考核后的一对一面谈反馈收集模板，帮助管理者了解员工对考核结果和面谈过程的感受")
                .category("绩效反馈").questionCount(10).useCount(150).status("草稿").build());

        surveyTemplateRepository.saveAll(templates);
    }

    private void seedAmbassadors() {
        if (ambassadorRepository.count() > 0) return;

        List<Ambassador> ambassadors = new ArrayList<>();
        String[] names = {"张明", "李婷", "王浩", "陈雪", "刘洋", "赵敏", "周杰", "吴芳", "郑宇", "钱静", "孙磊", "马丽", "黄刚", "林洁", "何强"};
        String[] schools = {"清华大学", "北京大学", "复旦大学", "上海交通大学", "浙江大学", "南京大学", "武汉大学", "中山大学", "哈尔滨工业大学", "西安交通大学", "中国科学技术大学", "同济大学", "南开大学", "厦门大学", "华中科技大学"};
        String[] grades = {"大三", "研一", "大四", "研二"};
        String[] majors = {"计算机科学", "工商管理", "金融学", "人力资源", "市场营销", "电子工程", "数据科学", "人工智能"};
        String[] phones = {"13901010001", "13901010002", "13901010003", "13901010004", "13901010005", "13901010006", "13901010007", "13901010008", "13901010009", "13901010010", "13901010011", "13901010012", "13901010013", "13901010014", "13901010015"};

        for (int i = 0; i < 15; i++) {
            String status = i < 12 ? "活跃" : "待审核";
            ambassadors.add(Ambassador.builder()
                    .name(names[i])
                    .school(schools[i])
                    .grade(grades[i % grades.length])
                    .major(majors[i % majors.length])
                    .phone(phones[i])
                    .status(status)
                    .referralCount(5 + (int) (Math.random() * 46))
                    .points(100 + (int) (Math.random() * 701))
                    .totalBonus(500.0 + Math.random() * 4500.0)
                    .joinDate(String.format("2025-%02d-%02d", 1 + (int) (Math.random() * 12), 1 + (int) (Math.random() * 28)))
                    .build());
        }
        ambassadorRepository.saveAll(ambassadors);
    }

    private void seedReferralRecords() {
        if (referralRecordRepository.count() > 0) return;

        List<ReferralRecord> records = new ArrayList<>();
        String[] referrers = {"王建国", "李明", "张伟", "刘芳", "陈强", "杨柳", "赵磊", "黄敏", "周涛", "吴霞"};
        String[] candidates = {"郑海", "钱晓东", "孙丽华", "李刚", "王芳", "张敏", "刘强", "陈明", "杨洋", "赵静", "周伟", "吴磊", "马超", "黄丽", "林峰", "何敏", "胡涛", "朱婷", "徐亮", "郭峰"};
        String[] positions = {"Java开发工程师", "产品经理", "前端工程师", "数据分析师", "测试工程师", "UI设计师", "运维工程师"};
        String[] interviewStatuses = {"面试中", "已通过", "未通过", "待安排"};
        String[] offerStatuses = {"未发放", "已发放", "已接受", "已拒绝"};
        String[] bonusStatuses = {"待发放", "已发放", "已发放", "待发放", "不适用"};

        for (int i = 0; i < 20; i++) {
            String interviewStatus = interviewStatuses[i % interviewStatuses.length];
            String offerStatus = offerStatuses[i % offerStatuses.length];
            String bonusStatus = bonusStatuses[i % bonusStatuses.length];
            records.add(ReferralRecord.builder()
                    .referrerName(referrers[i % referrers.length])
                    .candidateName(candidates[i])
                    .position(positions[i % positions.length])
                    .referralDate(String.format("2025-%02d-%02d", 1 + (int) (Math.random() * 12), 1 + (int) (Math.random() * 28)))
                    .interviewStatus(interviewStatus)
                    .offerStatus(offerStatus)
                    .bonusAmount("已接受".equals(offerStatus) ? 1000.0 + Math.random() * 2000.0 : 0.0)
                    .bonusStatus(bonusStatus)
                    .points(50 + (int) (Math.random() * 151))
                    .build());
        }
        referralRecordRepository.saveAll(records);
    }

    private void seedLearningResources() {
        if (learningResourceRepository.count() > 0) return;

        List<LearningResource> resources = new ArrayList<>();
        String[][] data = {
                {"Java高级编程实战", "深入讲解Java并发编程、JVM调优、Spring框架高级特性，帮助开发者提升核心竞争力", "视频课程", "https://learning.example.com/java-advanced", "8小时", "张老师", "已发布", "技术开发", "3500"},
                {"领导力提升训练营", "系统化的领导力培养课程，涵盖团队管理、决策能力、沟通协调等核心模块", "视频课程", "https://learning.example.com/leadership", "4小时", "李教授", "已发布", "管理能力", "2800"},
                {"项目管理PMP认证", "基于PMBOK第七版的项目管理知识体系，覆盖PMP认证考试全部考点", "在线直播", "https://learning.example.com/pmp", "2小时30分", "王导师", "已发布", "管理能力", "4200"},
                {"Python数据分析", "使用Pandas、NumPy、Matplotlib进行数据处理、分析和可视化", "视频课程", "https://learning.example.com/python-data", "6小时", "刘总监", "已发布", "技术开发", "5100"},
                {"OKR目标管理", "OKR方法论与实践指南，帮助团队设定和跟踪目标与关键结果", "文档资料", "https://learning.example.com/okr", "1小时", "杨经理", "已发布", "管理能力", "1800"},
                {"高效沟通技巧", "职场沟通的实用技巧，包括向上汇报、跨部门协作、冲突处理等", "视频课程", "https://learning.example.com/communication", "3小时", "陈讲师", "已发布", "职业素养", "2200"},
                {"微服务架构设计", "从单体到微服务的演进之路，涵盖服务拆分、通信、治理等核心主题", "视频课程", "https://learning.example.com/microservices", "10小时", "张老师", "草稿", "技术开发", "800"},
                {"招聘面试技巧", "结构化面试方法论，提升面试官的评估准确性和候选人体验", "文档资料", "https://learning.example.com/interview-tips", "2小时", "赵总监", "已发布", "职业素养", "1600"},
                {"财务基础入门", "非财务人员的财务管理课程，读懂三张报表做好预算管理", "视频课程", "https://learning.example.com/finance-basic", "5小时", "孙老师", "已发布", "职业素养", "950"},
                {"数据安全与合规", "GDPR、个人信息保护法等法规解读与合规实践", "在线直播", "https://learning.example.com/data-security", "1小时30分", "周专家", "已发布", "技术开发", "3100"},
                {"产品思维训练", "以用户为中心的产品设计与迭代方法论，培养产品化思维", "视频课程", "https://learning.example.com/product-thinking", "7小时", "吴导师", "草稿", "管理能力", "1200"},
                {"敏捷开发实战", "Scrum和Kanban实战指南，帮助团队提升交付效率和质量", "文档资料", "https://learning.example.com/agile", "3小时", "钱教练", "已发布", "技术开发", "2600"},
        };

        for (String[] d : data) {
            resources.add(LearningResource.builder()
                    .title(d[0]).description(d[1]).resourceType(d[2]).url(d[3])
                    .duration(d[4]).teacher(d[5]).status(d[6]).category(d[7])
                    .viewCount(Integer.parseInt(d[8]))
                    .build());
        }
        learningResourceRepository.saveAll(resources);
    }

    private void seedTrainingPlans() {
        if (trainingPlanRepository.count() > 0) return;

        List<TrainingPlan> plans = new ArrayList<>();
        String[][] data = {
                {"2025新员工入职培训", "面向2025年新入职员工的全方位培训，包括企业文化、制度规范、岗位技能等", "2025-03-01", "2025-03-15", "新员工", "已完成", "张总监", "120"},
                {"技术骨干提升计划", "针对技术团队核心骨干的进阶培训，涵盖架构设计、系统优化等高阶主题", "2025-04-01", "2025-09-30", "技术团队", "进行中", "李总", "45"},
                {"管理梯队培养计划", "培养中层管理者的领导力和综合管理能力，为公司储备管理人才", "2025-02-01", "2025-12-31", "管理层", "进行中", "王经理", "30"},
                {"校招生融入计划", "针对校园招聘应届生的融入与成长计划，帮助快速完成角色转换", "2025-07-01", "2025-12-31", "应届生", "计划中", "赵总监", "200"},
                {"PMP认证培训", "组织项目管理人员参加PMP认证考试的系统培训", "2025-05-01", "2025-08-31", "项目经理", "进行中", "陈经理", "25"},
                {"领导力发展项目", "高层管理者的领导力提升项目，包含战略思维、组织变革等模块", "2025-01-01", "2025-06-30", "管理层", "已完成", "杨总", "15"},
                {"跨部门协作培训", "提升跨部门沟通与协作效率的专项培训", "2025-06-01", "2025-06-30", "全体员工", "计划中", "周总监", "80"},
                {"数字化转型培训", "面向全员的数字化素养提升，包括AI工具应用、数字化思维等", "2025-03-01", "2026-03-01", "全体员工", "进行中", "吴总", "150"},
        };

        for (String[] d : data) {
            plans.add(TrainingPlan.builder()
                    .name(d[0]).description(d[1]).startDate(d[2]).endDate(d[3])
                    .targetAudience(d[4]).status(d[5]).owner(d[6])
                    .participantCount(Integer.parseInt(d[7]))
                    .build());
        }
        trainingPlanRepository.saveAll(plans);
    }

    private void seedTrainingImplementations() {
        if (trainingImplementationRepository.count() > 0) return;

        List<TrainingImplementation> impls = new ArrayList<>();
        String[][] data = {
                {"1", "2025新员工入职培训", "第1期-线下集训营", "张总监", "培训室A", "2025-03-01", "2025-03-05", "已完成", "30", "30", "好评"},
                {"1", "2025新员工入职培训", "第2期-线上班", "张总监", "线上-腾讯会议", "2025-03-08", "2025-03-12", "已完成", "25", "30", "好评"},
                {"2", "技术骨干提升计划", "架构设计集训营", "李总", "多功能厅", "2025-04-15", "2025-04-19", "已完成", "20", "25", "好评"},
                {"2", "技术骨干提升计划", "系统优化工作坊", "李总", "培训室B", "2025-06-10", "2025-06-14", "进行中", "15", "20", "中评"},
                {"3", "管理梯队培养计划", "第1期领导力训练营", "王经理", "培训室A", "2025-02-15", "2025-02-20", "已完成", "12", "15", "好评"},
                {"3", "管理梯队培养计划", "第2期管理实战", "王经理", "线上-腾讯会议", "2025-05-10", "2025-05-14", "进行中", "10", "15", null},
                {"5", "PMP认证培训", "考前冲刺班", "陈经理", "培训室B", "2025-07-01", "2025-07-05", "待开始", "0", "25", null},
                {"6", "领导力发展项目", "战略思维研讨会", "杨总", "多功能厅", "2025-01-10", "2025-01-12", "已完成", "15", "15", "好评"},
                {"8", "数字化转型培训", "AI工具实战工作坊", "吴总", "线上-腾讯会议", "2025-05-20", "2025-05-22", "进行中", "50", "60", "好评"},
                {"8", "数字化转型培训", "数字化思维训练营", "吴总", "线上-腾讯会议", "2025-08-10", "2025-08-14", "待开始", "0", "60", null},
                {"4", "校招生融入计划", "校招生启航训练营", "赵总监", "多功能厅", "2025-07-10", "2025-07-25", "待开始", "0", "50", null},
                {"7", "跨部门协作培训", "协作沟通工作坊", "周总监", "线上-腾讯会议", "2025-06-10", "2025-06-12", "待开始", "0", "40", null},
        };

        for (String[] d : data) {
            impls.add(TrainingImplementation.builder()
                    .planId(Long.parseLong(d[0])).planName(d[1]).sessionName(d[2])
                    .trainer(d[3]).location(d[4]).startDate(d[5]).endDate(d[6])
                    .status(d[7]).attendeeCount(Integer.parseInt(d[8]))
                    .maxAttendees(Integer.parseInt(d[9])).feedback(d[10])
                    .build());
        }
        trainingImplementationRepository.saveAll(impls);
    }

    private void seedExams() {
        if (examRepository.count() > 0) return;

        List<Exam> exams = new ArrayList<>();
        String[][] data = {
                {"Java基础认证考试", "考察Java核心编程能力的标准化认证考试，涵盖集合、多线程、JVM等知识点", "在线考试", "120", "100", "60", "已结束", "150", "132"},
                {"PMP模拟考试", "按照PMP考试标准设计的模拟测试，帮助考生检验备考水平", "在线考试", "180", "100", "70", "已结束", "80", "56"},
                {"安全合规考试", "企业信息安全与法规合规知识的考核，全员必考", "在线考试", "60", "100", "80", "进行中", "300", "250"},
                {"入职考核", "新员工入职培训后的综合能力考核", "在线考试", "90", "100", "60", "已结束", "120", "108"},
                {"领导力评估", "管理者领导力水平360度评估测试", "实操考核", "60", "100", "70", "已发布", "0", "0"},
                {"数据分析师认证", "数据分析和处理能力的专业认证考试", "在线考试", "120", "100", "75", "进行中", "60", "42"},
                {"OKR考核", "OKR方法论掌握程度的考核测试", "在线考试", "30", "100", "60", "已结束", "200", "175"},
                {"技术能力评估", "技术团队综合技术能力的评估考试", "线下考试", "90", "100", "65", "已结束", "45", "38"},
                {"产品经理认证", "产品经理岗位专业知识和技能的认证考试", "在线考试", "60", "100", "70", "已发布", "0", "0"},
                {"项目管理基础", "项目管理基础知识考核，覆盖PMBOK核心概念", "在线考试", "60", "100", "60", "已结束", "100", "85"},
        };

        for (String[] d : data) {
            exams.add(Exam.builder()
                    .title(d[0]).description(d[1]).examType(d[2])
                    .duration(Integer.parseInt(d[3])).totalScore(Integer.parseInt(d[4]))
                    .passScore(Integer.parseInt(d[5])).status(d[6])
                    .participantCount(Integer.parseInt(d[7])).passCount(Integer.parseInt(d[8]))
                    .build());
        }
        examRepository.saveAll(exams);
    }

    private void seedCadreProfiles() {
        if (cadreProfileRepository.count() > 0) return;

        List<CadreProfile> profiles = new ArrayList<>();
        String[][] data = {
                {"王建国", "技术部", "技术总监", "高层", "2023-01-15", "2026-01-14", "优秀", "在任"},
                {"李明", "产品部", "产品总监", "高层", "2023-03-01", "2026-02-28", "良好", "在任"},
                {"张伟", "技术部", "部门经理", "中层", "2024-01-01", "2027-01-01", "优秀", "在任"},
                {"刘芳", "市场部", "市场总监", "高层", "2022-06-01", "2025-06-01", "优秀", "任期将满"},
                {"陈强", "人力资源部", "HR总监", "高层", "2023-07-15", "2026-07-14", "良好", "在任"},
                {"杨柳", "财务部", "财务总监", "高层", "2024-01-01", "2027-01-01", "合格", "在任"},
                {"赵磊", "运营部", "运营总监", "高层", "2023-09-01", "2026-08-31", "优秀", "在任"},
                {"黄敏", "技术部", "项目经理", "中层", "2024-03-15", "2027-03-14", "良好", "在任"},
                {"周涛", "产品部", "团队负责人", "基层", "2024-06-01", "2027-05-31", "优秀", "在任"},
                {"吴霞", "技术部", "团队负责人", "基层", "2024-08-01", "2027-07-31", "合格", "在任"},
                {"郑宇", "市场部", "部门经理", "中层", "2023-04-01", "2026-03-31", "良好", "在任"},
                {"钱晓东", "人力资源部", "项目经理", "中层", "2024-02-01", "2027-01-31", "优秀", "在任"},
        };

        for (String[] d : data) {
            profiles.add(CadreProfile.builder()
                    .name(d[0]).department(d[1]).position(d[2]).cadreLevel(d[3])
                    .appointmentDate(d[4]).termEndDate(d[5]).performanceRating(d[6]).status(d[7])
                    .build());
        }
        cadreProfileRepository.saveAll(profiles);
    }

    private void seedInterviewStandards() {
        if (interviewStandardRepository.count() > 0) return;

        List<InterviewStandard> standards = new ArrayList<>();
        String[][] data = {
                {"技术面试标准", "针对技术岗位候选人的面试评估标准，涵盖技术能力、项目经验、架构思维等维度",
                        "技术岗", "1. 技术基础能力(30%): 编程语言掌握程度、数据结构与算法理解\n2. 项目经验(25%): 项目复杂度、角色贡献、技术选型合理性\n3. 架构设计能力(20%): 系统设计、高可用、可扩展性\n4. 问题解决能力(15%): 逻辑思维、调试能力、创新意识\n5. 沟通表达(10%): 技术方案表达清晰度", "启用"},
                {"产品面试标准", "针对产品经理岗位候选人的面试评估标准",
                        "产品岗", "1. 产品思维(30%): 用户洞察、需求分析、产品规划\n2. 数据分析能力(25%): 数据驱动决策、指标设定\n3. 项目管理能力(20%): 优先级管理、跨部门协调\n4. 沟通表达能力(15%): 方案呈现、多方沟通\n5. 商业敏感度(10%): 市场洞察、竞品分析", "启用"},
                {"管理层面试标准", "针对管理岗位候选人的面试评估标准",
                        "管理岗", "1. 领导能力(30%): 团队建设、人才培养、激励授权\n2. 战略思维(25%): 业务洞察、战略规划、变革管理\n3. 执行能力(20%): 目标管理、资源调配、结果导向\n4. 沟通协调(15%): 跨部门协作、向上管理\n5. 价值观匹配(10%): 文化认同、职业操守", "启用"},
                {"校招面试标准", "针对校园招聘候选人的标准化面试流程",
                        "通用", "1. 学习能力(35%): 快速学习、知识吸收、好奇心\n2. 综合素质(25%): 逻辑思维、沟通表达、团队合作\n3. 专业基础(20%): 专业课程成绩、实习经验\n4. 发展潜力(15%): 职业规划清晰度、成长意愿\n5. 价值观契合(5%): 企业文化认同", "启用"},
                {"社招面试标准", "针对社会招聘候选人的面试评估标准",
                        "通用", "1. 专业技能(35%): 岗位匹配度、技术深度、行业经验\n2. 工作成果(25%): 过往业绩、项目成果、数据支撑\n3. 综合能力(20%): 沟通协作、抗压能力、适应能力\n4. 职业规划(10%): 求职动机、发展诉求\n5. 薪酬期望(10%): 薪酬合理性、期望匹配", "启用"},
                {"实习生面试标准", "针对实习生招聘的面试评估标准",
                        "实习岗", "1. 学习潜力(40%): 学习速度、主动意识、好奇心\n2. 基础能力(30%): 专业基础、工具使用、英语水平\n3. 综合素质(20%): 沟通表达、责任心、时间管理\n4. 实习意愿(10%): 实习目标、投入时间", "启用"},
                {"行为面试标准", "基于STAR方法的行为面试评估框架",
                        "通用", "1. 情境分析(Situation): 对问题的分析和定位能力\n2. 任务理解(Task): 对目标和任务的理解程度\n3. 行动策略(Action): 采取的方法和行动质量\n4. 结果评估(Result): 成果和反思的深度\n5. 行为一致性: 过往行为与岗位要求的匹配度", "草稿"},
                {"综合面试标准", "适用于多岗位的通用综合面试评估标准",
                        "通用", "1. 专业能力(25%): 岗位所需专业知识与技能\n2. 学习能力(20%): 持续学习和自我提升能力\n3. 团队协作(20%): 团队合作精神和协作经验\n4. 沟通表达(15%): 表达清晰度、倾听能力\n5. 价值观(10%): 职业操守和企业文化匹配\n6. 稳定性(10%): 职业规划的长期性", "草稿"},
        };

        for (String[] d : data) {
            standards.add(InterviewStandard.builder()
                    .name(d[0]).description(d[1]).position(d[2]).criteria(d[3]).status(d[4])
                    .build());
        }
        interviewStandardRepository.saveAll(standards);
    }

    private void seedInterviewerEmpowerments() {
        if (interviewerEmpowermentRepository.count() > 0) return;

        List<InterviewerEmpowerment> empowerments = new ArrayList<>();
        String[][] data = {
                {"面试官认证培训", "面试官的标准化认证培训课程，确保面试质量的一致性和专业性",
                        "全体面试官", "1. 面试流程规范\n2. 评估标准解读\n3. 提问技巧训练\n4. 评估报告撰写\n5. 面试官行为准则\n6. 认证考核", "已发布"},
                {"行为面试法培训", "基于STAR方法的行为面试技巧培训",
                        "全体面试官", "1. 行为面试的理论基础\n2. STAR原则深度解析\n3. 问题设计方法\n4. 追问技巧\n5. 评估与打分\n6. 案例分析与练习", "已发布"},
                {"技术面试技巧", "针对技术岗位面试的专业技巧培训",
                        "技术面试官", "1. 技术能力评估框架\n2. 编程题设计原则\n3. 系统设计面试方法\n4. 代码评审要点\n5. 项目经验深挖技巧\n6. 技术潜力判断", "已发布"},
                {"无领导小组讨论", "无领导小组讨论的观察与评估方法",
                        "全体面试官", "1. 无领导小组讨论概述\n2. 题目设计与选择\n3. 观察维度与记录方法\n4. 参与者行为分析\n5. 评分与报告\n6. 实操演练", "已发布"},
                {"面试官手册", "面试官日常工作参考手册，涵盖全流程指引",
                        "全体面试官", "1. 面试流程与规范\n2. 各岗位面试标准\n3. 常见问题参考\n4. 法律风险提示\n5. 面试工具使用\n6. 特殊情况处理", "已发布"},
                {"评估标准校准", "面试官评估标准的统一校准培训",
                        "全体面试官", "1. 评估偏差的类型与成因\n2. 评分标准对齐练习\n3. 候选人横向对比方法\n4. 多人面试的评分融合\n5. 校准流程与工具\n6. 持续改进机制", "草稿"},
                {"面试法律合规", "面试中的法律风险防范与合规要求培训",
                        "全体面试官", "1. 劳动法相关条款解读\n2. 禁止歧视原则\n3. 隐私保护要求\n4. 敏感问题规避\n5. 面试记录保存规范\n6. 违规案例分析", "已发布"},
                {"新面试官入门", "面向新晋面试官的入门级培训课程",
                        "新面试官", "1. 面试官角色认知\n2. 面试流程全景\n3. 基本提问技巧\n4. 评分与记录\n5. 常见误区与防范\n6. 实操练习", "已发布"},
        };

        for (String[] d : data) {
            empowerments.add(InterviewerEmpowerment.builder()
                    .title(d[0]).description(d[1]).targetAudience(d[2]).content(d[3]).status(d[4])
                    .build());
        }
        interviewerEmpowermentRepository.saveAll(empowerments);
    }

    private void seedKnowledgeArticles() {
        if (knowledgeArticleRepository.count() > 0) return;

        List<KnowledgeArticle> articles = new ArrayList<>();
        String[][] data = {
                {"新员工入职流程指南", "详细介绍新员工入职的完整流程，包括入职材料准备、系统账号开通、办公设备领取等环节", "操作指南", "入职,新员工,流程", "王建国", "3200", "已发布"},
                {"社会保险缴纳政策解读", "2025年度社会保险缴纳比例和基数调整的政策解读，含五险一金明细表", "制度政策", "社保,五险一金,政策", "李明", "4500", "已发布"},
                {"绩效考核常见问题FAQ", "绩效考核中的常见问题及解答，包括目标设定、自评、面谈、申诉等环节", "常见问题", "绩效,考核,FAQ", "张伟", "2800", "已发布"},
                {"远程办公管理制度", "公司远程办公的申请条件、审批流程、工作要求和考核标准", "制度政策", "远程办公,制度,考勤", "刘芳", "1800", "已发布"},
                {"薪酬结构说明", "公司薪酬体系的详细说明，包括基本工资、绩效工资、津贴、奖金等构成", "制度政策", "薪酬,工资,奖金", "陈强", "5000", "已发布"},
                {"离职手续办理指南", "员工离职手续的完整办理流程，包括离职申请、工作交接、离职面谈、证明开具等", "操作指南", "离职,手续,交接", "杨柳", "2300", "已发布"},
                {"面试官最佳实践", "总结优秀面试官的面试方法和技巧，提升面试质量和候选人体验", "最佳实践", "面试,面试官,招聘", "赵磊", "1500", "已发布"},
                {"年假申请规则说明", "公司年假的计算方式、申请流程、审批规则和注意事项", "常见问题", "年假,假期,请假", "黄敏", "3500", "已发布"},
                {"内部竞聘管理办法", "公司内部岗位竞聘的资格条件、流程规范和评审标准", "制度政策", "竞聘,内部招聘,晋升", "周涛", "1200", "已发布"},
                {"培训资源使用指南", "公司内部学习平台的使用方法、课程选择建议和学习路径规划", "操作指南", "培训,学习,平台", "吴霞", "2100", "已发布"},
                {"员工福利大全", "公司提供的各项员工福利汇总，包括商业保险、体检、节日福利、团建等", "制度政策", "福利,保险,体检", "郑宇", "4100", "已发布"},
                {"360度评估操作手册", "360度评估的操作步骤、评分标准和结果解读指南", "操作指南", "评估,360度,绩效", "钱晓东", "950", "草稿"},
                {"跨部门项目协作规范", "跨部门项目的立项、执行、验收和复盘的全流程规范", "最佳实践", "项目,协作,跨部门", "孙磊", "800", "草稿"},
                {"信息安全行为规范", "公司信息安全管理制度和员工日常操作行为规范", "制度政策", "安全,信息安全,规范", "马丽", "2800", "已发布"},
                {"人才盘点操作指引", "年度人才盘点的操作流程、九宫格评估方法和结果应用", "最佳实践", "人才盘点,九宫格,评估", "黄刚", "1700", "已发布"},
        };

        for (String[] d : data) {
            articles.add(KnowledgeArticle.builder()
                    .title(d[0]).content(d[1]).category(d[2]).tags(d[3])
                    .author(d[4]).viewCount(Integer.parseInt(d[5])).status(d[6])
                    .build());
        }
        knowledgeArticleRepository.saveAll(articles);
    }

    private void seedBudgetItems() {
        if (budgetItemRepository.count() > 0) return;

        List<BudgetItem> items = new ArrayList<>();
        String[] departments = {"技术部", "产品部", "市场部", "人力资源部", "财务部", "运营部"};
        String[] categories = {"人力成本", "办公费用", "差旅费用", "培训费用", "IT设备", "市场推广"};
        String[] statuses = {"已批准", "已批准", "已批准", "执行中", "执行中", "已超支", "草稿"};

        int idx = 0;
        for (String dept : departments) {
            for (int month = 1; month <= 5; month++) {
                String category = categories[(idx / 5 + month) % categories.length];
                double budget = 5000.0 + Math.random() * 495000.0;
                double actual = Math.random() * budget;
                String status = statuses[idx % statuses.length];
                int year = month <= 3 ? 2025 : 2026;
                items.add(BudgetItem.builder()
                        .department(dept).year(year).month(month).category(category)
                        .budgetAmount(Math.round(budget * 100.0) / 100.0)
                        .actualAmount(Math.round(actual * 100.0) / 100.0)
                        .status(status)
                        .build());
                idx++;
            }
        }
        budgetItemRepository.saveAll(items);
    }

    private void seedCampusJobs() {
        if (campusJobRepository.count() > 0) return;

        List<CampusJob> jobs = new ArrayList<>();
        jobs.add(CampusJob.builder().title("软件开发工程师（校招）").department("技术部").location("北京").quota(25).applicants(312).status("招聘中").build());
        jobs.add(CampusJob.builder().title("产品经理（校招）").department("产品部").location("上海").quota(10).applicants(198).status("招聘中").build());
        jobs.add(CampusJob.builder().title("数据分析师（校招）").department("数据部").location("深圳").quota(12).applicants(145).status("招聘中").build());
        jobs.add(CampusJob.builder().title("UI/UX设计师（校招）").department("设计部").location("北京").quota(5).applicants(87).status("已结束").build());
        jobs.add(CampusJob.builder().title("测试工程师（校招）").department("质量部").location("杭州").quota(15).applicants(176).status("招聘中").build());
        jobs.add(CampusJob.builder().title("运营专员（校招）").department("运营部").location("上海").quota(8).applicants(234).status("招聘中").build());
        jobs.add(CampusJob.builder().title("前端开发工程师（校招）").department("技术部").location("深圳").quota(20).applicants(289).status("招聘中").build());
        jobs.add(CampusJob.builder().title("算法工程师（校招）").department("技术部").location("北京").quota(15).applicants(356).status("招聘中").build());
        jobs.add(CampusJob.builder().title("人力资源专员（校招）").department("人力资源部").location("广州").quota(6).applicants(112).status("招聘中").build());
        jobs.add(CampusJob.builder().title("市场营销专员（校招）").department("市场部").location("上海").quota(10).applicants(167).status("招聘中").build());
        jobs.add(CampusJob.builder().title("财务分析师（校招）").department("财务部").location("北京").quota(5).applicants(98).status("已结束").build());
        jobs.add(CampusJob.builder().title("技术文档工程师（校招）").department("技术部").location("杭州").quota(4).applicants(53).status("招聘中").build());
        jobs.add(CampusJob.builder().title("安全工程师（校招）").department("技术部").location("北京").quota(8).applicants(134).status("招聘中").build());
        jobs.add(CampusJob.builder().title("项目经理（校招）").department("项目管理部").location("深圳").quota(3).applicants(76).status("已结束").build());
        jobs.add(CampusJob.builder().title("客户成功专员（校招）").department("客户成功部").location("上海").quota(7).applicants(105).status("招聘中").build());
        campusJobRepository.saveAll(jobs);
    }

    private void seedSelfServiceItems() {
        if (selfServiceItemRepository.count() > 0) return;

        List<SelfServiceItem> items = new ArrayList<>();

        // 人事申请 (4 items)
        items.add(SelfServiceItem.builder()
                .name("入职申请")
                .category("人事申请")
                .description("新员工入职手续办理，包括信息采集、合同签署、账号开通等")
                .icon("user-add")
                .url("/self-service/hr/onboarding")
                .build());
        items.add(SelfServiceItem.builder()
                .name("转正申请")
                .category("人事申请")
                .description("试用期员工转正申请，提交工作总结与转正评估")
                .icon("check-circle")
                .url("/self-service/hr/regularization")
                .build());
        items.add(SelfServiceItem.builder()
                .name("调岗申请")
                .category("人事申请")
                .description("员工岗位调整申请，包括部门内调动和跨部门调动")
                .icon("swap")
                .url("/self-service/hr/transfer")
                .build());
        items.add(SelfServiceItem.builder()
                .name("离职申请")
                .category("人事申请")
                .description("员工离职手续办理，包括工作交接、财务清算、物品归还等")
                .icon("logout")
                .url("/self-service/hr/resignation")
                .build());

        // 考勤申请 (4 items)
        items.add(SelfServiceItem.builder()
                .name("请假申请")
                .category("考勤申请")
                .description("提交各类假期申请，包括年假、事假、病假、婚假、产假等")
                .icon("calendar")
                .url("/self-service/attendance/leave")
                .build());
        items.add(SelfServiceItem.builder()
                .name("加班申请")
                .category("考勤申请")
                .description("提交加班申请，记录加班时间与加班原因")
                .icon("clock-circle")
                .url("/self-service/attendance/overtime")
                .build());
        items.add(SelfServiceItem.builder()
                .name("补签申请")
                .category("考勤申请")
                .description("因特殊原因未能正常打卡时，提交补签申请进行考勤修正")
                .icon("edit")
                .url("/self-service/attendance/remedy")
                .build());
        items.add(SelfServiceItem.builder()
                .name("出差申请")
                .category("考勤申请")
                .description("提交出差申请，填写出差行程、费用预估及工作安排")
                .icon("send")
                .url("/self-service/attendance/travel")
                .build());

        // 行政申请 (4 items)
        items.add(SelfServiceItem.builder()
                .name("用章申请")
                .category("行政申请")
                .description("申请使用公司印章，包含公章、合同章、法人章等")
                .icon("file-protect")
                .url("/self-service/admin/seal")
                .build());
        items.add(SelfServiceItem.builder()
                .name("用车申请")
                .category("行政申请")
                .description("申请使用公司车辆，填写用车时间、目的地及用途")
                .icon("car")
                .url("/self-service/admin/vehicle")
                .build());
        items.add(SelfServiceItem.builder()
                .name("办公用品申请")
                .category("行政申请")
                .description("申请领用办公用品，包括文具、耗材、设备配件等")
                .icon("shopping-cart")
                .url("/self-service/admin/supplies")
                .build());
        items.add(SelfServiceItem.builder()
                .name("访客申请")
                .category("行政申请")
                .description("提交访客预约申请，登记来访人员信息及访问目的")
                .icon("team")
                .url("/self-service/admin/visitor")
                .build());

        selfServiceItemRepository.saveAll(items);
    }

    private void seedUserNotifications() {
        if (userNotificationRepository.count() > 0) return;

        LocalDateTime now = LocalDateTime.now();
        List<UserNotification> notifications = new ArrayList<>();

        // 系统通知 (4 items)
        notifications.add(UserNotification.builder()
                .employeeId(1L)
                .title("系统升级通知")
                .content("企业App将于2026年5月15日升级至V4.2版本，新增智能审批提醒、语音打卡等功能。请及时更新至最新版本。")
                .type("系统通知")
                .read(false)
                .createdAt(now.minusHours(1))
                .build());
        notifications.add(UserNotification.builder()
                .employeeId(1L)
                .title("密码即将过期提醒")
                .content("您的系统密码将于7天后过期，请及时修改密码以保障账号安全。修改路径：个人中心 -> 账号安全 -> 修改密码。")
                .type("系统通知")
                .read(false)
                .createdAt(now.minusHours(3))
                .build());
        notifications.add(UserNotification.builder()
                .employeeId(1L)
                .title("数据备份完成通知")
                .content("您的工作数据已按照预定计划于2026年5月12日完成自动备份。备份文件存储于安全服务器，如需恢复请联系IT支持。")
                .type("系统通知")
                .read(true)
                .createdAt(now.minusDays(1))
                .build());
        notifications.add(UserNotification.builder()
                .employeeId(1L)
                .title("企业App新功能上线")
                .content("企业App已上线「积分商城」功能，您可以使用日常考勤、任务完成、活动参与等获得的积分兑换精美礼品。快来体验吧！")
                .type("系统通知")
                .read(true)
                .createdAt(now.minusDays(2))
                .build());

        // 审批通知 (4 items)
        notifications.add(UserNotification.builder()
                .employeeId(1L)
                .title("您有一条新的审批待办")
                .content("李文提交的加班申请需要您审批。申请内容：2026年5月14日-15日加班，共计4小时。请及时处理。")
                .type("审批通知")
                .read(false)
                .createdAt(now.minusMinutes(30))
                .build());
        notifications.add(UserNotification.builder()
                .employeeId(1L)
                .title("审批结果通知")
                .content("您提交的请假申请（2026年5月20日-21日，年假2天）已通过审批。审批人：楚天雄。祝您假期愉快！")
                .type("审批通知")
                .read(false)
                .createdAt(now.minusHours(5))
                .build());
        notifications.add(UserNotification.builder()
                .employeeId(1L)
                .title("转交审批通知")
                .content("张三提交的出差申请已由李四转交给您审批。出差目的地：上海，时间：2026年5月22日至24日。请查看详情并处理。")
                .type("审批通知")
                .read(true)
                .createdAt(now.minusDays(1))
                .build());
        notifications.add(UserNotification.builder()
                .employeeId(1L)
                .title("审批催办通知")
                .content("您有一条休假审批待办已超过24小时未处理，来自王五提交的年假申请（2026年5月18日-19日）。请尽快处理以免影响同事安排。")
                .type("审批通知")
                .read(false)
                .createdAt(now.minusDays(1).minusHours(2))
                .build());

        // 提醒 (3 items)
        notifications.add(UserNotification.builder()
                .employeeId(1L)
                .title("考勤异常提醒")
                .content("您于2026年5月12日（今天）上午未完成打卡签到。如因公外出或远程办公，请于今日内提交补签申请；否则将计为迟到。")
                .type("提醒")
                .read(false)
                .createdAt(now.minusMinutes(15))
                .build());
        notifications.add(UserNotification.builder()
                .employeeId(1L)
                .title("会议提醒")
                .content("提醒：您将于明天（2026年5月13日）上午10:00参加Q2战略规划评审会议，地点：5楼大会议室。请提前准备相关材料。")
                .type("提醒")
                .read(false)
                .createdAt(now.minusHours(2))
                .build());
        notifications.add(UserNotification.builder()
                .employeeId(1L)
                .title("生日祝福提醒")
                .content("您部门同事赵丽将于5月14日过生日。系统已为您准备了祝福卡片模板，您可以在「文化激励 -> 送祝福」中送上生日祝福。")
                .type("提醒")
                .read(true)
                .createdAt(now.minusDays(1))
                .build());

        userNotificationRepository.saveAll(notifications);
    }

    private void seedTemplates() {
        if (templateRepository.count() > 0) return;
        LocalDateTime now = LocalDateTime.now();
        templateRepository.saveAll(java.util.List.of(
            Template.builder().name("员工入职模板").type("入职").content("{\"steps\":[{\"name\":\"资料收集\",\"order\":1},{\"name\":\"合同签署\",\"order\":2},{\"name\":\"设备发放\",\"order\":3}]}").description("新员工入职流程模板").createdAt(now.minusDays(30)).build(),
            Template.builder().name("员工离职模板").type("离职").content("{\"steps\":[{\"name\":\"离职申请\",\"order\":1},{\"name\":\"工作交接\",\"order\":2},{\"name\":\"离职面谈\",\"order\":3},{\"name\":\"物品归还\",\"order\":4}]}").description("员工离职流程模板").createdAt(now.minusDays(20)).build(),
            Template.builder().name("员工转正模板").type("转正").content("{\"steps\":[{\"name\":\"转正申请\",\"order\":1},{\"name\":\"主管评审\",\"order\":2},{\"name\":\"HR审批\",\"order\":3}]}").description("员工试用期转正模板").createdAt(now.minusDays(15)).build(),
            Template.builder().name("岗位调动模板").type("调动").content("{\"steps\":[{\"name\":\"调动申请\",\"order\":1},{\"name\":\"部门审批\",\"order\":2},{\"name\":\"HR确认\",\"order\":3},{\"name\":\"系统更新\",\"order\":4}]}").description("员工岗位调动流程模板").createdAt(now.minusDays(10)).build(),
            Template.builder().name("合同续签模板").type("合同").content("{\"steps\":[{\"name\":\"到期提醒\",\"order\":1},{\"name\":\"续签评估\",\"order\":2},{\"name\":\"合同签订\",\"order\":3}]}").description("员工合同续签模板").createdAt(now.minusDays(5)).build()
        ));
    }

    private void seedBusinessRules() {
        if (businessRuleRepository.count() > 0) return;
        LocalDateTime now = LocalDateTime.now();
        businessRuleRepository.saveAll(java.util.List.of(
            BusinessRule.builder().name("年假自动计算规则").ruleType("假期").content("工龄1-10年：5天；10-20年：10天；20年以上：15天").priority(1).enabled(true).description("根据工龄自动计算年假天数").createdAt(now.minusDays(60)).build(),
            BusinessRule.builder().name("加班补偿规则").ruleType("考勤").content("工作日加班1.5倍工资；休息日加班2倍工资；法定节假日加班3倍工资").priority(2).enabled(true).description("加班工资计算规则").createdAt(now.minusDays(45)).build(),
            BusinessRule.builder().name("转正提醒规则").ruleType("提醒").content("试用期结束前7天发送转正提醒给HR和直属主管").priority(3).enabled(true).description("试用期到期自动提醒").createdAt(now.minusDays(30)).build(),
            BusinessRule.builder().name("合同到期预警规则").ruleType("合同").content("合同到期前30天发送预警；到期前7天发送紧急预警").priority(4).enabled(true).description("劳动合同到期自动预警").createdAt(now.minusDays(20)).build(),
            BusinessRule.builder().name("生日祝福自动发送").ruleType("文化").content("员工生日当天自动发送祝福卡片和积分奖励").priority(5).enabled(false).description("员工生日自动祝福").createdAt(now.minusDays(10)).build()
        ));
    }

    private void seedReportCatalogs() {
        if (reportCatalogRepository.count() > 0) return;
        LocalDateTime now = LocalDateTime.now();
        reportCatalogRepository.saveAll(java.util.List.of(
            ReportCatalog.builder().name("员工花名册").description("全体员工基本信息汇总报表").icon("📋").category("人事").createdAt(now.minusDays(30)).build(),
            ReportCatalog.builder().name("部门人员统计").description("按部门统计的在职人员数量与分布").icon("📊").category("人事").createdAt(now.minusDays(25)).build(),
            ReportCatalog.builder().name("月度考勤汇总").description("月度出勤、迟到、早退、加班统计").icon("📅").category("考勤").createdAt(now.minusDays(20)).build(),
            ReportCatalog.builder().name("离职率分析").description("按部门、月份统计的离职率趋势").icon("📉").category("人事").createdAt(now.minusDays(15)).build(),
            ReportCatalog.builder().name("薪酬结构分析").description("各部门薪酬分布与结构对比").icon("💰").category("薪酬").createdAt(now.minusDays(10)).build(),
            ReportCatalog.builder().name("招聘渠道效果").description("各招聘渠道的简历量、面试量、入职量").icon("🎯").category("招聘").createdAt(now.minusDays(5)).build()
        ));
    }

    private void seedPunchRecords() {
        if (punchRecordRepository.count() > 0) return;
        LocalDate today = LocalDate.now();
        List<PunchRecord> records = new ArrayList<>();
        String[] depts = {"技术部", "产品部", "市场部", "销售部", "人力资源部", "财务部"};
        String[] names = {"张三", "李四", "王五", "赵六", "陈七", "周八", "吴九", "郑十"};
        String[] statuses = {"正常", "正常", "正常", "正常", "正常", "正常", "迟到", "早退", "缺勤", "外勤"};
        String[] sources = {"GPS", "WiFi", "蓝牙", "人脸识别"};
        for (int d = 0; d < 30; d++) {
            LocalDate date = today.minusDays(d);
            for (int i = 0; i < names.length; i++) {
                String status = statuses[(d + i) % statuses.length];
                String timeIn = status.equals("缺勤") ? null : String.format("%02d:%02d", 8 + (int)(Math.random() * 2), (int)(Math.random() * 60));
                String timeOut = status.equals("缺勤") ? null : String.format("%02d:%02d", 17 + (int)(Math.random() * 2), (int)(Math.random() * 60));
                records.add(PunchRecord.builder()
                    .employeeId((long)(i + 1)).employeeName(names[i]).departmentName(depts[i % depts.length])
                    .punchDate(date).timeIn(timeIn).timeOut(timeOut).status(status)
                    .source(sources[(d + i) % sources.length]).location("办公楼" + ((i % 3) + 1) + "层").remark(status.equals("迟到") ? "交通拥堵" : "").build());
            }
        }
        punchRecordRepository.saveAll(records);
    }

    private void seedShifts() {
        if (shiftRepository.count() > 0) return;
        shiftRepository.saveAll(List.of(
            Shift.builder().name("标准班").timeStart("09:00").timeEnd("18:00").breakStart("12:00").breakEnd("13:00").workHours(8.0).type("standard").description("标准工作制").build(),
            Shift.builder().name("早班").timeStart("06:00").timeEnd("14:00").breakStart("10:00").breakEnd("10:30").workHours(7.5).type("early").description("早班工作制").build(),
            Shift.builder().name("晚班").timeStart("14:00").timeEnd("22:00").breakStart("18:00").breakEnd("18:30").workHours(7.5).type("late").description("晚班工作制").build(),
            Shift.builder().name("弹性班").timeStart("08:00").timeEnd("17:00").breakStart("12:00").breakEnd("13:00").workHours(8.0).type("flexible").description("弹性工作制，核心时间10:00-16:00").build(),
            Shift.builder().name("夜班").timeStart("22:00").timeEnd("06:00").breakStart("02:00").breakEnd("02:30").workHours(7.5).type("night").description("夜班工作制").build(),
            Shift.builder().name("行政班").timeStart("08:30").timeEnd("17:30").breakStart("12:00").breakEnd("13:00").workHours(8.0).type("admin").description("行政人员工作制").build(),
            Shift.builder().name("值班班").timeStart("09:00").timeEnd("21:00").breakStart("12:00").breakEnd("13:00").workHours(11.0).type("duty").description("值班工作制").build(),
            Shift.builder().name("半日班").timeStart("09:00").timeEnd("13:00").breakStart("").breakEnd("").workHours(4.0).type("half").description("半日工作制").build()
        ));
    }

    private void seedJobPostings() {
        if (jobPostingRepository.count() > 0) return;
        jobPostingRepository.saveAll(List.of(
            JobPosting.builder().title("高级Java开发工程师").departmentName("技术部").positionType("全职").headcount(3).salary("25K-40K").location("北京").status("招聘中").urgency("紧急").description("负责核心系统架构设计与开发").requirements("5年以上Java经验，Spring Boot精通").publishDate("2026-05-01").deadline("2026-08-01").owner("张三").employeeId(1L).build(),
            JobPosting.builder().title("产品经理").departmentName("产品部").positionType("全职").headcount(1).salary("20K-35K").location("上海").status("招聘中").urgency("普通").description("负责HR SaaS产品规划与设计").requirements("3年B端产品经验").publishDate("2026-05-05").deadline("2026-07-31").owner("李四").employeeId(2L).build(),
            JobPosting.builder().title("前端开发工程师").departmentName("技术部").positionType("全职").headcount(2).salary("20K-35K").location("北京").status("招聘中").urgency("普通").description("React前端开发").requirements("3年React经验").publishDate("2026-04-20").deadline("2026-07-20").owner("张三").employeeId(1L).build(),
            JobPosting.builder().title("UI/UX设计师").departmentName("设计部").positionType("全职").headcount(1).salary("18K-30K").location("深圳").status("已关闭").urgency("普通").description("产品界面与体验设计").requirements("3年UI设计经验").publishDate("2026-03-01").deadline("2026-05-01").owner("王五").employeeId(3L).build()
        ));
    }

    private void seedOnboardingChecklists() {
        if (onboardingChecklistRepository.count() > 0) return;
        onboardingChecklistRepository.saveAll(List.of(
            OnboardingChecklist.builder().employeeId(1L).taskName("入职资料提交").category("文档").status("已完成").dueDate(LocalDate.of(2026, 5, 10)).completedDate(LocalDate.of(2026, 5, 8)).assignee("张三").remark("身份证、学历证复印件").build(),
            OnboardingChecklist.builder().employeeId(1L).taskName("签订劳动合同").category("合同").status("已完成").dueDate(LocalDate.of(2026, 5, 15)).completedDate(LocalDate.of(2026, 5, 12)).assignee("张三").remark("一式两份").build(),
            OnboardingChecklist.builder().employeeId(2L).taskName("入职培训").category("培训").status("进行中").dueDate(LocalDate.of(2026, 5, 20)).assignee("李四").remark("企业文化与规章制度培训").build(),
            OnboardingChecklist.builder().employeeId(2L).taskName("开通系统账号").category("IT").status("待办").dueDate(LocalDate.of(2026, 5, 18)).assignee("IT部门").remark("邮箱、OA、VPN").build(),
            OnboardingChecklist.builder().employeeId(3L).taskName("领取办公设备").category("行政").status("待办").dueDate(LocalDate.of(2026, 5, 16)).assignee("王五").remark("电脑、显示器、文具").build()
        ));
    }

    private void seedContractTemplates() {
        if (contractTemplateRepository.count() > 0) return;
        contractTemplateRepository.saveAll(List.of(
            ContractTemplate.builder().name("劳动合同模板").type("劳动合同").content("根据《中华人民共和国劳动合同法》规定，甲乙双方经平等协商，自愿签订本合同...").description("标准劳动合同模板，适用于全职员工").build(),
            ContractTemplate.builder().name("实习协议模板").type("实习协议").content("甲方（实习单位）与乙方（实习生）就实习事宜达成以下协议...").description("适用于在校学生实习的协议模板").build(),
            ContractTemplate.builder().name("保密协议模板").type("保密协议").content("鉴于乙方在甲方任职期间可能接触甲方的商业秘密，双方就保密事宜达成如下协议...").description("适用于所有员工的保密协议").build(),
            ContractTemplate.builder().name("竞业限制协议模板").type("竞业限制").content("乙方在离职后一定期限内不得从事与甲方有竞争关系的业务...").description("适用于核心岗位员工的竞业限制协议").build()
        ));
    }

    private void seedOvertimeRecords() {
        if (overtimeRecordRepository.count() > 0) return;
        List<OvertimeRecord> records = new ArrayList<>();
        String[] names = {"张三", "李四", "王五", "赵六", "钱七", "孙八", "周九", "吴十", "郑十一", "陈十二"};
        String[] depts = {"技术部", "产品部", "设计部", "技术部", "市场部", "技术部", "销售部", "产品部", "设计部", "市场部"};
        String[] types = {"工作日", "休息日", "节假日"};
        String[] statuses = {"待审批", "已通过", "已拒绝"};
        for (int i = 0; i < 20; i++) {
            records.add(OvertimeRecord.builder()
                .applicantName(names[i % names.length])
                .department(depts[i % depts.length])
                .overtimeDate(LocalDate.of(2026, 5, (i % 28) + 1))
                .startTime(LocalTime.of(18, 0))
                .endTime(LocalTime.of(21, 0))
                .hours(3.0)
                .overtimeType(types[i % types.length])
                .status(statuses[i % statuses.length])
                .reason("项目赶工上线需求 " + (i + 1))
                .build());
        }
        overtimeRecordRepository.saveAll(records);
    }

    private void seedBusinessTrips() {
        if (businessTripRepository.count() > 0) return;
        List<BusinessTrip> records = new ArrayList<>();
        String[] names = {"张三", "李四", "王五", "赵六", "钱七", "孙八", "周九", "吴十", "陈十二", "刘十三"};
        String[] depts = {"技术部", "产品部", "技术部", "市场部", "销售部", "设计部", "技术部", "产品部", "市场部", "销售部"};
        String[] destinations = {"北京总部", "上海分公司", "深圳研发中心", "广州办事处", "杭州分部", "成都分公司", "武汉分部", "南京办事处", "西安分公司", "重庆分部"};
        String[] statuses = {"待审批", "已通过", "已通过", "已通过", "已拒绝", "待审批", "已通过", "待审批", "已通过", "已通过"};
        for (int i = 0; i < 15; i++) {
            LocalDate start = LocalDate.of(2026, 5, (i % 25) + 1);
            records.add(BusinessTrip.builder()
                .applicantName(names[i % names.length])
                .department(depts[i % depts.length])
                .destination(destinations[i % destinations.length])
                .startDate(start)
                .endDate(start.plusDays((i % 5) + 1))
                .days((double) ((i % 5) + 1))
                .reason("客户现场支持与项目跟进 " + (i + 1))
                .status(statuses[i % statuses.length])
                .build());
        }
        businessTripRepository.saveAll(records);
    }

    private void seedWorkHourRecords() {
        if (workHourRecordRepository.count() > 0) return;
        List<WorkHourRecord> records = new ArrayList<>();
        String[] names = {"张三", "李四", "王五", "赵六", "钱七", "孙八", "周九", "吴十", "陈十二", "刘十三", "黄十四", "林十五"};
        String[] depts = {"技术部", "产品部", "设计部", "技术部", "市场部", "技术部", "销售部", "产品部", "市场部", "销售部", "技术部", "设计部"};
        for (int i = 0; i < 20; i++) {
            double expected = 8.0;
            double overtime = (i % 3 == 0) ? 2.0 : (i % 5 == 0 ? 3.0 : 0.0);
            double actual = expected + overtime;
            records.add(WorkHourRecord.builder()
                .employeeName(names[i % names.length])
                .department(depts[i % depts.length])
                .date(LocalDate.of(2026, 5, (i % 28) + 1))
                .expectedHours(expected)
                .actualHours(actual)
                .overtimeHours(overtime)
                .difference(actual - expected)
                .build());
        }
        workHourRecordRepository.saveAll(records);
    }

    private void seedLeaveBalances() {
        if (leaveBalanceRepository.count() > 0) return;
        List<LeaveBalance> records = new ArrayList<>();
        String[] names = {"张三", "李四", "王五", "赵六", "钱七", "孙八", "周九", "吴十", "陈十二", "刘十三"};
        String[] depts = {"技术部", "产品部", "设计部", "技术部", "市场部", "技术部", "销售部", "产品部", "市场部", "销售部"};
        String[][] leaveData = {
            {"年假", "10", "3", "7"},
            {"年假", "15", "5", "10"},
            {"调休", "5", "2", "3"},
            {"病假", "12", "1", "11"},
            {"事假", "5", "0", "5"},
            {"年假", "10", "8", "2"},
            {"病假", "12", "3", "9"},
            {"调休", "5", "5", "0"},
            {"事假", "5", "1", "4"},
            {"年假", "10", "6", "4"},
        };
        for (int i = 0; i < 10; i++) {
            records.add(LeaveBalance.builder()
                .employeeId((long) (i + 1))
                .employeeName(names[i])
                .department(depts[i])
                .leaveType(leaveData[i][0])
                .totalQuota(Double.parseDouble(leaveData[i][1]))
                .used(Double.parseDouble(leaveData[i][2]))
                .remaining(Double.parseDouble(leaveData[i][3]))
                .annualLeave(10)
                .personalLeave(5)
                .sickLeave(12)
                .compensatoryLeave(3)
                .year(2026)
                .build());
        }
        leaveBalanceRepository.saveAll(records);
    }

    private void seedAttmanScheduleGroups() {
        if (scheduleGroupRepository.count() > 0) return;
        List<ScheduleGroup> records = new ArrayList<>();
        String[] groupNames = {"早班组", "晚班组", "常日班组", "轮转班组", "周末班组", "应急班组", "行政班组", "运维班组", "客服班组", "安保班组"};
        String[] shiftNames = {"早班 08:00-16:00", "晚班 16:00-00:00", "常白班 09:00-18:00", "轮转班", "周末班 10:00-18:00", "应急备班", "行政班 09:00-17:30", "运维班 07:00-19:00", "客服班 08:30-17:30", "安保班"};
        String[] statuses = {"启用", "启用", "启用", "启用", "停用", "启用", "启用", "启用", "启用", "停用"};
        for (int i = 0; i < 10; i++) {
            records.add(ScheduleGroup.builder()
                .name(groupNames[i])
                .groupName(groupNames[i])
                .description(groupNames[i] + " - 用于管理该班次人员的考勤排班")
                .departmentName("技术部")
                .memberCount(8 + i * 2)
                .shiftName(shiftNames[i])
                .effectiveDate("2026-05-01")
                .status(statuses[i])
                .build());
        }
        scheduleGroupRepository.saveAll(records);
    }

    private void seedAttmanShiftSwaps() {
        if (swapRequestRepository.count() > 0) return;
        List<SwapRequest> records = new ArrayList<>();
        String[] applicants = {"张三", "李四", "王五", "赵六", "钱七", "孙八", "周九", "吴十", "陈十二", "刘十三"};
        String[] origShifts = {"早班", "晚班", "常白班", "早班", "晚班", "常白班", "早班", "晚班", "常白班", "早班"};
        String[] targetShifts = {"晚班", "早班", "晚班", "常白班", "早班", "晚班", "常白班", "早班", "早班", "常白班"};
        String[] statuses = {"待审批", "已通过", "已通过", "已拒绝", "待审批", "已通过", "待审批", "已拒绝", "已通过", "待审批"};
        for (int i = 0; i < 10; i++) {
            records.add(SwapRequest.builder()
                .applicantName(applicants[i])
                .originalSchedule(origShifts[i])
                .targetSchedule(targetShifts[i])
                .swapDate(LocalDate.of(2026, 5, (i % 28) + 1))
                .reason("个人原因需要调整班次 " + (i + 1))
                .status(statuses[i])
                .build());
        }
        swapRequestRepository.saveAll(records);
    }

    private void seedSupportRecords() {
        if (supportRecordRepository.count() > 0) return;
        List<SupportRecord> records = new ArrayList<>();
        String[] names = {"张三", "李四", "王五", "赵六", "钱七", "孙八", "周九", "吴十", "陈十二"};
        String[] origDepts = {"研发中心", "研发中心", "营销中心", "运营中心", "研发中心", "营销中心", "营销中心", "运营中心", "研发中心"};
        String[] targetDepts = {"营销中心", "运营中心", "研发中心", "研发中心", "营销中心", "运营中心", "研发中心", "营销中心", "运营中心"};
        String[] statuses = {"待审批", "已通过", "已通过", "已拒绝", "待审批", "已通过", "待审批", "已通过", "已通过"};
        String[] contents = {"项目支援开发人力", "配合营销活动系统搭建", "产品需求调研支援", "运营数据分析支援", "双十一促销活动支援", "内部系统升级支援", "客户拜访支援", "流程优化支援", "新系统上线培训支援"};
        for (int i = 0; i < names.length; i++) {
            records.add(SupportRecord.builder()
                .employeeId((long) (i + 1))
                .applicant(names[i])
                .originalDept(origDepts[i])
                .targetDept(targetDepts[i])
                .startDate(LocalDate.now().plusDays(i * 2))
                .endDate(LocalDate.now().plusDays(i * 2 + 7))
                .content(contents[i])
                .status(statuses[i])
                .build());
        }
        supportRecordRepository.saveAll(records);
    }

    private void seedHomeOfficeRecords() {
        if (homeOfficeRecordRepository.count() > 0) return;
        List<HomeOfficeRecord> records = new ArrayList<>();
        String[] names = {"张三", "李四", "王五", "赵六", "钱七", "孙八", "周九", "吴十", "陈十二"};
        String[] depts = {"研发中心", "研发中心", "营销中心", "运营中心", "研发中心", "营销中心", "营销中心", "运营中心", "研发中心"};
        String[] locations = {"北京市海淀区", "上海市浦东新区", "广州市天河区", "深圳市南山区", "杭州市西湖区", "成都市高新区", "武汉市洪山区", "南京市鼓楼区", "西安市雁塔区"};
        String[] reasons = {"远程开发需要安静环境", "家庭原因需居家办公", "线上客户活动筹备", "数据分析无需到岗", "代码审查和文档编写", "市场调研报告撰写", "客户方案远程制作", "运维监控远程值班", "技术方案远程评审"};
        String[] statuses = {"已通过", "待审批", "已通过", "已通过", "已拒绝", "待审批", "已通过", "待审批", "已通过"};
        for (int i = 0; i < names.length; i++) {
            records.add(HomeOfficeRecord.builder()
                .applicantName(names[i])
                .department(depts[i])
                .startDate(LocalDate.now().plusDays(i))
                .endDate(LocalDate.now().plusDays(i + (i % 3 + 1)))
                .location(locations[i])
                .reason(reasons[i])
                .status(statuses[i])
                .build());
        }
        homeOfficeRecordRepository.saveAll(records);
    }

    private void seedOutingRecords() {
        if (outingRecordRepository.count() > 0) return;
        List<OutingRecord> records = new ArrayList<>();
        String[] names = {"张三", "李四", "王五", "赵六", "钱七", "孙八", "周九", "吴十", "陈十二"};
        String[] depts = {"研发中心", "研发中心", "营销中心", "运营中心", "研发中心", "营销中心", "营销中心", "运营中心", "研发中心"};
        String[] timeSlots = {"上午", "下午", "全天", "上午", "下午", "全天", "上午", "下午", "全天"};
        String[] destinations = {"政务服务中心", "客户公司总部", "行业协会会场", "银行办事大厅", "供应商工厂", "政府招标会场", "合作伙伴办公室", "集团总部大厦", "第三方检测机构"};
        String[] reasons = {"办理企业资质证书", "拜访重要客户洽谈合同", "参加行业技术研讨会", "办理对公业务手续", "验厂和质量检查", "参加政府项目投标", "商务合作洽谈会议", "集团经营分析汇报", "送检产品合规检测"};
        String[] statuses = {"已通过", "待审批", "已通过", "已通过", "已拒绝", "待审批", "已通过", "待审批", "已通过"};
        for (int i = 0; i < names.length; i++) {
            records.add(OutingRecord.builder()
                .employeeId((long) (i + 1))
                .applicant(names[i])
                .department(depts[i])
                .outingDate(LocalDate.now().plusDays(i))
                .timeSlot(timeSlots[i])
                .destination(destinations[i])
                .reason(reasons[i])
                .status(statuses[i])
                .build());
        }
        outingRecordRepository.saveAll(records);
    }

    private void seedMealSubsidyRecords() {
        if (mealSubsidyRecordRepository.count() > 0) return;
        List<MealSubsidyRecord> records = new ArrayList<>();
        String[] names = {"张三", "李四", "王五", "赵六", "钱七", "孙八", "周九", "吴十", "陈十二"};
        String[] depts = {"研发中心", "研发中心", "营销中心", "运营中心", "研发中心", "营销中心", "营销中心", "运营中心", "研发中心"};
        String[] months = {"2026-04", "2026-04", "2026-05", "2026-04", "2026-05", "2026-04", "2026-05", "2026-05", "2026-04"};
        Integer[] attendDaysArr = {22, 21, 20, 22, 18, 23, 19, 20, 21};
        Double[] amounts = {660.0, 630.0, 600.0, 660.0, 540.0, 690.0, 570.0, 600.0, 630.0};
        String[] statuses = {"已确认", "待确认", "已确认", "已确认", "待确认", "已确认", "待确认", "已确认", "已确认"};
        for (int i = 0; i < names.length; i++) {
            records.add(MealSubsidyRecord.builder()
                .employeeId((long) (i + 1))
                .employeeName(names[i])
                .department(depts[i])
                .attendDays(attendDaysArr[i])
                .subsidyAmount(amounts[i])
                .month(months[i])
                .status(statuses[i])
                .build());
        }
        mealSubsidyRecordRepository.saveAll(records);
    }

    private void seedCompLeaveDetails() {
        if (compLeaveDetailRepository.count() > 0) return;
        List<CompLeaveDetail> records = new ArrayList<>();
        String[] names = {"张三", "李四", "王五", "赵六", "钱七", "孙八", "周九", "吴十", "陈十二"};
        String[] depts = {"研发中心", "研发中心", "营销中心", "运营中心", "研发中心", "营销中心", "营销中心", "运营中心", "研发中心"};
        Double[] hoursArr = {8.0, 4.0, 6.0, 8.0, 3.0, 8.0, 4.0, 6.0, 8.0};
        String[] statuses = {"待审批", "已通过", "已通过", "已拒绝", "待审批", "已通过", "待审批", "已通过", "已通过"};
        for (int i = 0; i < names.length; i++) {
            records.add(CompLeaveDetail.builder()
                .employeeName(names[i])
                .department(depts[i])
                .overtimeDate(LocalDate.now().minusDays((i + 1) * 3L))
                .compLeaveDate(LocalDate.now().plusDays(i * 5 + 3))
                .hours(hoursArr[i])
                .status(statuses[i])
                .build());
        }
        compLeaveDetailRepository.saveAll(records);
    }

    private void seedCompLeaveApplications() {
        if (compLeaveApplicationRepository.count() > 0) return;
        List<CompLeaveApplication> records = new ArrayList<>();
        String[] names = {"张三", "李四", "王五", "赵六", "钱七", "孙八", "周九", "吴十", "陈十二"};
        String[] depts = {"研发中心", "研发中心", "营销中心", "运营中心", "研发中心", "营销中心", "营销中心", "运营中心", "研发中心"};
        Double[] hoursArr = {8.0, 4.0, 4.0, 8.0, 3.0, 8.0, 4.0, 6.0, 8.0};
        String[] statuses = {"待审批", "已通过", "已通过", "已拒绝", "待审批", "已通过", "待审批", "已通过", "已通过"};
        for (int i = 0; i < names.length; i++) {
            records.add(CompLeaveApplication.builder()
                .applicantName(names[i])
                .department(depts[i])
                .applyDate(LocalDate.now().minusDays(i + 1))
                .compLeaveDate(LocalDate.now().plusDays(i * 4 + 2))
                .hours(hoursArr[i])
                .status(statuses[i])
                .build());
        }
        compLeaveApplicationRepository.saveAll(records);
    }

    private void seedCompSettlementRecords() {
        if (compSettlementRecordRepository.count() > 0) return;
        List<CompSettlementRecord> records = new ArrayList<>();
        String[] names = {"张三", "李四", "王五", "赵六", "钱七", "孙八", "周九", "吴十", "陈十二"};
        String[] months = {"2026-03", "2026-04", "2026-04", "2026-03", "2026-04", "2026-03", "2026-04", "2026-03", "2026-04"};
        Integer[] totals = {3, 5, 2, 4, 6, 3, 1, 2, 4};
        Integer[] settledArr = {3, 5, 2, 4, 6, 3, 1, 2, 4};
        Integer[] remainings = {0, 0, 0, 0, 0, 0, 0, 0, 0};
        String[] operators = {"王经理", "王经理", "赵主管", "王经理", "赵主管", "王经理", "赵主管", "王经理", "赵主管"};
        for (int i = 0; i < names.length; i++) {
            records.add(CompSettlementRecord.builder()
                .settleMonth(months[i])
                .employeeName(names[i])
                .totalCompLeave(totals[i])
                .settled(settledArr[i])
                .remaining(remainings[i])
                .operator(operators[i])
                .build());
        }
        compSettlementRecordRepository.saveAll(records);
    }

    private void seedLeaveRecordsEnhanced() {
        if (leaveRepository.count() > 50) return;
        LocalDate today = LocalDate.now();
        int y = today.getYear();
        List<LeaveRecord> leaves = new ArrayList<>();

        // 年假 records
        leaves.add(createLeave(2L, "年假", LocalDate.of(y, 6, 15), LocalDate.of(y, 6, 17), 3.0, "带家人去青岛旅游", "已通过"));
        leaves.add(createLeave(14L, "年假", LocalDate.of(y, 7, 10), LocalDate.of(y, 7, 14), 5.0, "暑期家庭出游", "待审批"));
        leaves.add(createLeave(29L, "年假", LocalDate.of(y, 8, 5), LocalDate.of(y, 8, 7), 3.0, "回老家探亲", "待审批"));
        leaves.add(createLeave(48L, "年假", LocalDate.of(y, 8, 15), LocalDate.of(y, 8, 16), 2.0, "参加同学婚礼", "已通过"));
        leaves.add(createLeave(75L, "年假", LocalDate.of(y, 9, 1), LocalDate.of(y, 9, 5), 5.0, "川西自驾游", "待审批"));

        // 事假 records
        leaves.add(createLeave(11L, "事假", LocalDate.of(y, 5, 20), LocalDate.of(y, 5, 20), 1.0, "办理房产过户手续", "已通过"));
        leaves.add(createLeave(25L, "事假", LocalDate.of(y, 6, 8), LocalDate.of(y, 6, 8), 0.5, "下午接孩子放学", "已通过"));
        leaves.add(createLeave(36L, "事假", LocalDate.of(y, 6, 12), LocalDate.of(y, 6, 12), 1.0, "参加亲友婚礼", "待审批"));
        leaves.add(createLeave(54L, "事假", LocalDate.of(y, 7, 3), LocalDate.of(y, 7, 3), 0.5, "车辆年检", "已通过"));
        leaves.add(createLeave(68L, "事假", LocalDate.of(y, 7, 18), LocalDate.of(y, 7, 18), 1.0, "搬家", "已拒绝"));

        // 病假 records
        leaves.add(createLeave(17L, "病假", LocalDate.of(y, 4, 15), LocalDate.of(y, 4, 16), 2.0, "急性阑尾炎手术", "已通过"));
        leaves.add(createLeave(31L, "病假", LocalDate.of(y, 5, 25), LocalDate.of(y, 5, 25), 1.0, "牙科手术", "已通过"));
        leaves.add(createLeave(42L, "病假", LocalDate.of(y, 6, 18), LocalDate.of(y, 6, 20), 3.0, "高烧住院", "已通过"));
        leaves.add(createLeave(63L, "病假", LocalDate.of(y, 7, 5), LocalDate.of(y, 7, 6), 2.0, "颈椎治疗", "待审批"));
        leaves.add(createLeave(80L, "病假", LocalDate.of(y, 7, 22), LocalDate.of(y, 7, 22), 1.0, "过敏就诊", "已通过"));

        // 婚假 records
        leaves.add(createLeave(19L, "婚假", LocalDate.of(y, 8, 1), LocalDate.of(y, 8, 15), 15.0, "新婚蜜月旅行·马尔代夫", "已通过"));
        leaves.add(createLeave(52L, "婚假", LocalDate.of(y, 9, 10), LocalDate.of(y, 9, 19), 10.0, "回乡办婚礼", "待审批"));

        // 产假 records
        leaves.add(createLeave(13L, "产假", LocalDate.of(y, 5, 1), LocalDate.of(y, 9, 27), 128.0, "顺产产假", "已通过"));
        leaves.add(createLeave(39L, "产假", LocalDate.of(y, 8, 1), LocalDate.of(y, 12, 27), 128.0, "产假休息", "待审批"));

        // 陪产假 records
        leaves.add(createLeave(20L, "陪产假", LocalDate.of(y, 5, 10), LocalDate.of(y, 5, 24), 15.0, "妻子分娩陪护", "已通过"));
        leaves.add(createLeave(47L, "陪产假", LocalDate.of(y, 7, 1), LocalDate.of(y, 7, 7), 7.0, "陪产护理", "已通过"));

        // 调休 records
        leaves.add(createLeave(8L, "调休", LocalDate.of(y, 5, 23), LocalDate.of(y, 5, 23), 1.0, "周末项目上线加班调休", "已通过"));
        leaves.add(createLeave(24L, "调休", LocalDate.of(y, 6, 5), LocalDate.of(y, 6, 6), 2.0, "五一值班调休", "待审批"));
        leaves.add(createLeave(58L, "调休", LocalDate.of(y, 6, 26), LocalDate.of(y, 6, 26), 0.5, "加班调休半天", "已通过"));
        leaves.add(createLeave(74L, "调休", LocalDate.of(y, 7, 10), LocalDate.of(y, 7, 10), 1.0, "周末值班调休", "已拒绝"));

        // 已撤回状态 records
        leaves.add(createLeave(21L, "年假", LocalDate.of(y, 6, 1), LocalDate.of(y, 6, 3), 3.0, "计划出游(已取消)", "已撤回"));
        leaves.add(createLeave(34L, "事假", LocalDate.of(y, 6, 10), LocalDate.of(y, 6, 10), 1.0, "个人事务(已取消)", "已撤回"));
        leaves.add(createLeave(55L, "病假", LocalDate.of(y, 7, 1), LocalDate.of(y, 7, 2), 2.0, "身体不适(已撤销)", "已撤回"));
        leaves.add(createLeave(71L, "调休", LocalDate.of(y, 7, 15), LocalDate.of(y, 7, 15), 1.0, "调休申请(已撤回)", "已撤回"));

        // 已拒绝状态 additional
        leaves.add(createLeave(40L, "事假", LocalDate.of(y, 6, 20), LocalDate.of(y, 6, 22), 3.0, "出国旅游", "已拒绝"));
        leaves.add(createLeave(67L, "年假", LocalDate.of(y, 7, 8), LocalDate.of(y, 7, 12), 5.0, "暑假旅游", "已拒绝"));
        leaves.add(createLeave(90L, "调休", LocalDate.of(y, 7, 25), LocalDate.of(y, 7, 25), 1.0, "周末调休", "已拒绝"));

        leaveRepository.saveAll(leaves);
    }

    private void seedPunchRecordsEnhanced() {
        if (punchRecordRepository.count() > 300) return;
        LocalDate today = LocalDate.now();
        List<PunchRecord> records = new ArrayList<>();
        String[] names = {"王建国", "李明", "张小红", "陈伟", "刘芳", "赵强", "孙丽", "周涛", "吴婷", "郑浩",
                "冯雪", "马超", "黄丽华", "何勇", "蒋雪梅", "宋磊", "朱敏", "徐鹏", "韩冰", "田宇",
                "曹敏", "罗伟", "魏娟", "段强", "杜欣"};
        String[] depts = {"管理部", "技术部", "技术部", "技术部", "技术部", "产品部", "设计部", "技术部", "人事部", "市场部",
                "人事部", "技术部", "技术部", "市场部", "行政部", "销售部", "技术部", "技术部", "技术部", "技术部",
                "人事部", "销售部", "市场部", "设计部", "技术部"};
        String[] statuses = {"正常", "正常", "正常", "正常", "迟到", "早退", "正常", "正常", "外勤", "正常",
                "缺勤", "正常", "迟到", "正常", "正常", "早退", "正常", "正常", "迟到", "正常",
                "正常", "外勤", "正常", "正常", "正常"};
        String[] sources = {"GPS", "人脸识别", "WiFi", "蓝牙", "GPS", "人脸识别", "GPS", "WiFi", "GPS", "人脸识别",
                "WiFi", "蓝牙", "GPS", "人脸识别", "WiFi", "GPS", "人脸识别", "GPS", "WiFi", "蓝牙",
                "人脸识别", "GPS", "WiFi", "人脸识别", "GPS"};
        String[] locations = {"办公楼A座", "办公楼A座", "办公楼B座", "办公楼A座", "办公楼A座", "办公楼B座", "办公楼A座",
                "办公楼A座", "客户现场", "办公楼B座", "办公楼A座", "办公楼A座", "办公楼B座", "办公楼A座",
                "办公楼A座", "办公楼B座", "办公楼A座", "办公楼B座", "办公楼A座", "办公楼A座",
                "办公楼B座", "客户现场", "办公楼A座", "办公楼A座", "办公楼B座"};
        for (int d = 0; d < 2; d++) {
            LocalDate date = today.minusDays(30 + d * 15);
            for (int i = 0; i < names.length; i++) {
                String status = statuses[(d * 7 + i) % statuses.length];
                String timeIn = status.equals("缺勤") ? null
                        : status.equals("迟到") ? String.format("09:%02d", 15 + (i % 45))
                        : String.format("08:%02d", 20 + (i * 7) % 40);
                String timeOut = status.equals("缺勤") ? null
                        : status.equals("早退") ? String.format("17:%02d", (i * 11) % 60)
                        : String.format("18:%02d", (i * 13) % 60);
                records.add(PunchRecord.builder()
                    .employeeId((long)(i + 1))
                    .employeeName(names[i % names.length])
                    .departmentName(depts[i % depts.length])
                    .punchDate(date)
                    .timeIn(timeIn)
                    .timeOut(timeOut)
                    .status(status)
                    .source(sources[i % sources.length])
                    .location(locations[i % locations.length])
                    .remark(status.equals("迟到") ? "交通拥堵" : status.equals("外勤") ? "客户拜访" : "")
                    .build());
            }
        }
        punchRecordRepository.saveAll(records);
    }

    private void seedOvertimeRecordsEnhanced() {
        if (overtimeRecordRepository.count() > 30) return;
        List<OvertimeRecord> records = new ArrayList<>();
        String[][] data = {
            {"楚天雄", "管理部", "2026-05-10", "09:00", "22:00", "8.0", "工作日", "已通过", "董事会年度战略会议"},
            {"沈玉兰", "管理部", "2026-05-08", "18:00", "23:00", "5.0", "工作日", "已通过", "季度财报审核加班"},
            {"郭志强", "研发中心", "2026-05-12", "18:00", "21:30", "3.5", "工作日", "已通过", "架构评审准备"},
            {"方俊杰", "产品部", "2026-05-06", "09:00", "20:00", "3.0", "休息日", "已通过", "产品需求文档编写"},
            {"秦伟", "设计部", "2026-05-15", "18:00", "22:00", "4.0", "工作日", "待审批", "UI改版紧急任务"},
            {"姚杰", "前端开发部", "2026-05-03", "09:00", "21:00", "12.0", "节假日", "已通过", "五一假期系统迁移"},
            {"叶辉", "后端开发部", "2026-05-03", "10:00", "23:00", "13.0", "节假日", "已通过", "数据库升级维护"},
            {"卢志强", "营销中心", "2026-05-09", "18:00", "21:00", "3.0", "工作日", "已通过", "营销方案调整"},
            {"薛勇", "市场部", "2026-05-11", "18:30", "20:30", "2.0", "工作日", "已拒绝", "活动物料确认"},
            {"付强", "销售部", "2026-05-07", "09:00", "18:00", "8.0", "休息日", "已通过", "客户合同审批"},
            {"江建华", "运营中心", "2026-05-04", "18:00", "22:00", "4.0", "工作日", "已通过", "运营数据分析报告"},
            {"陆建", "人力资源部", "2026-05-14", "18:00", "21:00", "3.0", "工作日", "待审批", "年度绩效考核准备"},
            {"彭宇", "行政管理部", "2026-05-02", "09:00", "18:00", "8.0", "休息日", "已通过", "办公室搬迁协调"},
            {"崔刚", "前端开发部", "2026-05-13", "18:00", "22:00", "4.0", "工作日", "待审批", "前端性能优化"},
            {"顾丽华", "后端开发部", "2026-05-16", "18:00", "23:00", "5.0", "工作日", "已通过", "安全漏洞修复"},
        };
        for (String[] row : data) {
            records.add(OvertimeRecord.builder()
                .applicantName(row[0])
                .department(row[1])
                .overtimeDate(LocalDate.parse(row[2]))
                .startTime(LocalTime.parse(row[3]))
                .endTime(LocalTime.parse(row[4]))
                .hours(Double.parseDouble(row[5]))
                .overtimeType(row[6])
                .status(row[7])
                .reason(row[8])
                .build());
        }
        overtimeRecordRepository.saveAll(records);
    }

    private void seedBusinessTripsEnhanced() {
        if (businessTripRepository.count() > 20) return;
        List<BusinessTrip> records = new ArrayList<>();
        String[][] data = {
            {"李明", "技术部", "深圳", "2026-05-12", "2026-05-14", "3.0", "与深圳研发中心技术对接", "已通过"},
            {"张小红", "技术部", "杭州", "2026-05-15", "2026-05-16", "2.0", "参加阿里云技术峰会", "已通过"},
            {"赵强", "产品部", "上海", "2026-05-18", "2026-05-20", "3.0", "客户需求调研与产品演示", "已通过"},
            {"何勇", "市场部", "广州", "2026-06-01", "2026-06-03", "3.0", "华南区域市场拓展", "待审批"},
            {"宋磊", "销售部", "成都", "2026-05-22", "2026-05-24", "3.0", "重点客户商务洽谈", "已通过"},
            {"吴婷", "人事部", "武汉", "2026-05-25", "2026-05-26", "2.0", "参加校招宣讲会", "已通过"},
            {"周涛", "技术部", "南京", "2026-06-05", "2026-06-07", "3.0", "合作伙伴技术评审", "待审批"},
            {"马超", "技术部", "西安", "2026-06-10", "2026-06-12", "3.0", "西北地区客户现场支持", "待审批"},
            {"郑浩", "市场部", "重庆", "2026-06-15", "2026-06-16", "2.0", "品牌推广活动", "已拒绝"},
            {"蒋雪梅", "行政部", "天津", "2026-05-28", "2026-05-28", "1.0", "分公司行政检查", "已通过"},
        };
        for (String[] row : data) {
            records.add(BusinessTrip.builder()
                .applicantName(row[0])
                .department(row[1])
                .destination(row[2])
                .startDate(LocalDate.parse(row[3]))
                .endDate(LocalDate.parse(row[4]))
                .days(Double.parseDouble(row[5]))
                .reason(row[6])
                .status(row[7])
                .build());
        }
        businessTripRepository.saveAll(records);
    }

    private void seedContractsEnhanced() {
        if (contractRepository.count() > 80) return;
        List<Contract> contracts = new ArrayList<>();
        // 劳动合同
        contracts.add(createContract(12L, "劳动合同", "CT-2026-001", LocalDate.of(2024, 3, 1), LocalDate.of(2027, 2, 28), "3年", "active", LocalDate.of(2024, 2, 15), "续签合同"));
        contracts.add(createContract(35L, "劳动合同", "CT-2026-002", LocalDate.of(2022, 6, 1), LocalDate.of(2025, 5, 31), "3年", "active", LocalDate.of(2022, 5, 20), ""));
        contracts.add(createContract(44L, "劳动合同", "CT-2026-003", LocalDate.of(2021, 4, 1), LocalDate.of(2024, 3, 31), "3年", "expired", LocalDate.of(2021, 3, 15), ""));
        contracts.add(createContract(44L, "劳动合同", "CT-2026-004", LocalDate.of(2024, 4, 1), LocalDate.of(2027, 3, 31), "3年", "active", LocalDate.of(2024, 3, 15), "续签"));
        contracts.add(createContract(60L, "劳动合同", "CT-2026-005", LocalDate.of(2023, 5, 1), LocalDate.of(2026, 4, 30), "3年", "active", LocalDate.of(2023, 4, 15), ""));
        // 实习协议
        contracts.add(createContract(18L, "实习协议", "INT-2026-001", LocalDate.of(2025, 6, 1), LocalDate.of(2025, 9, 30), "4个月", "expired", LocalDate.of(2025, 5, 25), "暑期实习"));
        contracts.add(createContract(19L, "实习协议", "INT-2026-002", LocalDate.of(2025, 3, 1), LocalDate.of(2025, 8, 31), "6个月", "expired", LocalDate.of(2025, 2, 20), "春季实习"));
        contracts.add(createContract(45L, "实习协议", "INT-2026-003", LocalDate.of(2025, 9, 1), LocalDate.of(2026, 3, 31), "7个月", "active", LocalDate.of(2025, 8, 20), "应届生实习"));
        // 劳务合同
        contracts.add(createContract(56L, "劳务合同", "LW-2026-001", LocalDate.of(2024, 1, 1), LocalDate.of(2025, 12, 31), "2年", "expired", LocalDate.of(2023, 12, 20), "项目外包合作"));
        contracts.add(createContract(87L, "劳务合同", "LW-2026-002", LocalDate.of(2024, 6, 1), LocalDate.of(2026, 5, 31), "2年", "expiring", LocalDate.of(2024, 5, 15), "劳务派遣合同"));
        contractRepository.saveAll(contracts);
    }

    private void seedScheduleEvents() {
        if (scheduleEventRepository.count() > 0) return;
        List<ScheduleEvent> events = new ArrayList<>();
        LocalDate today = LocalDate.now();
        String[][] data = {
            // 会议类
            {"周一站会", today.plusDays(1).toString(), "09:00", "会议室A", "会议", "每日团队站会，同步进度", "1"},
            {"产品需求评审", today.plusDays(2).toString(), "14:00", "大会议室", "评审", "Q3产品需求文档评审", "6"},
            {"技术方案讨论", today.plusDays(3).toString(), "10:00", "会议室B", "会议", "微服务架构迁移方案讨论", "29"},
            {"项目周会", today.plusDays(4).toString(), "15:00", "会议室A", "会议", "本周项目进度汇报与风险识别", "2"},
            {"跨部门协调会", today.plusDays(5).toString(), "11:00", "大会议室", "会议", "营销与产品跨部门资源协调", "71"},
            {"设计评审会", today.plusDays(8).toString(), "14:00", "会议室C", "评审", "新版首页UI设计终稿评审", "7"},
            {"月度经营分析会", today.plusDays(10).toString(), "09:00", "大会议室", "会议", "5月经营数据分析与6月目标", "27"},
            {"HRBP月度沟通会", today.plusDays(12).toString(), "10:00", "会议室B", "会议", "各业务线人力需求盘点", "92"},
            // 截止日
            {"Q2绩效考核提交", today.plusDays(7).toString(), "18:00", "OA系统", "截止", "全员提交Q2季度绩效考核表", "0"},
            {"项目里程碑交付", today.plusDays(14).toString(), "17:00", "项目管理平台", "截止", "智能排班模块V2.0交付", "57"},
            {"年度预算申报", today.plusDays(20).toString(), "17:30", "财务系统", "截止", "各部门提交2027年度预算", "0"},
            {"专利申报截止", today.plusDays(25).toString(), "18:00", "知识产权系统", "截止", "本季度发明专利申报", "58"},
            // 培训类
            {"新员工入职培训", today.plusDays(3).toString(), "09:30", "培训室", "培训", "企业文化与规章制度培训", "25"},
            {"技术分享会", today.plusDays(9).toString(), "15:00", "会议室A", "培训", "《Kubernetes实战》内部分享", "57"},
            {"敏捷开发培训", today.plusDays(15).toString(), "14:00", "培训室", "培训", "Scrum Master认证培训", "48"},
            // 面试类
            {"高级Java面试", today.plusDays(3).toString(), "10:00", "面试间1", "面试", "候选人王先生-高级后端工程师", "92"},
            {"产品经理面试", today.plusDays(6).toString(), "14:30", "面试间2", "面试", "候选人李女士-高级产品经理", "6"},
            {"前端工程师面试", today.plusDays(11).toString(), "10:00", "面试间1", "面试", "候选人张先生-资深前端", "47"},
            // 团建/活动
            {"季度团建活动", today.plusDays(28).toString(), "09:00", "郊区拓展基地", "团建", "研发中心Q2户外拓展团建", "0"},
            {"员工生日会", today.plusDays(5).toString(), "16:00", "休息区", "活动", "5月员工集体生日庆祝会", "93"},
        };
        for (String[] row : data) {
            Long employeeId = "0".equals(row[6]) ? null : Long.parseLong(row[6]);
            events.add(ScheduleEvent.builder()
                .title(row[0])
                .date(LocalDate.parse(row[1]))
                .time(row[2])
                .location(row[3])
                .type(row[4])
                .description(row[5])
                .employeeId(employeeId)
                .build());
        }
        scheduleEventRepository.saveAll(events);
    }

    private void seedBlacklist() {
        if (blacklistRepository.count() > 0) return;
        List<Blacklist> entries = new ArrayList<>();
        entries.add(Blacklist.builder().employeeId(16L).employeeName("周洁").reason("严重违反公司规章制度").operatorName("系统管理员").build());
        entries.add(Blacklist.builder().employeeId(17L).employeeName("陈明").reason("泄露公司机密信息").operatorName("HR经理").build());
        entries.add(Blacklist.builder().employeeId(18L).employeeName("赵磊").reason("多次旷工且拒不到岗").operatorName("部门主管").build());
        blacklistRepository.saveAll(entries);
        log.info("Blacklist seed data loaded: {} entries", entries.size());
    }

    private void seedEmployeeInfoChanges() {
        if (employeeInfoChangeRepository.count() > 0) return;
        LocalDateTime now = LocalDateTime.now();
        List<EmployeeInfoChange> changes = new ArrayList<>();
        changes.add(EmployeeInfoChange.builder().employeeId(1L).employeeName("王建国").fieldName("phone").fieldLabel("手机号").oldValue("13800138001").newValue("13900139001").status("已通过").applicantName("王建国").approverName("李经理").remark("已确认变更").build());
        changes.add(EmployeeInfoChange.builder().employeeId(3L).employeeName("张小红").fieldName("departmentId").fieldLabel("部门").oldValue("3").newValue("5").status("已通过").applicantName("张小红").approverName("李经理").remark("部门调动审批通过").build());
        changes.add(EmployeeInfoChange.builder().employeeId(6L).employeeName("陈芳").fieldName("employeeStatus").fieldLabel("员工状态").oldValue("在职").newValue("离职").status("待审批").applicantName("陈芳").remark("因个人原因申请离职").build());
        changes.add(EmployeeInfoChange.builder().employeeId(10L).employeeName("孙强").fieldName("positionId").fieldLabel("职位").oldValue("11").newValue("6").status("已拒绝").applicantName("孙强").approverName("王经理").remark("暂不符合晋升条件").build());
        employeeInfoChangeRepository.saveAll(changes);
        log.info("Employee info changes seed data loaded: {} records", changes.size());
    }

    private void seedEmploymentRecords() {
        if (employmentRecordRepository.count() > 0) return;
        LocalDate now = LocalDate.now();
        List<EmploymentRecord> records = new ArrayList<>();
        records.add(EmploymentRecord.builder().employeeId(1L).employeeName("王建国").nickname("建国").type("入职").toDept("技术部").toPosition("前端开发工程师").effectiveDate(LocalDate.of(2020,3,1)).status("已完成").build());
        records.add(EmploymentRecord.builder().employeeId(1L).employeeName("王建国").nickname("建国").type("转正").toDept("技术部").toPosition("前端开发工程师").effectiveDate(LocalDate.of(2020,9,1)).status("已完成").build());
        records.add(EmploymentRecord.builder().employeeId(1L).employeeName("王建国").nickname("建国").type("晋升").fromDept("技术部").toDept("技术部").fromPosition("前端开发工程师").toPosition("高级前端开发工程师").effectiveDate(LocalDate.of(2022,3,1)).status("已完成").build());
        records.add(EmploymentRecord.builder().employeeId(2L).employeeName("李明").nickname("小明").type("入职").toDept("产品部").toPosition("产品经理").effectiveDate(LocalDate.of(2021,6,15)).status("已完成").build());
        records.add(EmploymentRecord.builder().employeeId(3L).employeeName("张小红").nickname("小红").type("入职").toDept("设计部").toPosition("UI设计师").effectiveDate(LocalDate.of(2019,7,1)).status("已完成").build());
        records.add(EmploymentRecord.builder().employeeId(3L).employeeName("张小红").nickname("小红").type("转岗").fromDept("设计部").toDept("产品部").fromPosition("UI设计师").toPosition("产品设计师").effectiveDate(LocalDate.of(2023,1,15)).status("已完成").build());
        records.add(EmploymentRecord.builder().employeeId(5L).employeeName("刘刚").nickname("刚子").type("入职").toDept("运营部").toPosition("运营专员").effectiveDate(LocalDate.of(2021,8,20)).status("已完成").build());
        records.add(EmploymentRecord.builder().employeeId(6L).employeeName("陈芳").nickname("小芳").type("入职").toDept("市场部").toPosition("市场专员").effectiveDate(LocalDate.of(2020,11,1)).status("已完成").build());
        records.add(EmploymentRecord.builder().employeeId(6L).employeeName("陈芳").nickname("小芳").type("离职").fromDept("市场部").fromPosition("市场专员").effectiveDate(LocalDate.of(2025,6,30)).remark("个人原因").status("已完成").build());
        records.add(EmploymentRecord.builder().employeeId(7L).employeeName("赵伟").nickname("伟哥").type("入职").toDept("技术部").toPosition("后端开发工程师").effectiveDate(LocalDate.of(2022,3,1)).status("已完成").build());
        records.add(EmploymentRecord.builder().employeeId(8L).employeeName("孙丽").nickname("丽丽").type("入职").toDept("人事部").toPosition("HR专员").effectiveDate(LocalDate.of(2021,1,10)).status("已完成").build());
        records.add(EmploymentRecord.builder().employeeId(9L).employeeName("周杰").nickname("杰哥").type("入职").toDept("技术部").toPosition("测试工程师").effectiveDate(LocalDate.of(2022,7,1)).status("已完成").build());
        records.add(EmploymentRecord.builder().employeeId(12L).employeeName("马超").nickname("小马").type("入职").toDept("技术部").toPosition("Java开发实习生").effectiveDate(LocalDate.of(2025,1,1)).status("已完成").build());
        records.add(EmploymentRecord.builder().employeeId(13L).employeeName("林涛").nickname("涛哥").type("入职").toDept("产品部").toPosition("产品实习生").effectiveDate(LocalDate.of(2025,3,1)).status("已完成").build());
        employmentRecordRepository.saveAll(records);
        log.info("Employment records seed data loaded: {} records", records.size());
    }

    private void seedApprovalChains() {
        if (approvalChainRepository.count() > 0) return;
        List<ApprovalChain> chains = new ArrayList<>();
        chains.add(ApprovalChain.builder().name("招聘审批链").approvers("HR经理,部门总监").orderNum(1).description("招聘流程审批").build());
        chains.add(ApprovalChain.builder().name("请假审批链").approvers("直属主管,部门经理").orderNum(2).description("请假流程审批").build());
        chains.add(ApprovalChain.builder().name("报销审批链").approvers("部门经理,财务总监").orderNum(3).description("费用报销审批").build());
        approvalChainRepository.saveAll(chains);
    }

    private void seedLeavePolicies() {
        if (leavePolicyRepository.count() > 0) return;
        List<LeavePolicy> policies = new ArrayList<>();
        policies.add(LeavePolicy.builder().leaveType("年假").quota(15).unit("天").description("工作满1年享受15天带薪年假").build());
        policies.add(LeavePolicy.builder().leaveType("病假").quota(12).unit("天").description("每年12天带薪病假").build());
        policies.add(LeavePolicy.builder().leaveType("婚假").quota(3).unit("天").description("法定婚假3天").build());
        policies.add(LeavePolicy.builder().leaveType("产假").quota(98).unit("天").description("法定产假98天").build());
        leavePolicyRepository.saveAll(policies);
    }

    private void seedMentors() {
        if (mentorRepository.count() > 0) return;
        List<Mentor> mentors = new ArrayList<>();
        mentors.add(Mentor.builder().employeeId(1L).name("王建国").department("技术部").position("高级工程师").startDate("2025-01-01").build());
        mentors.add(Mentor.builder().employeeId(2L).name("李明").department("产品部").position("产品经理").startDate("2025-02-01").build());
        mentors.add(Mentor.builder().employeeId(7L).name("赵伟").department("技术部").position("后端开发工程师").startDate("2025-03-01").build());
        mentorRepository.saveAll(mentors);
    }

    private void seedLanguageSkills() {
        if (languageSkillRepository.count() > 0) return;
        List<LanguageSkill> skills = new ArrayList<>();
        skills.add(LanguageSkill.builder().employeeId(1L).language("英语").level("CET-6").certificate("大学英语六级").score("580").build());
        skills.add(LanguageSkill.builder().employeeId(2L).language("日语").level("N2").certificate("日语能力考试N2").score("120").build());
        skills.add(LanguageSkill.builder().employeeId(3L).language("英语").level("CET-4").certificate("大学英语四级").score("520").build());
        languageSkillRepository.saveAll(skills);
    }

    private void seedLicenseInfos() {
        if (licenseInfoRepository.count() > 0) return;
        List<LicenseInfo> licenses = new ArrayList<>();
        licenses.add(LicenseInfo.builder().edition("企业版").totalLicenses(500).usedLicenses(320).remainingLicenses(180).expireDate("2026-12-31").status("有效").build());
        licenses.add(LicenseInfo.builder().edition("HR模块").totalLicenses(200).usedLicenses(85).remainingLicenses(115).expireDate("2026-12-31").status("有效").build());
        licenses.add(LicenseInfo.builder().edition("考勤模块").totalLicenses(500).usedLicenses(410).remainingLicenses(90).expireDate("2026-06-30").status("即将到期").build());
        licenseInfoRepository.saveAll(licenses);
    }

    private void seedProjectExperiences() {
        if (projectExperienceRepository.count() > 0) return;
        List<ProjectExperience> projects = new ArrayList<>();
        projects.add(ProjectExperience.builder().employeeId(1L).name("电商平台重构").role("前端负责人").startDate(LocalDate.of(2021, 3, 1)).endDate(LocalDate.of(2021, 12, 31)).description("主导电商平台前端技术栈升级，从jQuery迁移到React").build());
        projects.add(ProjectExperience.builder().employeeId(2L).name("CRM系统建设").role("产品负责人").startDate(LocalDate.of(2022, 1, 1)).endDate(LocalDate.of(2022, 8, 31)).description("负责CRM系统全生命周期产品设计与规划").build());
        projects.add(ProjectExperience.builder().employeeId(7L).name("微服务架构迁移").role("后端开发").startDate(LocalDate.of(2022, 6, 1)).endDate(LocalDate.of(2023, 3, 31)).description("参与公司核心系统从单体到微服务的架构迁移").build());
        projectExperienceRepository.saveAll(projects);
    }

    private void seedRankLabels() {
        if (rankLabelRepository.count() > 0) return;
        List<RankLabel> labels = new ArrayList<>();
        labels.add(new RankLabel(1, "初级"));
        labels.add(new RankLabel(2, "中级"));
        labels.add(new RankLabel(3, "高级"));
        labels.add(new RankLabel(4, "资深"));
        labels.add(new RankLabel(5, "专家"));
        labels.add(new RankLabel(6, "首席"));
        rankLabelRepository.saveAll(labels);
    }

    private void seedRecruitmentProjects() {
        if (recruitmentProjectRepository.count() > 0) return;
        List<RecruitmentProject> projects = new ArrayList<>();
        projects.add(RecruitmentProject.builder().name("2025春季校园招聘").description("面向2025届毕业生的春季校园招聘").projectType("校招").startDate("2025-03-01").endDate("2025-05-31").status("进行中").owner("HR部门").targetCount(50).currentCount(32).build());
        projects.add(RecruitmentProject.builder().name("高级技术人才引进").description("引进高级技术人才的专项招聘").projectType("社招").startDate("2025-01-01").endDate("2025-06-30").status("进行中").owner("技术部").targetCount(10).currentCount(4).build());
        projects.add(RecruitmentProject.builder().name("Q2销售团队扩招").description("第二季度销售团队人员补充").projectType("社招").startDate("2025-04-01").endDate("2025-06-30").status("计划中").owner("销售部").targetCount(20).currentCount(0).build());
        recruitmentProjectRepository.saveAll(projects);
    }

    private void seedReports() {
        if (reportRepository.count() > 0) return;
        List<Report> reports = new ArrayList<>();
        reports.add(Report.builder().name("员工花名册").description("全体员工基本信息汇总报表").icon("users").category("人事报表").build());
        reports.add(Report.builder().name("考勤统计表").description("月度考勤数据统计报表").icon("clock").category("考勤报表").build());
        reports.add(Report.builder().name("薪酬汇总表").description("各部门薪酬汇总分析报表").icon("money").category("薪酬报表").build());
        reports.add(Report.builder().name("招聘进度表").description("各招聘项目进度跟踪报表").icon("recruitment").category("招聘报表").build());
        reportRepository.saveAll(reports);
    }

    private void seedSubsets() {
        if (subsetRepository.count() > 0) return;
        List<Subset> subsets = new ArrayList<>();
        subsets.add(Subset.builder().name("教育经历").type("员工档案").count(150).description("员工教育背景信息子集").build());
        subsets.add(Subset.builder().name("工作经历").type("员工档案").count(200).description("员工过往工作经历子集").build());
        subsets.add(Subset.builder().name("家庭成员").type("员工档案").count(300).description("员工家庭成员信息子集").build());
        subsets.add(Subset.builder().name("证书资质").type("员工档案").count(80).description("员工证书与资质信息子集").build());
        subsetRepository.saveAll(subsets);
    }

    private void seedSubsetTypes() {
        if (subsetTypeRepository.count() > 0) return;
        List<SubsetType> types = new ArrayList<>();
        types.add(new SubsetType("教育经历", 1));
        types.add(new SubsetType("工作经历", 2));
        types.add(new SubsetType("家庭成员", 3));
        types.add(new SubsetType("考核结果", 4));
        types.add(new SubsetType("培训经历", 5));
        types.add(new SubsetType("表彰与奖励", 6));
        types.add(new SubsetType("证书资质", 7));
        types.add(new SubsetType("项目经验", 8));
        types.add(new SubsetType("专业技能", 9));
        types.add(new SubsetType("语言能力", 10));
        subsetTypeRepository.saveAll(types);
    }

    private void seedTalentPoolEntries() {
        if (talentPoolEntryRepository.count() > 0) return;
        List<TalentPoolEntry> entries = new ArrayList<>();
        entries.add(TalentPoolEntry.builder().candidateName("张伟").phone("13900139001").email("zhangwei@example.com").skills("Java,Spring Boot,微服务,Redis").education("本科").yearsOfExp(5).currentCompany("某科技公司").currentPosition("高级Java工程师").source("猎头推荐").status("待联系").tags("技术,后端").notes("候选人技术能力突出").addedDate("2025-03-15").build());
        entries.add(TalentPoolEntry.builder().candidateName("李芳").phone("13900139002").email("lifang@example.com").skills("产品设计,用户研究,数据分析").education("硕士").yearsOfExp(3).currentCompany("某互联网公司").currentPosition("产品经理").source("内部推荐").status("已面试").tags("产品,管理").notes("面试表现良好").addedDate("2025-02-20").build());
        entries.add(TalentPoolEntry.builder().candidateName("王磊").phone("13900139003").email("wanglei@example.com").skills("React,Vue,TypeScript,Node.js").education("本科").yearsOfExp(4).currentCompany("某电商平台").currentPosition("前端开发工程师").source("招聘网站").status("已录用").tags("前端,技术").notes("已发Offer").addedDate("2025-01-10").build());
        talentPoolEntryRepository.saveAll(entries);
    }

    private void seedAttmanSettings() {
        if (attmanSettingRepository.count() > 0) return;
        List<AttmanSetting> settings = new ArrayList<>();
        settings.add(AttmanSetting.builder().name("考勤班次").value("标准班次").description("默认考勤班次设置").build());
        settings.add(AttmanSetting.builder().name("打卡方式").value("GPS+人脸识别").description("员工打卡方式配置").build());
        settings.add(AttmanSetting.builder().name("迟到规则").value("30分钟").description("迟到宽限时间设置").build());
        attmanSettingRepository.saveAll(settings);
    }

    private void seedOpenAccounts() {
        if (openAccountRepository.count() > 0) return;
        List<OpenAccount> accounts = new ArrayList<>();
        accounts.add(new OpenAccount("微信", "wx_italent_hr", "2025-01-01", "已绑定"));
        accounts.add(new OpenAccount("钉钉", "dd_italent_hr", "2025-01-15", "已绑定"));
        accounts.add(new OpenAccount("企业微信", "qywx_italent", "2025-02-01", "已绑定"));
        openAccountRepository.saveAll(accounts);
    }

    private void seedNotificationRules() {
        if (notificationRuleRepository.count() > 0) return;
        List<NotificationRule> rules = new ArrayList<>();
        rules.add(NotificationRule.builder().name("入职提醒").event("employee_onboard").channel("站内信").description("欢迎新员工加入部门").enabled(true).build());
        rules.add(NotificationRule.builder().name("生日祝福").event("employee_birthday").channel("邮件").description("员工生日祝福通知").enabled(true).build());
        rules.add(NotificationRule.builder().name("考勤异常").event("attendance_abnormal").channel("站内信").description("考勤出现异常时发送通知").enabled(true).build());
        notificationRuleRepository.saveAll(rules);
    }

    private void seedSubsetRecords() {
        if (subsetRecordRepository.count() > 0) return;
        List<SubsetRecord> records = new ArrayList<>();
        // 教育经历
        records.add(SubsetRecord.builder().employeeId(1L).subsetType("教育经历").name("清华大学-计算机科学与技术").field1("本科").field2("2014-2018").field3("全日制").date1(LocalDate.of(2014,9,1)).date2(LocalDate.of(2018,7,1)).description("主修课程：数据结构、操作系统、计算机网络、数据库原理").build());
        records.add(SubsetRecord.builder().employeeId(1L).subsetType("教育经历").name("北京大学-软件工程").field1("硕士").field2("2018-2021").field3("全日制").date1(LocalDate.of(2018,9,1)).date2(LocalDate.of(2021,7,1)).description("研究方向：分布式系统与微服务架构").build());
        records.add(SubsetRecord.builder().employeeId(2L).subsetType("教育经历").name("复旦大学-人力资源管理").field1("本科").field2("2015-2019").field3("全日制").date1(LocalDate.of(2015,9,1)).date2(LocalDate.of(2019,7,1)).build());
        records.add(SubsetRecord.builder().employeeId(3L).subsetType("教育经历").name("中国美术学院-视觉传达设计").field1("本科").field2("2013-2017").field3("全日制").date1(LocalDate.of(2013,9,1)).date2(LocalDate.of(2017,7,1)).build());
        // 工作经历
        records.add(SubsetRecord.builder().employeeId(1L).subsetType("工作经历").name("阿里巴巴-高级Java工程师").field1("2018-2022").field2("技术部").field3("负责电商中台建设").date1(LocalDate.of(2018,7,1)).date2(LocalDate.of(2022,3,1)).build());
        records.add(SubsetRecord.builder().employeeId(1L).subsetType("工作经历").name("字节跳动-技术专家").field1("2022-2025").field2("基础架构部").field3("负责微服务治理平台").date1(LocalDate.of(2022,4,1)).date2(LocalDate.of(2025,6,1)).build());
        records.add(SubsetRecord.builder().employeeId(2L).subsetType("工作经历").name("腾讯-HRBP").field1("2019-2023").field2("人力资源部").field3("负责技术团队招聘与绩效管理").date1(LocalDate.of(2019,7,1)).date2(LocalDate.of(2023,12,1)).build());
        records.add(SubsetRecord.builder().employeeId(3L).subsetType("工作经历").name("网易-UED设计师").field1("2017-2021").field2("UEDC").field3("负责游戏产品交互设计").date1(LocalDate.of(2017,7,1)).date2(LocalDate.of(2021,9,1)).build());
        records.add(SubsetRecord.builder().employeeId(4L).subsetType("工作经历").name("美团-测试开发工程师").field1("2018-2023").field2("质量保障部").field3("负责自动化测试框架开发").date1(LocalDate.of(2018,6,1)).date2(LocalDate.of(2023,2,1)).build());
        // 家庭成员
        records.add(SubsetRecord.builder().employeeId(1L).subsetType("家庭成员").name("张建国").field1("父亲").field2("退休教师").field3("13800138001").build());
        records.add(SubsetRecord.builder().employeeId(1L).subsetType("家庭成员").name("李秀兰").field1("母亲").field2("退休").field3("13800138002").build());
        records.add(SubsetRecord.builder().employeeId(1L).subsetType("家庭成员").name("张雨欣").field1("配偶").field2("银行职员").field3("13800138003").build());
        records.add(SubsetRecord.builder().employeeId(2L).subsetType("家庭成员").name("王伟").field1("配偶").field2("律师").field3("13900139001").build());
        records.add(SubsetRecord.builder().employeeId(2L).subsetType("家庭成员").name("王小萌").field1("子女").field2("小学生").field3("").build());
        // 考核结果
        records.add(SubsetRecord.builder().employeeId(1L).subsetType("考核结果").name("2025年度考核").field1("A").field2("优秀").field3("年度综合评估").date1(LocalDate.of(2025,12,15)).description("全年绩效表现优秀，超额完成目标").build());
        records.add(SubsetRecord.builder().employeeId(1L).subsetType("考核结果").name("2025年Q3考核").field1("A").field2("优秀").field3("季度评估").date1(LocalDate.of(2025,10,5)).build());
        records.add(SubsetRecord.builder().employeeId(2L).subsetType("考核结果").name("2025年度考核").field1("B+").field2("良好").field3("年度综合评估").date1(LocalDate.of(2025,12,15)).build());
        records.add(SubsetRecord.builder().employeeId(3L).subsetType("考核结果").name("2025年度考核").field1("B").field2("合格").field3("年度综合评估").date1(LocalDate.of(2025,12,15)).build());
        records.add(SubsetRecord.builder().employeeId(5L).subsetType("考核结果").name("2025年度考核").field1("A+").field2("卓越").field3("年度综合评估").date1(LocalDate.of(2025,12,15)).description("超额完成年度目标200%").build());
        // 培训经历
        records.add(SubsetRecord.builder().employeeId(1L).subsetType("培训经历").name("Spring Cloud微服务培训").field1("外部培训").field2("达内教育").field3("40课时").date1(LocalDate.of(2025,6,10)).date2(LocalDate.of(2025,6,15)).description("完成微服务架构实践课程").build());
        records.add(SubsetRecord.builder().employeeId(2L).subsetType("培训经历").name("人力资源管理师培训").field1("职业认证").field2("人社部").field3("60课时").date1(LocalDate.of(2025,3,1)).date2(LocalDate.of(2025,3,20)).build());
        records.add(SubsetRecord.builder().employeeId(3L).subsetType("培训经历").name("Figma高级设计培训").field1("外部培训").field2("UI中国").field3("20课时").date1(LocalDate.of(2025,8,5)).date2(LocalDate.of(2025,8,10)).build());
        records.add(SubsetRecord.builder().employeeId(6L).subsetType("培训经历").name("PMP项目管理认证").field1("职业认证").field2("PMI").field3("35课时").date1(LocalDate.of(2025,5,1)).date2(LocalDate.of(2025,5,15)).build());
        // 表彰与奖励
        records.add(SubsetRecord.builder().employeeId(2L).subsetType("表彰与奖励").name("2025年度优秀员工").field1("公司级").field2("年度表彰").field3("奖金5000元").date1(LocalDate.of(2026,1,20)).build());
        records.add(SubsetRecord.builder().employeeId(5L).subsetType("表彰与奖励").name("季度之星").field1("部门级").field2("季度表彰").field3("奖金2000元").date1(LocalDate.of(2025,10,1)).build());
        records.add(SubsetRecord.builder().employeeId(7L).subsetType("表彰与奖励").name("技术创新奖").field1("公司级").field2("年度创新").field3("奖金10000元").date1(LocalDate.of(2025,12,31)).description("主导完成AI辅助招聘系统开发").build());
        // 专业技能
        records.add(SubsetRecord.builder().employeeId(1L).subsetType("专业技能").name("Java开发").field1("精通").field2("Spring Boot/Cloud").field3("10年经验").build());
        records.add(SubsetRecord.builder().employeeId(1L).subsetType("专业技能").name("分布式架构").field1("精通").field2("微服务/Kubernetes").field3("6年经验").build());
        records.add(SubsetRecord.builder().employeeId(3L).subsetType("专业技能").name("UI设计").field1("精通").field2("Figma/Sketch").field3("7年经验").build());
        records.add(SubsetRecord.builder().employeeId(3L).subsetType("专业技能").name("交互设计").field1("熟练").field2("Principle/AE").field3("5年经验").build());
        records.add(SubsetRecord.builder().employeeId(5L).subsetType("专业技能").name("Python数据分析").field1("精通").field2("Pandas/NumPy").field3("6年经验").build());
        // 证书资质
        records.add(SubsetRecord.builder().employeeId(1L).subsetType("证书资质").name("Oracle Java SE 11认证").field1("Oracle").field2("专业认证").date1(LocalDate.of(2020,3,15)).build());
        records.add(SubsetRecord.builder().employeeId(2L).subsetType("证书资质").name("人力资源管理师二级").field1("人社部").field2("职业资格").date1(LocalDate.of(2021,9,1)).build());
        records.add(SubsetRecord.builder().employeeId(6L).subsetType("证书资质").name("PMP项目管理").field1("PMI").field2("国际认证").date1(LocalDate.of(2023,5,20)).build());
        // 项目经验
        records.add(SubsetRecord.builder().employeeId(1L).subsetType("项目经验").name("微服务治理平台").field1("2023-2025").field2("技术负责人").field3("服务1000+微服务实例").date1(LocalDate.of(2023,1,1)).date2(LocalDate.of(2025,6,1)).description("统一微服务治理：服务发现、配置中心、限流熔断、链路追踪").build());
        records.add(SubsetRecord.builder().employeeId(5L).subsetType("项目经验").name("HR数据分析平台").field1("2024-2025").field2("数据负责人").field3("覆盖10万+员工数据").date1(LocalDate.of(2024,3,1)).date2(LocalDate.of(2025,12,1)).description("搭建HR数据仓库，实现人力资本分析、人才画像、离职预测等功能").build());
        records.add(SubsetRecord.builder().employeeId(6L).subsetType("项目经验").name("智能排班系统").field1("2024-2025").field2("项目经理").field3("服务5000+员工").date1(LocalDate.of(2024,6,1)).date2(LocalDate.of(2025,8,1)).description("基于机器学习的智能排班系统，满意度提升30%").build());
        // 语言能力
        records.add(SubsetRecord.builder().employeeId(1L).subsetType("语言能力").name("英语").field1("CET-6").field2("流利").field3("可作为工作语言").build());
        records.add(SubsetRecord.builder().employeeId(2L).subsetType("语言能力").name("英语").field1("CET-6").field2("良好").field3("日常交流").build());
        records.add(SubsetRecord.builder().employeeId(8L).subsetType("语言能力").name("日语").field1("N1").field2("流利").field3("商务日语").build());
        // 材料管理
        records.add(SubsetRecord.builder().employeeId(5L).subsetType("材料管理").name("身份证复印件").field1("已归档").field2("人事档案").date1(LocalDate.of(2025,1,15)).build());
        records.add(SubsetRecord.builder().employeeId(5L).subsetType("材料管理").name("学历证书").field1("已归档").field2("人事档案").date1(LocalDate.of(2025,1,15)).build());
        records.add(SubsetRecord.builder().employeeId(5L).subsetType("材料管理").name("体检报告").field1("已归档").field2("健康档案").date1(LocalDate.of(2025,1,20)).build());
        records.add(SubsetRecord.builder().employeeId(8L).subsetType("材料管理").name("无犯罪记录证明").field1("已归档").field2("背调档案").date1(LocalDate.of(2025,3,1)).build());
        // 猎头费用
        records.add(SubsetRecord.builder().employeeId(8L).subsetType("猎头费用").name("猎头推荐费-张小红").field1("已支付").field2("猎聘").field3("15000元").date1(LocalDate.of(2025,8,20)).build());
        records.add(SubsetRecord.builder().employeeId(9L).subsetType("猎头费用").name("猎头推荐费-刘明").field1("已支付").field2("Boss直聘").field3("12000元").date1(LocalDate.of(2025,9,10)).build());
        // 办公用品申领
        records.add(SubsetRecord.builder().employeeId(8L).subsetType("办公用品申领").name("ThinkPad X1").field1("已发放").field2("IT设备").field3("1台").date1(LocalDate.of(2025,3,1)).build());
        records.add(SubsetRecord.builder().employeeId(8L).subsetType("办公用品申领").name("显示器27寸").field1("已发放").field2("IT设备").field3("1台").date1(LocalDate.of(2025,3,1)).build());
        records.add(SubsetRecord.builder().employeeId(9L).subsetType("办公用品申领").name("MacBook Pro").field1("已发放").field2("IT设备").field3("1台").date1(LocalDate.of(2025,8,1)).build());
        // 奖惩记录
        records.add(SubsetRecord.builder().employeeId(10L).subsetType("奖惩记录").name("迟到警告").field1("警告").field2("考勤").date1(LocalDate.of(2025,7,5)).description("当月累计迟到3次").build());
        records.add(SubsetRecord.builder().employeeId(10L).subsetType("奖惩记录").name("客户表彰").field1("嘉奖").field2("客户反馈").date1(LocalDate.of(2025,11,1)).description("因优质服务获客户书面表扬").build());
        // 推荐费子集
        records.add(SubsetRecord.builder().employeeId(10L).subsetType("推荐费子集").name("推荐入职奖励").field1("已发放").field2("推荐入职").field3("2000元").date1(LocalDate.of(2025,10,1)).build());
        records.add(SubsetRecord.builder().employeeId(12L).subsetType("推荐费子集").name("推荐入职奖励").field1("已发放").field2("推荐入职").field3("2000元").date1(LocalDate.of(2025,11,15)).build());
        subsetRecordRepository.saveAll(records);
    }

    private void seedOffers() {
        if (offerRepository.count() > 0) return;
        List<Offer> offers = new ArrayList<>();
        offers.add(Offer.builder().candidateName("刘刚").gender("男").phone("18610001001").email("liugang@example.com").positionName("Java高级工程师").department("研发中心").salary("25K-35K").offerDate(LocalDate.of(2025,9,15)).expectedStartDate(LocalDate.of(2025,10,8)).actualStartDate(LocalDate.of(2025,10,8)).status("已接受").approver("张总").employeeId(10L).remark("技术能力突出").build());
        offers.add(Offer.builder().candidateName("陈芳").gender("女").phone("18610001002").email("chenfang@example.com").positionName("产品经理").department("产品部").salary("20K-28K").offerDate(LocalDate.of(2025,8,20)).expectedStartDate(LocalDate.of(2025,9,15)).actualStartDate(LocalDate.of(2025,9,15)).status("已接受").approver("张总").employeeId(11L).remark("产品经验丰富").build());
        offers.add(Offer.builder().candidateName("李明辉").gender("男").phone("18610001003").email("limh@example.com").positionName("前端开发工程师").department("前端开发部").salary("22K-30K").offerDate(LocalDate.of(2025,10,1)).expectedStartDate(LocalDate.of(2025,11,1)).status("已发放").approver("张总").remark("React技术栈精通").build());
        offers.add(Offer.builder().candidateName("王丽华").gender("女").phone("18610001004").email("wanglh@example.com").positionName("数据分析师").department("数据部").salary("18K-25K").offerDate(LocalDate.of(2025,10,10)).expectedStartDate(LocalDate.of(2025,11,10)).status("已发放").approver("张总").remark("").build());
        offers.add(Offer.builder().candidateName("赵雪梅").gender("女").phone("18610001005").email("zhaoxm@example.com").positionName("UI设计师").department("设计部").salary("18K-24K").offerDate(LocalDate.of(2025,9,1)).expectedStartDate(LocalDate.of(2025,9,20)).actualStartDate(LocalDate.of(2025,9,20)).status("已接受").approver("张总").employeeId(12L).remark("设计风格符合公司调性").build());
        offers.add(Offer.builder().candidateName("孙浩宇").gender("男").phone("18610001006").email("sunhy@example.com").positionName("测试工程师").department("质量保障部").salary("15K-22K").offerDate(LocalDate.of(2025,11,1)).expectedStartDate(LocalDate.of(2025,12,1)).status("已拒绝").approver("张总").remark("候选人接受了其他offer").build());
        offers.add(Offer.builder().candidateName("马晓红").gender("女").phone("18610001007").email("maxh@example.com").positionName("运营经理").department("运营部").salary("18K-24K").offerDate(LocalDate.of(2025,11,15)).expectedStartDate(LocalDate.of(2025,12,15)).status("已发放").approver("张总").remark("").build());
        offers.add(Offer.builder().candidateName("周建明").gender("男").phone("18610001008").email("zhoujm@example.com").positionName("运维工程师").department("运维部").salary("20K-28K").offerDate(LocalDate.of(2025,10,20)).expectedStartDate(LocalDate.of(2025,11,15)).actualStartDate(LocalDate.of(2025,11,15)).status("已接受").approver("张总").employeeId(13L).remark("有大型系统运维经验").build());
        offerRepository.saveAll(offers);
    }
}
