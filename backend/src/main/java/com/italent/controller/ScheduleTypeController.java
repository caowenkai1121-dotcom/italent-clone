package com.italent.controller;

import com.italent.model.entity.ScheduleType;
import com.italent.repository.ScheduleTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/schedule-types")
@RequiredArgsConstructor
public class ScheduleTypeController {
    private final ScheduleTypeRepository repo;

    @GetMapping
    public Map<String, Object> list() {
        List<ScheduleType> data = repo.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", data);
        result.put("total", data.size());
        return result;
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (repo.count() > 0) return ResponseEntity.ok(Map.of("message", "already seeded", "count", 0));
        String[] types = {"固定班制", "弹性工作制", "排班制", "轮班制"};
        for (int i = 0; i < types.length; i++) {
            repo.save(new ScheduleType(types[i], i));
        }
        return ResponseEntity.ok(Map.of("success", true, "count", types.length));
    }
}
