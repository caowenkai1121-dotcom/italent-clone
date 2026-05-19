package com.italent.controller;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.MealSubsidyRecord;
import com.italent.repository.MealSubsidyRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance/meal-subsidy")
@RequiredArgsConstructor
public class MealSubsidyRecordController {

    private final MealSubsidyRecordRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) String month,
                                                     @RequestParam(required = false) String department) {
        List<MealSubsidyRecord> list;
        if (month != null) {
            list = repository.findByMonth(month);
        } else if (department != null) {
            list = repository.findByDepartment(department);
        } else {
            list = repository.findAll();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", list);
        result.put("total", list.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody MealSubsidyRecord record) {
        MealSubsidyRecord saved = repository.save(record);
        return ResponseEntity.ok(Map.of("id", saved.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<MealSubsidyRecord> get(@PathVariable Long id) {
        return ResponseEntity.ok(repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("MealSubsidyRecord not found")));
    }
}
