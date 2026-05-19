package com.italent.controller;

import com.italent.model.entity.LicenseInfo;
import com.italent.repository.LicenseInfoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/license-info")
@RequiredArgsConstructor
public class LicenseInfoController {

    private final LicenseInfoRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> get() {
        List<LicenseInfo> list = repository.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", list.isEmpty() ? null : list.get(0));
        result.put("total", list.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (repository.count() > 0)
            return ResponseEntity.ok(Map.of("success", true, "message", "already seeded"));
        repository.save(LicenseInfo.builder()
            .edition("企业版").totalLicenses(200).usedLicenses(156).remainingLicenses(44)
            .expireDate("2026-12-31").status("有效").build());
        return ResponseEntity.ok(Map.of("success", true, "count", 1));
    }
}
