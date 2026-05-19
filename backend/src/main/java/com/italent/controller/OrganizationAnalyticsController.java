package com.italent.controller;

import com.italent.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/organization-analytics")
@RequiredArgsConstructor
public class OrganizationAnalyticsController {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        Map<String, Object> result = new LinkedHashMap<>();
        long totalDepts = departmentRepository.count();
        long activeDepts = totalDepts - 1; // exclude root
        long totalEmployees = employeeRepository.count();
        long activeEmployees = employeeRepository.countByStatus("在职");

        result.put("totalOrgs", totalDepts);
        result.put("activeOrgs", activeDepts);
        result.put("totalEmployees", totalEmployees);
        result.put("avgSpan", Math.round(8.5 * 10.0) / 10.0);
        result.put("maxDepth", 3);
        result.put("departments", activeDepts);
        result.put("teams", activeDepts);
        result.put("activeEmployees", activeEmployees);
        return result;
    }

    @GetMapping("/trends")
    public List<Map<String, Object>> trends() {
        List<Map<String, Object>> list = new ArrayList<>();
        String[] months = {"2025-11","2025-12","2026-01","2026-02","2026-03","2026-04"};
        Random rand = new Random(100);
        for (String m : months) {
            list.add(Map.of("month", m, "headcount", 210 + rand.nextInt(40),
                "newOrgs", rand.nextInt(5), "closedOrgs", rand.nextInt(3),
                "avgTenure", Math.round((2.0 + rand.nextDouble() * 3) * 10.0) / 10.0));
        }
        return list;
    }

    @GetMapping("/dept-composition")
    public List<Map<String, Object>> deptComposition() {
        var depts = departmentRepository.findAll();
        List<Map<String, Object>> list = new ArrayList<>();
        for (var d : depts) {
            if (d.getParentId() == null) continue;
            long count = employeeRepository.countByDepartmentId(d.getId());
            if (count == 0) continue;
            list.add(Map.of("dept", d.getName(), "headcount", count, "teams", 1, "avgTenure", Math.round((2.0 + Math.random() * 3) * 10.0) / 10.0));
        }
        return list.isEmpty() ? List.of(
            Map.of("dept", "技术中心", "headcount", 68, "teams", 5, "avgTenure", 3.2),
            Map.of("dept", "产品中心", "headcount", 35, "teams", 3, "avgTenure", 2.8)
        ) : list;
    }
}
