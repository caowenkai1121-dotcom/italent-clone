package com.italent.controller;

import com.italent.model.entity.RecruitDemand;
import com.italent.service.RecruitDemandService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recruit/demands")
@RequiredArgsConstructor
public class RecruitDemandController {
    private final RecruitDemandService service;

    @GetMapping
    public ResponseEntity<List<RecruitDemand>> list(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(service.list(employeeId, status));
    }

    @PostMapping
    public ResponseEntity<RecruitDemand> create(@Valid @RequestBody RecruitDemand r) {
        return ResponseEntity.ok(service.create(r));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RecruitDemand> update(@PathVariable Long id, @Valid @RequestBody RecruitDemand r) {
        return ResponseEntity.ok(service.update(id, r));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
