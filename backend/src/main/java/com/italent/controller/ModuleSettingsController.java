package com.italent.controller;

import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/module-settings")
public class ModuleSettingsController {

    private static final Map<String, Map<String, Object>> SETTINGS = new LinkedHashMap<>();

    static {
        Map<String, Object> orgSettings = new LinkedHashMap<>();
        orgSettings.put("module", "org");
        orgSettings.put("enabled", true);
        orgSettings.put("config", Map.of(
            "maxDepth", 5,
            "showVirtualOrg", true,
            "enableExport", true
        ));
        SETTINGS.put("org", orgSettings);

        Map<String, Object> attmanSettings = new LinkedHashMap<>();
        attmanSettings.put("module", "attman");
        attmanSettings.put("enabled", true);
        attmanSettings.put("config", Map.of(
            "allowCrossDay", true,
            "requireApproval", true,
            "maxDurationDays", 30
        ));
        SETTINGS.put("attman", attmanSettings);

        Map<String, Object> payrollSettings = new LinkedHashMap<>();
        payrollSettings.put("module", "payroll");
        payrollSettings.put("enabled", true);
        payrollSettings.put("config", Map.of(
            "currency", "CNY",
            "autoCalculate", true,
            "payDay", 15
        ));
        SETTINGS.put("payroll", payrollSettings);

        Map<String, Object> recruitSettings = new LinkedHashMap<>();
        recruitSettings.put("module", "recruit");
        recruitSettings.put("enabled", true);
        recruitSettings.put("config", Map.of(
            "maxOpenPositions", 100,
            "requireApproval", true,
            "enableReferral", true
        ));
        SETTINGS.put("recruit", recruitSettings);
    }

    @GetMapping("/{module}")
    public ResponseEntity<Map<String, Object>> get(@PathVariable String module) {
        Map<String, Object> settings = SETTINGS.getOrDefault(module, Map.of(
            "module", module,
            "enabled", false,
            "config", Map.of()
        ));
        return ResponseEntity.ok(settings);
    }

    @PutMapping("/{module}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable String module, @Valid @RequestBody Map<String, Object> body) {
        Map<String, Object> current = SETTINGS.get(module);
        if (current != null) {
            if (body.containsKey("enabled")) {
                current.put("enabled", body.get("enabled"));
            }
            if (body.containsKey("config")) {
                current.put("config", body.get("config"));
            }
        }
        return ResponseEntity.ok(Map.of("success", true));
    }
}
