package com.italent.controller;

import com.italent.model.entity.AttendanceRecord;
import com.italent.model.entity.Department;
import com.italent.model.entity.Employee;
import com.italent.model.entity.LeaveRecord;
import com.italent.model.entity.OvertimeRecord;
import com.italent.repository.AttendanceRepository;
import com.italent.repository.DepartmentRepository;
import com.italent.repository.EmployeeRepository;
import com.italent.repository.LeaveRepository;
import com.italent.repository.OvertimeRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/attman/stats")
@RequiredArgsConstructor
public class AttmanStatsController {

    private final AttendanceRepository attendanceRepository;
    private final LeaveRepository leaveRepository;
    private final EmployeeRepository employeeRepository;
    private final OvertimeRecordRepository overtimeRecordRepository;
    private final DepartmentRepository departmentRepository;

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> summary(@RequestParam(required = false) String month,
                                                        @RequestParam(required = false) String dept) {
        // Parse month
        int year = LocalDate.now().getYear();
        int mon = LocalDate.now().getMonthValue();
        if (month != null && month.contains("-")) {
            String[] parts = month.split("-");
            year = Integer.parseInt(parts[0]);
            mon = Integer.parseInt(parts[1]);
        }
        LocalDate start = LocalDate.of(year, mon, 1);
        LocalDate end = start.plusMonths(1).minusDays(1);

        List<AttendanceRecord> all = attendanceRepository.findAll().stream()
                .filter(r -> !r.getDate().isBefore(start) && !r.getDate().isAfter(end))
                .collect(Collectors.toList());

        long totalEmployees = employeeRepository.count();
        long shouldDays = totalEmployees * 22; // approximate working days per month
        long actualDays = all.stream()
                .filter(r -> "normal".equals(r.getStatus()) || "late".equals(r.getStatus()) || "early".equals(r.getStatus()))
                .count();
        long late = all.stream().filter(r -> "late".equals(r.getStatus())).count();
        long early = all.stream().filter(r -> "early".equals(r.getStatus())).count();
        long absent = all.stream().filter(r -> "absent".equals(r.getStatus())).count();
        long leaveDays = all.stream().filter(r -> "leave".equals(r.getStatus())).count();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("shouldDays", (int) shouldDays);
        result.put("actualDays", (int) actualDays);
        result.put("total", (int) totalEmployees);
        result.put("late", (int) late);
        result.put("early", (int) early);
        result.put("absent", (int) absent);
        result.put("leaveDays", (int) leaveDays);
        result.put("rate", shouldDays > 0 ? Math.round(actualDays * 100.0 / shouldDays) : 0);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/attendance")
    public ResponseEntity<Map<String, Object>> attendance(@RequestParam(required = false) String month,
                                                            @RequestParam(required = false) String dept) {
        int year = LocalDate.now().getYear();
        int mon = LocalDate.now().getMonthValue();
        if (month != null && month.contains("-")) {
            String[] parts = month.split("-");
            year = Integer.parseInt(parts[0]);
            mon = Integer.parseInt(parts[1]);
        }
        LocalDate start = LocalDate.of(year, mon, 1);
        LocalDate end = start.plusMonths(1).minusDays(1);

        List<AttendanceRecord> all = attendanceRepository.findAll().stream()
                .filter(r -> !r.getDate().isBefore(start) && !r.getDate().isAfter(end))
                .collect(Collectors.toList());

        // Build department name lookup
        Map<Long, String> deptIdToName = new HashMap<>();
        departmentRepository.findAll().forEach(d -> deptIdToName.put(d.getId(), d.getName()));

        // Group by employee
        Map<Long, List<AttendanceRecord>> byEmployee = all.stream()
                .collect(Collectors.groupingBy(AttendanceRecord::getEmployeeId));

        List<Map<String, Object>> rows = new ArrayList<>();
        for (Map.Entry<Long, List<AttendanceRecord>> entry : byEmployee.entrySet()) {
            Long empId = entry.getKey();
            List<AttendanceRecord> empRecords = entry.getValue();

            Employee emp = employeeRepository.findById(empId).orElse(null);
            String name = emp != null ? emp.getRealName() : "未知";
            String deptName = "未分配";
            if (emp != null && emp.getDepartmentId() != null) {
                deptName = deptIdToName.getOrDefault(emp.getDepartmentId(), "未分配");
            }

            long normal = empRecords.stream().filter(r -> "normal".equals(r.getStatus())).count();
            long lateCount = empRecords.stream().filter(r -> "late".equals(r.getStatus())).count();
            long earlyCount = empRecords.stream().filter(r -> "early".equals(r.getStatus())).count();
            long absentCount = empRecords.stream().filter(r -> "absent".equals(r.getStatus())).count();
            long leaveCount = empRecords.stream().filter(r -> "leave".equals(r.getStatus())).count();

            int shouldDays = 22;
            long actualDaysCount = normal + lateCount + earlyCount;
            double rate = shouldDays > 0 ? (double) actualDaysCount / shouldDays : 0;

            Map<String, Object> row = new LinkedHashMap<>();
            row.put("name", name);
            row.put("dept", deptName);
            row.put("shouldDays", shouldDays);
            row.put("actualDays", (int) actualDaysCount);
            row.put("late", (int) lateCount);
            row.put("early", (int) earlyCount);
            row.put("absent", (int) absentCount);
            row.put("leave", (int) leaveCount);
            row.put("rate", Math.min(1.0, rate));
            rows.add(row);
        }

        // Sort by rate descending
        rows.sort((a, b) -> Double.compare(
                ((Number) b.get("rate")).doubleValue(),
                ((Number) a.get("rate")).doubleValue()));

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", rows);
        result.put("total", rows.size());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/leave")
    public ResponseEntity<Map<String, Object>> leave(@RequestParam(required = false) String month) {
        int year = LocalDate.now().getYear();
        int mon = LocalDate.now().getMonthValue();
        if (month != null && month.contains("-")) {
            String[] parts = month.split("-");
            year = Integer.parseInt(parts[0]);
            mon = Integer.parseInt(parts[1]);
        }
        LocalDate start = LocalDate.of(year, mon, 1);
        LocalDate end = start.plusMonths(1).minusDays(1);

        List<LeaveRecord> all = leaveRepository.findAll().stream()
                .filter(l -> !l.getEndDate().isBefore(start) && !l.getStartDate().isAfter(end))
                .collect(Collectors.toList());

        List<Map<String, Object>> rows = new ArrayList<>();
        for (LeaveRecord l : all) {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("name", l.getRealName() != null ? l.getRealName() : "员工");
            row.put("dept", "部门");
            row.put("type", l.getLeaveType() != null ? l.getLeaveType() : "未知");
            row.put("days", l.getDays());
            row.put("status", l.getStatus() != null ? l.getStatus() : "未知");
            row.put("date", l.getStartDate() != null ? l.getStartDate().toString() : "");
            rows.add(row);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", rows);
        result.put("total", rows.size());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/leave-categories")
    public ResponseEntity<Map<String, Object>> leaveCategories(@RequestParam(required = false) String month) {
        int year = LocalDate.now().getYear();
        int mon = LocalDate.now().getMonthValue();
        if (month != null && month.contains("-")) {
            String[] parts = month.split("-");
            year = Integer.parseInt(parts[0]);
            mon = Integer.parseInt(parts[1]);
        }
        LocalDate start = LocalDate.of(year, mon, 1);
        LocalDate end = start.plusMonths(1).minusDays(1);

        List<LeaveRecord> all = leaveRepository.findAll().stream()
                .filter(l -> !l.getEndDate().isBefore(start) && !l.getStartDate().isAfter(end))
                .collect(Collectors.toList());

        Map<String, Long> categoryCounts = all.stream()
                .collect(Collectors.groupingBy(
                        l -> l.getLeaveType() != null ? l.getLeaveType() : "其他",
                        LinkedHashMap::new,
                        Collectors.counting()));

        Map<String, Object> result = new LinkedHashMap<>();
        categoryCounts.forEach((k, v) -> result.put(k, v.intValue()));
        if (result.isEmpty()) {
            // fallback
            result.put("年假", 0);
            result.put("事假", 0);
            result.put("病假", 0);
        }
        return ResponseEntity.ok(result);
    }

    @GetMapping("/overtime")
    public ResponseEntity<Map<String, Object>> overtime(@RequestParam(required = false) String month) {
        int year = LocalDate.now().getYear();
        int mon = LocalDate.now().getMonthValue();
        if (month != null && month.contains("-")) {
            String[] parts = month.split("-");
            year = Integer.parseInt(parts[0]);
            mon = Integer.parseInt(parts[1]);
        }
        LocalDate start = LocalDate.of(year, mon, 1);
        LocalDate end = start.plusMonths(1).minusDays(1);

        List<OvertimeRecord> all = overtimeRecordRepository.findAll().stream()
                .filter(o -> o.getOvertimeDate() != null
                        && !o.getOvertimeDate().isBefore(start)
                        && !o.getOvertimeDate().isAfter(end))
                .collect(Collectors.toList());

        double totalHours = all.stream().mapToDouble(o -> o.getHours() != null ? o.getHours() : 0).sum();
        long totalPeople = all.stream().map(OvertimeRecord::getApplicantName).distinct().count();
        long pending = all.stream().filter(o -> "待审批".equals(o.getStatus())).count();
        long approved = all.stream().filter(o -> "已通过".equals(o.getStatus())).count();

        // Department ranking
        Map<String, Double> deptHours = all.stream()
                .collect(Collectors.groupingBy(
                        o -> o.getDepartment() != null ? o.getDepartment() : "未知",
                        LinkedHashMap::new,
                        Collectors.summingDouble(o -> o.getHours() != null ? o.getHours() : 0)));

        List<Map<String, Object>> deptRanking = deptHours.entrySet().stream()
                .sorted(Map.Entry.<String, Double>comparingByValue().reversed())
                .limit(10)
                .map(e -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("dept", e.getKey());
                    m.put("hours", e.getValue());
                    return m;
                })
                .collect(Collectors.toList());

        // Type distribution
        Map<String, Long> typeDist = all.stream()
                .collect(Collectors.groupingBy(
                        o -> o.getOvertimeType() != null ? o.getOvertimeType() : "其他",
                        LinkedHashMap::new,
                        Collectors.counting()));

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalHours", totalHours);
        result.put("totalPeople", (int) totalPeople);
        result.put("pending", (int) pending);
        result.put("approved", (int) approved);
        result.put("total", all.size());
        result.put("deptRanking", deptRanking);
        result.put("typeDistribution", typeDist);
        result.put("data", all);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/monthly-detail")
    public ResponseEntity<Map<String, Object>> monthlyDetail(@RequestParam(required = false) String month,
                                                               @RequestParam(required = false) String dept) {
        int year = LocalDate.now().getYear();
        int mon = LocalDate.now().getMonthValue();
        if (month != null && month.contains("-")) {
            String[] parts = month.split("-");
            year = Integer.parseInt(parts[0]);
            mon = Integer.parseInt(parts[1]);
        }
        LocalDate start = LocalDate.of(year, mon, 1);
        LocalDate end = start.plusMonths(1).minusDays(1);

        // Build department name lookup
        Map<Long, String> deptLookup = new HashMap<>();
        departmentRepository.findAll().forEach(d -> deptLookup.put(d.getId(), d.getName()));

        List<AttendanceRecord> all = attendanceRepository.findAll().stream()
                .filter(r -> !r.getDate().isBefore(start) && !r.getDate().isAfter(end))
                .collect(Collectors.toList());

        Map<Long, List<AttendanceRecord>> byEmployee = all.stream()
                .collect(Collectors.groupingBy(AttendanceRecord::getEmployeeId));

        List<Map<String, Object>> rows = new ArrayList<>();
        for (Map.Entry<Long, List<AttendanceRecord>> entry : byEmployee.entrySet()) {
            Long empId = entry.getKey();
            List<AttendanceRecord> empRecords = entry.getValue();

            Employee emp = employeeRepository.findById(empId).orElse(null);
            String name = emp != null ? emp.getRealName() : "未知";
            String deptName = "未分配";
            if (emp != null && emp.getDepartmentId() != null) {
                deptName = deptLookup.getOrDefault(emp.getDepartmentId(), "未分配");
            }

            long normal = empRecords.stream().filter(r -> "normal".equals(r.getStatus())).count();
            long lateCount = empRecords.stream().filter(r -> "late".equals(r.getStatus())).count();
            long earlyCount = empRecords.stream().filter(r -> "early".equals(r.getStatus())).count();
            long leaveCount = empRecords.stream().filter(r -> "leave".equals(r.getStatus())).count();

            // Overtime hours for this employee
            List<OvertimeRecord> empOvertime = overtimeRecordRepository
                    .findByApplicantName(name);
            double overtimeHours = empOvertime.stream()
                    .filter(o -> o.getOvertimeDate() != null
                            && !o.getOvertimeDate().isBefore(start)
                            && !o.getOvertimeDate().isAfter(end))
                    .mapToDouble(o -> o.getHours() != null ? o.getHours() : 0)
                    .sum();

            Map<String, Object> row = new LinkedHashMap<>();
            row.put("name", name);
            row.put("dept", deptName);
            row.put("attendanceDays", (int) (normal + lateCount + earlyCount));
            row.put("leaveDays", (int) leaveCount);
            row.put("overtimeHours", overtimeHours);
            row.put("lateCount", (int) lateCount);
            row.put("earlyCount", (int) earlyCount);
            rows.add(row);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", rows);
        result.put("total", rows.size());
        return ResponseEntity.ok(result);
    }
}
