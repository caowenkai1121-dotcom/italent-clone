package com.italent.controller;

import com.italent.model.entity.OceanTheme;
import com.italent.repository.OceanThemeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ocean-themes")
@RequiredArgsConstructor
public class OceanThemeController {

    private final OceanThemeRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<OceanTheme> list = repository.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", list);
        result.put("total", list.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (repository.count() > 0)
            return ResponseEntity.ok(Map.of("success", true, "message", "already seeded"));
        repository.saveAll(List.of(
            OceanTheme.builder().name("经典蓝").description("清爽专业的经典蓝色主题，适合日常办公").themeType("我的主题").primaryColor("#1890ff").layout("sidebar").isDefault(true).status("启用").creator("系统").build(),
            OceanTheme.builder().name("暗夜模式").description("护眼的深色主题，适合长时间工作").themeType("我的主题").primaryColor("#1a1a2e").layout("sidebar").isDefault(false).status("启用").creator("王建国").build(),
            OceanTheme.builder().name("清新绿").description("自然舒适的绿色主题，缓解视觉疲劳").themeType("我的主题").primaryColor("#4caf50").layout("top").isDefault(false).status("启用").creator("李明").build(),
            OceanTheme.builder().name("中国红").description("喜庆热烈的红色主题").themeType("系统主题").primaryColor("#e74c3c").layout("sidebar").isDefault(false).status("启用").creator("系统").build(),
            OceanTheme.builder().name("科技紫").description("富有科技感的紫色主题").themeType("系统主题").primaryColor("#7c3aed").layout("sidebar").isDefault(false).status("启用").creator("系统").build()
        ));
        return ResponseEntity.ok(Map.of("success", true, "count", 5));
    }

    @PostMapping
    public ResponseEntity<OceanTheme> create(@Valid @RequestBody OceanTheme entity) {
        return ResponseEntity.ok(repository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody OceanTheme entity) {
        OceanTheme existing = repository.findById(id).orElseThrow();
        if (entity.getName() != null) existing.setName(entity.getName());
        if (entity.getDescription() != null) existing.setDescription(entity.getDescription());
        if (entity.getThemeType() != null) existing.setThemeType(entity.getThemeType());
        if (entity.getPrimaryColor() != null) existing.setPrimaryColor(entity.getPrimaryColor());
        if (entity.getLayout() != null) existing.setLayout(entity.getLayout());
        if (entity.getIsDefault() != null) existing.setIsDefault(entity.getIsDefault());
        if (entity.getStatus() != null) existing.setStatus(entity.getStatus());
        if (entity.getCreator() != null) existing.setCreator(entity.getCreator());
        if (entity.getCreatedAt() != null) existing.setCreatedAt(entity.getCreatedAt());
        repository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
