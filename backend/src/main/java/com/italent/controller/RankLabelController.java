package com.italent.controller;

import com.italent.model.entity.RankLabel;
import com.italent.repository.RankLabelRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ranks")
@RequiredArgsConstructor
public class RankLabelController {

    private final RankLabelRepository repository;

    @GetMapping
    public Map<String, Object> list() {
        List<RankLabel> data = repository.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", data);
        result.put("total", data.size());
        return result;
    }

    @PostMapping("/seed")
    public Map<String, Object> seed() {
        if (repository.count() > 0) return Map.of("count", 0, "message", "already seeded");
        int[][] levels = {{1,1},{2,2},{3,3},{4,4},{5,5},{6,6},{7,7},{8,8},{9,9},{10,10}};
        String[] labels = {"实习","助理","专员","初级","中级","高级","资深","专家","总监","总裁/副总裁"};
        for (int i = 0; i < levels.length; i++) {
            repository.save(new RankLabel(levels[i][0], labels[i]));
        }
        return Map.of("count", levels.length);
    }
}
