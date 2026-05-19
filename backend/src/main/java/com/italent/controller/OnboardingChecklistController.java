package com.italent.controller;

import com.italent.model.entity.OnboardingChecklist;
import com.italent.repository.OnboardingChecklistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/onboarding-checklist")
@RequiredArgsConstructor
public class OnboardingChecklistController {

    private final OnboardingChecklistRepository repository;

    @GetMapping
    public ResponseEntity<List<OnboardingChecklist>> list(@RequestParam(required = false) Long employeeId) {
        if (employeeId != null) {
            return ResponseEntity.ok(repository.findByEmployeeId(employeeId));
        }
        return ResponseEntity.ok(repository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<OnboardingChecklist> get(@PathVariable Long id) {
        return repository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<OnboardingChecklist> create(@Valid @RequestBody OnboardingChecklist item) {
        item.setId(null);
        item.setCreatedAt(LocalDateTime.now());
        return ResponseEntity.ok(repository.save(item));
    }

    @PutMapping("/{id}")
    public ResponseEntity<OnboardingChecklist> update(@PathVariable Long id, @Valid @RequestBody OnboardingChecklist updated) {
        return repository.findById(id).map(existing -> {
            if (updated.getEmployeeId() != null) existing.setEmployeeId(updated.getEmployeeId());
            if (updated.getTaskName() != null) existing.setTaskName(updated.getTaskName());
            if (updated.getCategory() != null) existing.setCategory(updated.getCategory());
            if (updated.getStatus() != null) existing.setStatus(updated.getStatus());
            if (updated.getDueDate() != null) existing.setDueDate(updated.getDueDate());
            if (updated.getCompletedDate() != null) existing.setCompletedDate(updated.getCompletedDate());
            if (updated.getAssignee() != null) existing.setAssignee(updated.getAssignee());
            if (updated.getRemark() != null) existing.setRemark(updated.getRemark());
            return ResponseEntity.ok(repository.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Boolean>> delete(@PathVariable Long id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return ResponseEntity.ok(Map.of("success", true));
        }
        return ResponseEntity.notFound().build();
    }
}
