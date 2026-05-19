package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.Employee;
import com.italent.model.entity.EmployeeInfoChange;
import com.italent.repository.EmployeeInfoChangeRepository;
import com.italent.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ApprovalService {
    private final EmployeeInfoChangeRepository changeRepository;
    private final EmployeeRepository employeeRepository;

    public Map<String, Object> list(int page, int size, String status, Long employeeId) {
        List<EmployeeInfoChange> all;
        if (status != null && !status.isEmpty()) {
            all = changeRepository.findByStatusOrderByCreatedAtDesc(status);
        } else if (employeeId != null) {
            all = changeRepository.findByEmployeeIdOrderByCreatedAtDesc(employeeId);
        } else {
            all = changeRepository.findByOrderByCreatedAtDesc();
        }

        List<Map<String, Object>> enriched = all.stream()
            .map(this::enrich)
            .collect(Collectors.toList());

        int start = page * size;
        int end = Math.min(start + size, enriched.size());
        List<Map<String, Object>> paged = start < enriched.size() ? enriched.subList(start, end) : List.of();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", paged);
        result.put("total", enriched.size());
        result.put("page", page);
        result.put("size", size);
        return result;
    }

    public EmployeeInfoChange submit(Map<String, Object> body) {
        Long employeeId = Long.valueOf(body.get("employeeId").toString());
        Employee emp = employeeRepository.findById(employeeId).orElse(null);

        EmployeeInfoChange change = EmployeeInfoChange.builder()
            .employeeId(employeeId)
            .employeeName(emp != null ? emp.getRealName() : body.getOrDefault("employeeName", "").toString())
            .fieldName(body.getOrDefault("fieldName", "").toString())
            .fieldLabel(body.getOrDefault("fieldLabel", body.getOrDefault("fieldName", "").toString()).toString())
            .oldValue(body.getOrDefault("oldValue", "").toString())
            .newValue(body.getOrDefault("newValue", "").toString())
            .status("待审批")
            .applicantId(body.containsKey("applicantId") ? Long.valueOf(body.get("applicantId").toString()) : null)
            .applicantName(body.getOrDefault("applicantName", "").toString())
            .build();

        return changeRepository.save(change);
    }

    public Map<String, Object> approve(Long id, Map<String, Object> body) {
        EmployeeInfoChange change = changeRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("审批记录不存在"));

        change.setStatus("已通过");
        change.setApproverName(body.getOrDefault("approverName", "").toString());
        if (body.containsKey("approverId")) {
            change.setApproverId(Long.valueOf(body.get("approverId").toString()));
        }
        if (body.containsKey("remark")) {
            change.setRemark(body.get("remark").toString());
        }

        Employee emp = employeeRepository.findById(change.getEmployeeId()).orElse(null);
        if (emp != null && change.getFieldName() != null) {
            applyFieldChange(emp, change.getFieldName(), change.getNewValue());
            employeeRepository.save(emp);
        }

        changeRepository.save(change);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("message", "已审批通过");
        result.put("status", change.getStatus());
        return result;
    }

    public Map<String, Object> reject(Long id, Map<String, Object> body) {
        EmployeeInfoChange change = changeRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("审批记录不存在"));

        change.setStatus("已拒绝");
        change.setApproverName(body.getOrDefault("approverName", "").toString());
        if (body.containsKey("approverId")) {
            change.setApproverId(Long.valueOf(body.get("approverId").toString()));
        }
        if (body.containsKey("remark")) {
            change.setRemark(body.get("remark").toString());
        }
        changeRepository.save(change);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("message", "已拒绝");
        result.put("status", change.getStatus());
        return result;
    }

    public Map<String, Object> stats() {
        List<EmployeeInfoChange> all = changeRepository.findAll();
        long pending = all.stream().filter(c -> "待审批".equals(c.getStatus())).count();
        long approved = all.stream().filter(c -> "已通过".equals(c.getStatus())).count();
        long rejected = all.stream().filter(c -> "已拒绝".equals(c.getStatus())).count();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("total", all.size());
        result.put("pending", pending);
        result.put("approved", approved);
        result.put("rejected", rejected);
        return result;
    }

    public Map<String, Object> batchApprove(List<Long> ids, Map<String, Object> body) {
        int count = 0;
        for (Long id : ids) {
            try {
                approve(id, body);
                count++;
            } catch (ResourceNotFoundException ignored) {
            }
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("success", true);
        result.put("count", count);
        result.put("message", "已批量审批通过 " + count + " 条记录");
        return result;
    }

    public Map<String, Object> batchReject(List<Long> ids, Map<String, Object> body) {
        int count = 0;
        for (Long id : ids) {
            try {
                reject(id, body);
                count++;
            } catch (ResourceNotFoundException ignored) {
            }
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("success", true);
        result.put("count", count);
        result.put("message", "已批量拒绝 " + count + " 条记录");
        return result;
    }

    private void applyFieldChange(Employee emp, String fieldName, String newValue) {
        switch (fieldName) {
            case "realName": emp.setRealName(newValue); break;
            case "nickname": emp.setNickname(newValue); break;
            case "email": emp.setEmail(newValue); break;
            case "phone": emp.setPhone(newValue); break;
            case "gender": emp.setGender(newValue); break;
            case "employmentType": emp.setEmploymentType(newValue); break;
            case "employeeStatus": emp.setEmployeeStatus(newValue); break;
            case "departmentId": emp.setDepartmentId(Long.parseLong(newValue)); break;
            case "positionId": emp.setPositionId(Long.parseLong(newValue)); break;
            case "workLocation": emp.setWorkLocation(newValue); break;
            case "jobCategory": emp.setJobCategory(newValue); break;
            case "personnelType": emp.setPersonnelType(newValue); break;
            case "idNumber": emp.setIdNumber(newValue); break;
        }
    }

    private Map<String, Object> enrich(EmployeeInfoChange c) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", c.getId());
        item.put("employeeId", c.getEmployeeId());
        item.put("employeeName", c.getEmployeeName());
        item.put("fieldName", c.getFieldName());
        item.put("fieldLabel", c.getFieldLabel());
        item.put("oldValue", c.getOldValue());
        item.put("newValue", c.getNewValue());
        item.put("status", c.getStatus());
        item.put("applicantName", c.getApplicantName());
        item.put("approverName", c.getApproverName());
        item.put("remark", c.getRemark());
        item.put("createdAt", c.getCreatedAt());
        item.put("updatedAt", c.getUpdatedAt());
        return item;
    }
}
