package com.italent.controller;

import com.italent.model.entity.OnboardingStep;
import com.italent.repository.OnboardingStepRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/onboarding-steps")
@RequiredArgsConstructor
public class OnboardingStepController {
    private final OnboardingStepRepository repo;

    @GetMapping
    public Map<String, Object> list() {
        List<OnboardingStep> data = repo.findAllByOrderBySortOrderAsc();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", data);
        result.put("total", data.size());
        return result;
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (repo.count() > 0) return ResponseEntity.ok(Map.of("message", "already seeded", "count", 0));
        String[][] steps = {
            {"1", "信息采集", "收集员工基本信息", "true"},
            {"2", "合同签署", "签订劳动合同", "true"},
            {"3", "部门确认", "部门负责人确认", "false"},
            {"4", "账号开通", "开通系统账号", "false"},
            {"5", "入职培训", "完成入职培训", "false"},
        };
        for (int i = 0; i < steps.length; i++) {
            repo.save(new OnboardingStep(
                Integer.parseInt(steps[i][0]), steps[i][1], steps[i][2],
                Boolean.parseBoolean(steps[i][3]), i));
        }
        return ResponseEntity.ok(Map.of("success", true, "count", steps.length));
    }
}
