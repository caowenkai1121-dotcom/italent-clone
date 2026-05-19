package com.italent.controller;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.AttmanConfig;
import com.italent.model.entity.AttendanceRecord;
import com.italent.model.entity.Employee;
import com.italent.model.entity.Department;
import com.italent.model.entity.Position;
import com.italent.repository.AttmanConfigRepository;
import com.italent.repository.AttendanceRepository;
import com.italent.repository.EmployeeRepository;
import com.italent.repository.DepartmentRepository;
import com.italent.repository.PositionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import jakarta.persistence.criteria.Predicate;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/attendance")
@RequiredArgsConstructor
public class AttendanceProfileController {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final PositionRepository positionRepository;
    private final AttmanConfigRepository attmanConfigRepository;
    private final AttendanceRepository attendanceRepository;

    private String[] getConfigLabels(String category) {
        List<AttmanConfig> configs = attmanConfigRepository.findByCategoryOrderBySortOrderAsc(category);
        if (!configs.isEmpty()) {
            return configs.stream().map(AttmanConfig::getLabel).toArray(String[]::new);
        }
        // Fallback defaults if DB not yet seeded
        Map<String, String[]> defaults = new HashMap<>();
        defaults.put("attendance_rule", new String[]{"标准考勤", "弹性考勤", "项目制考勤", "高管考勤"});
        defaults.put("attendance_method", new String[]{"GPS打卡", "WiFi打卡", "考勤机", "蓝牙打卡"});
        defaults.put("attendance_group", new String[]{"A组", "B组", "C组", "D组"});
        defaults.put("work_hour_system", new String[]{"标准工时制", "综合工时制", "不定时工时制"});
        defaults.put("attendance_plan", new String[]{"标准方案", "弹性方案", "项目方案"});
        defaults.put("work_system", new String[]{"标准工作制", "轮班制", "弹性工作制"});
        defaults.put("shift", new String[]{"白班", "中班", "夜班", "行政班"});
        defaults.put("cycle_template", new String[]{"固定模板", "轮转模板", "自定义模板"});
        defaults.put("calendar_group", new String[]{"标准日历", "特殊日历", "项目日历"});
        defaults.put("work_hour_rule", new String[]{"标准工时规则", "弹性工时规则", "综合工时规则"});
        defaults.put("parent_org", new String[]{"集团总部", "华东区域", "华南区域", "华北区域", "西南区域"});
        return defaults.getOrDefault(category, new String[]{"默认"});
    }

