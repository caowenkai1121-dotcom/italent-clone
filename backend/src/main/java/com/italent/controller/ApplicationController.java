package com.italent.controller;

import com.italent.model.entity.ApplicationRecord;
import com.italent.service.ApplicationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class ApplicationController {
    private final ApplicationService service;

    @GetMapping
    public ResponseEntity<List<ApplicationRecord>> list(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String applicationType) {
        return ResponseEntity.ok(service.list(employeeId, status, applicationType));
    }

    @PostMapping
    public ResponseEntity<ApplicationRecord> create(@Valid @RequestBody ApplicationRecord r) {
        return ResponseEntity.ok(service.create(r));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApplicationRecord> update(@PathVariable Long id, @Valid @RequestBody Map<String, Object> body) {
        ApplicationRecord record = ApplicationRecord.builder().build();
        if (body.containsKey("reason")) record.setReason((String) body.get("reason"));
        if (body.containsKey("applicationType") || body.containsKey("type")) {
            record.setApplicationType((String) body.getOrDefault("applicationType", body.get("type")));
        }
        if (body.containsKey("startDate")) record.setStartDate(java.time.LocalDate.parse((String) body.get("startDate")));
        if (body.containsKey("endDate")) record.setEndDate(java.time.LocalDate.parse((String) body.get("endDate")));
        if (body.containsKey("status")) record.setStatus((String) body.get("status"));
        return ResponseEntity.ok(service.update(id, record));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<ApplicationRecord> approve(@PathVariable Long id) {
        return ResponseEntity.ok(service.approve(id));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<ApplicationRecord> reject(@PathVariable Long id) {
        return ResponseEntity.ok(service.reject(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
