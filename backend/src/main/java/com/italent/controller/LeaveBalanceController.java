package com.italent.controller;

import com.italent.model.entity.LeaveBalance;
import com.italent.repository.LeaveBalanceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/leave-balances")
@RequiredArgsConstructor
public class LeaveBalanceController {

    private final LeaveBalanceRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) Long employeeId) {
        List<LeaveBalance> list = employeeId != null
            ? repository.findByEmployeeId(employeeId)
            : repository.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", list);
        result.put("total", list.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (repository.count() > 0)
            return ResponseEntity.ok(Map.of("success", true, "message", "already seeded"));
        repository.saveAll(List.of(
            LeaveBalance.builder().employeeId(1L).annualLeave(10).personalLeave(5).sickLeave(12).compensatoryLeave(3).year(2026).build(),
            LeaveBalance.builder().employeeId(2L).annualLeave(15).personalLeave(5).sickLeave(12).compensatoryLeave(5).year(2026).build(),
            LeaveBalance.builder().employeeId(3L).annualLeave(10).personalLeave(3).sickLeave(12).compensatoryLeave(2).year(2026).build()
        ));
        return ResponseEntity.ok(Map.of("success", true, "count", 3));
    }
}
