package com.italent.controller;

import com.italent.model.entity.Employee;
import com.italent.model.entity.OnboardingStep;
import com.italent.repository.OnboardingStepRepository;
import com.italent.service.OnboardingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/onboarding")
@RequiredArgsConstructor
public class OnboardingController {
    private final OnboardingService onboardingService;
    private final OnboardingStepRepository onboardingStepRepository;

    @GetMapping
    public ResponseEntity<List<Employee>> list() {
        return ResponseEntity.ok(onboardingService.listOnboarding());
    }

    @PostMapping
    public ResponseEntity<Employee> create(@Valid @RequestBody Employee employee) {
        return ResponseEntity.ok(onboardingService.create(employee));
    }

    @PostMapping("/import")
    public ResponseEntity<Map<String, Object>> importCSV(@RequestBody Map<String, Object> body) {
        if (body.containsKey("records")) {
            @SuppressWarnings("unchecked")
            List<Map<String, String>> records = (List<Map<String, String>>) body.get("records");
            return ResponseEntity.ok(onboardingService.importFromRecords(records));
        }
        return ResponseEntity.badRequest().body(Map.of("error", "Expected 'records' field"));
    }

    @GetMapping("/steps")
    public ResponseEntity<List<OnboardingStep>> steps() {
        return ResponseEntity.ok(onboardingStepRepository.findAllByOrderBySortOrderAsc());
    }
}
