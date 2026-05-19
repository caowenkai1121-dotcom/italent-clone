package com.italent.controller;

import com.italent.model.entity.AttmanConfig;
import com.italent.repository.AttmanConfigRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/attman-config")
@RequiredArgsConstructor
public class AttmanConfigController {

    private final AttmanConfigRepository repository;

    @GetMapping
    public Map<String, Object> list(@RequestParam(required = false) String category) {
        List<AttmanConfig> data = (category != null && !category.isEmpty())
            ? repository.findByCategoryOrderBySortOrderAsc(category)
            : repository.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", data);
        result.put("total", data.size());
        return result;
    }

    @GetMapping("/categories")
    public Map<String, Object> categories() {
        Map<String, List<String>> map = new LinkedHashMap<>();
        for (String cat : repository.findDistinctCategories()) {
            map.put(cat, repository.findByCategoryOrderBySortOrderAsc(cat)
                .stream().map(AttmanConfig::getLabel).toList());
        }
        return Map.of("data", map);
    }

    @PostMapping("/seed")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> seed() {
        if (repository.count() > 0) return Map.of("count", 0, "message", "already seeded");

        String[][] entries = {
            {"attendance_rule", "标准考勤"}, {"attendance_rule", "弹性考勤"}, {"attendance_rule", "项目制考勤"}, {"attendance_rule", "高管考勤"},
            {"attendance_method", "GPS打卡"}, {"attendance_method", "WiFi打卡"}, {"attendance_method", "考勤机"}, {"attendance_method", "蓝牙打卡"},
            {"attendance_group", "A组"}, {"attendance_group", "B组"}, {"attendance_group", "C组"}, {"attendance_group", "D组"},
            {"work_hour_system", "标准工时制"}, {"work_hour_system", "综合工时制"}, {"work_hour_system", "不定时工时制"},
            {"attendance_plan", "标准方案"}, {"attendance_plan", "弹性方案"}, {"attendance_plan", "项目方案"},
            {"work_system", "标准工作制"}, {"work_system", "轮班制"}, {"work_system", "弹性工作制"},
            {"shift", "白班"}, {"shift", "中班"}, {"shift", "夜班"}, {"shift", "行政班"},
            {"cycle_template", "固定模板"}, {"cycle_template", "轮转模板"}, {"cycle_template", "自定义模板"},
            {"calendar_group", "标准日历"}, {"calendar_group", "特殊日历"}, {"calendar_group", "项目日历"},
            {"work_hour_rule", "标准工时规则"}, {"work_hour_rule", "弹性工时规则"}, {"work_hour_rule", "综合工时规则"},
            {"parent_org", "集团总部"}, {"parent_org", "华东区域"}, {"parent_org", "华南区域"}, {"parent_org", "华北区域"}, {"parent_org", "西南区域"},
        };

        Map<String, Integer> counters = new HashMap<>();
        for (String[] e : entries) {
            int idx = counters.getOrDefault(e[0], 0);
            repository.save(new AttmanConfig(e[0], e[1], idx));
            counters.put(e[0], idx + 1);
        }
        return Map.of("count", entries.length);
    }
}
