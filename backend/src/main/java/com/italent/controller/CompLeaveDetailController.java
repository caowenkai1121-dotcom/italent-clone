package com.italent.controller;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.CompLeaveDetail;
import com.italent.repository.CompLeaveDetailRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance/comp-leave-detail")
@RequiredArgsConstructor
public class CompLeaveDetailController {

    private final CompLeaveDetailRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) String status,
                                                     @RequestParam(required = false) String department) {
        List<CompLeaveDetail> list;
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
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody CompLeaveDetail record) {
        CompLeaveDetail saved = repository.save(record);
        return ResponseEntity.ok(Map.of("id", saved.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CompLeaveDetail> get(@PathVariable Long id) {
        return ResponseEntity.ok(repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("CompLeaveDetail not found")));
    }
}
