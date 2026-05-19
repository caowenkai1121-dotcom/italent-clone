package com.italent.controller;

import com.italent.service.BlacklistService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/blacklist")
@RequiredArgsConstructor
public class BlacklistController {
    private final BlacklistService blacklistService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(blacklistService.list(page, size, search));
    }

    @PostMapping
    public ResponseEntity<?> add(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(blacklistService.add(
            Long.valueOf(body.get("employeeId").toString()),
            body.getOrDefault("reason", "").toString(),
            body.getOrDefault("operatorName", "").toString()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> remove(@PathVariable Long id) {
        blacklistService.remove(id);
        return ResponseEntity.ok(Map.of("message", "已移除"));
    }

    @PostMapping("/batch")
    public ResponseEntity<Map<String, Object>> batchOperation(@RequestBody Map<String, Object> body) {
        @SuppressWarnings("unchecked")
        List<Integer> rawIds = (List<Integer>) body.getOrDefault("ids", List.of());
        List<Long> ids = rawIds.stream().map(Integer::longValue).collect(Collectors.toList());
        String action = body.getOrDefault("action", "remove").toString();
        int count = blacklistService.batchOperation(ids, action,
            body.getOrDefault("reason", "").toString(),
            body.getOrDefault("operatorName", "").toString());
        return ResponseEntity.ok(Map.of("count", count, "action", action));
    }
}
