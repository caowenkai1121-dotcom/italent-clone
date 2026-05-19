package com.italent.controller;

import com.italent.model.entity.SignRecord;
import com.italent.service.SignService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/signs")
@RequiredArgsConstructor
public class SignController {
    private final SignService service;

    @GetMapping
    public ResponseEntity<List<SignRecord>> list(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(service.list(employeeId, status));
    }

    @PostMapping
    public ResponseEntity<SignRecord> create(@Valid @RequestBody SignRecord r) { return ResponseEntity.ok(service.create(r)); }

    @PutMapping("/{id}/status")
    public ResponseEntity<SignRecord> updateStatus(@PathVariable Long id, @Valid @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(service.updateStatus(id, body.get("status")));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SignRecord> update(@PathVariable Long id, @Valid @RequestBody SignRecord entity) {
        return ResponseEntity.ok(service.update(id, entity));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) { service.delete(id); return ResponseEntity.ok(Map.of("success", true)); }

    @PostMapping("/seed")
    @Transactional
    public ResponseEntity<Map<String, Object>> seed() {
        if (service.count() > 0) {
            return ResponseEntity.ok(Map.of("message", "already seeded", "count", 0));
        }
        String[][] data = {
            {"1", "劳动合同", "contract", "HR系统", "标准劳动合同模板，包含职位、薪资、试用期等条款", "已签署"},
            {"1", "保密协议", "nda", "法务部", "员工保密协议，约定保密义务及违约条款", "已签署"},
            {"1", "员工手册确认书", "policy", "HR系统", "确认已阅读并理解公司员工手册全部内容", "待签署"},
            {"2", "竞业限制协议", "nda", "法务部", "竞业限制协议，离职后12个月内竞业限制", "已签署"},
            {"2", "试用期目标责任书", "policy", "HR系统", "试用期工作目标及考核标准确认", "待签署"},
        };
        int count = 0;
        for (String[] row : data) {
            SignRecord r = SignRecord.builder()
                    .employeeId(Long.parseLong(row[0]))
                    .documentName(row[1])
                    .documentType(row[2])
                    .initiator(row[3])
                    .content(row[4])
                    .status(row[5])
                    .build();
            service.create(r);
            count++;
        }
        return ResponseEntity.ok(Map.of("success", true, "count", count));
    }
}
