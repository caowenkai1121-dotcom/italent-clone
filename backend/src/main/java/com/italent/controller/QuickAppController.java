package com.italent.controller;

import com.italent.model.entity.QuickApp;
import com.italent.repository.QuickAppRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/apps")
@RequiredArgsConstructor
public class QuickAppController {
    private final QuickAppRepository appRepo;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) String category) {
        List<QuickApp> apps = (category != null && !category.isEmpty())
            ? appRepo.findByCategoryOrderBySortOrderAsc(category)
            : appRepo.findAllByOrderBySortOrderAsc();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("data", apps);
        response.put("total", apps.size());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/seed")
    @Transactional
    public ResponseEntity<Map<String, Object>> seed() {
        if (appRepo.count() > 0) return ResponseEntity.ok(Map.of("message", "already seeded", "count", 0));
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
                appRepo.save(QuickApp.builder()
                    .name(row[0]).color(row[1]).icon(row[2]).url(row[3])
                    .category(row[4]).sortOrder(sortOrder).build());
            }
        }
        int total = myApps.length + employeeApps.length + shortcutApps.length + homeActionApps.length;
        return ResponseEntity.ok(Map.of("success", true, "count", total));
    }
}
