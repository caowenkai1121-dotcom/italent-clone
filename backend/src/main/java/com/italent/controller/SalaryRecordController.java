package com.italent.controller;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.SalaryRecord;
import com.italent.repository.SalaryRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/salary/records")
@RequiredArgsConstructor
public class SalaryRecordController {
    private final SalaryRecordRepository salaryRecordRepository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) String year) {
        List<SalaryRecord> records;
        if (employeeId != null && year != null) {
            records = salaryRecordRepository.findByEmployeeIdAndMonthStartingWithOrderByMonthDesc(employeeId, year);
        } else if (employeeId != null) {
            records = salaryRecordRepository.findByEmployeeIdOrderByMonthDesc(employeeId);
        } else {
            records = salaryRecordRepository.findAll();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", records);
        result.put("total", records.size());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<SalaryRecord> get(@PathVariable Long id) {
        return ResponseEntity.ok(salaryRecordRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("工资记录不存在")));
    }

    @PostMapping("/{id}/verify-password")
    public ResponseEntity<Map<String, Object>> verifyPassword(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String password = body.getOrDefault("password", "");
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("verified", "123456".equals(password) || "abc123456".equals(password));
        return ResponseEntity.ok(result);
    }

    @GetMapping("/export")
    public ResponseEntity<List<Map<String, Object>>> export(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) String year) {
        List<SalaryRecord> records;
        if (employeeId != null && year != null) {
            records = salaryRecordRepository.findByEmployeeIdAndMonthStartingWithOrderByMonthDesc(employeeId, year);
        } else if (employeeId != null) {
            records = salaryRecordRepository.findByEmployeeIdOrderByMonthDesc(employeeId);
        } else {
            records = salaryRecordRepository.findAll();
        }
        List<Map<String, Object>> data = records.stream().map(r -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("month", r.getMonth());
            m.put("base", r.getBase());
            m.put("bonus", r.getBonus());
            m.put("allowance", r.getAllowance());
            m.put("insurance", r.getInsurance());
            m.put("tax", r.getTax());
            m.put("gross", r.getGross());
            m.put("net", r.getNet());
            return m;
        }).collect(Collectors.toList());
        return ResponseEntity.ok(data);
    }

    @GetMapping("/trends")
    public ResponseEntity<Map<String, Object>> trends(@RequestParam Long employeeId) {
        List<SalaryRecord> records = salaryRecordRepository.findByEmployeeIdOrderByMonthDesc(employeeId);
        List<String> months = records.stream().map(SalaryRecord::getMonth).sorted().collect(Collectors.toList());
        List<BigDecimal> grossValues = records.stream()
                .sorted((a, b) -> a.getMonth().compareTo(b.getMonth()))
                .map(SalaryRecord::getGross).collect(Collectors.toList());
        List<BigDecimal> netValues = records.stream()
                .sorted((a, b) -> a.getMonth().compareTo(b.getMonth()))
                .map(SalaryRecord::getNet).collect(Collectors.toList());
        BigDecimal avgGross = records.isEmpty() ? BigDecimal.ZERO :
                grossValues.stream().reduce(BigDecimal.ZERO, BigDecimal::add)
                        .divide(BigDecimal.valueOf(records.size()), 2, RoundingMode.HALF_UP);
        BigDecimal avgNet = records.isEmpty() ? BigDecimal.ZERO :
                netValues.stream().reduce(BigDecimal.ZERO, BigDecimal::add)
                        .divide(BigDecimal.valueOf(records.size()), 2, RoundingMode.HALF_UP);

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("months", months);
        result.put("gross", grossValues);
        result.put("net", netValues);
        result.put("avgGross", avgGross);
        result.put("avgNet", avgNet);
        return ResponseEntity.ok(result);
    }

    @PostMapping("/seed")
    @Transactional
    public ResponseEntity<Map<String, Object>> seed() {
        if (salaryRecordRepository.count() > 0) return ResponseEntity.ok(Map.of("count", 0, "message", "already seeded"));
        Object[][] data = {
            {"2026-04", "18500.00", "15230.50", "12000.00", "3500.00", "2000.00", "2569.50", "700.00", 1L},
            {"2026-03", "17800.00", "14680.00", "12000.00", "2800.00", "2000.00", "2469.00", "651.00", 1L},
            {"2026-02", "16500.00", "13590.00", "12000.00", "1500.00", "2000.00", "2310.00", "600.00", 1L},
            {"2026-01", "20000.00", "16400.00", "12000.00", "5000.00", "2000.00", "2800.00", "800.00", 1L},
            {"2025-12", "17200.00", "14150.00", "12000.00", "2200.00", "2000.00", "2420.00", "630.00", 1L},
        };
        for (Object[] row : data) {
            salaryRecordRepository.save(SalaryRecord.builder()
                .month((String) row[0])
                .gross(new BigDecimal((String) row[1]))
                .net(new BigDecimal((String) row[2]))
                .base(new BigDecimal((String) row[3]))
                .bonus(new BigDecimal((String) row[4]))
                .allowance(new BigDecimal((String) row[5]))
                .insurance(new BigDecimal((String) row[6]))
                .tax(new BigDecimal((String) row[7]))
                .employeeId((Long) row[8])
                .build());
        }
        return ResponseEntity.ok(Map.of("count", data.length));
    }
}
