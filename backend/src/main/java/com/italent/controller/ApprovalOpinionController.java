package com.italent.controller;

import com.italent.model.entity.ApprovalOpinion;
import com.italent.repository.ApprovalOpinionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/approval/opinions")
@RequiredArgsConstructor
public class ApprovalOpinionController {
    private final ApprovalOpinionRepository repo;

    @GetMapping
    public ResponseEntity<List<ApprovalOpinion>> list() { return ResponseEntity.ok(repo.findAll()); }

    @PostMapping
    @Transactional
    public ResponseEntity<ApprovalOpinion> create(@Valid @RequestBody ApprovalOpinion o) { return ResponseEntity.ok(repo.save(o)); }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApprovalOpinion> update(@PathVariable Long id, @Valid @RequestBody ApprovalOpinion data) {
        ApprovalOpinion r = repo.findById(id).orElseThrow();
        if (data.getText() != null) r.setText(data.getText());
        if (data.getCategory() != null) r.setCategory(data.getCategory());
        if (data.getUsedCount() != null) r.setUsedCount(data.getUsedCount());
        return ResponseEntity.ok(repo.save(r));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
