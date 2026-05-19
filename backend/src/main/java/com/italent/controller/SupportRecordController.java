package com.italent.controller;

import jakarta.validation.Valid;
import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.SupportRecord;
import com.italent.repository.SupportRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance/supports")
@RequiredArgsConstructor
public class SupportRecordController {

    private final SupportRecordRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) String status,
                                                     @RequestParam(required = false) String applicant) {
        List<SupportRecord> list;
        if (status != null) {
            list = repository.findByStatus(status);
        } else if (applicant != null) {
            list = repository.findByApplicant(applicant);
        } else {
            list = repository.findAll();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", list);
        result.put("total", list.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody SupportRecord record) {
        SupportRecord saved = repository.save(record);
        return ResponseEntity.ok(Map.of("id", saved.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SupportRecord> get(@PathVariable Long id) {
        return ResponseEntity.ok(repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SupportRecord not found")));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<Map<String, Object>> approve(@PathVariable Long id) {
        SupportRecord record = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SupportRecord not found"));
        record.setStatus("已通过");
        repository.save(record);
        return ResponseEntity.ok(Map.of("id", record.getId(), "status", record.getStatus()));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<Map<String, Object>> reject(@PathVariable Long id) {
        SupportRecord record = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SupportRecord not found"));
        record.setStatus("已驳回");
        repository.save(record);
        return ResponseEntity.ok(Map.of("id", record.getId(), "status", record.getStatus()));
    }
}
