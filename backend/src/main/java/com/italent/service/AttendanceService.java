package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.AttendanceRecord;
import com.italent.model.entity.Department;
import com.italent.model.entity.Employee;
import com.italent.model.entity.LeaveRecord;
import com.italent.model.entity.OvertimeRecord;
import com.italent.model.entity.User;
import com.italent.repository.AttendanceRepository;
import com.italent.repository.DepartmentRepository;
import com.italent.repository.EmployeeRepository;
import com.italent.repository.LeaveRepository;
import com.italent.repository.OvertimeRecordRepository;
import com.italent.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final LeaveRepository leaveRepository;
    private final OvertimeRecordRepository overtimeRecordRepository;

    // ==================== List with Filters & Pagination ====================

    public Page<AttendanceRecord> list(Long employeeId, LocalDate startDate, LocalDate endDate,
                                        int page, int size) {
        List<AttendanceRecord> all;
        if (employeeId != null && startDate != null && endDate != null) {
            all = attendanceRepository.findByEmployeeIdAndDateBetween(employeeId, startDate, endDate);
        } else if (employeeId != null) {
            all = attendanceRepository.findByEmployeeId(employeeId);
        } else if (startDate != null && endDate != null) {
            all = attendanceRepository.findAll().stream()
                    .filter(r -> !r.getDate().isBefore(startDate) && !r.getDate().isAfter(endDate))
                    .collect(Collectors.toList());
        } else {
            Page<AttendanceRecord> pageResult = attendanceRepository.findAll(PageRequest.of(page, size));
            enrichRecords(pageResult.getContent());
            return pageResult;
        }

        int start = Math.min(page * size, all.size());
        int end = Math.min(start + size, all.size());
        List<AttendanceRecord> pageContent = new ArrayList<>(all.subList(start, end));
        enrichRecords(pageContent);
        return new PageImpl<>(pageContent, PageRequest.of(page, size), all.size());
    }

    private static final Map<String, String> STATUS_CN = Map.of(
        "normal", "正常", "late", "迟到", "early", "早退", "absent", "缺勤", "leave", "请假"
    );

    private void enrichRecords(List<AttendanceRecord> records) {
        if (records.isEmpty()) return;
        Map<Long, String> empMap = new HashMap<>();
        Map<Long, Long> empDeptMap = new HashMap<>();
        Map<Long, String> empNumMap = new HashMap<>();
        Map<Long, String> deptMap = new HashMap<>();
        for (AttendanceRecord r : records) {
            if (r.getEmployeeId() != null && !empMap.containsKey(r.getEmployeeId())) {
                employeeRepository.findById(r.getEmployeeId()).ifPresent(e -> {
                    empMap.put(e.getId(), e.getRealName());
                    empDeptMap.put(e.getId(), e.getDepartmentId());
                    empNumMap.put(e.getId(), e.getEmployeeNumber());
                });
            }
        }
        for (Long deptId : empDeptMap.values()) {
            if (deptId != null && !deptMap.containsKey(deptId)) {
                departmentRepository.findById(deptId).ifPresent(d -> deptMap.put(deptId, d.getName()));
            }
        }
        for (AttendanceRecord r : records) {
            r.setRealName(empMap.getOrDefault(r.getEmployeeId(), "-"));
            r.setNickname("-");
            Long deptId = empDeptMap.get(r.getEmployeeId());
            r.setDepartment(deptMap.getOrDefault(deptId, "-"));
            r.setEmployeeNumber(empNumMap.getOrDefault(r.getEmployeeId(), "-"));
            // missedPunches: count null checkIn/checkOut
            int missed = 0;
            if (r.getCheckIn() == null) missed++;
            if (r.getCheckOut() == null) missed++;
            r.setMissedPunches(missed);
            // workHours: duration between checkIn and checkOut in hours
            if (r.getCheckIn() != null && r.getCheckOut() != null) {
                long minutes = Duration.between(r.getCheckIn(), r.getCheckOut()).toMinutes();
                r.setWorkHours(String.format("%.1f", minutes / 60.0));
            } else {
                r.setWorkHours("-");
            }
            // absenceHours: full day absent = 8.0h
            if ("absent".equals(r.getStatus())) {
                r.setAbsenceHours("8.0");
            } else {
                r.setAbsenceHours("-");
            }
            // supplementStatus: if any punch missing and not on leave, needs makeup
            if (r.getCheckIn() == null || r.getCheckOut() == null) {
                r.setSupplementStatus("leave".equals(r.getStatus()) ? "无需补签" : "待补签");
            } else {
                r.setSupplementStatus("无需补签");
            }
            r.setStatus(STATUS_CN.getOrDefault(r.getStatus(), r.getStatus()));
        }
    }

    // ==================== CRUD ====================

    @Transactional
    public AttendanceRecord create(AttendanceRecord record) {
        record.setId(null);
        record.setCreatedAt(LocalDateTime.now());
        record.setUpdatedAt(LocalDateTime.now());
        return attendanceRepository.save(record);
    }

    @Transactional
    public AttendanceRecord update(Long id, AttendanceRecord updated) {
        AttendanceRecord existing = attendanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Attendance record not found with id: " + id));
        if (updated.getEmployeeId() != null) existing.setEmployeeId(updated.getEmployeeId());
        if (updated.getDate() != null) existing.setDate(updated.getDate());
        if (updated.getCheckIn() != null) existing.setCheckIn(updated.getCheckIn());
        if (updated.getCheckOut() != null) existing.setCheckOut(updated.getCheckOut());
        if (updated.getStatus() != null) existing.setStatus(updated.getStatus());
        if (updated.getType() != null) existing.setType(updated.getType());
        if (updated.getSource() != null) existing.setSource(updated.getSource());
        existing.setUpdatedAt(LocalDateTime.now());
        return attendanceRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        if (!attendanceRepository.existsById(id)) {
            throw new ResourceNotFoundException("Attendance record not found with id: " + id);
        }
        attendanceRepository.deleteById(id);
    }

    // ==================== Summary & Stats ====================

    public Map<String, Object> summary(LocalDate date) {
        LocalDate targetDate = date != null ? date : LocalDate.now();
        List<AttendanceRecord> todayRecords = attendanceRepository.findByDate(targetDate);
        long normal = todayRecords.stream().filter(r -> "normal".equals(r.getStatus())).count();
        long late = todayRecords.stream().filter(r -> "late".equals(r.getStatus())).count();
        long early = todayRecords.stream().filter(r -> "early".equals(r.getStatus())).count();
        long absent = todayRecords.stream().filter(r -> "absent".equals(r.getStatus())).count();
        long leaveCount = todayRecords.stream().filter(r -> "leave".equals(r.getStatus())).count();
        long totalEmployees = employeeRepository.count();
        long presentCount = normal + late + early;
        long absentCount = Math.max(0, totalEmployees - presentCount - leaveCount);
        long attendanceRate = totalEmployees > 0 ? Math.round(presentCount * 100.0 / totalEmployees) : 0;

        return Map.of(
                "date", targetDate.toString(),
                "totalEmployees", totalEmployees,
                "presentCount", presentCount,
                "absentCount", absentCount,
                "normal", normal,
                "late", late,
                "early", early,
                "absent", absent,
                "leaveCount", leaveCount,
                "attendanceRate", attendanceRate
        );
    }

    public Map<String, Object> monthly(int year, int month) {
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.plusMonths(1).minusDays(1);
        LocalDate today = LocalDate.now();

        List<AttendanceRecord> all = attendanceRepository.findAll();
        List<AttendanceRecord> records = all.stream()
                .filter(r -> !r.getDate().isBefore(start) && !r.getDate().isAfter(end))
                .collect(Collectors.toList());

        Map<LocalDate, List<AttendanceRecord>> grouped = records.stream()
                .collect(Collectors.groupingBy(AttendanceRecord::getDate));

        List<Map<String, Object>> dailyStats = new ArrayList<>();
        for (LocalDate d = start; !d.isAfter(end) && !d.isAfter(today); d = d.plusDays(1)) {
            List<AttendanceRecord> dayRecords = grouped.getOrDefault(d, List.of());
            dailyStats.add(Map.of(
                    "date", d.toString(),
                    "total", dayRecords.size(),
                    "normal", dayRecords.stream().filter(r -> "normal".equals(r.getStatus())).count(),
                    "late", dayRecords.stream().filter(r -> "late".equals(r.getStatus())).count(),
                    "absent", dayRecords.stream().filter(r -> "absent".equals(r.getStatus())).count()
            ));
        }

        return Map.of("month", year + "-" + String.format("%02d", month), "dailyStats", dailyStats);
    }

    public List<Map<String, Object>> departmentStats(LocalDate date) {
        LocalDate targetDate = date != null ? date : LocalDate.now();
        List<Object[]> stats = attendanceRepository.getDepartmentDailyStats(targetDate);
        // Build department name lookup
        Map<Long, String> deptIdToName = new HashMap<>();
        departmentRepository.findAll().forEach(d -> deptIdToName.put(d.getId(), d.getName()));
        // Build department employee counts
        Map<Long, Long> deptEmpCounts = employeeRepository.findAll().stream()
                .filter(e -> e.getDepartmentId() != null)
                .collect(Collectors.groupingBy(
                        com.italent.model.entity.Employee::getDepartmentId,
                        Collectors.counting()));

        return stats.stream()
                .map(r -> {
                    Long deptId = r[0] != null ? ((Number) r[0]).longValue() : 0L;
                    long total = r[1] != null ? ((Number) r[1]).longValue() : 0;
                    long normal = r[2] != null ? ((Number) r[2]).longValue() : 0;
                    long absent = r[3] != null ? ((Number) r[3]).longValue() : 0;
                    long present = total - absent;
                    long empCount = deptEmpCounts.getOrDefault(deptId, 0L);
                    long rate = empCount > 0 ? Math.round(present * 100.0 / empCount) : 0;
                    String deptName = deptIdToName.getOrDefault(deptId, "未知部门");

                    Map<String, Object> result = new LinkedHashMap<>();
                    result.put("id", deptId);
                    result.put("name", deptName);
                    result.put("totalEmployees", (int) empCount);
                    result.put("presentCount", (int) present);
                    result.put("normal", (int) normal);
                    result.put("late", 0);
                    result.put("early", 0);
                    result.put("rate", (int) rate);
                    return result;
                })
                .collect(Collectors.toList());
    }

    public List<Map<String, Object>> getMonthlyStats(LocalDate start, LocalDate end) {
        List<Object[]> rows = attendanceRepository.getMonthlyStats(start, end);
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : rows) {
            Map<String, Object> stat = new HashMap<>();
            stat.put("employeeId", row[0]);
            stat.put("total", row[1]);
            stat.put("normal", row[2]);
            stat.put("late", row[3]);
            stat.put("absent", row[4]);
            result.add(stat);
        }
        return result;
    }

    // ==================== Batch Operations ====================

    @Transactional
    public int batchCreate(List<AttendanceRecord> records) {
        List<AttendanceRecord> toSave = records.stream().peek(r -> {
            r.setId(null);
            r.setCreatedAt(LocalDateTime.now());
            r.setUpdatedAt(LocalDateTime.now());
        }).collect(Collectors.toList());
        attendanceRepository.saveAll(toSave);
        return toSave.size();
    }

    @Transactional
    public int batchDelete(List<Long> ids) {
        List<AttendanceRecord> records = attendanceRepository.findAllById(ids);
        attendanceRepository.deleteAll(records);
        return records.size();
    }

    @Transactional
    public int batchUpdateStatus(List<Long> ids, String status) {
        int count = 0;
        for (Long id : ids) {
            AttendanceRecord r = attendanceRepository.findById(id).orElse(null);
            if (r != null) {
                r.setStatus(status);
                r.setUpdatedAt(LocalDateTime.now());
                attendanceRepository.save(r);
                count++;
            }
        }
        return count;
    }

    // ==================== Personal Attendance ====================

    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");

    public Map<String, Object> personal(String username, String monthStr, String dateStr) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        Employee employee = employeeRepository.findById(user.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found for user: " + username));

        String departmentName = departmentRepository.findById(employee.getDepartmentId())
                .map(Department::getName)
                .orElse("-");

        int year, month;
        if (monthStr != null && monthStr.contains("-")) {
            String[] parts = monthStr.split("-");
            year = Integer.parseInt(parts[0]);
            month = Integer.parseInt(parts[1]);
        } else {
            LocalDate now = LocalDate.now();
            year = now.getYear();
            month = now.getMonthValue();
        }

        LocalDate startOfMonth = LocalDate.of(year, month, 1);
        LocalDate endOfMonth = startOfMonth.plusMonths(1).minusDays(1);

        List<AttendanceRecord> records = attendanceRepository.findByEmployeeIdAndDateBetween(
                employee.getId(), startOfMonth, endOfMonth);
        Map<LocalDate, AttendanceRecord> recordMap = records.stream()
                .collect(Collectors.toMap(AttendanceRecord::getDate, r -> r, (a, b) -> a));

        List<LeaveRecord> allLeaves = leaveRepository.findByEmployeeId(employee.getId());
        List<LeaveRecord> monthLeaves = allLeaves.stream()
                .filter(l -> !l.getEndDate().isBefore(startOfMonth) && !l.getStartDate().isAfter(endOfMonth))
                .collect(Collectors.toList());

        List<Map<String, Object>> calendar = new ArrayList<>();
        for (LocalDate d = startOfMonth; !d.isAfter(endOfMonth); d = d.plusDays(1)) {
            AttendanceRecord record = recordMap.get(d);
            Map<String, Object> dayEntry = new HashMap<>();
            dayEntry.put("date", d.toString());
            dayEntry.put("dayOfWeek", d.getDayOfWeek().getValue());

            if (record != null) {
                dayEntry.put("status", record.getStatus());
                dayEntry.put("clockIn", record.getCheckIn() != null ? record.getCheckIn().format(TIME_FMT) : null);
                dayEntry.put("clockOut", record.getCheckOut() != null ? record.getCheckOut().format(TIME_FMT) : null);
            } else {
                int dow = d.getDayOfWeek().getValue();
                dayEntry.put("status", dow >= 6 ? "rest" : "");
                dayEntry.put("clockIn", null);
                dayEntry.put("clockOut", null);
            }

            calendar.add(dayEntry);
        }

        LocalDate targetDate;
        if (dateStr != null && !dateStr.isEmpty()) {
            targetDate = LocalDate.parse(dateStr);
        } else {
            targetDate = LocalDate.now();
        }

        AttendanceRecord dayRecord = recordMap.get(targetDate);
        Map<String, Object> dailyStats = new HashMap<>();
        dailyStats.put("shouldClock", "09:00");
        dailyStats.put("clockRange", "09:00-18:00");

        if (dayRecord != null) {
            dailyStats.put("actualClockIn", dayRecord.getCheckIn() != null ? dayRecord.getCheckIn().format(TIME_FMT) : null);
            dailyStats.put("actualClockOut", dayRecord.getCheckOut() != null ? dayRecord.getCheckOut().format(TIME_FMT) : null);
            dailyStats.put("absent", "absent".equals(dayRecord.getStatus()));
        } else {
            dailyStats.put("actualClockIn", null);
            dailyStats.put("actualClockOut", null);
            dailyStats.put("absent", false);
        }

        long documentCount = monthLeaves.stream()
                .filter(l -> !targetDate.isBefore(l.getStartDate()) && !targetDate.isAfter(l.getEndDate()))
                .count();
        dailyStats.put("documents", (int) documentCount);

        // ---- overtime records for this employee ----
        List<Map<String, Object>> overtimeList = new ArrayList<>();
        List<OvertimeRecord> overtimeRecords = overtimeRecordRepository
                .findByApplicantName(employee.getRealName());
        for (OvertimeRecord o : overtimeRecords) {
            if (o.getOvertimeDate() != null
                    && !o.getOvertimeDate().isBefore(startOfMonth)
                    && !o.getOvertimeDate().isAfter(endOfMonth)) {
                Map<String, Object> ot = new LinkedHashMap<>();
                ot.put("id", o.getId());
                ot.put("date", o.getOvertimeDate().toString());
                ot.put("startDate", o.getOvertimeDate().toString());
                ot.put("leaveType", o.getOvertimeType());
                ot.put("days", o.getHours());
                ot.put("hours", o.getHours());
                ot.put("reason", o.getReason());
                ot.put("status", o.getStatus());
                overtimeList.add(ot);
            }
        }

        // ---- mismatched schedule documents ----
        List<Map<String, Object>> mismatchList = new ArrayList<>();
        // Detect: leave applications where the employee has attendance on the same day
        for (LeaveRecord lv : monthLeaves) {
            LocalDate cursor = lv.getStartDate();
            while (!cursor.isAfter(lv.getEndDate())) {
                if (!cursor.isBefore(startOfMonth) && !cursor.isAfter(endOfMonth)) {
                    if (recordMap.containsKey(cursor)
                            && !"leave".equals(recordMap.get(cursor).getStatus())) {
                        Map<String, Object> mm = new LinkedHashMap<>();
                        mm.put("date", cursor.toString());
                        mm.put("type", "假期冲突");
                        mm.put("description", lv.getLeaveType() + "申请期间存在打卡记录，单据与班次不匹配");
                        mismatchList.add(mm);
                    }
                }
                cursor = cursor.plusDays(1);
            }
        }
        // Detect: attendance with late/early status as potential mismatches
        for (AttendanceRecord ar : records) {
            if ("late".equals(ar.getStatus())) {
                Map<String, Object> mm = new LinkedHashMap<>();
                mm.put("date", ar.getDate().toString());
                mm.put("type", "迟到异常");
                mm.put("description", "签到时间晚于班次规定时间，可能与班次不匹配");
                mismatchList.add(mm);
            } else if ("early".equals(ar.getStatus())) {
                Map<String, Object> mm = new LinkedHashMap<>();
                mm.put("date", ar.getDate().toString());
                mm.put("type", "早退异常");
                mm.put("description", "签退时间早于班次规定时间，可能与班次不匹配");
                mismatchList.add(mm);
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("employeeName", employee.getRealName());
        result.put("departmentName", departmentName);
        result.put("employeeNumber", employee.getEmployeeNumber());
        result.put("month", year + "-" + String.format("%02d", month));
        result.put("calendar", calendar);
        result.put("dailyStats", dailyStats);
        result.put("mismatchedSchedules", mismatchList);
        result.put("overtimeRecords", overtimeList);

        return result;
    }

    // ==================== Export ====================

    public String exportCsv() {
        List<AttendanceRecord> all = attendanceRepository.findAll();
        StringBuilder sb = new StringBuilder("ID,员工ID,日期,上班时间,下班时间,状态\n");
        for (AttendanceRecord r : all) {
            sb.append(String.join(",",
                    r.getId().toString(),
                    r.getEmployeeId().toString(),
                    r.getDate().toString(),
                    r.getCheckIn() != null ? r.getCheckIn().toString() : "",
                    r.getCheckOut() != null ? r.getCheckOut().toString() : "",
                    r.getStatus() != null ? r.getStatus() : ""
            )).append("\n");
        }
        return sb.toString();
    }
}
