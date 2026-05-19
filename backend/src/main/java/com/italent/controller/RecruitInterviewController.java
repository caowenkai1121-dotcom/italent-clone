package com.italent.controller;

import com.italent.model.entity.RecruitInterview;
import com.italent.service.RecruitInterviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recruit/interviews")
@RequiredArgsConstructor
public class RecruitInterviewController {
    private final RecruitInterviewService service;

    @GetMapping
    public ResponseEntity<List<RecruitInterview>> list(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String interviewer) {
        return ResponseEntity.ok(service.list(status, interviewer));
    }

    @PostMapping
    public ResponseEntity<RecruitInterview> create(@Valid @RequestBody RecruitInterview r) {
        return ResponseEntity.ok(service.create(r));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RecruitInterview> update(@PathVariable Long id, @Valid @RequestBody RecruitInterview r) {
        return ResponseEntity.ok(service.update(id, r));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
