package com.italent.controller;

import com.italent.model.entity.CampusJob;
import com.italent.repository.CampusJobRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/campus-jobs")
@RequiredArgsConstructor
public class CampusJobController {
    private final CampusJobRepository campusJobRepository;

    @GetMapping
    public ResponseEntity<List<CampusJob>> list() {
        return ResponseEntity.ok(campusJobRepository.findAll());
    }

    @PostMapping
    public ResponseEntity<CampusJob> create(@Valid @RequestBody CampusJob entity) {
        return ResponseEntity.ok(campusJobRepository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody CampusJob entity) {
        CampusJob existing = campusJobRepository.findById(id).orElseThrow();
        if (entity.getTitle() != null) existing.setTitle(entity.getTitle());
        if (entity.getDepartment() != null) existing.setDepartment(entity.getDepartment());
        if (entity.getLocation() != null) existing.setLocation(entity.getLocation());
        if (entity.getQuota() != null) existing.setQuota(entity.getQuota());
        if (entity.getApplicants() != null) existing.setApplicants(entity.getApplicants());
        if (entity.getStatus() != null) existing.setStatus(entity.getStatus());
        campusJobRepository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        campusJobRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
