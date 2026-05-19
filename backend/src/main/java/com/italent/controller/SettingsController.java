package com.italent.controller;

import com.italent.model.entity.NotificationSetting;
import com.italent.service.NotificationSettingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
public class SettingsController {

    private final NotificationSettingService service;

    @GetMapping("/notifications")
    public ResponseEntity<Map<String, Object>> listNotifications() {
        List<NotificationSetting> data = service.list();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("data", data);
        response.put("total", data.size());
        return ResponseEntity.ok(response);
    }

    @PutMapping("/notifications/{id}")
    public ResponseEntity<NotificationSetting> updateNotification(@PathVariable Long id, @Valid @RequestBody NotificationSetting s) {
        return ResponseEntity.ok(service.update(id, s));
    }

    @PostMapping("/notifications/seed")
    public ResponseEntity<Map<String, Object>> seedNotifications() {
        return ResponseEntity.ok(service.seed());
    }
}
