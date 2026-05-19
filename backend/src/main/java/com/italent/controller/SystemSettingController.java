package com.italent.controller;

import com.italent.model.entity.SystemSetting;
import com.italent.repository.SystemSettingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/system-settings")
@RequiredArgsConstructor
public class SystemSettingController {
    private final SystemSettingRepository repo;

    @GetMapping
    public Map<String, Object> list() {
        List<SystemSetting> data = repo.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", data);
        result.put("total", data.size());
        return result;
    }

    @GetMapping("/{settingKey}")
    public ResponseEntity<Map<String, Object>> getByKey(@PathVariable String settingKey) {
        return repo.findBySettingKey(settingKey)
            .map(s -> {
                Map<String, Object> result = new LinkedHashMap<>();
                result.put("data", s);
                return ResponseEntity.ok(result);
            })
            .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/batch")
    public ResponseEntity<Map<String, Object>> saveBatch(@Valid @RequestBody List<Map<String, String>> settings) {
        List<SystemSetting> saved = new ArrayList<>();
        for (Map<String, String> entry : settings) {
            String key = entry.get("settingKey");
            String value = entry.get("settingValue");
            if (key == null || value == null) continue;
            SystemSetting existing = repo.findBySettingKey(key).orElse(null);
            if (existing != null) {
                existing.setSettingValue(value);
                saved.add(repo.save(existing));
            } else {
                saved.add(repo.save(new SystemSetting(key, value)));
            }
        }
        return ResponseEntity.ok(Map.of("success", true, "count", saved.size()));
    }

    @PutMapping("/{settingKey}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable String settingKey, @Valid @RequestBody Map<String, String> body) {
        String value = body.get("settingValue");
        if (value == null) return ResponseEntity.badRequest().body(Map.of("error", "settingValue required"));
        SystemSetting setting = repo.findBySettingKey(settingKey)
            .orElse(new SystemSetting(settingKey, value));
        setting.setSettingValue(value);
        repo.save(setting);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", setting);
        result.put("success", true);
        return ResponseEntity.ok(result);
    }

    @DeleteMapping("/{settingKey}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable String settingKey) {
        repo.findBySettingKey(settingKey).ifPresent(repo::delete);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (repo.count() > 0) return ResponseEntity.ok(Map.of("message", "already seeded", "count", 0));
        String[][] settings = {
            {"app_name", "iTalent"},
            {"default_language", "简体中文"},
            {"timezone", "(GMT+08:00) 北京时间"},
            {"password_complexity", "中（8位以上含字母数字）"},
            {"lock_policy", "5次失败后锁定30分钟"},
            {"session_timeout", "4小时"},
        };
        for (String[] s : settings) {
            repo.save(new SystemSetting(s[0], s[1]));
        }
        return ResponseEntity.ok(Map.of("success", true, "count", settings.length));
    }
}
