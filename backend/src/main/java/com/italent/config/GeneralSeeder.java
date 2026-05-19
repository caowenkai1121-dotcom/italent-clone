package com.italent.config;

import com.italent.model.entity.*;
import com.italent.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import jakarta.annotation.PostConstruct;

@Component
@RequiredArgsConstructor
public class GeneralSeeder {

    private final LicenseInfoRepository licenseInfoRepository;
    private final MentorRepository mentorRepository;
    private final SubsetRepository subsetRepository;
    private final TemplateRepository templateRepository;
    private final BusinessRuleRepository businessRuleRepository;

    @PostConstruct
    public void init() {
        seedLicenseInfo();
        seedMentors();
        seedSubsets();
        seedTemplates();
        seedBusinessRules();
    }

    private void seedLicenseInfo() {
        if (licenseInfoRepository.count() > 0) return;
        licenseInfoRepository.save(LicenseInfo.builder()
            .edition("企业版")
            .totalLicenses(200)
            .usedLicenses(156)
            .remainingLicenses(44)
            .expireDate("2026-12-31")
            .status("有效")
            .build());
    }

    private void seedMentors() {
        if (mentorRepository.count() > 0) return;
        String[][] data = {
            {"李总监", "技术部", "技术总监", "2026-05-10"},
            {"王经理", "产品部", "产品经理", "2026-04-15"},
            {"张主管", "市场部", "市场主管", "2026-03-20"},
            {"赵总监", "设计部", "设计总监", "2026-02-10"},
            {"钱经理", "运营部", "运营经理", "2026-01-05"},
        };
        for (String[] row : data) {
            mentorRepository.save(Mentor.builder()
                .name(row[0])
                .department(row[1])
                .position(row[2])
                .startDate(row[3])
                .build());
        }
    }

    private void seedSubsets() {
        if (subsetRepository.count() > 0) return;
        String[][] data = {
            {"员工子集", "employee", "200", "用于员工信息分组管理"},
            {"组织子集", "org", "15", "用于组织架构分组管理"},
            {"岗位子集", "position", "45", "用于岗位序列分组管理"},
            {"报表子集", "report", "28", "用于报表模板分组管理"},
            {"合同子集", "contract", "156", "用于合同信息分组管理"},
            {"薪酬子集", "salary", "12", "用于薪酬项目分组管理"},
        };
        for (String[] row : data) {
            subsetRepository.save(Subset.builder()
                .name(row[0])
                .type(row[1])
                .count(Integer.parseInt(row[2]))
                .description(row[3])
                .build());
        }
    }

    private void seedTemplates() {
        if (templateRepository.count() > 0) return;
        String[][] data = {
            {"员工信息表", "form", "{\"fields\": [{\"name\": \"姓名\", \"type\": \"text\"}, {\"name\": \"部门\", \"type\": \"select\"}]}", "员工信息录入模板"},
            {"劳动合同模板", "contract", "劳动合同内容...", "标准劳动合同模板"},
            {"月度考勤报表", "report", "考勤报表模板内容...", "月度考勤统计报表模板"},
        };
        for (String[] row : data) {
            templateRepository.save(Template.builder()
                .name(row[0])
                .type(row[1])
                .content(row[2])
                .description(row[3])
                .build());
        }
    }

    private void seedBusinessRules() {
        if (businessRuleRepository.count() > 0) return;
        String[][] data = {
            {"入职流程规则", "onboarding", "入职审批→合同签订→账号开通→入职培训", "1"},
            {"转正流程规则", "probation", "试用期满→主管评估→HR审批→转正通知", "2"},
            {"调岗流程规则", "transfer", "调岗申请→原部门审批→新部门审批→HR备案", "3"},
            {"离职流程规则", "resignation", "离职申请→工作交接→财务结算→HR审批→离职证明", "4"},
        };
        for (String[] row : data) {
            businessRuleRepository.save(BusinessRule.builder()
                .name(row[0])
                .ruleType(row[1])
                .content(row[2])
                .priority(Integer.parseInt(row[3]))
                .build());
        }
    }
}
