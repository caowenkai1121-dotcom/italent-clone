package com.italent.controller;

import com.italent.model.entity.NotificationRule;
import com.italent.repository.NotificationRuleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notification-rules")
@RequiredArgsConstructor
public class NotificationRuleController {

    private final NotificationRuleRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<NotificationRule> list = repository.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", list);
        result.put("total", list.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (repository.count() > 0)
            return ResponseEntity.ok(Map.of("success", true, "message", "already seeded"));
        repository.saveAll(List.of(
            NotificationRule.builder().name("审批结果通知").event("审批通过").channel("系统通知+邮件").enabled(true).description("审批结果通知").build(),
            NotificationRule.builder().name("审批拒绝通知").event("审批拒绝").channel("系统通知+邮件").enabled(true).description("审批拒绝通知").build(),
            NotificationRule.builder().name("新任务提醒").event("新任务").channel("系统通知").enabled(true).description("新任务提醒").build(),
            NotificationRule.builder().name("考勤异常提醒").event("考勤异常").channel("系统通知+邮件").enabled(true).description("考勤异常提醒").build(),
            NotificationRule.builder().name("合同到期提醒").event("合同到期").channel("系统通知+邮件").enabled(true).description("合同到期提醒").build(),
            NotificationRule.builder().name("生日祝福").event("员工生日").channel("邮件").enabled(true).description("生日祝福").build(),
            NotificationRule.builder().name("公告通知").event("新公告").channel("系统通知").enabled(true).description("公告通知").build()
        ));
        return ResponseEntity.ok(Map.of("success", true, "count", 7));
    }
}
