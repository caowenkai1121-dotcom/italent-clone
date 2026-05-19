import db, { initDB } from './db.js';
import bcrypt from 'bcryptjs';

export function seed() {
  initDB();
  db.pragma('foreign_keys = OFF');

  const deptCount = db.prepare('SELECT COUNT(*) as cnt FROM departments').get() as { cnt: number };

  const insertContract = db.prepare('INSERT INTO contracts (employeeId, contractType, contractNumber, startDate, endDate, term, status, signDate, remarks) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  const insertEdu = db.prepare('INSERT INTO educations (employeeId, school, major, degree, startDate, endDate, description) VALUES (?, ?, ?, ?, ?, ?, ?)');
  const insertWorkExp = db.prepare('INSERT INTO work_experiences (employeeId, company, position, startDate, endDate, description) VALUES (?, ?, ?, ?, ?, ?)');

  // Seed new tables even if main data already exists
  const contractCount = db.prepare('SELECT COUNT(*) as cnt FROM contracts').get() as { cnt: number };
  if (contractCount.cnt === 0) {
    const contracts = [
      [1, '劳动合同', 'CT-2024-001', '2021-03-15', '2024-03-14', '3年', '已到期', '2021-03-10', ''],
      [1, '劳动合同', 'CT-2024-002', '2024-03-15', '2027-03-14', '3年', '生效中', '2024-03-01', '续签'],
      [2, '劳动合同', 'CT-2024-003', '2019-06-01', '2022-05-31', '3年', '已到期', '2019-05-25', ''],
      [2, '劳动合同', 'CT-2024-004', '2022-06-01', '2025-05-31', '3年', '生效中', '2022-05-20', '续签'],
      [3, '劳动合同', 'CT-2024-005', '2020-01-10', '2023-01-09', '3年', '已到期', '2020-01-05', ''],
      [3, '劳动合同', 'CT-2024-006', '2023-01-10', '2026-01-09', '3年', '生效中', '2023-01-01', '续签'],
      [4, '劳动合同', 'CT-2024-007', '2019-09-20', '2022-09-19', '3年', '生效中', '2019-09-15', ''],
      [5, '劳动合同', 'CT-2024-008', '2021-03-01', '2024-02-28', '3年', '生效中', '2021-02-20', ''],
      [6, '保密协议', 'NDA-2024-001', '2020-07-15', null, null, '生效中', '2020-07-10', ''],
      [7, '实习协议', 'INT-2024-001', '2024-01-05', '2024-07-04', '6个月', '生效中', '2023-12-25', '实习期协议'],
    ];
    const seedContracts = db.transaction(() => { for (const c of contracts) insertContract.run(...c); });
    seedContracts();
  }

  const eduCount = db.prepare('SELECT COUNT(*) as cnt FROM educations').get() as { cnt: number };
  if (eduCount.cnt === 0) {
    const educations = [
      [1, '清华大学', '计算机科学与技术', '硕士', '2015-09', '2018-07', '研究方向：软件工程'],
      [2, '北京大学', '软件工程', '本科', '2011-09', '2015-07', ''],
      [3, '浙江大学', '计算机应用技术', '硕士', '2016-09', '2019-07', ''],
      [4, '华中科技大学', '信息安全', '本科', '2013-09', '2017-07', ''],
      [5, '复旦大学', '软件工程', '硕士', '2017-09', '2020-07', ''],
      [6, '武汉大学', '工业设计', '本科', '2015-09', '2019-07', ''],
      [7, '中国美术学院', '视觉传达', '本科', '2014-09', '2018-07', ''],
      [1, '北京理工大学', '计算机科学与技术', '本科', '2011-09', '2015-07', ''],
    ];
    const seedEdu = db.transaction(() => { for (const e of educations) insertEdu.run(...e); });
    seedEdu();
  }

  const workExpCount = db.prepare('SELECT COUNT(*) as cnt FROM work_experiences').get() as { cnt: number };
  if (workExpCount.cnt === 0) {
    const workExps = [
      [1, '阿里巴巴', '高级开发工程师', '2015-07', '2018-02', '电商平台后端开发'],
      [2, '腾讯', '前端开发工程师', '2015-07', '2019-05', '微信小程序开发'],
      [3, '网易', 'UI设计师', '2019-07', '2020-01', '游戏界面设计'],
      [4, '字节跳动', '后端开发工程师', '2017-07', '2019-08', '推荐系统开发'],
      [5, '美团', 'Java开发工程师', '2020-07', '2021-02', '外卖配送系统'],
      [6, '百度', '产品助理', '2019-07', '2020-06', 'AI产品线'],
    ];
    const seedWorkExp = db.transaction(() => { for (const w of workExps) insertWorkExp.run(...w); });
    seedWorkExp();
  }

  // Seed historical attendance data for monthly analytics (always runs if missing)
  const histAttCount = db.prepare("SELECT COUNT(*) as cnt FROM attendance_records WHERE date < date('now')").get() as { cnt: number };
  if (histAttCount.cnt < 200) {
    const insertAttHist = db.prepare('INSERT INTO attendance_records (employeeId, date, checkIn, checkOut, status, type) VALUES (?, ?, ?, ?, ?, ?)');
    const sampleEmps = db.prepare("SELECT id FROM employees WHERE employeeStatus = '在职' LIMIT 50").all() as { id: number }[];
    const statusWeights = ['正常','正常','正常','正常','正常','正常','正常','正常','正常','迟到','早退','正常','正常','正常','正常','正常','正常','缺勤'];

    const seedHistory = db.transaction(() => {
      for (let monthAgo = 4; monthAgo >= 1; monthAgo--) {
        const d = new Date();
        d.setMonth(d.getMonth() - monthAgo);
        const year = d.getFullYear();
        const month = d.getMonth() + 1;
        const sampleDays = [1, 3, 5, 7, 10, 12, 15, 18, 20, 22, 25, 28];

        for (const day of sampleDays) {
          if (day > new Date(year, month, 0).getDate()) continue;
          const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const dow = new Date(year, month - 1, day).getDay();
          if (dow === 0 || dow === 6) continue;

          for (const emp of sampleEmps) {
            const status = statusWeights[Math.floor(Math.random() * statusWeights.length)];
            const baseHour = status === '迟到' ? 9 : 8;
            const baseMin = status === '迟到' ? Math.floor(Math.random() * 30) + 15 : Math.floor(Math.random() * 15) + 40;
            const checkIn = `${String(baseHour).padStart(2, '0')}:${String(baseMin).padStart(2, '0')}`;
            const outHour = 17 + Math.floor(Math.random() * 2);
            const outMin = Math.floor(Math.random() * 60);
            const checkOut = `${String(outHour).padStart(2, '0')}:${String(outMin).padStart(2, '0')}`;
            insertAttHist.run(emp.id, dateStr, checkIn, checkOut, status, '考勤');
          }
        }
      }
    });
    seedHistory();
    console.log(`Historical attendance seeded. Total records: ${(db.prepare("SELECT COUNT(*) as cnt FROM attendance_records").get() as {cnt:number}).cnt}`);
  }

  // ========== Recruitment Module ==========

  // Recruit demands
  const demandCount = db.prepare('SELECT COUNT(*) as cnt FROM recruit_demands').get() as { cnt: number };
  if (demandCount.cnt === 0) {
    const insertDemand = db.prepare('INSERT INTO recruit_demands (employeeId, departmentName, positionName, count, status, urgency, deadline, realName) VALUES (?,?,?,?,?,?,?,?)');
    const demands = [
      [1, '前端开发部', '高级前端工程师', 2, '进行中', '紧急', '2026-06-15', '王建国'],
      [1, '后端开发部', 'Java高级工程师', 3, '进行中', '紧急', '2026-06-30', '王建国'],
      [6, '产品设计部', '产品经理', 1, '已完成', '普通', '2026-05-01', '赵强'],
      [8, '测试质量部', '高级测试工程师', 2, '进行中', '普通', '2026-07-15', '周涛'],
      [12, '前端开发部', '前端架构师', 1, '进行中', '紧急', '2026-06-20', '马超'],
      [13, '后端开发部', '后端架构师', 1, '待审批', '普通', '2026-08-01', '黄丽华'],
      [9, '人力资源部', '招聘专员', 1, '进行中', '普通', '2026-05-30', '吴婷'],
    ];
    const seedDemands = db.transaction(() => { for (const d of demands) insertDemand.run(...d); });
    seedDemands();
  }

  // Recruit resumes
  const resumeCount = db.prepare('SELECT COUNT(*) as cnt FROM recruit_resumes').get() as { cnt: number };
  if (resumeCount.cnt === 0) {
    const insertResume = db.prepare('INSERT INTO recruit_resumes (candidateName, gender, education, applyPosition, status, source) VALUES (?,?,?,?,?,?)');
    const resumes = [
      ['张伟', '男', '硕士', '高级前端工程师', '待筛选', 'Boss直聘'],
      ['李强', '男', '本科', 'Java高级工程师', '面试中', '猎头推荐'],
      ['王芳', '女', '硕士', '产品经理', '已发Offer', '内推'],
      ['赵岩', '男', '本科', '测试工程师', '待筛选', '前程无忧'],
      ['钱雪', '女', '硕士', 'UI设计师', '已拒绝', '主动投递'],
      ['孙涛', '男', '博士', '技术总监', '面试中', '猎聘'],
      ['周洁', '女', '本科', '前端工程师', '待筛选', '拉勾网'],
      ['吴明', '男', '硕士', 'Java高级工程师', '已发Offer', '内推'],
      ['郑文', '女', '本科', 'HRBP', '待筛选', '智联招聘'],
    ];
    const seedResumes = db.transaction(() => { for (const r of resumes) insertResume.run(...r); });
    seedResumes();
  }

  // Recruit interviews
  const interviewCount = db.prepare('SELECT COUNT(*) as cnt FROM recruit_interviews').get() as { cnt: number };
  if (interviewCount.cnt === 0) {
    const insertInterview = db.prepare('INSERT INTO recruit_interviews (candidateName, positionName, interviewDate, interviewTime, interviewer, status, feedback) VALUES (?,?,?,?,?,?,?)');
    const interviews = [
      ['张伟', '高级前端工程师', '2026-05-12', '14:00', '马超', '待面试', ''],
      ['李强', 'Java高级工程师', '2026-05-12', '15:00', '黄丽华', '待面试', ''],
      ['王芳', '产品经理', '2026-05-10', '10:00', '赵强', '已面试', '综合素质较好，推荐录用'],
      ['孙涛', '技术总监', '2026-05-13', '09:30', '王建国', '待面试', ''],
      ['吴明', 'Java高级工程师', '2026-05-09', '14:00', '陈伟', '已面试', '技术基础扎实，建议复试'],
      ['赵岩', '高级测试工程师', '2026-05-14', '10:00', '周涛', '待面试', ''],
      ['钱雪', 'UI设计师', '2026-05-08', '15:30', '孙丽', '已拒绝', '期望薪资超出预算'],
    ];
    const seedInterviews = db.transaction(() => { for (const i of interviews) insertInterview.run(...i); });
    seedInterviews();
  }

  // Job postings
  const jobPostingCount = db.prepare('SELECT COUNT(*) as cnt FROM job_postings').get() as { cnt: number };
  if (jobPostingCount.cnt === 0) {
    const insertJob = db.prepare('INSERT INTO job_postings (title, departmentName, positionType, headcount, salary, location, status, urgency, description, requirements, publishDate, deadline, owner) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)');
    const jobs = [
      ['高级前端工程师', '前端开发部', '技术', 2, '20K-35K', '北京', '招聘中', '紧急', '负责前端架构设计和核心模块开发', '5年以上前端经验，精通React/TypeScript', '2026-05-01', '2026-06-30', '马超'],
      ['Java高级工程师', '后端开发部', '技术', 3, '25K-40K', '北京', '招聘中', '紧急', '负责后端微服务开发和性能优化', '5年以上Java经验，熟悉Spring Cloud', '2026-05-01', '2026-07-31', '黄丽华'],
      ['产品经理', '产品设计部', '产品', 1, '18K-30K', '北京', '招聘中', '普通', '负责HR SaaS产品规划和设计', '3年以上B端产品经验', '2026-05-05', '2026-07-15', '赵强'],
      ['高级测试工程师', '测试质量部', '技术', 2, '18K-28K', '北京', '招聘中', '普通', '负责测试策略制定和自动化测试', '3年以上测试经验，熟悉自动化测试框架', '2026-05-08', '2026-07-31', '周涛'],
      ['HRBP', '人力资源部', '职能', 1, '15K-25K', '北京', '招聘中', '普通', '负责业务部门人力资源支持和政策落地', '3年以上HR经验，沟通能力强', '2026-05-10', '2026-07-01', '吴婷'],
    ];
    const seedJobs = db.transaction(() => { for (const j of jobs) insertJob.run(...j); });
    seedJobs();
  }

  // Recruitment projects
  const recProjectCount = db.prepare('SELECT COUNT(*) as cnt FROM recruitment_projects').get() as { cnt: number };
  if (recProjectCount.cnt === 0) {
    const insertRecProj = db.prepare('INSERT INTO recruitment_projects (name, description, projectType, startDate, endDate, status, owner, targetCount, currentCount) VALUES (?,?,?,?,?,?,?,?,?)');
    const projects = [
      ['2026春季社招', '补充各部门技术岗位空缺', '社招', '2026-03-01', '2026-06-30', '进行中', '郑浩', 20, 8],
      ['2026春季校招', '面向2026届毕业生的校园招聘', '校招', '2026-03-15', '2026-07-15', '进行中', '郑浩', 30, 12],
      ['2026秋季社招', '下半年技术及管理岗位招聘', '社招', '2026-08-01', '2026-11-30', '待开始', '郑浩', 15, 0],
      ['高管猎聘项目', '副总经理及总监级岗位猎聘', '猎头', '2026-04-01', '2026-09-30', '进行中', '吴婷', 3, 1],
    ];
    const seedRecProj = db.transaction(() => { for (const p of projects) insertRecProj.run(...p); });
    seedRecProj();
  }

  // Talent pool entries
  const talentPoolCount = db.prepare('SELECT COUNT(*) as cnt FROM talent_pool_entries').get() as { cnt: number };
  if (talentPoolCount.cnt === 0) {
    const insertTalent = db.prepare('INSERT INTO talent_pool_entries (candidateName, phone, email, skills, education, yearsOfExp, currentCompany, currentPosition, source, status, tags, notes, addedDate) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)');
    const talents = [
      ['刘洋', '13800000001', 'liuyang@test.com', 'React, Vue, TypeScript, Node.js', '硕士', 6, '腾讯', '高级前端', '面试', '活跃', '前端,高级', '技术能力突出，沟通能力强', '2026-04-01'],
      ['陈明', '13800000002', 'chenming@test.com', 'Java, Spring, Kafka, Redis', '本科', 4, '阿里', '后端开发', '内推', '活跃', '后端,中级', '开源项目贡献者', '2026-04-15'],
      ['黄蕾', '13800000003', 'huanglei@test.com', 'Python, TensorFlow, SQL', '博士', 3, '百度', '算法工程师', '猎头', '活跃', 'AI,算法', '发表过多篇顶会论文', '2026-03-20'],
      ['赵云', '13800000004', 'zhaoyun@test.com', 'Figma, Sketch, 用户体验设计', '本科', 5, '网易', 'UI设计师', '主动投递', '活跃', '设计,UI', '有B端产品设计经验', '2026-04-10'],
      ['林杰', '13800000005', 'linjie@test.com', 'Go, Kubernetes, Docker, DevOps', '硕士', 7, '字节跳动', 'SRE工程师', '猎头', '活跃', '运维,SRE', '有大规模集群管理经验', '2026-02-15'],
      ['杨雪', '13800000006', 'yangxue@test.com', 'HR全模块, 招聘, 绩效', '硕士', 8, '美团', 'HRM', '内推', '活跃', 'HR,管理', '有千人规模公司HR管理经验', '2026-05-01'],
    ];
    const seedTalent = db.transaction(() => { for (const t of talents) insertTalent.run(...t); });
    seedTalent();
  }

  // Headhunter recommends
  const headhunterCount = db.prepare('SELECT COUNT(*) as cnt FROM headhunter_recommends').get() as { cnt: number };
  if (headhunterCount.cnt === 0) {
    const insertHH = db.prepare('INSERT INTO headhunter_recommends (candidateName, positionName, headhunterFirm, headhunterName, recommendDate, status, expectedSalary, currentCompany, education, experience, evaluation) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
    const hh = [
      ['高端1', '技术总监', '猎聘', '顾问A', '2026-05-01', '待评估', '50K-70K', '字节跳动', '博士', '10年技术管理', '综合能力强，有从0到1经验'],
      ['高端2', '后端架构师', '科锐国际', '顾问B', '2026-04-28', '评估中', '40K-55K', '美团', '硕士', '8年微服务架构', '技术深度好，有大型系统经验'],
      ['高端3', '前端架构师', '猎聘', '顾问C', '2026-05-05', '待评估', '35K-50K', '腾讯', '硕士', '7年前端架构', '开源项目活跃贡献者'],
      ['高端4', '数据总监', '万宝盛华', '顾问D', '2026-04-20', '已推荐', '60K-80K', '阿里', '博士', '12年数据分析', '行业经验匹配度高'],
    ];
    const seedHH = db.transaction(() => { for (const h of hh) insertHH.run(...h); });
    seedHH();
  }

  // RPO recommends
  const rpoCount = db.prepare('SELECT COUNT(*) as cnt FROM rpo_recommends').get() as { cnt: number };
  if (rpoCount.cnt === 0) {
    const insertRPO = db.prepare('INSERT INTO rpo_recommends (candidateName, positionName, rpoFirm, contactPerson, recommendDate, status, batchName, expectedSalary, education, phone, evaluation) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
    const rpo = [
      ['RPO1', '前端工程师', '智联RPO', '顾问B', '2026-05-02', '待评估', '5月批次', '15K', '本科', '13900000001', '实践经验丰富，学习能力好'],
      ['RPO2', 'Java工程师', '前程RPO', '顾问C', '2026-05-03', '待评估', '5月批次', '12K', '本科', '13900000002', '基础扎实，有项目经验'],
      ['RPO3', '测试工程师', '智联RPO', '顾问B', '2026-05-06', '评估中', '5月批次', '10K', '大专', '13900000003', '细心负责，有自动化测试经验'],
      ['RPO4', '产品助理', '前程RPO', '顾问C', '2026-05-08', '待评估', '5月批次', '8K', '本科', '13900000004', '应届生，学习能力强'],
      ['RPO5', '运营专员', '智联RPO', '顾问D', '2026-05-09', '待评估', '6月批次', '9K', '本科', '13900000005', '有互联网运营实习经验'],
    ];
    const seedRPO = db.transaction(() => { for (const r of rpo) insertRPO.run(...r); });
    seedRPO();
  }

  // Campus jobs
  const campusJobCount = db.prepare('SELECT COUNT(*) as cnt FROM campus_jobs').get() as { cnt: number };
  if (campusJobCount.cnt === 0) {
    const insertCampus = db.prepare('INSERT INTO campus_jobs (title, department, location, quota, applicants, status) VALUES (?,?,?,?,?,?)');
    const campus = [
      ['前端开发工程师（校招）', '前端开发部', '北京', 5, 45, '招聘中'],
      ['后端开发工程师（校招）', '后端开发部', '北京', 8, 60, '招聘中'],
      ['产品经理（校招）', '产品设计部', '北京', 3, 30, '招聘中'],
      ['测试工程师（校招）', '测试质量部', '北京', 4, 28, '招聘中'],
      ['UI设计师（校招）', '产品设计部', '北京', 2, 25, '招聘中'],
      ['算法工程师（校招）', '后端开发部', '上海', 5, 50, '招聘中'],
    ];
    const seedCampus = db.transaction(() => { for (const c of campus) insertCampus.run(...c); });
    seedCampus();
  }

  // ========== Culture / Engagement Module ==========

  // Feed channels
  const feedChannelCount = db.prepare('SELECT COUNT(*) as cnt FROM feed_channels').get() as { cnt: number };
  if (feedChannelCount.cnt === 0) {
    const insertChannel = db.prepare('INSERT INTO feed_channels (name, sortOrder) VALUES (?,?)');
    const channels = [
      ['全员动态', 0], ['技术圈', 1], ['产品圈', 2], ['HR圈', 3],
      ['市场圈', 4], ['行政圈', 5],
    ];
    const seedChannels = db.transaction(() => { for (const c of channels) insertChannel.run(...c); });
    seedChannels();
  }

  // Blessing records
  const blessingCount = db.prepare('SELECT COUNT(*) as cnt FROM blessing_records').get() as { cnt: number };
  if (blessingCount.cnt === 0) {
    const insertBless = db.prepare('INSERT INTO blessing_records (employeeId, employeeName, event, type, message, eventDate) VALUES (?,?,?,?,?,?)');
    const blessings = [
      [2, '李明', '生日快乐', 'birthday', '祝李明生日快乐，工作顺利，万事如意！', '2026-05-15'],
      [3, '张小红', '入职纪念', 'anniversary', '入职5周年快乐！感谢你一直以来的付出和贡献。', '2026-05-10'],
      [6, '赵强', '晋升', 'promotion', '恭喜晋升为P8高级产品经理！期待更多精彩产品。', '2026-05-01'],
      [9, '吴婷', '生日快乐', 'birthday', '祝吴婷生日快乐，感谢你为团队的付出！', '2026-06-20'],
      [12, '马超', '入职纪念', 'anniversary', '入职8周年！感谢你对前端团队的卓越领导。', '2025-08-01'],
      [14, '何勇', '晋升', 'promotion', '恭喜晋升为市场营销总监！', '2026-04-15'],
      [7, '孙丽', '新婚快乐', 'wedding', '恭喜孙丽新婚快乐，百年好合！', '2026-05-20'],
    ];
    const seedBless = db.transaction(() => { for (const b of blessings) insertBless.run(...b); });
    seedBless();
  }

  // Enterprise medals
  const medalCount = db.prepare('SELECT COUNT(*) as cnt FROM enterprise_medals').get() as { cnt: number };
  if (medalCount.cnt === 0) {
    const insertMedal = db.prepare('INSERT INTO enterprise_medals (name, level, employeeCount, description, icon) VALUES (?,?,?,?,?)');
    const medals = [
      ['代码之星', '金', 5, '代码质量与贡献度最高的工程师', 'star'],
      ['最佳新人', '银', 12, '入职一年内表现优异的新员工', 'new'],
      ['团队协作奖', '铜', 28, '跨部门协作表现突出', 'team'],
      ['长期服务奖', '金', 8, '服务5年以上的员工', 'time'],
      ['创新突破奖', '银', 6, '技术创新和突破贡献突出', 'idea'],
      ['优秀导师奖', '铜', 15, '带教新人表现优秀的导师', 'mentor'],
    ];
    const seedMedals = db.transaction(() => { for (const m of medals) insertMedal.run(...m); });
    seedMedals();
  }

  // Enterprise tags
  const tagCount = db.prepare('SELECT COUNT(*) as cnt FROM enterprise_tags').get() as { cnt: number };
  if (tagCount.cnt === 0) {
    const insertTag = db.prepare('INSERT INTO enterprise_tags (name, color, userCount, description) VALUES (?,?,?,?)');
    const tags = [
      ['技术大牛', '#f50', 15, '技术能力突出'],
      ['最佳讲师', '#2db7f5', 8, '内训课程讲师'],
      ['创新先锋', '#87d068', 10, '创新提案获得者'],
      ['效率标兵', '#108ee9', 22, '高效完成工作'],
      ['文化大使', '#ff85c0', 12, '企业文化建设推动者'],
    ];
    const seedTags = db.transaction(() => { for (const t of tags) insertTag.run(...t); });
    seedTags();
  }

  // Reward records
  const rewardCount = db.prepare('SELECT COUNT(*) as cnt FROM reward_records').get() as { cnt: number };
  if (rewardCount.cnt === 0) {
    const insertReward = db.prepare('INSERT INTO reward_records (fromEmployeeId, fromEmployeeName, toEmployeeId, toEmployeeName, amount, reason, rewardTime) VALUES (?,?,?,?,?,?,?)');
    const rewards = [
      [1, '王建国', 4, '陈伟', 200, 'Q1项目上线加班辛苦了！', '2026-05-10 15:30'],
      [6, '赵强', 3, '张小红', 100, 'UI设计稿交付快速且高质量', '2026-05-09 10:00'],
      [2, '李明', 7, '孙丽', 50, '帮忙review代码，非常感谢', '2026-05-08 14:20'],
      [12, '马超', 16, '朱敏', 100, '学习能力强，出色完成新人项目', '2026-05-07 11:00'],
      [13, '黄丽华', 17, '徐鹏', 80, '代码质量有显著提升', '2026-05-06 16:00'],
      [9, '吴婷', 10, '郑浩', 50, '本周招聘任务超预期完成', '2026-05-05 09:30'],
    ];
    const seedRewards = db.transaction(() => { for (const r of rewards) insertReward.run(...r); });
    seedRewards();
  }

  // ========== Headcount & Transfer ==========

  // Headcount plans
  const headcountCount = db.prepare('SELECT COUNT(*) as cnt FROM headcount_plans').get() as { cnt: number };
  if (headcountCount.cnt === 0) {
    const insertHC = db.prepare('INSERT INTO headcount_plans (orgName, approved, filled, vacant, budgeted, year, status) VALUES (?,?,?,?,?,?,?)');
    const hcPlans = [
      ['技术研发中心', 85, 82, 3, 90, 2026, '已批准'],
      ['人力资源部', 15, 14, 1, 15, 2026, '已批准'],
      ['市场营销部', 30, 28, 2, 32, 2026, '已批准'],
      ['财务管理部', 12, 12, 0, 12, 2026, '已批准'],
      ['销售部', 40, 38, 2, 42, 2026, '已批准'],
      ['技术研发中心', 80, 0, 80, 85, 2027, '待审批'],
    ];
    const seedHC = db.transaction(() => { for (const h of hcPlans) insertHC.run(...h); });
    seedHC();
  }

  // Transfer records
  const transferCount = db.prepare('SELECT COUNT(*) as cnt FROM transfer_records').get() as { cnt: number };
  if (transferCount.cnt === 0) {
    const insertTransfer = db.prepare('INSERT INTO transfer_records (employeeId, employeeName, nickname, fromDept, toDept, fromPosition, toPosition, transferDate, type, status) VALUES (?,?,?,?,?,?,?,?,?,?)');
    const transfers = [
      [3, '张小红', 'cathy', '前端开发部', '产品设计部', '前端工程师', 'UI设计师', '2026-04-01', '平调', '已生效'],
      [15, '宋磊', 'peter', '销售部', '市场营销部', '招聘专员', '市场主管', '2026-03-15', '晋升', '已生效'],
      [23, '魏娟', 'wendy', '市场营销部', '人力资源部', '市场专员', 'HRBP助理', '2026-02-01', '平调', '已生效'],
      [8, '周涛', 'henry', '测试质量部', '后端开发部', '测试工程师', '后端工程师', '2026-01-10', '平调', '已生效'],
    ];
    const seedTransfer = db.transaction(() => { for (const t of transfers) insertTransfer.run(...t); });
    seedTransfer();
  }

  // ========== Approval Module ==========

  // Approval items
  const approvalItemCount = db.prepare('SELECT COUNT(*) as cnt FROM approval_items').get() as { cnt: number };
  if (approvalItemCount.cnt === 0) {
    const insertApproval = db.prepare('INSERT INTO approval_items (title, type, status, applicant, dept, time, urgency, employeeId) VALUES (?,?,?,?,?,?,?,?)');
    const approvals = [
      ['请假申请 - 刘芳', '请假', '待处理', '刘芳', '后端开发部', '2026-05-11 09:30', '普通', 5],
      ['出差申请 - 何勇', '出差', '待处理', '何勇', '市场营销部', '2026-05-11 10:00', '紧急', 13],
      ['加班申请 - 陈伟', '加班', '待处理', '陈伟', '后端开发部', '2026-05-10 18:00', '普通', 4],
      ['转正申请 - 朱敏', '转正', '待处理', '朱敏', '前端开发部', '2026-05-09 14:00', '紧急', 16],
      ['报销申请 - 蒋雪梅', '报销', '已处理', '蒋雪梅', '财务管理部', '2026-05-08 11:00', '普通', 14],
      ['调岗申请 - 宋磊', '调岗', '已处理', '宋磊', '销售部', '2026-05-07 15:00', '普通', 15],
      ['合同续签 - 李明', '合同', '待处理', '李明', '前端开发部', '2026-05-06 08:30', '普通', 2],
      ['入职审批 - 韩冰', '入职', '已处理', '韩冰', '前端开发部', '2026-05-03 09:00', '普通', 18],
    ];
    const seedApproval = db.transaction(() => { for (const a of approvals) insertApproval.run(...a); });
    seedApproval();
  }

  // Approval delegates
  const delegateCount = db.prepare('SELECT COUNT(*) as cnt FROM approval_delegates').get() as { cnt: number };
  if (delegateCount.cnt === 0) {
    const insertDelegate = db.prepare('INSERT INTO approval_delegates (delegator, delegate, types, startDate, endDate, status, employeeId) VALUES (?,?,?,?,?,?,?)');
    const delegates = [
      ['王建国', '黄丽华', '请假,加班,报销', '2026-05-01', '2026-05-15', '生效中', 1],
      ['赵强', '孙丽', '请假,加班', '2026-05-20', '2026-05-30', '待生效', 6],
      ['郑浩', '曹敏', '合同,入职', '2026-05-10', '2026-05-20', '生效中', 9],
      ['何勇', '魏娟', '请假,报销', '2026-06-01', '2026-06-10', '待生效', 13],
    ];
    const seedDelegate = db.transaction(() => { for (const d of delegates) insertDelegate.run(...d); });
    seedDelegate();
  }

  // ========== Knowledge & Learning ==========

  // Knowledge articles
  const articleCount = db.prepare('SELECT COUNT(*) as cnt FROM knowledge_articles').get() as { cnt: number };
  if (articleCount.cnt === 0) {
    const insertArticle = db.prepare('INSERT INTO knowledge_articles (title, content, category, tags, author, viewCount, status) VALUES (?,?,?,?,?,?,?)');
    const articles = [
      ['React最佳实践指南', 'React开发中的最佳实践和常见陷阱，涵盖Hooks、状态管理、性能优化等主题。', '技术', 'React,前端', '马超', 256, '已发布'],
      ['Spring Boot微服务架构', '基于Spring Boot的微服务架构设计指南，包括服务拆分、通信、监控。', '技术', 'Java,微服务', '黄丽华', 189, '已发布'],
      ['OKR设置与执行指南', 'OKR目标管理的设置和执行方法，帮助企业高效落地OKR。', '管理', 'OKR,绩效', '王建国', 312, '已发布'],
      ['新员工入职手册', '北森云计算有限公司新员工入职指南，涵盖公司文化、制度、工具。', '人事', '入职,制度', '吴婷', 458, '已发布'],
      ['代码审查规范', '团队代码审查(Code Review)的执行规范和检查清单。', '技术', '代码规范,审查', '陈伟', 134, '已发布'],
      ['数据安全合规指南', '企业数据处理的安全合规要求和操作规范。', '安全', '数据安全,合规', '蒋雪梅', 89, '已发布'],
    ];
    const seedArticles = db.transaction(() => { for (const a of articles) insertArticle.run(...a); });
    seedArticles();
  }

  // Training plans
  const trainingPlanCount = db.prepare('SELECT COUNT(*) as cnt FROM training_plans').get() as { cnt: number };
  if (trainingPlanCount.cnt === 0) {
    const insertPlan = db.prepare('INSERT INTO training_plans (name, description, startDate, endDate, targetAudience, status, owner, participantCount) VALUES (?,?,?,?,?,?,?,?)');
    const plans = [
      ['2026新员工培训计划', '针对2026年入职新员工的系统培训，涵盖企业文化、技术基础、安全合规', '2026-05-15', '2026-06-15', '新员工', '进行中', '吴婷', 25],
      ['管理层领导力培训', '提升中层管理者的领导力、沟通能力和战略思维', '2026-06-01', '2026-06-30', 'M3及以上', '待开始', '王建国', 15],
      ['技术前沿培训系列', 'AI、大数据、云计算等前沿技术培训', '2026-07-01', '2026-09-30', '技术人员', '待开始', '马超', 50],
      ['安全合规专项培训', '数据安全法、个人信息保护法规培训', '2026-05-20', '2026-06-10', '全体员工', '进行中', '蒋雪梅', 200],
    ];
    const seedPlans = db.transaction(() => { for (const p of plans) insertPlan.run(...p); });
    seedPlans();
  }

  // Training implementations
  const trainingImplCount = db.prepare('SELECT COUNT(*) as cnt FROM training_implementations').get() as { cnt: number };
  if (trainingImplCount.cnt === 0) {
    const insertImpl = db.prepare('INSERT INTO training_implementations (planId, planName, sessionName, trainer, location, startDate, endDate, status, attendeeCount, maxAttendees) VALUES (?,?,?,?,?,?,?,?,?,?)');
    const impls = [
      [1, '2026新员工培训计划', '企业文化与制度培训', '吴婷', '3楼培训室', '2026-05-15', '2026-05-15', '待开始', 20, 30],
      [1, '2026新员工培训计划', '技术栈与开发流程', '马超', '线上', '2026-05-20', '2026-05-20', '待开始', 25, 50],
      [4, '安全合规专项培训', '数据安全法解读', '蒋雪梅', '线上', '2026-05-25', '2026-05-25', '待开始', 120, 300],
      [4, '安全合规专项培训', '个人信息保护实践', '蒋雪梅', '线上', '2026-06-01', '2026-06-01', '待开始', 100, 300],
      [2, '管理层领导力培训', '高效团队管理', '王建国', '5楼会议室', '2026-06-05', '2026-06-05', '待开始', 12, 20],
    ];
    const seedImpls = db.transaction(() => { for (const i of impls) insertImpl.run(...i); });
    seedImpls();
  }

  // Exams
  const examCount = db.prepare('SELECT COUNT(*) as cnt FROM exams').get() as { cnt: number };
  if (examCount.cnt === 0) {
    const insertExam = db.prepare('INSERT INTO exams (title, description, examType, duration, totalScore, passScore, status, participantCount, passCount) VALUES (?,?,?,?,?,?,?,?,?)');
    const exams = [
      ['新员工入职考核', '新员工培训后的综合考核，包括企业文化、制度、安全知识', '线上', 60, 100, 60, '已发布', 25, 22],
      ['Java开发技能测试', 'Java开发工程师技能水平测试', '线上', 90, 100, 70, '已发布', 45, 38],
      ['前端技能评测', '前端开发工程师React/TypeScript技能评测', '线上', 60, 100, 70, '已发布', 30, 25],
      ['安全合规考核', '数据安全与合规知识考核', '线上', 30, 100, 80, '已发布', 180, 165],
      ['产品经理能力测试', '产品思维、数据分析、需求管理综合测试', '线上', 45, 100, 60, '已发布', 12, 10],
    ];
    const seedExams = db.transaction(() => { for (const e of exams) insertExam.run(...e); });
    seedExams();
  }

  // ========== Budget ==========

  // Budget items
  const budgetCount = db.prepare('SELECT COUNT(*) as cnt FROM budget_items').get() as { cnt: number };
  if (budgetCount.cnt === 0) {
    const insertBudget = db.prepare('INSERT INTO budget_items (department, year, month, category, budgetAmount, actualAmount, status) VALUES (?,?,?,?,?,?,?)');
    const budgets = [
      ['技术研发中心', 2026, 5, '人力成本', 5000000, 4200000, '已批准'],
      ['人力资源部', 2026, 5, '人力成本', 800000, 750000, '已批准'],
      ['市场营销部', 2026, 5, '营销费用', 300000, 220000, '已批准'],
      ['技术研发中心', 2026, 5, 'IT设备', 200000, 180000, '已批准'],
      ['财务管理部', 2026, 5, '办公费用', 50000, 38000, '已批准'],
      ['技术研发中心', 2026, 5, '培训费用', 150000, 80000, '已批准'],
      ['销售部', 2026, 5, '差旅费用', 120000, 95000, '已批准'],
      ['市场营销部', 2026, 5, '活动费用', 80000, 45000, '已批准'],
    ];
    const seedBudget = db.transaction(() => { for (const b of budgets) insertBudget.run(...b); });
    seedBudget();
  }

  // ========== Cadre Profiles ==========

  const cadreCount = db.prepare('SELECT COUNT(*) as cnt FROM cadre_profiles').get() as { cnt: number };
  if (cadreCount.cnt === 0) {
    const insertCadre = db.prepare('INSERT INTO cadre_profiles (name, department, position, cadreLevel, appointmentDate, termEndDate, performanceRating, status) VALUES (?,?,?,?,?,?,?,?)');
    const cadres = [
      ['王建国', '技术研发中心', '技术总监', 'M4', '2025-01-01', '2027-12-31', 'A', '在任'],
      ['吴婷', '人力资源部', 'HRBP', 'M2', '2025-03-01', '2027-02-28', 'B+', '在任'],
      ['何勇', '市场营销部', '市场总监', 'M3', '2025-06-01', '2027-05-31', 'A-', '在任'],
      ['蒋雪梅', '财务管理部', '财务总监', 'M3', '2024-09-01', '2026-08-31', 'B+', '在任'],
      ['马超', '前端开发部', '前端架构师', 'M2', '2025-01-15', '2027-01-14', 'A', '在任'],
      ['黄丽华', '后端开发部', '后端架构师', 'M2', '2025-01-15', '2027-01-14', 'A-', '在任'],
    ];
    const seedCadres = db.transaction(() => { for (const c of cadres) insertCadre.run(...c); });
    seedCadres();
  }

  // ========== Referral Records ==========

  const referralCount = db.prepare('SELECT COUNT(*) as cnt FROM referral_records').get() as { cnt: number };
  if (referralCount.cnt === 0) {
    const insertReferral = db.prepare('INSERT INTO referral_records (referrerName, candidateName, position, referralDate, interviewStatus, offerStatus, bonusAmount, bonusStatus, points) VALUES (?,?,?,?,?,?,?,?,?)');
    const referrals = [
      ['马超', '张伟', '高级前端工程师', '2026-05-01', '通过', '已发Offer', 5000, '待发放', 100],
      ['黄丽华', '李强', 'Java高级工程师', '2026-05-03', '面试中', '待定', 0, '-', 50],
      ['陈伟', '郑文', 'HRBP', '2026-04-28', '通过', '已发Offer', 3000, '已发放', 80],
      ['李明', '林杰', 'SRE工程师', '2026-04-15', '已拒绝', '-', 0, '-', 20],
      ['赵强', '杨雪', 'HRM', '2026-04-20', '面试中', '待定', 0, '-', 30],
      ['周涛', '赵云', 'UI设计师', '2026-05-05', '待面试', '待定', 0, '-', 10],
    ];
    const seedReferrals = db.transaction(() => { for (const r of referrals) insertReferral.run(...r); });
    seedReferrals();
  }

  // ========== Ambassadors ==========

  const ambassadorCount = db.prepare('SELECT COUNT(*) as cnt FROM ambassadors').get() as { cnt: number };
  if (ambassadorCount.cnt === 0) {
    const insertAmb = db.prepare('INSERT INTO ambassadors (name, school, grade, major, phone, status, referralCount, points, totalBonus, joinDate) VALUES (?,?,?,?,?,?,?,?,?,?)');
    const ambas = [
      ['周杰', '清华大学', '大三', '计算机科学', '13900001001', '活跃', 5, 250, 1000, '2025-09-01'],
      ['林琳', '北京大学', '研一', '软件工程', '13900001002', '活跃', 3, 150, 600, '2025-09-15'],
      ['陈宇', '复旦大学', '大四', '数据科学', '13900001003', '活跃', 2, 100, 400, '2025-10-01'],
      ['黄蕾', '上海交通大学', '大三', '人工智能', '13900001004', '活跃', 4, 200, 800, '2025-09-20'],
      ['刘洋', '浙江大学', '研二', '计算机科学', '13900001005', '待审核', 0, 0, 0, '2026-04-01'],
    ];
    const seedAmbs = db.transaction(() => { for (const a of ambas) insertAmb.run(...a); });
    seedAmbs();
  }

  // ========== Questionnaires & Surveys ==========

  const questionnaireCount = db.prepare('SELECT COUNT(*) as cnt FROM questionnaires').get() as { cnt: number };
  if (questionnaireCount.cnt === 0) {
    const insertQnr = db.prepare('INSERT INTO questionnaires (name, description, questionnaireType, questionCount, targetAudience, deadline, status) VALUES (?,?,?,?,?,?,?)');
    const qnrs = [
      ['员工满意度调查', '2026年Q2员工满意度调查', '调查', 20, '全体员工', '2026-06-15', '进行中'],
      ['培训需求调研', '收集各部门培训需求', '调研', 10, '各部门负责人', '2026-05-30', '进行中'],
      ['办公环境改善意见', '收集办公环境和设施改善建议', '意见征集', 8, '全体员工', '2026-06-01', '进行中'],
      ['年度晋升满意度', '2026年度晋升流程满意度调查', '调查', 15, '晋升人员', '2026-07-15', '待开始'],
    ];
    const seedQnr = db.transaction(() => { for (const q of qnrs) insertQnr.run(...q); });
    seedQnr();
  }

  const surveyCount = db.prepare('SELECT COUNT(*) as cnt FROM surveys').get() as { cnt: number };
  if (surveyCount.cnt === 0) {
    const insertSurvey = db.prepare('INSERT INTO surveys (title, description, surveyType, startDate, endDate, targetAudience, questionCount, responseCount, status) VALUES (?,?,?,?,?,?,?,?,?)');
    const surveys = [
      ['员工敬业度调查', '2026年度员工敬业度调查', '问卷调查', '2026-05-01', '2026-05-31', '全体员工', 25, 180, '进行中'],
      ['食堂满意度调查', '2026年5月食堂满意度', '问卷调查', '2026-05-10', '2026-05-20', '全体员工', 8, 56, '进行中'],
      ['团队协作效能评估', '评估跨部门协作效率', '问卷调查', '2026-06-01', '2026-06-15', '各部门负责人', 12, 0, '待开始'],
    ];
    const seedSurvey = db.transaction(() => { for (const s of surveys) insertSurvey.run(...s); });
    seedSurvey();
  }

  const surveyTplCount = db.prepare('SELECT COUNT(*) as cnt FROM survey_templates').get() as { cnt: number };
  if (surveyTplCount.cnt === 0) {
    const insertTpl = db.prepare('INSERT INTO survey_templates (name, description, category, questionCount, useCount, status) VALUES (?,?,?,?,?,?)');
    const tpls = [
      ['员工满意度标准问卷', '标准化的员工满意度调查模板', '员工满意度', 20, 15, '已发布'],
      ['360度评估模板', '360度绩效评估问卷模板', '绩效评估', 30, 8, '已发布'],
      ['培训效果评估', '培训后效果评估标准问卷', '培训评估', 10, 12, '已发布'],
      ['新员工入职体验', '新员工入职30天体验调查', '员工体验', 15, 6, '已发布'],
    ];
    const seedTpls = db.transaction(() => { for (const t of tpls) insertTpl.run(...t); });
    seedTpls();
  }

  // ========== Interview Standards & Empowerment ==========

  const interviewStdCount = db.prepare('SELECT COUNT(*) as cnt FROM interview_standards').get() as { cnt: number };
  if (interviewStdCount.cnt === 0) {
    const insertStd = db.prepare('INSERT INTO interview_standards (name, description, position, criteria, status) VALUES (?,?,?,?,?)');
    const stds = [
      ['技术面试标准', '技术岗位面试评估标准', '技术', '编码能力:30%, 系统设计:30%, 沟通能力:20%, 学习能力:20%', '启用'],
      ['产品面试标准', '产品经理面试评估标准', '产品', '产品思维:35%, 数据分析:25%, 用户洞察:20%, 沟通协作:20%', '启用'],
      ['设计面试标准', '设计师面试评估标准', '设计', '设计能力:40%, 审美素养:20%, 用户思维:20%, 沟通:20%', '启用'],
      ['管理面试标准', '管理岗位面试评估标准', '管理', '领导力:35%, 战略思维:25%, 沟通力:20%, 情商:20%', '启用'],
    ];
    const seedStd = db.transaction(() => { for (const s of stds) insertStd.run(...s); });
    seedStd();
  }

  const interviewerEmpCount = db.prepare('SELECT COUNT(*) as cnt FROM interviewer_empowerments').get() as { cnt: number };
  if (interviewerEmpCount.cnt === 0) {
    const insertIvoEmp = db.prepare('INSERT INTO interviewer_empowerments (title, description, targetAudience, content, status) VALUES (?,?,?,?,?)');
    const emps = [
      ['面试官培训手册', '新晋面试官培训材料', '面试官', '面试流程、评估标准、提问技巧、避免偏见', '已发布'],
      ['结构化面试指南', '结构化面试的实施方法和考核维度', '面试官', '结构化面试框架、评分标准、常见问题库', '已发布'],
      ['校招面试官赋能', '校园招聘面试技巧培训', '校招面试官', '校招面试特点、应届生评估方法、宣讲技巧', '已发布'],
    ];
    const seedIvoEmp = db.transaction(() => { for (const e of emps) insertIvoEmp.run(...e); });
    seedIvoEmp();
  }

  // ========== Ocean Themes ==========

  const themeCount = db.prepare('SELECT COUNT(*) as cnt FROM ocean_themes').get() as { cnt: number };
  if (themeCount.cnt === 0) {
    const insertTheme = db.prepare('INSERT INTO ocean_themes (name, description, themeType, primaryColor, layout, isDefault, status, creator) VALUES (?,?,?,?,?,?,?,?)');
    const themes = [
      ['经典蓝', '默认系统主题', '系统', '#3370ff', '默认', 1, '已发布', '系统'],
      ['暗夜模式', '深色护眼主题', '系统', '#1a1a2e', '暗色', 0, '已发布', '系统'],
      ['清新绿', '清爽绿色主题', '自定义', '#52c41a', '清新', 0, '已发布', 'admin'],
      ['中国红', '大气红色主题', '自定义', '#e74c3c', '经典', 0, '已发布', 'admin'],
      ['科技紫', '科技感紫色主题', '自定义', '#722ed1', '简约', 0, '已发布', 'admin'],
    ];
    const seedThemes = db.transaction(() => { for (const t of themes) insertTheme.run(...t); });
    seedThemes();
  }

  // ========== Integration Apps ==========

  const integrationAppCount = db.prepare('SELECT COUNT(*) as cnt FROM integration_apps').get() as { cnt: number };
  if (integrationAppCount.cnt === 0) {
    const insertIntApp = db.prepare('INSERT INTO integration_apps (name, description, icon, status) VALUES (?,?,?,?)');
    const apps = [
      ['企业微信', '与企业微信通讯录和数据同步', 'wechat', '已连接'],
      ['钉钉', '与钉钉OA审批和考勤数据同步', 'dingtalk', '已连接'],
      ['飞书', '与飞书即时通讯和日历同步', 'feishu', '已连接'],
      ['北森测评', '与北森人才测评系统对接', 'talent', '已连接'],
      ['腾讯问卷', '与腾讯问卷系统对接', 'survey', '待连接'],
    ];
    const seedIntApps = db.transaction(() => { for (const a of apps) insertIntApp.run(...a); });
    seedIntApps();
  }

  // ========== Domain Mappings ==========

  const domainCount = db.prepare('SELECT COUNT(*) as cnt FROM domain_mappings').get() as { cnt: number };
  if (domainCount.cnt === 0) {
    const insertDomain = db.prepare('INSERT INTO domain_mappings (domain, targetUrl, protocol, port, environment, description, status) VALUES (?,?,?,?,?,?,?)');
    const domains = [
      ['hr.italent.cn', 'internal-hr.italent.cn', 'https', 443, '生产', 'HR系统主域名', '已生效'],
      ['api.italent.cn', 'internal-api.italent.cn', 'https', 443, '生产', 'API网关域名', '已生效'],
      ['dev.hr.italent.cn', 'dev-internal.italent.cn', 'https', 443, '开发', '开发环境域名', '已生效'],
      ['test.hr.italent.cn', 'test-internal.italent.cn', 'http', 8080, '测试', '测试环境域名', '已生效'],
    ];
    const seedDomains = db.transaction(() => { for (const d of domains) insertDomain.run(...d); });
    seedDomains();
  }

  // ========== API Endpoints ==========

  const apiEndpointCount = db.prepare('SELECT COUNT(*) as cnt FROM api_endpoints').get() as { cnt: number };
  if (apiEndpointCount.cnt === 0) {
    const insertApi = db.prepare('INSERT INTO api_endpoints (name, path, method, module, description, version) VALUES (?,?,?,?,?,?)');
    const apis = [
      ['获取员工列表', '/api/employees', 'GET', '人事', '分页获取员工列表', 'v1'],
      ['员工详情', '/api/employees/:id', 'GET', '人事', '获取单个员工详细信息', 'v1'],
      ['考勤汇总', '/api/attendance/summary', 'GET', '考勤', '获取当日考勤汇总统计', 'v1'],
      ['组织架构', '/api/organization/tree', 'GET', '组织', '获取组织架构树', 'v1'],
      ['创建员工', '/api/employees', 'POST', '人事', '创建新员工记录', 'v1'],
      ['更新员工', '/api/employees/:id', 'PUT', '人事', '更新员工信息', 'v1'],
      ['审批列表', '/api/approval/items', 'GET', '审批', '获取审批列表', 'v1'],
    ];
    const seedApis = db.transaction(() => { for (const a of apis) insertApi.run(...a); });
    seedApis();
  }

  // ========== Certificates ==========

  const certCount = db.prepare('SELECT COUNT(*) as cnt FROM certificates').get() as { cnt: number };
  if (certCount.cnt === 0) {
    const insertCert = db.prepare('INSERT INTO certificates (name, org, year, employeeId) VALUES (?,?,?,?)');
    const certs = [
      ['PMP项目管理认证', 'PMI', '2024', 1],
      ['AWS Solutions Architect', 'Amazon', '2023', 4],
      ['Google UX Design', 'Google', '2024', 7],
      ['Oracle Java认证', 'Oracle', '2022', 5],
      ['CISP信息安全认证', '中国信息安全测评中心', '2023', 8],
      ['CPA注册会计师', '中国注册会计师协会', '2023', 14],
      ['TOGAF企业架构认证', 'The Open Group', '2024', 12],
    ];
    const seedCerts = db.transaction(() => { for (const c of certs) insertCert.run(...c); });
    seedCerts();
  }

  // ========== Family Members ==========

  const familyCount = db.prepare('SELECT COUNT(*) as cnt FROM family_members').get() as { cnt: number };
  if (familyCount.cnt === 0) {
    const insertFamily = db.prepare('INSERT INTO family_members (employeeId, name, relation, phone, company) VALUES (?,?,?,?,?)');
    const families = [
      [1, '王静', '配偶', '13800002001', '北京某科技公司'],
      [2, '李芳', '配偶', '13800002002', '自由职业'],
      [3, '张伟', '配偶', '13800002003', '腾讯'],
      [4, '陈思', '配偶', '13800002004', '北京某医院'],
      [6, '赵佳', '配偶', '13800002006', '全职'],
      [9, '吴杰', '配偶', '13800002009', '北京某金融公司'],
    ];
    const seedFamily = db.transaction(() => { for (const f of families) insertFamily.run(...f); });
    seedFamily();
  }

  // ========== Language Skills ==========

  const langCount = db.prepare('SELECT COUNT(*) as cnt FROM language_skills').get() as { cnt: number };
  if (langCount.cnt === 0) {
    const insertLang = db.prepare('INSERT INTO language_skills (employeeId, language, level, certificate, score) VALUES (?,?,?,?,?)');
    const langs = [
      [1, '英语', 'CET-6', '大学英语六级', '560'],
      [2, '英语', 'CET-4', '大学英语四级', '520'],
      [4, '英语', '雅思 7.0', 'IELTS', '7.0'],
      [4, '日语', 'N2', 'JLPT N2', '135'],
      [7, '英语', '专业八级', 'TEM-8', '合格'],
      [12, '英语', 'CET-6', '大学英语六级', '580'],
      [13, '英语', 'CET-6', '大学英语六级', '545'],
      [6, '韩语', 'TOPIK 5级', 'TOPIK', '215'],
    ];
    const seedLang = db.transaction(() => { for (const l of langs) insertLang.run(...l); });
    seedLang();
  }

  // ========== Project Experiences ==========

  const projExpCount = db.prepare('SELECT COUNT(*) as cnt FROM project_experiences').get() as { cnt: number };
  if (projExpCount.cnt === 0) {
    const insertProj = db.prepare('INSERT INTO project_experiences (employeeId, name, role, startDate, endDate, description) VALUES (?,?,?,?,?,?)');
    const projects = [
      [1, 'iTalent人才管理平台', '技术负责人', '2020-03', '2022-06', '负责整体技术架构设计和团队管理'],
      [1, '智能招聘系统', '全栈开发', '2022-07', '2023-12', '参与核心模块开发，使用React+Node.js'],
      [4, '企业OA系统升级', '前端开发', '2021-01', '2022-03', '负责前端架构重构'],
      [6, '移动端HR应用', '产品经理', '2022-06', '2023-09', '负责需求分析和产品设计'],
      [12, 'Bento Design System', '技术负责人', '2021-03', '2022-12', '从0到1构建设计系统，组件库覆盖率达90%'],
      [13, '薪酬核算引擎', '架构师', '2022-01', '2023-06', '设计高可用的薪酬核算分布式系统'],
    ];
    const seedProj = db.transaction(() => { for (const p of projects) insertProj.run(...p); });
    seedProj();
  }

  // ========== Self Service Items ==========

  const selfServiceCount = db.prepare('SELECT COUNT(*) as cnt FROM self_service_items').get() as { cnt: number };
  if (selfServiceCount.cnt === 0) {
    const insertSS = db.prepare('INSERT INTO self_service_items (name, description, category, icon, url) VALUES (?,?,?,?,?)');
    const ssItems = [
      ['我要休假', '申请年假、事假、病假等', '假勤', 'leave', '/common/vacation'],
      ['我要出差', '申请出差审批', '假勤', 'travel', '/common/travel'],
      ['我要公出', '申请公出审批', '假勤', 'out', '/common/out'],
      ['我要加班', '申请加班审批', '假勤', 'overtime', '/attendance/overtime'],
      ['我要调动', '申请岗位调动', '人事', 'transfer', '/common/transfer'],
      ['我要报销', '申请费用报销', '财务', 'reimburse', '/common/reimburse'],
      ['开具证明', '申请开具在职/收入证明', '人事', 'cert', '/common/certificate'],
    ];
    const seedSS = db.transaction(() => { for (const s of ssItems) insertSS.run(...s); });
    seedSS();
  }

  // ========== Signs ==========

  const signCount = db.prepare('SELECT COUNT(*) as cnt FROM signs').get() as { cnt: number };
  if (signCount.cnt === 0) {
    const insertSign = db.prepare('INSERT INTO signs (employeeId, documentName, documentType, status, signDate, expireDate, realName) VALUES (?,?,?,?,?,?,?)');
    const signs = [
      [1, '劳动合同-王建国', '合同', '已签署', '2024-01-15', '2027-01-14', '王建国'],
      [1, '保密协议-王建国', '协议', '待签署', null, null, '王建国'],
      [2, '劳动合同-李明', '合同', '已签署', '2022-06-01', '2025-05-31', '李明'],
      [5, '劳动合同-刘芳', '合同', '已签署', '2024-03-15', '2027-03-14', '刘芳'],
      [16, '实习协议-朱敏', '协议', '已签署', '2024-01-05', '2024-07-04', '朱敏'],
      [17, '实习协议-徐鹏', '协议', '已签署', '2024-01-05', '2024-07-04', '徐鹏'],
      [4, '竞业协议-陈伟', '协议', '已签署', '2023-01-10', '2025-01-09', '陈伟'],
    ];
    const seedSigns = db.transaction(() => { for (const s of signs) insertSign.run(...s); });
    seedSigns();
  }

  // ========== Archive Records ==========

  const archiveCount = db.prepare('SELECT COUNT(*) as cnt FROM archive_records').get() as { cnt: number };
  if (archiveCount.cnt === 0) {
    const insertArchive = db.prepare('INSERT INTO archive_records (archiveName, sourceModule, dataType, recordCount, archiveDate, retentionPeriod, storageLocation, status, operator) VALUES (?,?,?,?,?,?,?,?,?)');
    const archives = [
      ['2025年度考勤数据', '考勤', '考勤记录', 12000, '2026-01-15', '永久', '云端存储', '已归档', '系统'],
      ['2025年度薪资数据', '薪酬', '薪资记录', 3000, '2026-01-20', '10年', '云端存储', '已归档', '系统'],
      ['2025年审批记录', '审批', '审批流', 1500, '2026-02-01', '5年', '云端存储', '已归档', '系统'],
      ['2025年招聘数据', '招聘', '简历投递', 800, '2026-02-10', '3年', '云端存储', '已归档', '系统'],
    ];
    const seedArchive = db.transaction(() => { for (const a of archives) insertArchive.run(...a); });
    seedArchive();
  }

  // ========== AI Coach Sessions ==========

  const aiCoachCount = db.prepare('SELECT COUNT(*) as cnt FROM ai_coach_sessions').get() as { cnt: number };
  if (aiCoachCount.cnt === 0) {
    const insertAI = db.prepare('INSERT INTO ai_coach_sessions (title, scenario, description, difficulty, duration, tags, status) VALUES (?,?,?,?,?,?,?)');
    const aiSessions = [
      ['面试技巧训练', '技术面试', '模拟技术岗位面试场景，提升候选人面试表现', '中等', 30, '面试,技术', '已发布'],
      ['绩效面谈模拟', '绩效沟通', '模拟管理者与员工的绩效面谈，提升沟通技巧', '困难', 45, '绩效,管理', '已发布'],
      ['新员工融入辅导', '入职适应', '帮助新员工快速融入团队的企业文化辅导', '简单', 20, '入职,文化', '已发布'],
      ['领导力情境模拟', '团队管理', '模拟管理场景，提升管理者的领导力和决策力', '困难', 60, '管理,领导力', '已发布'],
    ];
    const seedAI = db.transaction(() => { for (const a of aiSessions) insertAI.run(...a); });
    seedAI();
  }

  // ========== Mr. Sen Q&A ==========

  const mrsenCount = db.prepare('SELECT COUNT(*) as cnt FROM mrsen_qas').get() as { cnt: number };
  if (mrsenCount.cnt === 0) {
    const insertMrSen = db.prepare('INSERT INTO mrsen_qas (question, answer, category, tags, author, viewCount, status) VALUES (?,?,?,?,?,?,?)');
    const mrsens = [
      ['如何申请年假？', '登录系统后，进入"自助申请" -> "我要休假"，选择请假类型为"年假"，填写起止日期和原因后提交即可。', '考勤', '请假,年假', '系统', 350, '已发布'],
      ['公司五险一金缴纳比例？', '养老保险：8%(个人)+16%(公司)，医疗保险：2%+3，失业保险：0.2%，住房公积金：12%+12%', '薪酬', '社保,公积金', '系统', 420, '已发布'],
      ['如何开具在职证明？', '进入"自助申请" -> "开具证明"，选择"在职证明"模板，填写用途后提交审批，审批通过后可下载PDF。', '人事', '证明,流程', '系统', 280, '已发布'],
      ['试用期考核流程是什么？', '试用期到期前30天系统自动发起转正流程，由直属上级和HRBP进行考核评定，通过后自动转正。', '人事', '转正,考核', '系统', 195, '已发布'],
      ['出差报销标准是什么？', '国内出差：住宿标准500元/天，餐饮补助100元/天，交通按实际报销。国际出差按目的地不同标准执行。', '财务', '报销,差旅', '系统', 230, '已发布'],
    ];
    const seedMrSen = db.transaction(() => { for (const m of mrsens) insertMrSen.run(...m); });
    seedMrSen();
  }

  // Fix birthdays for all employees (runs every time to fix bad data)
  const badBirthdays = db.prepare("SELECT id, hireDate FROM employees WHERE birthday IS NULL OR birthday LIKE '%-25-%' OR birthday LIKE '%-24-%' OR CAST(SUBSTR(birthday,6,2) AS INTEGER) > 12").all() as { id: number; hireDate: string }[];
  for (const e of badBirthdays) {
    const hireYear = parseInt(e.hireDate.slice(0, 4));
    const ageAtHire = 22 + ((e.id * 2654435761) % 14);
    const birthYear = hireYear - ageAtHire;
    const birthMonth = String(((e.id * 7919) % 12) + 1).padStart(2, '0');
    const birthDay = String(((e.id * 104729) % 28) + 1).padStart(2, '0');
    db.prepare('UPDATE employees SET birthday = ? WHERE id = ?').run(`${birthYear}-${birthMonth}-${birthDay}`, e.id);
  }

  if (deptCount.cnt > 0) return;

  const insertDept = db.prepare('INSERT INTO departments (id, name, parentId, sortOrder) VALUES (?, ?, ?, ?)');
  const insertPos = db.prepare('INSERT INTO positions (id, name, departmentId, rank, category) VALUES (?, ?, ?, ?, ?)');
  const insertEmp = db.prepare(`INSERT INTO employees (nickname, realName, gender, email, phone, idNumber, departmentId, positionId, employmentType, employeeStatus, hireDate, jobCategory, personnelType, employeeNumber, passwordHash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const insertOrg = db.prepare('INSERT INTO org_units (id, name, code, parentId, type, managerName, employeeCount, sortOrder) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
  const insertAtt = db.prepare('INSERT INTO attendance_records (employeeId, date, checkIn, checkOut, status, type) VALUES (?, ?, ?, ?, ?, ?)');
  const insertLeave = db.prepare('INSERT INTO leave_records (employeeId, leaveType, startDate, endDate, days, reason, status) VALUES (?, ?, ?, ?, ?, ?, ?)');

  const seedAll = db.transaction(() => {
    // Departments
    const depts = [
      [1, '北森云计算有限公司', null, 0],
      [2, '技术研发中心', 1, 1],
      [3, '产品设计部', 2, 1],
      [4, '前端开发部', 2, 2],
      [5, '后端开发部', 2, 3],
      [6, '测试质量部', 2, 4],
      [7, '人力资源部', 1, 2],
      [8, '招聘组', 7, 1],
      [9, '薪酬绩效组', 7, 2],
      [10, '市场营销部', 1, 3],
      [11, '财务管理部', 1, 4],
      [12, '销售部', 1, 5],
    ];
    for (const d of depts) insertDept.run(...d);

    // Positions
    const positions = [
      [1, '高级前端工程师', 4, 'P7', '技术序列'],
      [2, '前端工程师', 4, 'P6', '技术序列'],
      [3, '高级后端工程师', 5, 'P7', '技术序列'],
      [4, '后端工程师', 5, 'P6', '技术序列'],
      [5, '产品经理', 3, 'P7', '产品序列'],
      [6, 'UI设计师', 3, 'P6', '设计序列'],
      [7, '测试工程师', 6, 'P6', '技术序列'],
      [8, 'HRBP', 7, 'P6', '职能序列'],
      [9, '招聘专员', 8, 'P5', '职能序列'],
      [10, '薪酬专员', 9, 'P5', '职能序列'],
      [11, '技术总监', 2, 'P9', '管理序列'],
      [12, '前端架构师', 4, 'P8', '技术序列'],
      [13, '后端架构师', 5, 'P8', '技术序列'],
    ];
    for (const p of positions) insertPos.run(...p);

    // Employees: [nickname, realName, gender, email, phone, idNumber, departmentId, positionId, employmentType, employeeStatus, hireDate, jobCategory, personnelType, employeeNumber]
    const employees: (string | number)[][] = [
      ['alan', '王建国', '男', 'wangjg@italent.cn', '13800001001', '110101199001011234', 2, 11, '内部员工', '在职', '2018-03-15', '技术', '正式员工', 'BS0001'],
      ['bob', '李明', '男', 'liming@italent.cn', '13800001002', '110101199102021235', 4, 1, '内部员工', '在职', '2019-06-01', '技术', '正式员工', 'BS0010'],
      ['cathy', '张小红', '女', 'zhangxh@italent.cn', '13800001003', '110101199203031236', 4, 2, '内部员工', '在职', '2020-01-10', '技术', '正式员工', 'BS0011'],
      ['david', '陈伟', '男', 'chenwei@italent.cn', '13800001004', '110101199304041237', 5, 3, '内部员工', '在职', '2019-09-20', '技术', '正式员工', 'BS0020'],
      ['ella', '刘芳', '女', 'liufang@italent.cn', '13800001005', '110101199405051238', 5, 4, '内部员工', '在职', '2021-03-01', '技术', '正式员工', 'BS0021'],
      ['frank', '赵强', '男', 'zhaoqiang@italent.cn', '13800001006', '110101199506061239', 3, 5, '内部员工', '在职', '2020-07-15', '产品', '正式员工', 'BS0030'],
      ['grace', '孙丽', '女', 'sunli@italent.cn', '13800001007', '110101199607071240', 3, 6, '内部员工', '在职', '2021-05-20', '设计', '正式员工', 'BS0031'],
      ['henry', '周涛', '男', 'zhoutao@italent.cn', '13800001008', '110101199708081241', 6, 7, '内部员工', '在职', '2020-11-01', '技术', '正式员工', 'BS0040'],
      ['iris', '吴婷', '女', 'wuting@italent.cn', '13800001009', '110101199809091242', 7, 8, '内部员工', '在职', '2019-04-10', '人事', '正式员工', 'BS0050'],
      ['jack', '郑浩', '男', 'zhenghao@italent.cn', '13800001010', '110101199910101243', 8, 9, '内部员工', '在职', '2021-09-01', '人事', '正式员工', 'BS0051'],
      ['kate', '冯雪', '女', 'fengxue@italent.cn', '13800001011', '110101199011111244', 9, 10, '内部员工', '在职', '2020-12-15', '人事', '正式员工', 'BS0052'],
      ['leo', '马超', '男', 'machao@italent.cn', '13800001012', '110101199112121245', 4, 12, '内部员工', '在职', '2017-08-01', '技术', '正式员工', 'BS0002'],
      ['mia', '黄丽华', '女', 'huanglh@italent.cn', '13800001013', '110101199213131246', 5, 13, '内部员工', '在职', '2018-05-20', '技术', '正式员工', 'BS0003'],
      ['noah', '何勇', '男', 'heyong@italent.cn', '13800001014', '110101199314141247', 10, 5, '内部员工', '在职', '2021-02-15', '市场', '正式员工', 'BS0060'],
      ['olivia', '蒋雪梅', '女', 'jiangxm@italent.cn', '13800001015', '110101199415151248', 11, 10, '内部员工', '在职', '2020-06-01', '财务', '正式员工', 'BS0070'],
      ['peter', '宋磊', '男', 'songlei@italent.cn', '13800001016', '110101199516161249', 12, 9, '内部员工', '在职', '2021-04-20', '销售', '正式员工', 'BS0080'],
      ['quinn', '朱敏', '女', 'zhumin@italent.cn', '13800001017', '110101199617171250', 4, 2, '实习生', '在职', '2024-01-05', '技术', '实习生', 'BS0100'],
      ['ryan', '徐鹏', '男', 'xupeng@italent.cn', '13800001018', '110101199718181251', 5, 4, '实习生', '在职', '2024-01-05', '技术', '实习生', 'BS0101'],
      ['sara', '韩冰', '女', 'hanbing@italent.cn', '13800001019', '110101199819191252', 4, 2, '实习生', '在职', '2024-02-10', '技术', '实习生', 'BS0102'],
      ['tom', '田宇', '男', 'tianyu@italent.cn', '13800001020', '110101199920201253', 5, 4, '实习生', '在职', '2024-02-10', '技术', '实习生', 'BS0103'],
      ['uma', '曹敏', '女', 'caomin@italent.cn', '13800001021', '110101199021211254', 8, 9, '内部员工', '在职', '2020-09-01', '人事', '正式员工', 'BS0053'],
      ['victor', '罗伟', '男', 'luowei@italent.cn', '13800001022', '110101199122221255', 7, 8, '内部员工', '在职', '2019-08-15', '人事', '正式员工', 'BS0054'],
      ['wendy', '魏娟', '女', 'weijuan@italent.cn', '13800001023', '110101199223231256', 10, 5, '内部员工', '在职', '2021-07-01', '市场', '正式员工', 'BS0061'],
      ['xavier', '段强', '男', 'duanqiang@italent.cn', '13800001024', '110101199324241257', 3, 6, '内部员工', '在职', '2020-10-01', '设计', '正式员工', 'BS0032'],
      ['yuki', '杜欣', '女', 'duxin@italent.cn', '13800001025', '110101199425251258', 6, 7, '劳务人员', '在职', '2021-01-15', '技术', '外包', 'BS0090'],
      ['zeke', '范军', '男', 'fanjun@italent.cn', '13800001026', '110101199526261259', 4, 1, '内部员工', '离职', '2019-01-01', '技术', '正式员工', 'BS0009'],
    ];
    const defaultHash = bcrypt.hashSync('abc123456', 10);
    for (const e of employees) insertEmp.run(...e, defaultHash);

    // Add some recent hires for analytics trend data
    const recentHireUpdates = [
      { id: 1, date: '2026-01-15' }, { id: 6, date: '2026-02-01' },
      { id: 11, date: '2026-03-10' }, { id: 16, date: '2026-04-20' },
    ];
    for (const u of recentHireUpdates) {
      db.prepare('UPDATE employees SET hireDate = ? WHERE id = ?').run(u.date, u.id);
    }

    // Org Units (tree structure)
    const orgs = [
      [1, '北森云计算有限公司', 'BS', null, '公司', '王建国', 246, 0],
      [2, '技术研发中心', 'TECH', 1, '中心', '王建国', 85, 1],
      [3, '产品设计部', 'PD', 2, '部门', '赵强', 18, 1],
      [4, '前端开发部', 'FE', 2, '部门', '马超', 22, 2],
      [5, '后端开发部', 'BE', 2, '部门', '黄丽华', 25, 3],
      [6, '测试质量部', 'QA', 2, '部门', '周涛', 20, 4],
      [7, '人力资源部', 'HR', 1, '部门', '吴婷', 15, 2],
      [8, '招聘组', 'HR-REC', 7, '组', '郑浩', 6, 1],
      [9, '薪酬绩效组', 'HR-CB', 7, '组', '冯雪', 5, 2],
      [10, '市场营销部', 'MKT', 1, '部门', '何勇', 30, 3],
      [11, '财务管理部', 'FIN', 1, '部门', '蒋雪梅', 12, 4],
      [12, '销售部', 'SALES', 1, '部门', '宋磊', 40, 5],
    ];
    for (const o of orgs) insertOrg.run(...o);

    // Attendance records for today
    const today = new Date().toISOString().slice(0, 10);
    const attRecords = [
      [1, today, '08:55', '18:05', '正常', '考勤'],
      [2, today, '09:02', '18:10', '正常', '考勤'],
      [3, today, '08:48', '17:55', '正常', '考勤'],
      [4, today, '09:15', '18:30', '迟到', '考勤'],
      [5, today, '08:50', '18:00', '正常', '考勤'],
      [6, today, '08:58', '18:15', '正常', '考勤'],
      [7, today, '09:00', '18:00', '正常', '考勤'],
      [8, today, '08:45', '17:50', '正常', '考勤'],
    ];
    for (const a of attRecords) insertAtt.run(...a);

    // Leave records
    const leaveRecords = [
      [1, '年假', '2026-05-15', '2026-05-17', 3, '家庭旅行', '已通过'],
      [3, '事假', '2026-05-12', '2026-05-12', 1, '个人事务', '已通过'],
      [4, '病假', '2026-05-08', '2026-05-09', 2, '感冒发烧', '已通过'],
      [5, '年假', '2026-06-01', '2026-06-05', 5, '出国旅游', '待审批'],
      [7, '调休', '2026-05-20', '2026-05-20', 1, '加班调休', '已通过'],
      [10, '婚假', '2026-06-15', '2026-06-25', 10, '结婚', '待审批'],
      [2, '年假', '2026-04-20', '2026-04-22', 3, '回家探亲', '已通过'],
      [6, '事假', '2026-05-10', '2026-05-10', 0.5, '上午有事', '已拒绝'],
      [8, '病假', '2026-05-01', '2026-05-03', 3, '住院治疗', '已通过'],
      [9, '年假', '2026-07-01', '2026-07-03', 3, '休假', '待审批'],
    ];
    for (const l of leaveRecords) insertLeave.run(...l);

    // Seed leave_balances
    const lbCount = db.prepare('SELECT COUNT(*) as cnt FROM leave_balances').get() as { cnt: number };
    if (lbCount.cnt === 0) {
      const insertLB = db.prepare('INSERT INTO leave_balances (employeeId, annualLeave, personalLeave, sickLeave, compensatoryLeave, year, employeeName, departmentName) VALUES (?,?,?,?,?,?,?,?)');
      const ed = db.prepare('SELECT e.id, e.realName, d.name as dept FROM employees e LEFT JOIN departments d ON e.departmentId = d.id WHERE e.employeeStatus = ?').all('在职') as { id: number; realName: string; dept: string }[];
      for (const e of ed) {
        insertLB.run(e.id, (e.id % 3) + 3, (e.id % 2) + 1, (e.id % 2) + 1, (e.id % 3), 2026, e.realName, e.dept || '');
      }
    }

    // Seed overtime_records
    const otCount = db.prepare('SELECT COUNT(*) as cnt FROM overtime_records').get() as { cnt: number };
    if (otCount.cnt === 0) {
      const insertOT = db.prepare('INSERT INTO overtime_records (employeeId, overtimeDate, startTime, endTime, hours, overtimeType, reason, status, applicantName, departmentName) VALUES (?,?,?,?,?,?,?,?,?,?)');
      const ed = db.prepare('SELECT e.id, e.realName, d.name as dept FROM employees e LEFT JOIN departments d ON e.departmentId = d.id WHERE e.employeeStatus = ? LIMIT 10').all('在职') as { id: number; realName: string; dept: string }[];
      const otStatuses = ['待审批', '已通过', '已通过', '已拒绝'];
      const otTypes = ['工作日加班', '休息日加班', '节假日加班'];
      const reasons = ['项目上线', '紧急任务', '系统维护', '版本发布'];
      for (let i = 0; i < 12; i++) {
        const e = ed[i % ed.length];
        const d = new Date(2026, 4, 10 + i);
        insertOT.run(e.id, d.toISOString().slice(0, 10), '18:00', '21:00', (i % 3) + 2, otTypes[i % 3], reasons[i % reasons.length], otStatuses[i % 4], e.realName, e.dept);
      }
    }

    // Seed business_trips
    const btCount = db.prepare('SELECT COUNT(*) as cnt FROM business_trips').get() as { cnt: number };
    if (btCount.cnt === 0) {
      const insertBT = db.prepare('INSERT INTO business_trips (employeeId, destination, startDate, endDate, days, purpose, status, applicantName, departmentName) VALUES (?,?,?,?,?,?,?,?,?)');
      const ed = db.prepare('SELECT e.id, e.realName, d.name as dept FROM employees e LEFT JOIN departments d ON e.departmentId = d.id WHERE e.employeeStatus = ? LIMIT 8').all('在职') as { id: number; realName: string; dept: string }[];
      const destinations = ['北京总部', '上海分公司', '深圳办事处', '杭州', '成都研发中心'];
      const btStatuses = ['待审批', '已通过', '已通过', '已拒绝'];
      const purposes = ['客户拜访', '项目对接', '技术交流', '培训', '季度会议'];
      for (let i = 0; i < 10; i++) {
        const e = ed[i % ed.length];
        const sd = new Date(2026, 4, 12 + i * 2);
        const ed2 = new Date(sd);
        ed2.setDate(sd.getDate() + (i % 3));
        insertBT.run(e.id, destinations[i % destinations.length], sd.toISOString().slice(0, 10), ed2.toISOString().slice(0, 10), (i % 3) + 1, purposes[i % purposes.length], btStatuses[i % 4], e.realName, e.dept);
      }
    }

    // Seed work_hour_records
    const whCount = db.prepare('SELECT COUNT(*) as cnt FROM work_hour_records').get() as { cnt: number };
    if (whCount.cnt === 0) {
      const insertWH = db.prepare('INSERT INTO work_hour_records (employeeId, date, expectedHours, actualHours, overtimeHours, difference, employeeName, departmentName) VALUES (?,?,?,?,?,?,?,?)');
      const ed = db.prepare('SELECT e.id, e.realName, d.name as dept FROM employees e LEFT JOIN departments d ON e.departmentId = d.id WHERE e.employeeStatus = ? LIMIT 8').all('在职') as { id: number; realName: string; dept: string }[];
      for (let day = 1; day <= 12; day++) {
        for (const e of ed.slice(0, 5)) {
          const d = new Date(2026, 4, day);
          const d2 = new Date(2026, 4, day + 1);
          if (d2.getDay() === 0 || d2.getDay() === 6) continue;
          const actual = 7 + Math.random() * 3;
          const overtime = Math.random() > 0.6 ? Math.round(Math.random() * 3) : 0;
          insertWH.run(e.id, d.toISOString().slice(0, 10), 8, Math.round(actual * 10) / 10, overtime, Math.round((actual + overtime - 8) * 10) / 10, e.realName, e.dept);
        }
      }
    }

    // Seed attendance_daily_stats for current month
    const dsCount = db.prepare('SELECT COUNT(*) as cnt FROM attendance_daily_stats').get() as { cnt: number };
    if (dsCount.cnt === 0) {
      const insertDS = db.prepare('INSERT INTO attendance_daily_stats (date, totalHeadcount, presentCount, lateCount, earlyCount, absentCount, leaveCount, attendanceRate, overtimeTotal) VALUES (?,?,?,?,?,?,?,?,?)');
      const totalEmp = (db.prepare("SELECT COUNT(*) as cnt FROM employees WHERE employeeStatus = '在职'").get() as { cnt: number }).cnt;
      for (let day = 1; day <= 12; day++) {
        const d = new Date(2026, 4, day);
        const d2 = new Date(2026, 4, day + 1);
        if (d2.getDay() === 0 || d2.getDay() === 6) continue;
        const present = totalEmp - 1 - Math.floor(Math.random() * 3);
        const late = Math.floor(Math.random() * 3);
        const early = Math.floor(Math.random() * 2);
        const absent = Math.floor(Math.random() * 1);
        const leaveC = Math.floor(Math.random() * 2);
        insertDS.run(d.toISOString().slice(0, 10), totalEmp, present, late, early, absent, leaveC, Math.round(present / totalEmp * 10000) / 100, Math.round(Math.random() * 40));
      }
    }

    // Seed attendance_monthly_stats
    const msCount = db.prepare('SELECT COUNT(*) as cnt FROM attendance_monthly_stats').get() as { cnt: number };
    if (msCount.cnt === 0) {
      const insertMS = db.prepare('INSERT INTO attendance_monthly_stats (month, shouldAttend, actualAttend, lateCount, earlyCount, absentCount, leaveCount, totalEmployees, attendanceRate) VALUES (?,?,?,?,?,?,?,?,?)');
      const totalEmp = (db.prepare("SELECT COUNT(*) as cnt FROM employees WHERE employeeStatus = '在职'").get() as { cnt: number }).cnt;
      const months = ['2026-01', '2026-02', '2026-03', '2026-04', '2026-05'];
      for (const m of months) {
        const should = totalEmp * 22;
        const actual = should - Math.floor(Math.random() * 20);
        insertMS.run(m, should, actual, Math.floor(Math.random() * 15), Math.floor(Math.random() * 8), Math.floor(Math.random() * 5), Math.floor(Math.random() * 10), totalEmp, Math.round(actual / should * 10000) / 100);
      }
    }

    // Seed shifts
    const shiftCount = db.prepare('SELECT COUNT(*) as cnt FROM shifts').get() as { cnt: number };
    if (shiftCount.cnt === 0) {
      const insertShift = db.prepare('INSERT INTO shifts (name, timeStart, timeEnd, breakStart, breakEnd, workHours, type, description) VALUES (?,?,?,?,?,?,?,?)');
      const shifts = [
        ['标准白班', '09:00', '18:00', '12:00', '13:00', 8, '固定班', '正常工作班次'],
        ['早班', '07:00', '15:00', '11:00', '12:00', 7.5, '固定班', '早班班次'],
        ['晚班', '15:00', '23:00', '18:00', '19:00', 7.5, '固定班', '晚班班次'],
        ['弹性班', '09:00', '18:00', '12:00', '13:30', 8, '弹性班', '弹性工作制'],
        ['值班班次', '09:00', '18:00', '12:00', '13:00', 8, '值班', '周末值班'],
      ];
      for (const s of shifts) insertShift.run(...s);
    }

    // Seed punch_records
    const punchCount = db.prepare('SELECT COUNT(*) as cnt FROM punch_records').get() as { cnt: number };
    if (punchCount.cnt === 0) {
      const insertPunch = db.prepare('INSERT INTO punch_records (employeeId, employeeName, departmentName, punchDate, timeIn, timeOut, status, source, location, remark) VALUES (?,?,?,?,?,?,?,?,?,?)');
      const ed = db.prepare('SELECT e.id, e.realName, d.name as dept FROM employees e LEFT JOIN departments d ON e.departmentId = d.id WHERE e.employeeStatus = ? LIMIT 8').all('在职') as { id: number; realName: string; dept: string }[];
      const sources = ['考勤机', '手机打卡', '考勤机', '手机打卡'];
      const locations = ['北森大厦1F', '北森大厦大门', '北森大厦1F', '远程'];
      for (let day = 3; day <= 12; day++) {
        const d = new Date(2026, 4, day);
        for (const e of ed.slice(0, 5)) {
          const timeIn = '08:' + Math.floor(Math.random() * 30 + 30).toString().padStart(2, '0');
          const timeOut = '17:' + Math.floor(Math.random() * 30 + 30).toString().padStart(2, '0');
          const status = Math.random() > 0.85 ? '迟到' : '正常';
          insertPunch.run(e.id, e.realName, e.dept, d.toISOString().slice(0, 10), timeIn, timeOut, status, sources[day % 4], locations[day % 4], '');
        }
      }
    }
  });

  seedAll();
  db.pragma('foreign_keys = ON');
  console.log('Seed data inserted successfully.');
}
