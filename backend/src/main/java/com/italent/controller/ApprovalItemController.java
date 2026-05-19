package com.italent.controller;

import com.italent.model.entity.ApprovalItem;
import com.italent.repository.ApprovalItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/approval/items")
@RequiredArgsConstructor
public class ApprovalItemController {
    private final ApprovalItemRepository repo;

    @GetMapping
    public ResponseEntity<List<ApprovalItem>> list() { return ResponseEntity.ok(repo.findAll()); }

    @PostMapping
    @Transactional
    public ResponseEntity<ApprovalItem> create(@Valid @RequestBody ApprovalItem item) { return ResponseEntity.ok(repo.save(item)); }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApprovalItem> update(@PathVariable Long id, @Valid @RequestBody ApprovalItem data) {
        ApprovalItem r = repo.findById(id).orElseThrow();
        if (data.getType() != null) r.setType(data.getType());
        if (data.getStatus() != null) r.setStatus(data.getStatus());
        if (data.getTitle() != null) r.setTitle(data.getTitle());
        if (data.getApplicant() != null) r.setApplicant(data.getApplicant());
        if (data.getDept() != null) r.setDept(data.getDept());
        if (data.getTime() != null) r.setTime(data.getTime());
        if (data.getUrgency() != null) r.setUrgency(data.getUrgency());
        return ResponseEntity.ok(repo.save(r));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
