package com.italent.controller;

import com.italent.model.entity.BusinessRule;
import com.italent.repository.BusinessRuleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/business-rules")
@RequiredArgsConstructor
public class BusinessRuleController {
    private final BusinessRuleRepository repo;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<BusinessRule> data = repo.findAll();
        return ResponseEntity.ok(Map.of("data", data));
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody BusinessRule r) {
        r.setId(null);
        r.setCreatedAt(LocalDateTime.now());
        return ResponseEntity.ok(Map.of("id", repo.save(r).getId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody BusinessRule r) {
        var opt = repo.findById(id);
        if (opt.isEmpty()) return ResponseEntity.notFound().build();
        BusinessRule existing = opt.get();
        if (r.getName() != null) existing.setName(r.getName());
        if (r.getRuleType() != null) existing.setRuleType(r.getRuleType());
        if (r.getContent() != null) existing.setContent(r.getContent());
        if (r.getDescription() != null) existing.setDescription(r.getDescription());
        existing.setPriority(r.getPriority());
        existing.setEnabled(r.isEnabled());
        repo.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
