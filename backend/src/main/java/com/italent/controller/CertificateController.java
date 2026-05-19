package com.italent.controller;

import com.italent.model.entity.Certificate;
import com.italent.repository.CertificateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/certificates")
@RequiredArgsConstructor
public class CertificateController {
    private final CertificateRepository certificateRepository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) Long employeeId) {
        List<Certificate> certificates;
        if (employeeId != null) {
            certificates = certificateRepository.findByEmployeeIdOrderByCreatedAtDesc(employeeId);
        } else {
            certificates = certificateRepository.findAll();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", certificates);
        result.put("total", certificates.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/seed")
    @Transactional
    public ResponseEntity<Map<String, Object>> seed() {
        if (certificateRepository.count() > 0) return ResponseEntity.ok(Map.of("count", 0, "message", "already seeded"));
        String[][] data = {
            {"PMP项目管理认证", "PMI", "2025", "1"},
            {"AWS Solutions Architect", "Amazon", "2024", "1"},
            {"信息系统项目管理师", "人社部", "2023", "1"},
        };
        for (String[] row : data) {
            certificateRepository.save(Certificate.builder()
                .name(row[0])
                .org(row[1])
                .year(row[2])
                .employeeId(Long.parseLong(row[3]))
                .build());
        }
        return ResponseEntity.ok(Map.of("count", data.length));
    }

    @PostMapping
    public ResponseEntity<Certificate> create(@Valid @RequestBody Certificate entity) {
        return ResponseEntity.ok(certificateRepository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody Certificate entity) {
        Certificate existing = certificateRepository.findById(id).orElseThrow();
        if (entity.getName() != null) existing.setName(entity.getName());
        if (entity.getOrg() != null) existing.setOrg(entity.getOrg());
        if (entity.getYear() != null) existing.setYear(entity.getYear());
        if (entity.getEmployeeId() != null) existing.setEmployeeId(entity.getEmployeeId());
        if (entity.getCreatedAt() != null) existing.setCreatedAt(entity.getCreatedAt());
        certificateRepository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        certificateRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
