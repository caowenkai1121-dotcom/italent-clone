package com.italent.controller;

import com.italent.model.entity.OnboardingProgress;
import com.italent.repository.OnboardingProgressRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/onboarding-progress")
@RequiredArgsConstructor
public class OnboardingProgressController {
    private final OnboardingProgressRepository progressRepository;

    @GetMapping
    public ResponseEntity<?> list(@RequestParam(required = false) Long employeeId) {
        List<OnboardingProgress> progress;
        if (employeeId != null) {
            progress = progressRepository.findByEmployeeIdOrderByStepNumberAsc(employeeId);
        } else {
            progress = progressRepository.findAll();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", progress);
        result.put("total", progress.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<OnboardingProgress> createOrUpdate(@Valid @RequestBody OnboardingProgress entry) {
        return ResponseEntity.ok(progressRepository.save(entry));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Optional<OnboardingProgress> existing = progressRepository.findById(id);
        if (existing.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("error", "Progress entry not found"));
        }
        OnboardingProgress entry = existing.get();
        if (body.containsKey("stepNumber")) entry.setStepNumber(body.get("stepNumber") != null ? Integer.valueOf(body.get("stepNumber").toString()) : null);
        if (body.containsKey("stepLabel")) entry.setStepLabel((String) body.get("stepLabel"));
        if (body.containsKey("completed")) entry.setCompleted(body.get("completed") != null ? Boolean.valueOf(body.get("completed").toString()) : null);
        if (body.containsKey("completedDate")) entry.setCompletedDate(body.get("completedDate") != null ? LocalDate.parse(body.get("completedDate").toString()) : null);
        if (body.containsKey("employeeId")) entry.setEmployeeId(body.get("employeeId") != null ? Long.valueOf(body.get("employeeId").toString()) : null);
        return ResponseEntity.ok(progressRepository.save(entry));
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        long count = progressRepository.count();
        if (count > 0) {
            return ResponseEntity.ok(Map.of("message", "Already seeded", "count", count));
        }
        List<OnboardingProgress> entries = List.of(
            // Employee 1 - 张明
            OnboardingProgress.builder().employeeId(1L).stepNumber(1).stepLabel("提交入职材料")
                .completed(true).completedDate(LocalDate.of(2025, 1, 28)).build(),
            OnboardingProgress.builder().employeeId(1L).stepNumber(2).stepLabel("签订劳动合同")
                .completed(true).completedDate(LocalDate.of(2025, 2, 2)).build(),
            OnboardingProgress.builder().employeeId(1L).stepNumber(3).stepLabel("开通企业账号")
                .completed(true).completedDate(LocalDate.of(2025, 2, 3)).build(),
            OnboardingProgress.builder().employeeId(1L).stepNumber(4).stepLabel("领取办公设备")
                .completed(true).completedDate(LocalDate.of(2025, 2, 3)).build(),
            OnboardingProgress.builder().employeeId(1L).stepNumber(5).stepLabel("参加新员工培训")
                .completed(false).build(),
            OnboardingProgress.builder().employeeId(1L).stepNumber(6).stepLabel("试用期考核")
                .completed(false).build(),
            // Employee 2 - 李华
            OnboardingProgress.builder().employeeId(2L).stepNumber(1).stepLabel("提交入职材料")
                .completed(true).completedDate(LocalDate.of(2025, 2, 20)).build(),
            OnboardingProgress.builder().employeeId(2L).stepNumber(2).stepLabel("签订劳动合同")
                .completed(true).completedDate(LocalDate.of(2025, 3, 1)).build(),
            OnboardingProgress.builder().employeeId(2L).stepNumber(3).stepLabel("开通企业邮箱")
                .completed(true).completedDate(LocalDate.of(2025, 2, 25)).build(),
            OnboardingProgress.builder().employeeId(2L).stepNumber(4).stepLabel("领取办公设备")
                .completed(true).completedDate(LocalDate.of(2025, 3, 2)).build(),
            OnboardingProgress.builder().employeeId(2L).stepNumber(5).stepLabel("参加新员工培训")
                .completed(false).build(),
            OnboardingProgress.builder().employeeId(2L).stepNumber(6).stepLabel("试用期考核")
                .completed(false).build()
        );
        progressRepository.saveAll(entries);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("message", "Seeded 12 onboarding progress entries");
        result.put("count", entries.size());
        return ResponseEntity.ok(result);
    }
}
