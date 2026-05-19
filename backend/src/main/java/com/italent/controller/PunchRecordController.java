package com.italent.controller;

import com.italent.model.entity.PunchRecord;
import com.italent.service.PunchRecordService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/punch")
@RequiredArgsConstructor
public class PunchRecordController {
    private final PunchRecordService service;

    @GetMapping
    public ResponseEntity<List<PunchRecord>> list(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) LocalDate start,
            @RequestParam(required = false) LocalDate end) {
        return ResponseEntity.ok(service.list(employeeId, start, end));
    }

    @PostMapping
    public ResponseEntity<PunchRecord> create(@Valid @RequestBody PunchRecord record) {
        return ResponseEntity.ok(service.create(record));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PunchRecord> update(@PathVariable Long id, @Valid @RequestBody PunchRecord record) {
        return ResponseEntity.ok(service.update(id, record));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @GetMapping("/stats/trends")
    public ResponseEntity<Map<String, Object>> trends() { return ResponseEntity.ok(service.trends()); }

    @GetMapping("/stats/department-comparison")
    public ResponseEntity<Map<String, Object>> departmentComparison() { return ResponseEntity.ok(service.departmentComparison()); }

    @GetMapping("/stats/distribution")
    public ResponseEntity<Map<String, Object>> distribution() { return ResponseEntity.ok(service.distribution()); }

    @GetMapping("/stats/summary")
    public ResponseEntity<Map<String, Object>> summary() { return ResponseEntity.ok(service.summary()); }
}
