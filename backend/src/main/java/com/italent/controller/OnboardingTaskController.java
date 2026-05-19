package com.italent.controller;

import jakarta.validation.Valid;
import com.italent.model.entity.OnboardingTask;
import com.italent.repository.OnboardingTaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/onboarding-tasks")
@RequiredArgsConstructor
public class OnboardingTaskController {
    private final OnboardingTaskRepository taskRepository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) String status) {
        List<OnboardingTask> tasks;
        if (employeeId != null) {
            tasks = taskRepository.findByEmployeeIdOrderByDueDateAsc(employeeId);
        } else if (status != null && !status.isEmpty()) {
            tasks = taskRepository.findByStatusOrderByDueDateAsc(status);
        } else {
            tasks = taskRepository.findAll();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", tasks);
        result.put("total", tasks.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<OnboardingTask> create(@Valid @RequestBody OnboardingTask task) {
        return ResponseEntity.ok(taskRepository.save(task));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Optional<OnboardingTask> existing = taskRepository.findById(id);
        if (existing.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("error", "Task not found"));
        }
        OnboardingTask task = existing.get();
        if (body.containsKey("taskName")) task.setTaskName((String) body.get("taskName"));
        if (body.containsKey("category")) task.setCategory((String) body.get("category"));
        if (body.containsKey("description")) task.setDescription((String) body.get("description"));
        if (body.containsKey("dueDate")) task.setDueDate(body.get("dueDate") != null ? LocalDate.parse(body.get("dueDate").toString()) : null);
        if (body.containsKey("status")) task.setStatus((String) body.get("status"));
        if (body.containsKey("assignee")) task.setAssignee((String) body.get("assignee"));
        if (body.containsKey("completedDate")) task.setCompletedDate(body.get("completedDate") != null ? LocalDate.parse(body.get("completedDate").toString()) : null);
        if (body.containsKey("employeeId")) task.setEmployeeId(body.get("employeeId") != null ? Long.valueOf(body.get("employeeId").toString()) : null);
        return ResponseEntity.ok(taskRepository.save(task));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        if (!taskRepository.existsById(id)) {
            return ResponseEntity.status(404).body(Map.of("error", "Task not found"));
        }
        taskRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "已删除"));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<?> complete(@PathVariable Long id) {
        Optional<OnboardingTask> existing = taskRepository.findById(id);
        if (existing.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("error", "Task not found"));
        }
        OnboardingTask task = existing.get();
        task.setStatus("已完成");
        task.setCompletedDate(LocalDate.now());
        return ResponseEntity.ok(taskRepository.save(task));
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        long count = taskRepository.count();
        if (count > 0) {
            return ResponseEntity.ok(Map.of("message", "Already seeded", "count", count));
        }
        List<OnboardingTask> tasks = List.of(
            OnboardingTask.builder().employeeId(1L).taskName("提交入职材料").category("入职准备")
                .description("提交身份证、学历证书、离职证明等材料").dueDate(LocalDate.of(2025, 2, 1))
                .status("已完成").assignee("张明").completedDate(LocalDate.of(2025, 1, 28)).build(),
            OnboardingTask.builder().employeeId(1L).taskName("签订劳动合同").category("入职办理")
                .description("签署劳动合同及保密协议").dueDate(LocalDate.of(2025, 2, 5))
                .status("已完成").assignee("HR部门").completedDate(LocalDate.of(2025, 2, 2)).build(),
            OnboardingTask.builder().employeeId(1L).taskName("参加新员工培训").category("入职融入")
                .description("参加为期三天的新员工入职培训").dueDate(LocalDate.of(2025, 2, 10))
                .status("待完成").assignee("培训部").build(),
            OnboardingTask.builder().employeeId(2L).taskName("开通企业邮箱").category("入职准备")
                .description("申请并开通企业邮箱账号").dueDate(LocalDate.of(2025, 2, 28))
                .status("已完成").assignee("IT部门").completedDate(LocalDate.of(2025, 2, 25)).build(),
            OnboardingTask.builder().employeeId(2L).taskName("领取办公设备").category("入职办理")
                .description("领取笔记本电脑、显示器等办公设备").dueDate(LocalDate.of(2025, 3, 3))
                .status("已完成").assignee("行政部").completedDate(LocalDate.of(2025, 3, 2)).build(),
            OnboardingTask.builder().employeeId(3L).taskName("录入指纹考勤").category("入职办理")
                .description("到前台录入指纹信息用于考勤").dueDate(LocalDate.of(2025, 2, 3))
                .status("待完成").assignee("王军").build(),
            OnboardingTask.builder().employeeId(3L).taskName("熟悉销售流程").category("入职融入")
                .description("跟随导师了解公司销售流程及CRM系统使用").dueDate(LocalDate.of(2025, 2, 15))
                .status("待完成").assignee("销售导师").build(),
            OnboardingTask.builder().employeeId(4L).taskName("提交体检报告").category("入职准备")
                .description("提交最近三个月内的体检报告").dueDate(LocalDate.of(2025, 3, 14))
                .status("待完成").assignee("赵丽").build(),
            OnboardingTask.builder().employeeId(5L).taskName("开通开发环境权限").category("入职准备")
                .description("申请Git、Jira、数据库等开发环境权限").dueDate(LocalDate.of(2025, 3, 10))
                .status("已完成").assignee("IT部门").completedDate(LocalDate.of(2025, 3, 8)).build(),
            OnboardingTask.builder().employeeId(5L).taskName("配置开发工具").category("入职办理")
                .description("安装并配置IDE、本地开发环境").dueDate(LocalDate.of(2025, 3, 17))
                .status("待完成").assignee("孙磊").build()
        );
        taskRepository.saveAll(tasks);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("message", "Seeded 10 onboarding tasks");
        result.put("count", tasks.size());
        return ResponseEntity.ok(result);
    }
}
