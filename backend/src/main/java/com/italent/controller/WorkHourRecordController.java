package com.italent.controller;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.WorkHourRecord;
import com.italent.repository.WorkHourRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance/work-hours")
@RequiredArgsConstructor
public class WorkHourRecordController {

    private final WorkHourRecordRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) String department,
                                                     @RequestParam(required = false) String date) {
        List<WorkHourRecord> list;
        if (date != null) {
            list = repository.findByDate(LocalDate.parse(date));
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
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody WorkHourRecord record) {
        WorkHourRecord saved = repository.save(record);
        return ResponseEntity.ok(Map.of("id", saved.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<WorkHourRecord> get(@PathVariable Long id) {
        return ResponseEntity.ok(repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("WorkHourRecord not found")));
    }
}
