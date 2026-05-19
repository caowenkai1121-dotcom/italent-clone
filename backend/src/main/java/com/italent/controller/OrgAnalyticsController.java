package com.italent.controller;

import com.italent.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/organization/analytics")
@RequiredArgsConstructor
public class OrgAnalyticsController {
    private final AnalyticsService analyticsService;

    @GetMapping("/age-groups")
    public ResponseEntity<Map<String, Object>> ageGroups() {
        return ResponseEntity.ok(analyticsService.ageGroups());
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> fullAnalytics() {
        return ResponseEntity.ok(analyticsService.fullAnalytics());
    }

    @GetMapping("/trend")
    public ResponseEntity<Map<String, Object>> trend() {
        return ResponseEntity.ok(analyticsService.trend());
    }

    @GetMapping("/turnover")
    public ResponseEntity<Map<String, Object>> turnover() {
        return ResponseEntity.ok(analyticsService.turnover());
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> summary() {
        return ResponseEntity.ok(analyticsService.summary());
    }

    @GetMapping("/distribution/department")
    public ResponseEntity<Map<String, Object>> departmentDistribution() {
        return ResponseEntity.ok(analyticsService.departmentDistribution());
    }

    @GetMapping("/distribution/employment-type")
    public ResponseEntity<Map<String, Object>> employmentTypeDistribution() {
        return ResponseEntity.ok(analyticsService.distribution("employment-type"));
    }

    @GetMapping("/distribution/status")
    public ResponseEntity<Map<String, Object>> statusDistribution() {
        return ResponseEntity.ok(analyticsService.distribution("status"));
    }

    @GetMapping("/distribution/gender")
    public ResponseEntity<Map<String, Object>> genderDistribution() {
        return ResponseEntity.ok(analyticsService.distribution("gender"));
    }

    @GetMapping("/distribution/contract")
    public ResponseEntity<Map<String, Object>> contractDistribution() {
        return ResponseEntity.ok(analyticsService.contractDistribution());
    }
}
