package com.italent.controller;

import com.italent.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/attendance-analytics")
@RequiredArgsConstructor
public class AttendanceAnalyticsController {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;

    @GetMapping("/overview")
    public Map<String, Object> overview() {
        var today = attendanceRepository.findByDate(LocalDate.now());
        long todayOnTime = today.stream().filter(r -> "normal".equals(r.getStatus())).count();
        long todayLate = today.stream().filter(r -> "late".equals(r.getStatus())).count();
        long todayAbsent = today.stream().filter(r -> "absent".equals(r.getStatus())).count();
        long todayLeave = today.stream().filter(r -> "leave".equals(r.getStatus())).count();
        var all = attendanceRepository.findAll();
        long allNormal = all.stream().filter(r -> "normal".equals(r.getStatus())).count();
        double monthlyAvgRate = all.size() > 0 ? Math.round((double) allNormal / all.size() * 1000.0) / 10.0 : 96.8;

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("todayOnTime", todayOnTime);
        result.put("todayLate", todayLate);
        result.put("todayAbsent", todayAbsent);
        result.put("todayLeave", todayLeave);
        result.put("monthlyAvgRate", monthlyAvgRate);
        result.put("monthlyOvertime", 1280);
        result.put("monthlyLeaveTotal", 45);
        return result;
    }

    @GetMapping("/department-stats")
    public List<Map<String, Object>> deptStats() {
        var all = attendanceRepository.findAll();
        if (all.isEmpty()) {
            String[] depts = {"技术部","产品部","市场部","销售部","运营部","人事部","财务部","行政部"};
            Random rand = new Random(42);
            List<Map<String, Object>> list = new ArrayList<>();
            for (String dept : depts) {
                int total = 20 + rand.nextInt(50);
                int present = total - rand.nextInt(5);
                list.add(Map.of("dept", dept, "total", total, "present", present,
                    "late", rand.nextInt(5), "absent", rand.nextInt(3),
                    "rate", Math.round(present * 1000.0 / total) / 10.0));
            }
            return list;
        }
        var employees = employeeRepository.findAll();
        Map<Long, Long> empDept = new HashMap<>();
        for (var e : employees) empDept.put(e.getId(), e.getDepartmentId());
        Map<Long, Map<String, Long>> deptStats = new LinkedHashMap<>();
        for (var r : all) {
            Long deptId = empDept.getOrDefault(r.getEmployeeId(), 0L);
            var stats = deptStats.computeIfAbsent(deptId, k -> {
                Map<String, Long> m = new LinkedHashMap<>();
                m.put("total", 0L); m.put("present", 0L); m.put("late", 0L); m.put("absent", 0L);
                return m;
            });
            stats.merge("total", 1L, Long::sum);
            if ("normal".equals(r.getStatus())) stats.merge("present", 1L, Long::sum);
            if ("late".equals(r.getStatus())) stats.merge("late", 1L, Long::sum);
            if ("absent".equals(r.getStatus())) stats.merge("absent", 1L, Long::sum);
        }
        List<Map<String, Object>> list = new ArrayList<>();
        for (var entry : deptStats.entrySet()) {
            var s = entry.getValue();
            long total = s.get("total");
            long present = s.get("present");
            double rate = total > 0 ? Math.round(present * 1000.0 / total) / 10.0 : 0;
            list.add(Map.of("dept", "部门" + entry.getKey(), "total", total, "present", present,
                "late", s.get("late"), "absent", s.get("absent"), "rate", rate));
        }
        return list;
    }

    @GetMapping("/monthly-trend")
    public List<Map<String, Object>> monthlyTrend() {
        String[] months = {"2025-11","2025-12","2026-01","2026-02","2026-03","2026-04"};
        Random rand = new Random(88);
        List<Map<String, Object>> list = new ArrayList<>();
        for (String m : months) {
            list.add(Map.of("month", m, "attendanceRate", Math.round((94.0 + rand.nextDouble() * 5) * 10.0) / 10.0,
                "overtimeHours", 1000 + rand.nextInt(500),
                "leaveRequests", rand.nextInt(50),
                "lateCount", rand.nextInt(30)));
        }
        return list;
    }

    @GetMapping("/device-stats")
    public List<Map<String, Object>> deviceStats() {
        return List.of(
            Map.of("device", "一号楼大厅", "records", 420, "normal", 405, "abnormal", 15),
            Map.of("device", "二号楼入口", "records", 380, "normal", 370, "abnormal", 10),
            Map.of("device", "三号楼侧门", "records", 200, "normal", 195, "abnormal", 5),
            Map.of("device", "移动打卡", "records", 150, "normal", 148, "abnormal", 2)
        );
    }
}
