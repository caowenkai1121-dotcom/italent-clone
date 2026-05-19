package com.italent.controller;

import com.italent.model.entity.BlessingType;
import com.italent.repository.BlessingTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/blessing-types")
@RequiredArgsConstructor
public class BlessingTypeController {
    private final BlessingTypeRepository repo;

    @GetMapping
    public Map<String, Object> list() {
        List<BlessingType> data = repo.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", data);
        result.put("total", data.size());
        return result;
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (repo.count() > 0) return ResponseEntity.ok(Map.of("message", "already seeded", "count", 0));
        String[] types = {"生日祝福", "入职周年", "晋升祝贺"};
        for (int i = 0; i < types.length; i++) {
            repo.save(new BlessingType(types[i], i));
        }
        return ResponseEntity.ok(Map.of("success", true, "count", types.length));
    }
}
