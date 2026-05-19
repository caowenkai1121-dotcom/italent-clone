package com.italent.config;

import com.italent.model.entity.Report;
import com.italent.repository.ReportRepository;
import org.springframework.stereotype.Component;
import jakarta.annotation.PostConstruct;

@Component
public class ReportSeeder {

    private final ReportRepository repository;

    public ReportSeeder(ReportRepository repository) {
        this.repository = repository;
    }

    @PostConstruct
    public void init() {
        if (repository.count() > 0) return;
        repository.save(Report.builder().name("员工花名册").description("查看和导出公司员工基本信息汇总").icon("👥").category("人员报表").build());
        repository.save(Report.builder().name("入职离职报表").description("统计一段时间内的入职和离职数据").icon("📋").category("人员报表").build());
        repository.save(Report.builder().name("员工结构分析").description("按部门/职级/学历等维度分析人员结构").icon("📈").category("人员报表").build());
        repository.save(Report.builder().name("人员流动报表").description("跟踪内部调动和岗位变更情况").icon("🔄").category("人员报表").build());
        repository.save(Report.builder().name("考勤统计报表").description("查看部门或个人的考勤统计数据").icon("📊").category("假勤报表").build());
        repository.save(Report.builder().name("加班统计报表").description("统计员工加班时长和加班费用").icon("⏰").category("假勤报表").build());
        repository.save(Report.builder().name("请假统计报表").description("各部门请假类型和天数统计").icon("🏖").category("假勤报表").build());
        repository.save(Report.builder().name("出勤率报表").description("各部门月度出勤率统计对比").icon("✅").category("假勤报表").build());
        repository.save(Report.builder().name("薪酬汇总报表").description("查看各部门薪酬汇总数据").icon("💰").category("薪酬报表").build());
        repository.save(Report.builder().name("个税申报报表").description("个人所得税申报相关数据报表").icon("🧾").category("薪酬报表").build());
        repository.save(Report.builder().name("社保公积金报表").description("五险一金缴纳明细汇总").icon("🏥").category("薪酬报表").build());
        repository.save(Report.builder().name("招聘漏斗报表").description("招聘各阶段转化率分析").icon("🔻").category("招聘报表").build());
        repository.save(Report.builder().name("招聘渠道分析").description("各招聘渠道效果对比分析").icon("📡").category("招聘报表").build());
        repository.save(Report.builder().name("培训完成率报表").description("各部门培训完成情况统计").icon("📖").category("培训报表").build());
        repository.save(Report.builder().name("培训效果评估").description("培训前后绩效对比分析").icon("📝").category("培训报表").build());
        repository.save(Report.builder().name("组织效能报表").description("人均产出、人效比等组织效能指标").icon("⚡").category("效能报表").build());
    }
}
