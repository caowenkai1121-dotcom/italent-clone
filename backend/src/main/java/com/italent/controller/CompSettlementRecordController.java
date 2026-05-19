package com.italent.controller;

import jakarta.validation.Valid;
import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.CompSettlementRecord;
import com.italent.repository.CompSettlementRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance/comp-settlement")
@RequiredArgsConstructor
public class CompSettlementRecordController {

    private final CompSettlementRecordRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) String settleMonth) {
        List<CompSettlementRecord> list;
        if (settleMonth != null) {
            list = repository.findBySettleMonth(settleMonth);
        } else {
            list = repository.findAll();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", list);
        result.put("total", list.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody CompSettlementRecord record) {
        CompSettlementRecord saved = repository.save(record);
        return ResponseEntity.ok(Map.of("id", saved.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CompSettlementRecord> get(@PathVariable Long id) {
        return ResponseEntity.ok(repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("CompSettlementRecord not found")));
    }
}
