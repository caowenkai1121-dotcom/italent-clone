package com.italent.controller;

import com.italent.model.entity.ApprovalDelegate;
import com.italent.repository.ApprovalDelegateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/approval/delegates")
@RequiredArgsConstructor
public class ApprovalDelegateController {
    private final ApprovalDelegateRepository repo;

    @GetMapping
    public ResponseEntity<List<ApprovalDelegate>> list() { return ResponseEntity.ok(repo.findAll()); }

    @PostMapping
    @Transactional
    public ResponseEntity<ApprovalDelegate> create(@Valid @RequestBody ApprovalDelegate d) { return ResponseEntity.ok(repo.save(d)); }

    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<ApprovalDelegate> update(@PathVariable Long id, @Valid @RequestBody ApprovalDelegate data) {
        ApprovalDelegate r = repo.findById(id).orElseThrow();
        if (data.getDelegator() != null) r.setDelegator(data.getDelegator());
        if (data.getDelegate() != null) r.setDelegate(data.getDelegate());
        if (data.getStartDate() != null) r.setStartDate(data.getStartDate());
        if (data.getEndDate() != null) r.setEndDate(data.getEndDate());
        if (data.getTypes() != null) r.setTypes(data.getTypes());
        if (data.getStatus() != null) r.setStatus(data.getStatus());
        return ResponseEntity.ok(repo.save(r));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
