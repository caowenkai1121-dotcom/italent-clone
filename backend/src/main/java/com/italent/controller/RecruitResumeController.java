package com.italent.controller;

import com.italent.model.entity.RecruitResume;
import com.italent.service.RecruitResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recruit/resumes")
@RequiredArgsConstructor
public class RecruitResumeController {
    private final RecruitResumeService service;

    @GetMapping
    public ResponseEntity<List<RecruitResume>> list(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(service.list(status, search));
    }

    @PostMapping
    public ResponseEntity<RecruitResume> create(@Valid @RequestBody RecruitResume r) {
        return ResponseEntity.ok(service.create(r));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RecruitResume> update(@PathVariable Long id, @Valid @RequestBody RecruitResume r) {
        return ResponseEntity.ok(service.update(id, r));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
