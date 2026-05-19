package com.italent.controller;

import com.italent.model.entity.LeaveBalance;
import com.italent.repository.DepartmentRepository;
import com.italent.repository.EmployeeRepository;
import com.italent.repository.LeaveBalanceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/attendance/leaves/balance")
@RequiredArgsConstructor
public class AttmanLeaveBalanceController {

    private final LeaveBalanceRepository repository;
    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) Long employeeId) {
        List<LeaveBalance> list = employeeId != null
            ? repository.findByEmployeeId(employeeId)
            : repository.findAll();
        enrichBalances(list);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", list);
        result.put("total", list.size());
        return ResponseEntity.ok(result);
    }

    private void enrichBalances(List<LeaveBalance> balances) {
        if (balances.isEmpty()) return;

        Map<Long, String> nameMap = new HashMap<>();
        Map<Long, String> deptNameMap = new HashMap<>();
        Map<Long, Long> empDeptMap = new HashMap<>();

        for (LeaveBalance lb : balances) {
            Long empId = lb.getEmployeeId();
            if (empId != null && !nameMap.containsKey(empId)) {
                employeeRepository.findById(empId).ifPresent(e -> {
                    nameMap.put(empId, e.getRealName());
                    if (e.getDepartmentId() != null) {
                        empDeptMap.put(empId, e.getDepartmentId());
                        if (!deptNameMap.containsKey(e.getDepartmentId())) {
                            departmentRepository.findById(e.getDepartmentId())
                                    .ifPresent(d -> deptNameMap.put(e.getDepartmentId(), d.getName()));
                        }
                    }
                });
            }
        }

        for (LeaveBalance lb : balances) {
            lb.setEmployeeName(nameMap.get(lb.getEmployeeId()));

            Long deptId = empDeptMap.get(lb.getEmployeeId());
            lb.setDepartment(deptId != null ? deptNameMap.get(deptId) : null);

            List<String> types = new ArrayList<>();
            if (lb.getAnnualLeave() != null && lb.getAnnualLeave() > 0) types.add("年假");
            if (lb.getPersonalLeave() != null && lb.getPersonalLeave() > 0) types.add("事假");
            if (lb.getSickLeave() != null && lb.getSickLeave() > 0) types.add("病假");
            if (lb.getCompensatoryLeave() != null && lb.getCompensatoryLeave() > 0) types.add("调休");
            lb.setLeaveType(types.isEmpty() ? null : String.join("、", types));
        }
    }
}
