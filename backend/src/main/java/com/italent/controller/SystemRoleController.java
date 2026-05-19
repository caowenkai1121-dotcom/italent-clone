package com.italent.controller;

import com.italent.model.entity.SystemRole;
import com.italent.service.SystemRoleService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/roles")
@RequiredArgsConstructor
public class SystemRoleController {

    private final SystemRoleService service;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<SystemRole> data = service.list();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("data", data);
        response.put("total", data.size());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        return ResponseEntity.ok(service.seed());
    }
}
