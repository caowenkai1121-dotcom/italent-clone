package com.italent.controller;

import com.italent.model.entity.LeaveRecord;
import com.italent.service.LeaveService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/leaves")
@RequiredArgsConstructor
public class LeaveController {
    private final LeaveService service;

    @GetMapping
    public ResponseEntity<List<LeaveRecord>> list(@RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(service.list(employeeId, status));
    }

    @PostMapping
    public ResponseEntity<LeaveRecord> create(@Valid @RequestBody LeaveRecord r) { return ResponseEntity.ok(service.create(r)); }

    @PutMapping("/{id}")
    public ResponseEntity<LeaveRecord> update(@PathVariable Long id, @Valid @RequestBody LeaveRecord r) {
        return ResponseEntity.ok(service.update(id, r));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<LeaveRecord> approve(@PathVariable Long id) {
        return ResponseEntity.ok(service.approve(id));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<LeaveRecord> reject(@PathVariable Long id) {
        return ResponseEntity.ok(service.reject(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) { service.delete(id); return ResponseEntity.ok(Map.of("success", true)); }
}
