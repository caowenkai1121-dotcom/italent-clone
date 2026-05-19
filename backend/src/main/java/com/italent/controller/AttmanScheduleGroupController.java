package com.italent.controller;

import com.italent.model.entity.ScheduleGroup;
import com.italent.repository.ScheduleGroupRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance/schedule-groups")
@RequiredArgsConstructor
public class AttmanScheduleGroupController {

    private final ScheduleGroupRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<ScheduleGroup> list = repository.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", list);
        result.put("total", list.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody ScheduleGroup group) {
        ScheduleGroup saved = repository.save(group);
        return ResponseEntity.ok(Map.of("id", saved.getId()));
    }
}
