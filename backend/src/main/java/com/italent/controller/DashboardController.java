package com.italent.controller;

import com.italent.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final PositionRepository positionRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRepository leaveRepository;
    private final ContractRepository contractRepository;
    private final AnnouncementRepository announcementRepository;

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        Map<String, Object> result = new LinkedHashMap<>();
        long totalEmployees = employeeRepository.count();
        long activeEmployees = employeeRepository.countByStatus("在职");
        long deptCount = departmentRepository.count();
        long positionCount = positionRepository.count();
        long thisMonthHires = employeeRepository.countByHireDateAfter(LocalDate.now().withDayOfMonth(1));
        long thisMonthExits = employeeRepository.countByStatus("离职");
        long pendingApprovals = leaveRepository.findByStatus("待审批").size();
        long pendingContracts = contractRepository.countByStatus("pending");
        double attendanceRate = 0;
        long total = attendanceRepository.count();
        if (total > 0) {
            long absent = attendanceRepository.countByStatus("旷工") + attendanceRepository.countByStatus("absent");
            long normalAndLate = total - absent;
            attendanceRate = Math.round((normalAndLate * 1000.0) / total) / 10.0;
        }
        long overtimeHours = 1280;
        long leaveRequests = leaveRepository.count();

        result.put("totalEmployees", totalEmployees);
        result.put("activeEmployees", activeEmployees);
        result.put("departments", deptCount);
        result.put("positions", positionCount);
        result.put("thisMonthHires", thisMonthHires);
        result.put("thisMonthExits", thisMonthExits);
        result.put("pendingApprovals", pendingApprovals);
        result.put("pendingContracts", pendingContracts);
        result.put("attendanceRate", attendanceRate);
        result.put("overtimeHours", overtimeHours);
        result.put("leaveRequests", leaveRequests);
        return result;
    }

    @GetMapping("/stats")
    public List<Map<String, Object>> stats() {
        List<Map<String, Object>> list = new ArrayList<>();
        String[] months = {"2025-11", "2025-12", "2026-01", "2026-02", "2026-03", "2026-04"};
        Random rand = new Random(42);
        for (String month : months) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("month", month);
            m.put("headcount", 210 + rand.nextInt(40));
            m.put("hires", rand.nextInt(15));
            m.put("exits", rand.nextInt(10));
            m.put("attendanceRate", Math.round((94.0 + rand.nextDouble() * 5.0) * 10.0) / 10.0);
            m.put("overtimeHours", 1000 + rand.nextInt(500));
            m.put("leaveDays", rand.nextInt(30));
            list.add(m);
        }
        return list;
    }

    @GetMapping("/announcements")
    public List<Map<String, Object>> announcements() {
        var all = announcementRepository.findAll();
        if (!all.isEmpty()) {
            List<Map<String, Object>> list = new ArrayList<>();
            for (var a : all) {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("id", a.getId());
                m.put("title", a.getTitle());
                m.put("date", a.getPublishDate() != null ? a.getPublishDate().toLocalDate().toString() : "");
                m.put("priority", a.getCategory());
                m.put("publisher", a.getPublisher());
                list.add(m);
            }
            return list;
        }
        List<Map<String, Object>> list = new ArrayList<>();
        list.add(Map.of("id", 1, "title", "关于2026年五一劳动节放假安排的通知", "date", "2026-04-28", "priority", "high", "publisher", "行政部"));
        list.add(Map.of("id", 2, "title", "2026年Q2绩效考核启动通知", "date", "2026-04-15", "priority", "normal", "publisher", "人力资源部"));
        list.add(Map.of("id", 3, "title", "全员年度体检安排（2026年5月）", "date", "2026-04-10", "priority", "normal", "publisher", "行政部"));
        list.add(Map.of("id", 4, "title", "新版考勤制度解读及培训通知", "date", "2026-03-28", "priority", "low", "publisher", "考勤管理部"));
        return list;
    }

    @GetMapping("/dept-distribution")
    public List<Map<String, Object>> deptDistribution() {
        var depts = departmentRepository.findAll();
        if (!depts.isEmpty() && depts.size() > 2) {
            List<Map<String, Object>> list = new ArrayList<>();
            String[] colors = {"#3370ff","#00b42a","#ff7d00","#722ed1","#f53f3f","#14c9c9","#f7ba1e","#e8663e","#9b30ff"};
            int ci = 0;
            for (var d : depts) {
                if (d.getParentId() == null) continue;
                long count = employeeRepository.countByDepartmentId(d.getId());
                if (count == 0) continue;
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("name", d.getName());
                m.put("value", count);
                m.put("color", colors[ci % colors.length]);
                list.add(m);
                ci++;
            }
            if (!list.isEmpty()) return list;
        }
        return List.of(
            Map.of("name", "技术部", "value", 68, "color", "#3370ff"),
            Map.of("name", "产品部", "value", 35, "color", "#00b42a"),
            Map.of("name", "市场部", "value", 28, "color", "#ff7d00"),
            Map.of("name", "销售部", "value", 42, "color", "#722ed1"),
            Map.of("name", "运营部", "value", 22, "color", "#f53f3f"),
            Map.of("name", "人事部", "value", 15, "color", "#14c9c9"),
            Map.of("name", "财务部", "value", 18, "color", "#f7ba1e"),
            Map.of("name", "行政部", "value", 12, "color", "#e8663e"),
            Map.of("name", "法务部", "value", 7, "color", "#9b30ff")
        );
    }

    @GetMapping("/module-stats")
    public Map<String, Object> moduleStats() {
        Map<String, Object> result = new LinkedHashMap<>();
        long totalEmployees = employeeRepository.count();
        long activeEmployees = employeeRepository.countByStatus("在职");
        long resigned = employeeRepository.countByStatus("离职");
        long thisMonthHires = employeeRepository.countByHireDateAfter(LocalDate.now().withDayOfMonth(1));
        long deptCount = departmentRepository.count();
        long positionCount = positionRepository.count();
        long contractTotal = contractRepository.count();
        long contractActive = contractRepository.countByStatus("active");
        long contractExpiring = contractRepository.countByStatus("expiring");
        long attendanceTotal = attendanceRepository.findByDate(LocalDate.now()).size();
        double attRate = 0;
        long allAtt = attendanceRepository.count();
        if (allAtt > 0) { long absent = attendanceRepository.countByStatus("旷工") + attendanceRepository.countByStatus("absent"); attRate = Math.round(((allAtt - absent) * 1000.0) / allAtt) / 10.0; }
        long subsetsCount = 8;
        long transferPending = leaveRepository.findByStatus("待审批").size();

        result.put("employee", Map.of("total", totalEmployees, "active", activeEmployees, "resigned", resigned, "newThisMonth", thisMonthHires));
        result.put("organization", Map.of("departments", deptCount, "positions", positionCount));
        result.put("contract", Map.of("total", contractTotal, "active", contractActive, "expiringSoon", contractExpiring));
        result.put("attendance", Map.of("today", attendanceTotal, "rate", attRate));
        result.put("subsets", Map.of("count", subsetsCount));
        result.put("transfer", Map.of("pending", transferPending));
        return result;
    }

    @GetMapping("/quick-actions")
    public List<Map<String, Object>> quickActions() {
        return List.of(
            Map.of("label", "请假申请", "path", "/attman/apply", "icon", "📝"),
            Map.of("label", "加班申请", "path", "/attman/apply?type=overtime", "icon", "⏰"),
            Map.of("label", "出差申请", "path", "/self-service?type=trip", "icon", "✈️"),
            Map.of("label", "补卡申请", "path", "/attman/apply?type=reissue", "icon", "🔄"),
            Map.of("label", "转交申请", "path", "/org/transfer", "icon", "📋"),
            Map.of("label", "合同签署", "path", "/profile?tab=contract", "icon", "✍️")
        );
    }
}
