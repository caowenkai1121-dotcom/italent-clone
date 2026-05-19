package com.italent.controller;

import com.italent.model.entity.IntegrationTask;
import com.italent.service.IntegrationTaskService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/integration/tasks")
@RequiredArgsConstructor
public class IntegrationTaskController {
    private final IntegrationTaskService service;

    @GetMapping
    public ResponseEntity<List<IntegrationTask>> list(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String category) {
        return ResponseEntity.ok(service.list(employeeId, status, category));
    }

    @PostMapping
    public ResponseEntity<IntegrationTask> create(@Valid @RequestBody IntegrationTask r) {
        return ResponseEntity.ok(service.create(r));
    }

    @PutMapping("/{id}")
    public ResponseEntity<IntegrationTask> update(@PathVariable Long id, @Valid @RequestBody IntegrationTask r) {
        return ResponseEntity.ok(service.update(id, r));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
