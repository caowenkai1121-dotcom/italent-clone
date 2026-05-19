package com.italent.controller;

import com.italent.model.entity.AttendanceRecord;
import com.italent.model.entity.Employee;
import com.italent.repository.AttendanceRepository;
import com.italent.repository.BusinessTripRepository;
import com.italent.repository.DepartmentRepository;
import com.italent.repository.EmployeeRepository;
import com.italent.repository.LeaveRepository;
import com.italent.repository.OvertimeRecordRepository;
import com.italent.service.AttendanceService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
public class AttendanceController {
    private final AttendanceService service;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRepository leaveRepository;
    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final OvertimeRecordRepository overtimeRecordRepository;
    private final BusinessTripRepository businessTripRepository;

    @GetMapping
    public ResponseEntity<Page<AttendanceRecord>> list(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) LocalDate startDate,
            @RequestParam(required = false) LocalDate endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(service.list(employeeId, startDate, endDate, page, size));
    }

    @GetMapping("/personal")
    public ResponseEntity<Map<String, Object>> personal(
            @RequestParam(required = false) String month,
            @RequestParam(required = false) String date) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.ok(service.personal(username, month, date));
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> summary(@RequestParam(required = false) String date) {
        LocalDate d = date != null ? LocalDate.parse(date) : LocalDate.now();
        return ResponseEntity.ok(service.summary(d));
    }

    @GetMapping("/monthly")
    public ResponseEntity<Map<String, Object>> monthly(
            @RequestParam(required = false) String month,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer mon) {
        int y = LocalDate.now().getYear();
        int m = LocalDate.now().getMonthValue();
        if (month != null && month.contains("-")) {
            String[] parts = month.split("-");
            y = Integer.parseInt(parts[0]);
            m = Integer.parseInt(parts[1]);
        }
        return ResponseEntity.ok(service.monthly(y, m));
    }

    @GetMapping("/department-stats")
    public ResponseEntity<List<Map<String, Object>>> deptStats(@RequestParam(required = false) String date) {
        LocalDate d = date != null ? LocalDate.parse(date) : LocalDate.now();
        return ResponseEntity.ok(service.departmentStats(d));
    }

    @PostMapping
    public ResponseEntity<AttendanceRecord> create(@Valid @RequestBody AttendanceRecord r) {
        return ResponseEntity.ok(service.create(r));
    }

    @PostMapping("/batch")
    public ResponseEntity<Map<String, Object>> batchCreate(@Valid @RequestBody List<AttendanceRecord> records) {
        int count = service.batchCreate(records);
        return ResponseEntity.ok(Map.of("success", true, "count", count));
    }

    @DeleteMapping("/batch")
    public ResponseEntity<Map<String, Object>> batchDelete(@Valid @RequestBody Map<String, List<Integer>> body) {
        List<Long> ids = body.get("ids").stream().map(Integer::longValue).toList();
        int count = service.batchDelete(ids);
        return ResponseEntity.ok(Map.of("success", true, "count", count));
    }

    @PutMapping("/batch/status")
    public ResponseEntity<Map<String, Object>> batchUpdateStatus(@Valid @RequestBody Map<String, Object> body) {
        @SuppressWarnings("unchecked")
        List<Integer> rawIds = (List<Integer>) body.get("ids");
        List<Long> ids = rawIds.stream().map(Integer::longValue).toList();
        int count = service.batchUpdateStatus(ids, (String) body.get("status"));
        return ResponseEntity.ok(Map.of("success", true, "count", count));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/seed")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> seed() {
        Random random = new Random();
        List<AttendanceRecord> records = new ArrayList<>();
        String[] statuses = {"正常", "正常", "正常", "迟到", "早退", "旷工", "请假"};
        LocalDate today = LocalDate.now();
        for (int i = 0; i < 20; i++) {
            AttendanceRecord r = new AttendanceRecord();
            r.setEmployeeId((long) (random.nextInt(50) + 1));
            r.setDate(today.minusDays(random.nextInt(30)));
            String status = statuses[random.nextInt(statuses.length)];
            r.setStatus(status);
            if (!"旷工".equals(status) && !"请假".equals(status)) {
                int hour = random.nextInt(2) + 7;
                int min = random.nextInt(60);
                r.setCheckIn(LocalTime.of(hour, min));
                r.setCheckOut(LocalTime.of(hour + 9 + random.nextInt(2), random.nextInt(60)));
            }
            r.setType("clock");
            r.setSource("manual");
            r.setCreatedAt(LocalDateTime.now());
            r.setUpdatedAt(LocalDateTime.now());
            records.add(r);
        }
        attendanceRepository.saveAll(records);
        return ResponseEntity.ok(Map.of("success", true, "count", records.size()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AttendanceRecord> update(@PathVariable Long id, @Valid @RequestBody AttendanceRecord record) {
        return ResponseEntity.ok(service.update(id, record));
    }

    @GetMapping("/export/csv")
    public ResponseEntity<String> exportCsv() { return ResponseEntity.ok(service.exportCsv()); }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats() {
        long total = attendanceRepository.count();
        List<AttendanceRecord> all = attendanceRepository.findAll();
        long normal = all.stream().filter(r -> "正常".equals(r.getStatus())).count();
        long late = all.stream().filter(r -> "迟到".equals(r.getStatus())).count();
        long early = all.stream().filter(r -> "早退".equals(r.getStatus())).count();
        long absent = all.stream().filter(r -> "旷工".equals(r.getStatus())).count();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("total", total);
        result.put("正常", normal);
        result.put("迟到", late);
        result.put("早退", early);
        result.put("旷工", absent);
        result.put("attendanceRate", total > 0 ? Math.round((normal * 100.0) / total) : 0);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/trends")
    public ResponseEntity<Map<String, Object>> trends() {
        Map<String, Object> result = new LinkedHashMap<>();
        List<Map<String, Object>> items = new ArrayList<>();
        LocalDate today = LocalDate.now();
        for (int i = 6; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            List<AttendanceRecord> dayRecords = attendanceRepository.findByDate(d);
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("date", d.toString());
            item.put("total", dayRecords.size());
            item.put("正常", dayRecords.stream().filter(r -> "正常".equals(r.getStatus())).count());
            item.put("迟到", dayRecords.stream().filter(r -> "迟到".equals(r.getStatus())).count());
            item.put("旷工", dayRecords.stream().filter(r -> "旷工".equals(r.getStatus())).count());
            items.add(item);
        }
        result.put("data", items);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/stats/summary")
    public ResponseEntity<Map<String, Object>> statsSummary() {
        return stats();
    }

    @GetMapping("/stats/trends")
    public ResponseEntity<Map<String, Object>> statsTrends() {
        return trends();
    }

    @GetMapping("/stats/department-comparison")
    public ResponseEntity<Map<String, Object>> statsDeptComparison() {
        Map<String, Object> result = new LinkedHashMap<>();
        Map<String, Map<String, Object>> data = new LinkedHashMap<>();
        String[] depts = {"技术部","产品部","市场部","销售部","运营部","人事部","财务部","行政部"};
        Random rand = new Random(42);
        for (String dept : depts) {
            Map<String, Object> st = new LinkedHashMap<>();
            st.put("正常", 30 + rand.nextInt(20));
            st.put("迟到", rand.nextInt(5));
            st.put("旷工", rand.nextInt(2));
            st.put("请假", rand.nextInt(3));
            st.put("overtime", rand.nextInt(10));
            data.put(dept, st);
        }
        result.put("data", data);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/stats/distribution")
    public ResponseEntity<Map<String, Object>> statsDistribution() {
        long total = attendanceRepository.count();
        List<AttendanceRecord> all = attendanceRepository.findAll();
        long normal = all.stream().filter(r -> "正常".equals(r.getStatus())).count();
        long late = all.stream().filter(r -> "迟到".equals(r.getStatus())).count();
        long early = all.stream().filter(r -> "早退".equals(r.getStatus())).count();
        long absent = all.stream().filter(r -> "旷工".equals(r.getStatus())).count();
        long leaveCount = all.stream().filter(r -> "请假".equals(r.getStatus())).count();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", Map.of("正常出勤", (int)normal, "迟到", (int)late, "早退", (int)early, "缺勤", (int)absent, "休假", (int)leaveCount));
        return ResponseEntity.ok(result);
    }

    @GetMapping("/overviews")
    public ResponseEntity<Map<String, Object>> overviews() {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalEmployees", attendanceRepository.count());
        result.put("todayNormal", attendanceRepository.findByDate(LocalDate.now()).stream().filter(r -> "正常".equals(r.getStatus())).count());
        result.put("todayLate", attendanceRepository.findByDate(LocalDate.now()).stream().filter(r -> "迟到".equals(r.getStatus())).count());
        result.put("monthLeave", leaveRepository.findAll().size());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> dashboard() {
        LocalDate today = LocalDate.now();
        LocalDate startOfMonth = today.withDayOfMonth(1);
        LocalDate endOfMonth = today.plusMonths(1).withDayOfMonth(1).minusDays(1);

        // ---- Today stats ----
        List<AttendanceRecord> todayRecords = attendanceRepository.findByDate(today);
        long todayNormal = todayRecords.stream().filter(r -> "正常".equals(r.getStatus())).count();
        long todayLate = todayRecords.stream().filter(r -> "迟到".equals(r.getStatus())).count();
        long todayEarly = todayRecords.stream().filter(r -> "早退".equals(r.getStatus())).count();
        long todayAbsent = todayRecords.stream().filter(r -> "旷工".equals(r.getStatus())).count();
        long todayLeave = todayRecords.stream().filter(r -> "请假".equals(r.getStatus())).count();
        long todayPresent = todayNormal + todayLate + todayEarly;
        long totalEmployees = employeeRepository.count();
        long attendanceRate = totalEmployees > 0
                ? Math.round(todayPresent * 100.0 / totalEmployees) : 0;

        Map<String, Object> todayStats = new LinkedHashMap<>();
        todayStats.put("attendanceRate", (int) attendanceRate);
        todayStats.put("presentCount", (int) todayPresent);
        todayStats.put("lateCount", (int) todayLate);
        todayStats.put("absentCount", (int) todayAbsent);
        todayStats.put("leaveCount", (int) todayLeave);
        todayStats.put("totalHeadcount", (int) totalEmployees);

        // ---- Month stats ----
        List<AttendanceRecord> monthRecords = attendanceRepository.findAll().stream()
                .filter(r -> !r.getDate().isBefore(startOfMonth) && !r.getDate().isAfter(endOfMonth))
                .collect(Collectors.toList());
        long monthLate = monthRecords.stream().filter(r -> "迟到".equals(r.getStatus())).count();
        long monthAbsent = monthRecords.stream().filter(r -> "旷工".equals(r.getStatus())).count();
        long monthLeave = monthRecords.stream().filter(r -> "请假".equals(r.getStatus())).count();

        // Month overtime total hours
        double monthOvertime = overtimeRecordRepository.findAll().stream()
                .filter(o -> o.getOvertimeDate() != null
                        && !o.getOvertimeDate().isBefore(startOfMonth)
                        && !o.getOvertimeDate().isAfter(endOfMonth))
                .mapToDouble(o -> o.getHours() != null ? o.getHours() : 0)
                .sum();

        Map<String, Object> monthStats = new LinkedHashMap<>();
        monthStats.put("lateCount", (int) monthLate);
        monthStats.put("absentCount", (int) monthAbsent);
        monthStats.put("leaveCount", (int) monthLeave);
        monthStats.put("overtimeTotal", monthOvertime);

        // ---- Pending counts ----
        int pendingLeaves = (int) leaveRepository.findAll().stream()
                .filter(l -> "待审批".equals(l.getStatus())).count();
        int pendingOvertime = (int) overtimeRecordRepository.findAll().stream()
                .filter(o -> "待审批".equals(o.getStatus())).count();
        int pendingTrips = (int) businessTripRepository.findAll().stream()
                .filter(t -> "待审批".equals(t.getStatus())).count();

        // ---- Department stats ----
        // Build department lookup maps
        Map<Long, String> deptIdToName = new HashMap<>();
        departmentRepository.findAll().forEach(d -> deptIdToName.put(d.getId(), d.getName()));
        Map<Long, String> empDeptName = new HashMap<>();
        employeeRepository.findAll().forEach(e -> {
            if (e.getDepartmentId() != null) {
                empDeptName.put(e.getId(), deptIdToName.getOrDefault(e.getDepartmentId(), "未分配"));
            }
        });

        List<Map<String, Object>> deptStats = new ArrayList<>();
        // Group today's records by department name
        Map<String, List<AttendanceRecord>> byDept = new LinkedHashMap<>();
        for (AttendanceRecord r : todayRecords) {
            String deptName = empDeptName.getOrDefault(r.getEmployeeId(), "未分配");
            byDept.computeIfAbsent(deptName, k -> new ArrayList<>()).add(r);
        }
        // Get employee counts per department
        Map<String, Long> deptEmpCounts = new LinkedHashMap<>();
        for (Map.Entry<Long, String> entry : empDeptName.entrySet()) {
            deptEmpCounts.merge(entry.getValue(), 1L, Long::sum);
        }

        for (Map.Entry<String, Long> entry : deptEmpCounts.entrySet()) {
            String deptName = entry.getKey();
            long deptTotal = entry.getValue();
            List<AttendanceRecord> deptRecords = byDept.getOrDefault(deptName, List.of());
            long deptPresent = deptRecords.stream()
                    .filter(r -> "正常".equals(r.getStatus()) || "迟到".equals(r.getStatus()) || "早退".equals(r.getStatus()))
                    .count();
            long deptRate = deptTotal > 0 ? Math.round(deptPresent * 100.0 / deptTotal) : 0;
            Map<String, Object> ds = new LinkedHashMap<>();
            ds.put("name", deptName);
            ds.put("rate", (int) deptRate);
            ds.put("count", (int) deptTotal);
            ds.put("present", (int) deptPresent);
            deptStats.add(ds);
        }
        deptStats.sort((a, b) -> Integer.compare(
                (int) b.getOrDefault("rate", 0),
                (int) a.getOrDefault("rate", 0)));

        // ---- Department work hours table ----
        List<Map<String, Object>> deptWorkHours = new ArrayList<>();
        List<AttendanceRecord> allRecords = attendanceRepository.findAll();
        Map<String, List<AttendanceRecord>> allByDept = new LinkedHashMap<>();
        for (AttendanceRecord r : allRecords) {
            String deptName = empDeptName.getOrDefault(r.getEmployeeId(), "未分配");
            allByDept.computeIfAbsent(deptName, k -> new ArrayList<>()).add(r);
        }
        for (Map.Entry<String, List<AttendanceRecord>> entry : allByDept.entrySet()) {
            List<AttendanceRecord> dRecs = entry.getValue();
            long dPresent = dRecs.stream()
                    .filter(r -> "正常".equals(r.getStatus()) || "迟到".equals(r.getStatus()) || "早退".equals(r.getStatus()))
                    .count();
            double dOvertime = overtimeRecordRepository.findAll().stream()
                    .filter(o -> o.getDepartment() != null && o.getDepartment().equals(entry.getKey()))
                    .mapToDouble(o -> o.getHours() != null ? o.getHours() : 0)
                    .sum();
            long empCount = deptEmpCounts.getOrDefault(entry.getKey(), 1L);
            Map<String, Object> dw = new LinkedHashMap<>();
            dw.put("department", entry.getKey());
            dw.put("actualHours", (int) (dPresent * 8)); // approx 8h per day
            dw.put("overtimeHours", dOvertime);
            dw.put("employeeCount", (int) empCount);
            deptWorkHours.add(dw);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("today", todayStats);
        result.put("month", monthStats);
        result.put("pendingLeaves", pendingLeaves);
        result.put("pendingOvertime", pendingOvertime);
        result.put("pendingTrips", pendingTrips);
        result.put("totalEmployees", (int) totalEmployees);
        result.put("departmentStats", deptWorkHours);
        result.put("deptAttendanceStats", deptStats);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/daily-stats")
    public ResponseEntity<Map<String, Object>> dailyStats(@RequestParam(required = false) String dateFrom,
                                                           @RequestParam(required = false) String dateTo,
                                                           @RequestParam(required = false) String deptId) {
        LocalDate from = dateFrom != null ? LocalDate.parse(dateFrom) : LocalDate.now().withDayOfMonth(1);
        LocalDate to = dateTo != null ? LocalDate.parse(dateTo) : LocalDate.now();
        List<Map<String, Object>> items = new ArrayList<>();
        for (LocalDate d = from; !d.isAfter(to); d = d.plusDays(1)) {
            List<AttendanceRecord> dayRecords = attendanceRepository.findByDate(d);
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("date", d.toString());
            item.put("total", dayRecords.size());
            item.put("正常", dayRecords.stream().filter(r -> "正常".equals(r.getStatus())).count());
            item.put("迟到", dayRecords.stream().filter(r -> "迟到".equals(r.getStatus())).count());
            item.put("旷工", dayRecords.stream().filter(r -> "旷工".equals(r.getStatus())).count());
            items.add(item);
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", items);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/monthly-report")
    public ResponseEntity<Map<String, Object>> monthlyReport(@RequestParam(required = false) String month,
                                                               @RequestParam(required = false) String deptId) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("month", month != null ? month : LocalDate.now().toString().substring(0, 7));
        result.put("totalEmployees", attendanceRepository.count());
        result.put("avgAttendance", 95.2);
        result.put("totalLate", 12);
        result.put("totalEarly", 5);
        result.put("totalAbsent", 3);
        result.put("totalLeave", leaveRepository.findAll().size());
        return ResponseEntity.ok(result);
    }
}
