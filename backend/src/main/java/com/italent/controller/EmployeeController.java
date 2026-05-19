package com.italent.controller;

import com.italent.model.entity.*;
import com.italent.repository.EmployeeRepository;
import com.italent.repository.OperationLogRepository;
import com.italent.repository.UserNotificationRepository;
import com.italent.repository.UserRepository;
import com.italent.service.EmployeeService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/employees")
@RequiredArgsConstructor
public class EmployeeController {
    private final EmployeeService service;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final UserNotificationRepository userNotificationRepository;
    private final OperationLogRepository operationLogRepository;

    @GetMapping
    public ResponseEntity<Page<Employee>> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String employmentType,
            @RequestParam(required = false) String position,
            @RequestParam(required = false) String gender,
            @RequestParam(required = false) String personnelType,
            @RequestParam(required = false) String jobCategory,
            @RequestParam(required = false) String sort,
            @RequestParam(required = false) String hireDateStart,
            @RequestParam(required = false) String hireDateEnd,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(service.list(search, departmentId, status, employmentType,
                position, gender, personnelType, jobCategory, sort,
                hireDateStart, hireDateEnd, page, size));
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> summary() { return ResponseEntity.ok(service.summary()); }

    @GetMapping("/me")
    public ResponseEntity<Employee> me() {
        String username = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getName();
        com.italent.model.entity.User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new com.italent.exception.ResourceNotFoundException("User not found"));
        return ResponseEntity.ok(service.get(user.getEmployeeId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Employee> get(@PathVariable Long id) { return ResponseEntity.ok(service.get(id)); }

    @PostMapping
    public ResponseEntity<Employee> create(@Valid @RequestBody Employee e) { return ResponseEntity.ok(service.create(e)); }

    @PutMapping("/{id}")
    public ResponseEntity<Employee> update(@PathVariable Long id, @Valid @RequestBody Employee e) { return ResponseEntity.ok(service.update(id, e)); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) { service.delete(id); return ResponseEntity.ok(Map.of("success", true)); }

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

    @GetMapping("/export/csv")
    public ResponseEntity<String> exportCsv() { return ResponseEntity.ok(service.exportCsv()); }

    @SuppressWarnings("unchecked")
    @PostMapping("/import")
    public ResponseEntity<?> importCsv(@Valid @RequestBody Map<String, Object> body) {
        if (body.containsKey("records")) {
            List<Map<String, String>> records = (List<Map<String, String>>) body.get("records");
            int count = service.importFromRecords(records);
            return ResponseEntity.ok(Map.of("count", count));
        }
        if (body.containsKey("data")) {
            return ResponseEntity.ok(service.importFromCsv((String) body.get("data")));
        }
        return ResponseEntity.badRequest().body(Map.of("error", "Expected 'records' or 'data' field"));
    }

    @GetMapping("/{id}/contracts")
    public ResponseEntity<List<Contract>> getContracts(@PathVariable Long id) { return ResponseEntity.ok(service.getContracts(id)); }

    @PostMapping("/{id}/contracts")
    public ResponseEntity<Contract> addContract(@PathVariable Long id, @Valid @RequestBody Contract c) { return ResponseEntity.ok(service.addContract(id, c)); }

    @PutMapping("/{id}/contracts/{cid}")
    public ResponseEntity<Contract> updateContract(@PathVariable Long id, @PathVariable Long cid, @Valid @RequestBody Contract c) { return ResponseEntity.ok(service.updateContract(cid, c)); }

    @DeleteMapping("/{id}/contracts/{cid}")
    public ResponseEntity<Map<String, Object>> deleteContract(@PathVariable Long id, @PathVariable Long cid) { service.deleteContract(cid); return ResponseEntity.ok(Map.of("success", true)); }

    @GetMapping("/{id}/educations")
    public ResponseEntity<List<Education>> getEducations(@PathVariable Long id) { return ResponseEntity.ok(service.getEducations(id)); }

    @PostMapping("/{id}/educations")
    public ResponseEntity<Education> addEducation(@PathVariable Long id, @Valid @RequestBody Education e) { return ResponseEntity.ok(service.addEducation(id, e)); }

    @PutMapping("/{id}/educations/{eduId}")
    public ResponseEntity<Education> updateEducation(@PathVariable Long id, @PathVariable Long eduId, @Valid @RequestBody Education e) { return ResponseEntity.ok(service.updateEducation(eduId, e)); }

    @DeleteMapping("/{id}/educations/{eduId}")
    public ResponseEntity<Map<String, Object>> deleteEducation(@PathVariable Long id, @PathVariable Long eduId) { service.deleteEducation(eduId); return ResponseEntity.ok(Map.of("success", true)); }

    @GetMapping("/{id}/work-experiences")
    public ResponseEntity<List<WorkExperience>> getWorkExperiences(@PathVariable Long id) { return ResponseEntity.ok(service.getWorkExperiences(id)); }

    @PostMapping("/{id}/work-experiences")
    public ResponseEntity<WorkExperience> addWorkExperience(@PathVariable Long id, @Valid @RequestBody WorkExperience w) { return ResponseEntity.ok(service.addWorkExperience(id, w)); }

    @PutMapping("/{id}/work-experiences/{expId}")
    public ResponseEntity<WorkExperience> updateWorkExperience(@PathVariable Long id, @PathVariable Long expId, @Valid @RequestBody WorkExperience w) { return ResponseEntity.ok(service.updateWorkExperience(expId, w)); }

    @DeleteMapping("/{id}/work-experiences/{expId}")
    public ResponseEntity<Map<String, Object>> deleteWorkExperience(@PathVariable Long id, @PathVariable Long expId) { service.deleteWorkExperience(expId); return ResponseEntity.ok(Map.of("success", true)); }

    @GetMapping("/filter-options")
    public Map<String, Object> filterOptions() {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("employmentTypes", employeeRepository.findDistinctEmploymentTypes());
        result.put("employeeStatuses", employeeRepository.findDistinctEmployeeStatuses());
        result.put("workLocations", employeeRepository.findDistinctWorkLocations());
        return result;
    }

    @PostMapping("/batch-update")
    public ResponseEntity<Map<String, Object>> batchUpdate(@Valid @RequestBody Map<String, Object> body) {
        @SuppressWarnings("unchecked")
        List<Integer> rawIds = (List<Integer>) body.get("ids");
        List<Long> ids = rawIds.stream().map(Integer::longValue).toList();
        @SuppressWarnings("unchecked")
        Map<String, String> data = (Map<String, String>) body.get("data");
        int count = service.batchUpdate(ids, data);
        return ResponseEntity.ok(Map.of("success", true, "count", count));
    }

    @PostMapping("/send-notification")
    public ResponseEntity<Map<String, Object>> sendNotification(@Valid @RequestBody Map<String, Object> body) {
        @SuppressWarnings("unchecked")
        List<Integer> rawIds = (List<Integer>) body.get("ids");
        List<Long> ids = rawIds.stream().map(Integer::longValue).toList();
        String message = (String) body.get("message");
        String type = (String) body.get("type");
        for (Long id : ids) {
            UserNotification notification = UserNotification.builder()
                    .employeeId(id)
                    .title(type != null ? type : "通知")
                    .content(message)
                    .type(type)
                    .read(false)
                    .build();
            userNotificationRepository.save(notification);
        }
        return ResponseEntity.ok(Map.of("success", true, "message", "已发送 " + ids.size() + " 条通知"));
    }

    @PostMapping("/data-collection")
    public ResponseEntity<Map<String, Object>> dataCollection(@Valid @RequestBody Map<String, Object> body) {
        @SuppressWarnings("unchecked")
        List<Integer> rawIds = (List<Integer>) body.get("employeeIds");
        List<Long> ids = rawIds.stream().map(Integer::longValue).toList();
        for (Long id : ids) {
            OperationLog log = OperationLog.builder()
                    .employeeId(id)
                    .action("数据采集")
                    .targetType("员工")
                    .targetId(id)
                    .build();
            operationLogRepository.save(log);
        }
        return ResponseEntity.ok(Map.of("success", true, "message", "已发起 " + ids.size() + " 名员工的信息采集"));
    }

    @GetMapping("/attachments/download")
    public ResponseEntity<Map<String, Object>> downloadAttachments(@RequestParam String ids) {
        return ResponseEntity.ok(Map.of("data", List.of(), "message", "No attachments available"));
    }

    @PostMapping("/print-badge")
    public ResponseEntity<Map<String, Object>> printBadge(@RequestBody Map<String, Object> body) {
        @SuppressWarnings("unchecked")
        List<Integer> rawIds = (List<Integer>) body.get("ids");
        List<Long> ids = rawIds.stream().map(Integer::longValue).toList();
        List<Map<String, Object>> badges = ids.stream()
            .map(id -> employeeRepository.findById(id).orElse(null))
            .filter(emp -> emp != null)
            .map(emp -> {
                Map<String, Object> badge = new LinkedHashMap<>();
                badge.put("employeeId", emp.getId());
                badge.put("realName", emp.getRealName());
                badge.put("nickname", emp.getNickname());
                badge.put("employeeNumber", emp.getEmployeeNumber());
                badge.put("department", emp.getDepartment());
                badge.put("position", emp.getPosition());
                badge.put("email", emp.getEmail());
                badge.put("phone", emp.getPhone());
                badge.put("gender", emp.getGender());
                badge.put("employmentType", emp.getEmploymentType());
                badge.put("personnelType", emp.getPersonnelType());
                badge.put("employeeStatus", emp.getEmployeeStatus());
                badge.put("idType", emp.getIdType());
                badge.put("idNumber", emp.getIdNumber());
                badge.put("workLocation", emp.getWorkLocation());
                badge.put("hireDate", emp.getHireDate());
                return badge;
            })
            .toList();
        return ResponseEntity.ok(Map.of("data", badges, "count", badges.size()));
    }

    @GetMapping("/external")
    public ResponseEntity<Map<String, Object>> externalPersonnel(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search) {
        List<String> externalTypes = List.of("外部人员", "劳务人员");
        Page<Employee> result;
        if (search != null && !search.isEmpty()) {
            result = employeeRepository.findExternalBySearch(externalTypes, search, PageRequest.of(page, size));
        } else {
            result = employeeRepository.findByEmploymentTypeIn(externalTypes, PageRequest.of(page, size));
        }
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("data", result.getContent());
        response.put("total", result.getTotalElements());
        response.put("page", page);
        response.put("size", size);
        return ResponseEntity.ok(response);
    }
}
