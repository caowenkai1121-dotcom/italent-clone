package com.italent.controller;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.HomeOfficeRecord;
import com.italent.repository.HomeOfficeRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance/home-office")
@RequiredArgsConstructor
public class HomeOfficeRecordController {

    private final HomeOfficeRecordRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) String status,
                                                     @RequestParam(required = false) String department) {
        List<HomeOfficeRecord> list;
        if (status != null) {
            list = repository.findByStatus(status);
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
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody HomeOfficeRecord record) {
        HomeOfficeRecord saved = repository.save(record);
        return ResponseEntity.ok(Map.of("id", saved.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<HomeOfficeRecord> get(@PathVariable Long id) {
        return ResponseEntity.ok(repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("HomeOfficeRecord not found")));
    }
}
