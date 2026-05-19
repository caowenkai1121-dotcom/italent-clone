package com.italent.controller;

import jakarta.validation.Valid;
import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.CompLeaveApplication;
import com.italent.repository.CompLeaveApplicationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance/comp-leave-app")
@RequiredArgsConstructor
public class CompLeaveApplicationController {

    private final CompLeaveApplicationRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) String status) {
        List<CompLeaveApplication> list;
        if (status != null) {
            list = repository.findByStatus(status);
        } else {
            list = repository.findAll();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", list);
        result.put("total", list.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody CompLeaveApplication record) {
        CompLeaveApplication saved = repository.save(record);
        return ResponseEntity.ok(Map.of("id", saved.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CompLeaveApplication> get(@PathVariable Long id) {
        return ResponseEntity.ok(repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("CompLeaveApplication not found")));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<Map<String, Object>> approve(@PathVariable Long id) {
        CompLeaveApplication record = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("CompLeaveApplication not found"));
        record.setStatus("已通过");
        repository.save(record);
        return ResponseEntity.ok(Map.of("id", record.getId(), "status", record.getStatus()));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<Map<String, Object>> reject(@PathVariable Long id) {
        CompLeaveApplication record = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("CompLeaveApplication not found"));
        record.setStatus("已驳回");
        repository.save(record);
        return ResponseEntity.ok(Map.of("id", record.getId(), "status", record.getStatus()));
    }
}
