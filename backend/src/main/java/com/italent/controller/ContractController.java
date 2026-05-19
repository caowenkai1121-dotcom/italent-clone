package com.italent.controller;

import com.italent.model.entity.Contract;
import com.italent.model.entity.Department;
import com.italent.model.entity.Employee;
import com.italent.repository.DepartmentRepository;
import com.italent.repository.EmployeeRepository;
import com.italent.service.ContractService;
import com.italent.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/contracts")
@RequiredArgsConstructor
public class ContractController {
    private final ContractService contractService;
    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> listAll(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String type) {
        List<Contract> contracts = contractService.findAll();
        Map<Long, Employee> empMap = employeeRepository.findAll().stream()
                .collect(Collectors.toMap(Employee::getId, e -> e));
        Map<Long, String> deptMap = departmentRepository.findAll().stream()
                .collect(Collectors.toMap(Department::getId, Department::getName));

        return ResponseEntity.ok(contracts.stream()
                .filter(c -> status == null || status.isEmpty() || status.equals(computeStatus(c)))
                .filter(c -> type == null || type.isEmpty() || type.equals(c.getContractType()))
                .filter(c -> {
                    if (search == null || search.isEmpty()) return true;
                    Employee emp = empMap.get(c.getEmployeeId());
                    String empName = emp != null ? emp.getRealName() : "";
                    String nick = emp != null && emp.getNickname() != null ? emp.getNickname() : "";
                    String cn = c.getContractNumber() != null ? c.getContractNumber() : "";
                    return empName.contains(search) || nick.contains(search) || cn.contains(search);
                })
                .map(c -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", c.getId());
                    m.put("employeeId", c.getEmployeeId());
                    Employee emp = empMap.get(c.getEmployeeId());
                    m.put("employeeName", emp != null ? emp.getRealName() : "未知");
                    m.put("employeeNickname", emp != null && emp.getNickname() != null ? emp.getNickname() : "");
                    m.put("department", emp != null && emp.getDepartmentId() != null ? deptMap.getOrDefault(emp.getDepartmentId(), "") : "");
                    m.put("contractType", c.getContractType());
                    m.put("contractNumber", c.getContractNumber());
                    m.put("startDate", c.getStartDate() != null ? c.getStartDate().toString() : null);
                    m.put("endDate", c.getEndDate() != null ? c.getEndDate().toString() : null);
                    m.put("term", c.getTerm());
                    m.put("status", computeStatus(c));
                    m.put("signDate", c.getSignDate() != null ? c.getSignDate().toString() : null);
                    m.put("remarks", c.getRemarks());
                    m.put("employeeNumber", emp != null ? emp.getEmployeeNumber() : null);
                    m.put("email", emp != null ? emp.getEmail() : null);
                    m.put("legalEntity", "111");
                    m.put("termType", c.getType() != null ? c.getType() : "固定期限");
                    m.put("eSignStatus", "未签署");
                    return m;
                })
                .collect(Collectors.toList()));
    }

    private String computeStatus(Contract c) {
        if (c.getEndDate() != null && c.getEndDate().isBefore(LocalDate.now())) return "已到期";
        return "生效中";
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> get(@PathVariable Long id) {
        Contract c = contractService.findById(id);
        Map<Long, Employee> empMap = employeeRepository.findAll().stream()
                .collect(Collectors.toMap(Employee::getId, e -> e));
        Map<Long, String> deptMap = departmentRepository.findAll().stream()
                .collect(Collectors.toMap(Department::getId, Department::getName));

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", c.getId());
        m.put("employeeId", c.getEmployeeId());
        Employee emp = empMap.get(c.getEmployeeId());
        m.put("employeeName", emp != null ? emp.getRealName() : "未知");
        m.put("employeeNickname", emp != null && emp.getNickname() != null ? emp.getNickname() : "");
        m.put("department", emp != null && emp.getDepartmentId() != null ? deptMap.getOrDefault(emp.getDepartmentId(), "") : "");
        m.put("contractType", c.getContractType());
        m.put("contractNumber", c.getContractNumber());
        m.put("startDate", c.getStartDate() != null ? c.getStartDate().toString() : null);
        m.put("endDate", c.getEndDate() != null ? c.getEndDate().toString() : null);
        m.put("term", c.getTerm());
        m.put("status", computeStatus(c));
        m.put("signDate", c.getSignDate() != null ? c.getSignDate().toString() : null);
        m.put("remarks", c.getRemarks());
        m.put("employeeNumber", emp != null ? emp.getEmployeeNumber() : null);
        m.put("email", emp != null ? emp.getEmail() : null);
        m.put("legalEntity", "111");
        m.put("termType", c.getType() != null ? c.getType() : "固定期限");
        m.put("eSignStatus", "未签署");
        return ResponseEntity.ok(m);
    }

    @GetMapping("/expiring-soon")
    public ResponseEntity<List<Map<String, Object>>> expiringSoon() {
        List<Contract> contracts = contractService.findExpiringSoon();
        Map<Long, Employee> empMap = employeeRepository.findAll().stream()
                .collect(Collectors.toMap(Employee::getId, e -> e));
        Map<Long, String> deptMap = departmentRepository.findAll().stream()
                .collect(Collectors.toMap(Department::getId, Department::getName));

        return ResponseEntity.ok(contracts.stream()
                .map(c -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", c.getId());
                    m.put("employeeId", c.getEmployeeId());
                    Employee emp = empMap.get(c.getEmployeeId());
                    m.put("employeeName", emp != null ? emp.getRealName() : "未知");
                    m.put("employeeNickname", emp != null && emp.getNickname() != null ? emp.getNickname() : "");
                    m.put("department", emp != null && emp.getDepartmentId() != null ? deptMap.getOrDefault(emp.getDepartmentId(), "") : "");
                    m.put("contractType", c.getContractType());
                    m.put("contractNumber", c.getContractNumber());
                    m.put("startDate", c.getStartDate() != null ? c.getStartDate().toString() : null);
                    m.put("endDate", c.getEndDate() != null ? c.getEndDate().toString() : null);
                    m.put("term", c.getTerm());
                    m.put("status", computeStatus(c));
                    m.put("signDate", c.getSignDate() != null ? c.getSignDate().toString() : null);
                    m.put("remarks", c.getRemarks());
                    m.put("employeeNumber", emp != null ? emp.getEmployeeNumber() : null);
                    m.put("email", emp != null ? emp.getEmail() : null);
                    m.put("legalEntity", "111");
                    m.put("termType", c.getType() != null ? c.getType() : "固定期限");
                    m.put("eSignStatus", "未签署");
                    return m;
                })
                .collect(Collectors.toList()));
    }

    @PutMapping("/batch-renew")
    public ResponseEntity<Map<String, Object>> batchRenew(@RequestBody Map<String, List<Long>> body) {
        List<Long> ids = body.getOrDefault("ids", Collections.emptyList());
        int count = contractService.batchRenew(ids);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("success", true);
        result.put("count", count);
        return ResponseEntity.ok(result);
    }
}
