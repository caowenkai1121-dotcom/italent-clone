package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.*;
import com.italent.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EmploymentService {
    private final EmployeeRepository employeeRepository;
    private final EmploymentRecordRepository recordRepository;
    private final TransferRecordRepository transferRepository;
    private final DepartmentRepository departmentRepository;

    public Map<String, Object> summary() {
        List<Employee> all = employeeRepository.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("total", all.size());
        result.put("probation", all.stream().filter(e -> "试用期".equals(e.getEmployeeStatus())).count());
        result.put("intern", all.stream().filter(e -> "实习".equals(e.getEmploymentType()) || "实习生".equals(e.getEmploymentType())).count());
        result.put("labor", all.stream().filter(e -> "劳务".equals(e.getEmploymentType()) || "劳务人员".equals(e.getEmploymentType())).count());
        result.put("partTime", all.stream().filter(e -> "兼职".equals(e.getEmploymentType())).count());
        result.put("resigned", all.stream().filter(e -> "离职".equals(e.getEmployeeStatus())).count());
        result.put("retired", all.stream().filter(e -> "退休".equals(e.getEmployeeStatus())).count());
        return result;
    }

    public Map<String, Object> listByFilter(String filter, int page, int size, String search) {
        List<Employee> all = employeeRepository.findAll();
        Map<Long, String> deptMap = departmentRepository.findAll().stream()
                .collect(Collectors.toMap(Department::getId, Department::getName));

        List<Employee> filtered = all.stream()
                .filter(e -> matchesFilter(e, filter))
                .filter(e -> search == null || search.isEmpty() ||
                        (e.getRealName() != null && e.getRealName().contains(search)) ||
                        (e.getNickname() != null && e.getNickname().contains(search)) ||
                        (e.getEmployeeNumber() != null && e.getEmployeeNumber().contains(search)))
                .collect(Collectors.toList());

        int total = filtered.size();
        int start = page * size;
        int end = Math.min(start + size, total);
        List<Employee> paged = start < total ? filtered.subList(start, end) : List.of();

        List<Map<String, Object>> data = paged.stream().map(e -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", e.getId());
            m.put("employeeNumber", e.getEmployeeNumber());
            m.put("realName", e.getRealName());
            m.put("nickname", e.getNickname());
            m.put("gender", e.getGender());
            m.put("email", e.getEmail());
            m.put("phone", e.getPhone());
            m.put("department", deptMap.getOrDefault(e.getDepartmentId(), ""));
            m.put("departmentId", e.getDepartmentId());
            m.put("position", e.getPosition());
            m.put("employmentType", e.getEmploymentType());
            m.put("employeeStatus", e.getEmployeeStatus());
            m.put("hireDate", e.getHireDate() != null ? e.getHireDate().toString() : null);
            m.put("birthday", e.getBirthday() != null ? e.getBirthday().toString() : null);
            return m;
        }).collect(Collectors.toList());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", data);
        result.put("total", total);
        result.put("page", page);
        result.put("size", size);
        return result;
    }

    private boolean matchesFilter(Employee e, String filter) {
        if (filter == null || filter.isEmpty() || "all".equals(filter)) return true;
        switch (filter) {
            case "probation": return "试用期".equals(e.getEmployeeStatus());
            case "intern": return "实习".equals(e.getEmploymentType()) || "实习生".equals(e.getEmploymentType());
            case "labor": return "劳务".equals(e.getEmploymentType()) || "劳务人员".equals(e.getEmploymentType());
            case "partTime": return "兼职".equals(e.getEmploymentType());
            case "resigned": return "离职".equals(e.getEmployeeStatus());
            case "retired": return "退休".equals(e.getEmployeeStatus());
            default: return true;
        }
    }

    public Map<String, Object> transferList(int page, int size, String type, String status) {
        List<TransferRecord> all = transferRepository.findAllByOrderByCreatedAtDesc();
        List<TransferRecord> filtered = all.stream()
                .filter(t -> type == null || type.isEmpty() || type.equals(t.getType()))
                .filter(t -> status == null || status.isEmpty() || status.equals(t.getStatus()))
                .collect(Collectors.toList());

        int total = filtered.size();
        int start = page * size;
        int end = Math.min(start + size, total);
        List<TransferRecord> paged = start < total ? filtered.subList(start, end) : List.of();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", paged);
        result.put("total", total);
        return result;
    }

    public TransferRecord createTransfer(TransferRecord record) {
        return transferRepository.save(record);
    }

    public TransferRecord updateTransferStatus(Long id, String status) {
        TransferRecord record = transferRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("调动记录不存在"));
        record.setStatus(status);
        return transferRepository.save(record);
    }

    public Map<String, Object> employmentRecords(Long employeeId) {
        List<EmploymentRecord> records;
        if (employeeId != null) {
            records = recordRepository.findByEmployeeIdOrderByEffectiveDateDesc(employeeId);
        } else {
            records = recordRepository.findAll();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", records);
        result.put("total", records.size());
        return result;
    }

    public EmploymentRecord addEmploymentRecord(EmploymentRecord record) {
        return recordRepository.save(record);
    }

    public Map<String, Object> reportingLines() {
        List<Employee> all = employeeRepository.findAll();
        Map<Long, String> deptMap = departmentRepository.findAll().stream()
                .collect(Collectors.toMap(Department::getId, Department::getName));

        List<Map<String, Object>> lines = all.stream()
                .filter(e -> e.getDepartmentId() != null)
                .map(e -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("employeeId", e.getId());
                    m.put("employeeName", e.getRealName());
                    m.put("nickname", e.getNickname());
                    m.put("department", deptMap.getOrDefault(e.getDepartmentId(), ""));
                    m.put("position", e.getPosition());
                    m.put("employmentType", e.getEmploymentType());
                    m.put("employeeStatus", e.getEmployeeStatus());
                    return m;
                }).collect(Collectors.toList());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", lines);
        result.put("total", lines.size());
        return result;
    }

    public Map<String, Object> updateEmployeeStatus(Long id, String status, String remark) {
        Employee emp = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("员工不存在"));
        String oldStatus = emp.getEmployeeStatus();
        emp.setEmployeeStatus(status);
        if ("离职".equals(status)) {
            emp.setLeaveDate(LocalDate.now());
        }
        employeeRepository.save(emp);

        EmploymentRecord record = EmploymentRecord.builder()
                .employeeId(id).employeeName(emp.getRealName()).nickname(emp.getNickname())
                .type(status).status("已完成")
                .effectiveDate(LocalDate.now()).remark(remark)
                .build();
        recordRepository.save(record);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("success", true);
        result.put("oldStatus", oldStatus);
        result.put("newStatus", status);
        return result;
    }
}
