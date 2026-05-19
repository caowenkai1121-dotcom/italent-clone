package com.italent.controller;

import com.italent.model.entity.ChangeRecord;
import com.italent.repository.ChangeRecordRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/change-records")
public class ChangeRecordController {

    private final ChangeRecordRepository repository;

    public ChangeRecordController(ChangeRecordRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) Long headcountPlanId) {
        List<ChangeRecord> records;
        if (headcountPlanId != null) {
            records = repository.findByHeadcountPlanIdOrderByChangeDateDesc(headcountPlanId);
        } else {
            records = repository.findAll();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", records);
        result.put("total", records.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (repository.count() > 0) {
            return ResponseEntity.ok(Map.of("message", "already seeded"));
        }
        List<ChangeRecord> records = List.of(
            ChangeRecord.builder().headcountPlanId(1L).department("技术部").changeType("增加编制")
                .beforeValue(45).afterValue(50).changeDate("2025-03-15").reason("业务扩展需要")
                .operator("张经理").build(),
            ChangeRecord.builder().headcountPlanId(1L).department("产品部").changeType("减少编制")
                .beforeValue(20).afterValue(18).changeDate("2025-02-20").reason("组织优化")
                .operator("李主管").build(),
            ChangeRecord.builder().headcountPlanId(1L).department("技术部").changeType("调整编制")
                .beforeValue(40).afterValue(45).changeDate("2025-01-10").reason("新项目立项")
                .operator("王总监").build(),
            ChangeRecord.builder().headcountPlanId(2L).department("市场部").changeType("增加编制")
                .beforeValue(12).afterValue(15).changeDate("2025-04-01").reason("市场扩张")
                .operator("赵经理").build(),
            ChangeRecord.builder().headcountPlanId(2L).department("设计部").changeType("减少编制")
                .beforeValue(10).afterValue(8).changeDate("2025-03-01").reason("效率提升")
                .operator("陈主管").build()
        );
        repository.saveAll(records);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", records);
        result.put("total", records.size());
        return ResponseEntity.ok(result);
    }

    @DeleteMapping
    public ResponseEntity<Map<String, Object>> deleteAll() {
        long count = repository.count();
        repository.deleteAll();
        return ResponseEntity.ok(Map.of("message", "deleted " + count + " records"));
    }
}
