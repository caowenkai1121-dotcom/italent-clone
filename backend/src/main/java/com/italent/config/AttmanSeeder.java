package com.italent.config;

import com.italent.model.entity.*;
import com.italent.repository.*;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class AttmanSeeder {

    private final LeaveBalanceRepository leaveBalanceRepository;
    private final AttmanSettingRepository attmanSettingRepository;
    private final LeavePolicyRepository leavePolicyRepository;
    private final ApprovalChainRepository approvalChainRepository;
    private final NotificationRuleRepository notificationRuleRepository;

    @PostConstruct
    public void init() {
        seedLeaveBalances();
        seedAttmanSettings();
        seedLeavePolicies();
        seedApprovalChains();
        seedNotificationRules();
        log.info("Attman seed data loaded: {} leave balances, {} settings, {} policies, {} chains, {} rules",
                leaveBalanceRepository.count(), attmanSettingRepository.count(),
                leavePolicyRepository.count(), approvalChainRepository.count(),
                notificationRuleRepository.count());
    }

    private void seedLeaveBalances() {
        if (leaveBalanceRepository.count() > 0) return;

        List<LeaveBalance> balances = List.of(
                LeaveBalance.builder().employeeId(1L).annualLeave(15).personalLeave(5).sickLeave(12).compensatoryLeave(3).year(2025).build(),
                LeaveBalance.builder().employeeId(2L).annualLeave(10).personalLeave(3).sickLeave(10).compensatoryLeave(5).year(2025).build(),
                LeaveBalance.builder().employeeId(3L).annualLeave(10).personalLeave(5).sickLeave(15).compensatoryLeave(2).year(2025).build()
        );

        leaveBalanceRepository.saveAll(balances);
    }

    private void seedAttmanSettings() {
        if (attmanSettingRepository.count() > 0) return;

        List<AttmanSetting> settings = List.of(
                AttmanSetting.builder().name("上班时间").value("09:00").description("每日上班打卡时间").build(),
                AttmanSetting.builder().name("下班时间").value("18:00").description("每日下班打卡时间").build(),
                AttmanSetting.builder().name("午休开始").value("12:00").description("午休开始时间").build(),
                AttmanSetting.builder().name("午休结束").value("13:30").description("午休结束时间").build(),
                AttmanSetting.builder().name("迟到宽限").value("30分钟").description("迟到宽限时长").build(),
                AttmanSetting.builder().name("早退宽限").value("30分钟").description("早退宽限时长").build(),
                AttmanSetting.builder().name("工作时长").value("8小时").description("每日标准工作时长").build(),
                AttmanSetting.builder().name("是否弹性工作").value("true").description("是否启用弹性工作制").build()
        );

        attmanSettingRepository.saveAll(settings);
    }

    private void seedLeavePolicies() {
        if (leavePolicyRepository.count() > 0) return;

        List<LeavePolicy> policies = List.of(
                LeavePolicy.builder().leaveType("年假").quota(10).unit("天").description("带薪年假，根据工龄调整").build(),
                LeavePolicy.builder().leaveType("事假").quota(5).unit("天").description("因私事请假，不享受薪资").build(),
                LeavePolicy.builder().leaveType("病假").quota(12).unit("天").description("因病就医或休养").build(),
                LeavePolicy.builder().leaveType("婚假").quota(3).unit("天").description("本人结婚休假").build(),
                LeavePolicy.builder().leaveType("产假").quota(98).unit("天").description("女性员工生育休假，含产前15天").build(),
                LeavePolicy.builder().leaveType("陪产假").quota(15).unit("天").description("男性员工配偶生育陪护").build(),
                LeavePolicy.builder().leaveType("丧假").quota(3).unit("天").description("直系亲属去世休假").build(),
                LeavePolicy.builder().leaveType("调休").quota(-1).unit("天").description("加班调休，不限天数").build()
        );

        leavePolicyRepository.saveAll(policies);
    }

    private void seedApprovalChains() {
        if (approvalChainRepository.count() > 0) return;

        List<ApprovalChain> chains = List.of(
                ApprovalChain.builder().name("请假审批").approvers("[\"直属上级\",\"部门经理\",\"HRBP\"]").orderNum(1).description("员工请假审批流程").build(),
                ApprovalChain.builder().name("加班审批").approvers("[\"直属上级\",\"部门经理\"]").orderNum(2).description("员工加班审批流程").build(),
                ApprovalChain.builder().name("出差审批").approvers("[\"直属上级\",\"部门经理\",\"总经理\"]").orderNum(3).description("员工出差审批流程").build(),
                ApprovalChain.builder().name("报销审批").approvers("[\"直属上级\",\"财务经理\"]").orderNum(4).description("费用报销审批流程").build(),
                ApprovalChain.builder().name("招聘审批").approvers("[\"部门经理\",\"HRBP\",\"总经理\"]").orderNum(5).description("招聘需求审批流程").build()
        );

        approvalChainRepository.saveAll(chains);
    }

    private void seedNotificationRules() {
        if (notificationRuleRepository.count() > 0) return;

        List<NotificationRule> rules = List.of(
                NotificationRule.builder().name("审批结果通知").event("审批通过").channel("系统通知+邮件").enabled(true).description("审批通过时通知申请人").build(),
                NotificationRule.builder().name("审批拒绝通知").event("审批拒绝").channel("系统通知+邮件").enabled(true).description("审批拒绝时通知申请人").build(),
                NotificationRule.builder().name("新任务提醒").event("新任务").channel("系统通知").enabled(true).description("有新任务分配时通知").build(),
                NotificationRule.builder().name("考勤异常提醒").event("考勤异常").channel("系统通知+邮件").enabled(true).description("考勤异常时通知员工").build(),
                NotificationRule.builder().name("合同到期提醒").event("合同到期").channel("系统通知+邮件").enabled(true).description("劳动合同到期前通知").build(),
                NotificationRule.builder().name("生日祝福").event("员工生日").channel("邮件").enabled(true).description("员工生日时发送祝福").build(),
                NotificationRule.builder().name("公告通知").event("新公告").channel("系统通知").enabled(true).description("发布新公告时通知全员").build()
        );

        notificationRuleRepository.saveAll(rules);
    }
}