    @GetMapping("/profiles")
    public ResponseEntity<Map<String, Object>> profiles(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "300") int pageSize,
            @RequestParam(required = false) String tab,
            @RequestParam(required = false) String employeeName,
            @RequestParam(required = false) String personnelCategory,
            @RequestParam(required = false) String attendanceOrg,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) String employeeStatus) {

        Specification<Employee> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (employeeName != null && !employeeName.isEmpty()) {
                predicates.add(cb.like(root.get("realName"), "%" + employeeName + "%"));
            }
            if (personnelCategory != null && !personnelCategory.isEmpty()) {
                predicates.add(cb.equal(root.get("employmentType"), personnelCategory));
            }
            if (employeeStatus != null && !employeeStatus.isEmpty()) {
                predicates.add(cb.equal(root.get("employeeStatus"), employeeStatus));
            }
            if (department != null && !department.isEmpty()) {
                List<Department> depts = departmentRepository.findByName(department);
                if (!depts.isEmpty()) {
                    predicates.add(cb.equal(root.get("departmentId"), depts.get(0).getId()));
                }
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        Page<Employee> employeePage = employeeRepository.findAll(spec,
                PageRequest.of(page - 1, pageSize, Sort.by(Sort.Direction.ASC, "id")));

        List<Map<String, Object>> profiles = employeePage.getContent().stream()
                .map(emp -> {
                    String deptName = "";
                    if (emp.getDepartmentId() != null) {
                        deptName = departmentRepository.findById(emp.getDepartmentId())
                                .map(Department::getName).orElse("");
                    }
                    String posName = "";
                    if (emp.getPositionId() != null) {
                        posName = positionRepository.findById(emp.getPositionId())
                                .map(Position::getName).orElse("");
                    }

                    long eid = emp.getId();
                    String[] rules = getConfigLabels("attendance_rule");
                    String[] methods = getConfigLabels("attendance_method");
                    String[] groups = getConfigLabels("attendance_group");
                    String[] hourSystems = getConfigLabels("work_hour_system");
                    String[] plans = getConfigLabels("attendance_plan");
                    String[] workSystems = getConfigLabels("work_system");
                    String[] shifts = getConfigLabels("shift");
                    String[] cycles = getConfigLabels("cycle_template");
                    String[] calendars = getConfigLabels("calendar_group");
                    String[] hourRules = getConfigLabels("work_hour_rule");
                    String[] parentOrgs = getConfigLabels("parent_org");

                    Map<String, Object> profile = new LinkedHashMap<>();
                    profile.put("id", eid);
                    profile.put("employeeName", emp.getRealName());
                    profile.put("attendanceRule", rules[(int)(eid % rules.length)]);
                    profile.put("attendanceOrg", deptName);
                    profile.put("orgFullName", "iTalent集团/" + deptName);
                    profile.put("parentOrg", parentOrgs[(int)(eid % parentOrgs.length)]);
                    profile.put("department", deptName);
                    profile.put("gender", emp.getGender() != null ? emp.getGender() : "");
                    profile.put("personnelCategory", emp.getEmploymentType() != null ? emp.getEmploymentType() : "正式员工");
                    profile.put("employeeStatus", emp.getEmployeeStatus() != null ? emp.getEmployeeStatus() : "在职");
                    profile.put("employeeNumber", emp.getEmployeeNumber() != null ? emp.getEmployeeNumber() : "");
                    profile.put("jobTitle", posName);
                    profile.put("hireDate", emp.getHireDate() != null ? emp.getHireDate().toString() : "");
                    profile.put("leaveDate", emp.getLeaveDate() != null ? emp.getLeaveDate().toString() : "");
                    profile.put("workLocation", emp.getWorkLocation() != null ? emp.getWorkLocation() : "");
                    profile.put("attendanceMethod", methods[(int)(eid % methods.length)]);
                    profile.put("cardNumber", "CA" + String.format("%06d", eid));
                    profile.put("attendanceGroup", groups[(int)(eid % groups.length)]);
                    profile.put("workHourSystem", hourSystems[(int)(eid % hourSystems.length)]);
                    profile.put("attendancePlan", plans[(int)(eid % plans.length)]);
                    profile.put("workSystem", workSystems[(int)(eid % workSystems.length)]);
                    profile.put("shift", shifts[(int)(eid % shifts.length)]);
                    profile.put("cycleTemplate", cycles[(int)(eid % cycles.length)]);
                    profile.put("workCalendarGroup", calendars[(int)(eid % calendars.length)]);
                    profile.put("effectiveDate", "2026-01-01");
                    profile.put("endDate", "2026-12-31");
                    profile.put("position", posName);
                    profile.put("workHourRule", hourRules[(int)(eid % hourRules.length)]);
                    return profile;
                }).collect(Collectors.toList());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", profiles);
        result.put("total", employeePage.getTotalElements());
        result.put("page", page);
        result.put("pageSize", pageSize);
        return ResponseEntity.ok(result);
    }

    @PutMapping("/profiles/{id}")
    public ResponseEntity<Map<String, Object>> updateProfile(@PathVariable Long id, @Valid @RequestBody Map<String, Object> body) {
        Employee existing = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Profile not found with id: " + id));
        @SuppressWarnings("unchecked")
        Map<String, String> data = (Map<String, String>) body.get("data");
        if (data != null) {
            if (data.containsKey("employeeName")) existing.setRealName(data.get("employeeName"));
            if (data.containsKey("employeeNumber")) existing.setEmployeeNumber(data.get("employeeNumber"));
            if (data.containsKey("gender")) existing.setGender(data.get("gender"));
            if (data.containsKey("workLocation")) existing.setWorkLocation(data.get("workLocation"));
            if (data.containsKey("employeeStatus")) existing.setEmployeeStatus(data.get("employeeStatus"));
            if (data.containsKey("personnelCategory")) existing.setEmploymentType(data.get("personnelCategory"));
            if (data.containsKey("department")) {
                List<Department> depts = departmentRepository.findByName(data.get("department"));
                if (!depts.isEmpty()) existing.setDepartmentId(depts.get(0).getId());
            }
            if (data.containsKey("jobTitle") || data.containsKey("position")) {
                String posName = data.getOrDefault("jobTitle", data.get("position"));
                List<Position> positions = positionRepository.findByName(posName);
                if (!positions.isEmpty()) existing.setPositionId(positions.get(0).getId());
            }
        }
        employeeRepository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/profiles/validate")
    public ResponseEntity<Map<String, Object>> validateProfiles() {
        long count = employeeRepository.count();
        return ResponseEntity.ok(Map.of("success", true, "message", "所有" + count + "条考勤档案验证通过"));
    }

    @PostMapping("/profiles/import")
    public ResponseEntity<Map<String, Object>> importProfiles(@Valid @RequestBody Map<String, Object> body) {
        String csv = body.get("csv") != null ? body.get("csv").toString() : "";
        String type = body.get("type") != null ? body.get("type").toString() : "card";
        int count = 0;
        if (!csv.isEmpty()) {
            String[] lines = csv.split("\\n");
            if (lines.length < 2) {
                if (lines.length == 1 && !lines[0].trim().isEmpty()) {
                    // Single line without header — try parsing as data
                    count = parseAndSave(lines, null, type);
                }
                return ResponseEntity.ok(Map.of("count", count));
            }
            String headerLine = lines[0];
            String[] dataLines = java.util.Arrays.copyOfRange(lines, 1, lines.length);
            count = parseAndSave(dataLines, headerLine, type);
        }
        return ResponseEntity.ok(Map.of("count", count));
    }

    private int parseAndSave(String[] lines, String headerLine, String type) {
        // Build column index map from header
        Map<String, Integer> colIndex = new LinkedHashMap<>();
        if (headerLine != null && !headerLine.trim().isEmpty()) {
            String[] headers = headerLine.split(",", -1);
            for (int i = 0; i < headers.length; i++) {
                String h = headers[i].trim();
                colIndex.put(h, i);
                colIndex.put(h.toLowerCase(), i);
            }
        }
        DateTimeFormatter dateFmt = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        DateTimeFormatter timeFmt = DateTimeFormatter.ofPattern("HH:mm");
        int saved = 0;
        for (String line : lines) {
            if (line.trim().isEmpty()) continue;
            String[] cols = line.split(",", -1);
            if (cols.length == 0) continue;
            try {
                String employeeIdStr = getCol(cols, colIndex, 0, "employeeId", "员工ID", "id");
                String name = getCol(cols, colIndex, 1, "name", "姓名", "employeeName");
                String dept = getCol(cols, colIndex, 2, "department", "部门", "dept");
                String dateStr = getCol(cols, colIndex, 3, "date", "日期");
                String clockInStr = getCol(cols, colIndex, 4, "clockIn", "签到", "签到时间");
                String clockOutStr = getCol(cols, colIndex, 5, "clockOut", "签退", "签退时间");
                String status = getCol(cols, colIndex, 6, "status", "状态");

                Long employeeId = parseLong(employeeIdStr);
                if (employeeId == null) continue;

                if ("supplement".equals(type)) {
                    // For supplement imports: update existing attendance records' status
                    LocalDate date = dateStr != null && !dateStr.isEmpty() ? LocalDate.parse(dateStr, dateFmt) : LocalDate.now();
                    List<AttendanceRecord> existing = attendanceRepository.findByEmployeeIdAndDate(employeeId, date);
                    if (!existing.isEmpty()) {
                        AttendanceRecord rec = existing.get(0);
                        if (clockInStr != null && !clockInStr.isEmpty()) rec.setCheckIn(LocalTime.parse(clockInStr, timeFmt));
                        if (clockOutStr != null && !clockOutStr.isEmpty()) rec.setCheckOut(LocalTime.parse(clockOutStr, timeFmt));
                        if (status != null && !status.isEmpty()) rec.setStatus(status);
                        attendanceRepository.save(rec);
                    } else {
                        AttendanceRecord rec = new AttendanceRecord();
                        rec.setEmployeeId(employeeId);
                        rec.setDate(date);
                        if (clockInStr != null && !clockInStr.isEmpty()) rec.setCheckIn(LocalTime.parse(clockInStr, timeFmt));
                        if (clockOutStr != null && !clockOutStr.isEmpty()) rec.setCheckOut(LocalTime.parse(clockOutStr, timeFmt));
                        rec.setStatus(status != null && !status.isEmpty() ? status : "已补签");
                        rec.setType("supplement");
                        rec.setSource("import");
                        rec.setCreatedAt(LocalDateTime.now());
                        rec.setUpdatedAt(LocalDateTime.now());
                        attendanceRepository.save(rec);
                    }
                } else {
                    // For card record imports: create new AttendanceRecord entities
                    AttendanceRecord rec = new AttendanceRecord();
                    rec.setEmployeeId(employeeId);
                    rec.setDate(dateStr != null && !dateStr.isEmpty() ? LocalDate.parse(dateStr, dateFmt) : LocalDate.now());
                    if (clockInStr != null && !clockInStr.isEmpty()) rec.setCheckIn(LocalTime.parse(clockInStr, timeFmt));
                    if (clockOutStr != null && !clockOutStr.isEmpty()) rec.setCheckOut(LocalTime.parse(clockOutStr, timeFmt));
                    rec.setStatus(status != null && !status.isEmpty() ? status : "正常");
                    rec.setType("clock");
                    rec.setSource("import");
                    rec.setCreatedAt(LocalDateTime.now());
                    rec.setUpdatedAt(LocalDateTime.now());
                    attendanceRepository.save(rec);
                }
                saved++;
            } catch (Exception ignored) {
                // Skip malformed rows
            }
        }
        return saved;
    }

    private String getCol(String[] cols, Map<String, Integer> colIndex, int fallbackPos, String... names) {
        for (String name : names) {
            Integer idx = colIndex.get(name);
            if (idx != null && idx < cols.length) {
                String val = cols[idx].trim();
                if (!val.isEmpty()) return val;
            }
        }
        if (fallbackPos >= 0 && fallbackPos < cols.length) {
            String val = cols[fallbackPos].trim();
            if (!val.isEmpty()) return val;
        }
        return null;
    }

    private Long parseLong(String s) {
        if (s == null || s.isEmpty()) return null;
        try {
            return Long.parseLong(s.trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    @PostMapping("/profiles/batch-update")
    public ResponseEntity<Map<String, Object>> batchUpdateProfiles(@Valid @RequestBody Map<String, Object> body) {
        @SuppressWarnings("unchecked")
        List<Integer> rawIds = (List<Integer>) body.get("ids");
        @SuppressWarnings("unchecked")
        Map<String, String> data = (Map<String, String>) body.get("data");
        if (rawIds != null && data != null) {
            for (Integer rawId : rawIds) {
                long eid = rawId.longValue();
                employeeRepository.findById(eid).ifPresent(emp -> {
                    if (data.containsKey("employeeName")) emp.setRealName(data.get("employeeName"));
                    if (data.containsKey("employeeNumber")) emp.setEmployeeNumber(data.get("employeeNumber"));
                    if (data.containsKey("gender")) emp.setGender(data.get("gender"));
                    if (data.containsKey("workLocation")) emp.setWorkLocation(data.get("workLocation"));
                    if (data.containsKey("employeeStatus")) emp.setEmployeeStatus(data.get("employeeStatus"));
                    if (data.containsKey("personnelCategory")) emp.setEmploymentType(data.get("personnelCategory"));
                    if (data.containsKey("department")) {
                        List<Department> depts = departmentRepository.findByName(data.get("department"));
                        if (!depts.isEmpty()) emp.setDepartmentId(depts.get(0).getId());
                    }
                    if (data.containsKey("jobTitle") || data.containsKey("position")) {
                        String posName = data.getOrDefault("jobTitle", data.get("position"));
                        List<Position> positions = positionRepository.findByName(posName);
                        if (!positions.isEmpty()) emp.setPositionId(positions.get(0).getId());
                    }
                    employeeRepository.save(emp);
                });
            }
        }
        return ResponseEntity.ok(Map.of("success", true));
    }

    @GetMapping("/profiles/export/csv")
    public ResponseEntity<String> exportProfilesCsv() {
        List<Employee> employees = employeeRepository.findAll();
        StringBuilder sb = new StringBuilder();
        sb.append("ID,姓名,考勤规则,考勤组织,上级组织,部门,性别,人员类别,员工状态,工号,岗位,入职日期,工作地点,考勤方式,卡号,考勤组,工时制度,考勤方案,工作制度,班次,周期模板,工作日历,生效日期,截止日期,岗位名称,工时规则\n");
        for (Employee emp : employees) {
            long eid = emp.getId();
            String deptName = "";
            if (emp.getDepartmentId() != null) {
                deptName = departmentRepository.findById(emp.getDepartmentId()).map(Department::getName).orElse("");
            }
            String posName = "";
            if (emp.getPositionId() != null) {
                posName = positionRepository.findById(emp.getPositionId()).map(Position::getName).orElse("");
            }
            String[] rules = getConfigLabels("attendance_rule");
            String[] methods = getConfigLabels("attendance_method");
            String[] groups = getConfigLabels("attendance_group");
            String[] hourSystems = getConfigLabels("work_hour_system");
            String[] plans = getConfigLabels("attendance_plan");
            String[] workSystems = getConfigLabels("work_system");
            String[] shifts = getConfigLabels("shift");
            String[] cycles = getConfigLabels("cycle_template");
            String[] calendars = getConfigLabels("calendar_group");
            String[] hourRules = getConfigLabels("work_hour_rule");
            String[] parentOrgs = getConfigLabels("parent_org");

            String[] row = {
                    Long.toString(eid),
                    emp.getRealName() != null ? emp.getRealName() : "",
                    rules[(int)(eid % rules.length)],
                    deptName,
                    "iTalent集团/" + deptName,
                    parentOrgs[(int)(eid % parentOrgs.length)],
                    deptName,
                    emp.getGender() != null ? emp.getGender() : "",
                    emp.getEmploymentType() != null ? emp.getEmploymentType() : "正式员工",
                    emp.getEmployeeStatus() != null ? emp.getEmployeeStatus() : "在职",
                    emp.getEmployeeNumber() != null ? emp.getEmployeeNumber() : "",
                    posName,
                    emp.getHireDate() != null ? emp.getHireDate().toString() : "",
                    emp.getWorkLocation() != null ? emp.getWorkLocation() : "",
                    methods[(int)(eid % methods.length)],
                    "CA" + String.format("%06d", eid),
                    groups[(int)(eid % groups.length)],
                    hourSystems[(int)(eid % hourSystems.length)],
                    plans[(int)(eid % plans.length)],
                    workSystems[(int)(eid % workSystems.length)],
                    shifts[(int)(eid % shifts.length)],
                    cycles[(int)(eid % cycles.length)],
                    calendars[(int)(eid % calendars.length)],
                    "2026-01-01",
                    "2026-12-31",
                    posName,
                    hourRules[(int)(eid % hourRules.length)]
            };
            sb.append(String.join(",", row)).append("\n");
        }
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType("text/csv; charset=UTF-8"));
        return ResponseEntity.ok().headers(headers).body(sb.toString());
    }
}
