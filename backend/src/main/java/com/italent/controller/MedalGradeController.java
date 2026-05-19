package com.italent.controller;

import com.italent.model.entity.MedalGrade;
import com.italent.repository.MedalGradeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/medal-grades")
@RequiredArgsConstructor
public class MedalGradeController {
    private final MedalGradeRepository repo;

    @GetMapping
    public Map<String, Object> list() {
        List<MedalGrade> data = repo.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", data);
        result.put("total", data.size());
        return result;
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (repo.count() > 0) return ResponseEntity.ok(Map.of("message", "already seeded", "count", 0));
        String[] grades = {"金", "银", "铜"};
        for (int i = 0; i < grades.length; i++) {
            repo.save(new MedalGrade(grades[i], i));
        }
        return ResponseEntity.ok(Map.of("success", true, "count", grades.length));
    }
}
