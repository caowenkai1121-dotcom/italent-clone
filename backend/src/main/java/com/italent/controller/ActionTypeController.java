package com.italent.controller;

import com.italent.model.entity.ActionType;
import com.italent.repository.ActionTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/action-types")
@RequiredArgsConstructor
public class ActionTypeController {

    private final ActionTypeRepository repository;

    @GetMapping
    public Map<String, Object> list() {
        List<ActionType> data = repository.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", data);
        result.put("total", data.size());
        return result;
    }

    @PostMapping("/seed")
    public Map<String, Object> seed() {
        if (repository.count() > 0) return Map.of("count", 0, "message", "already seeded");
        String[][] types = {
            {"修改", "#ff7d00"}, {"新增", "#00b42a"}, {"删除", "#f53f3f"},
            {"同步", "#3370ff"}, {"导出", "#722ed1"}, {"登录", "#00b42a"},
        };
        for (String[] t : types)
            repository.save(new ActionType(t[0], t[1]));
        return Map.of("count", types.length);
    }
}
