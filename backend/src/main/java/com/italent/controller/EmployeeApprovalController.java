package com.italent.controller;

import com.italent.service.ApprovalService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/employee-approvals")
@RequiredArgsConstructor
public class EmployeeApprovalController {
    private final ApprovalService approvalService;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long employeeId) {
        return ResponseEntity.ok(approvalService.list(page, size, status, employeeId));
    }

    @PostMapping
    public ResponseEntity<?> submit(@RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(approvalService.submit(body));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<Map<String, Object>> approve(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(approvalService.approve(id, body));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<Map<String, Object>> reject(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        return ResponseEntity.ok(approvalService.reject(id, body));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats() {
        return ResponseEntity.ok(approvalService.stats());
    }

    @PostMapping("/batch-approve")
    public ResponseEntity<Map<String, Object>> batchApprove(@RequestBody Map<String, Object> body) {
        @SuppressWarnings("unchecked")
        List<Long> ids = ((List<Integer>) body.get("ids")).stream().map(Integer::longValue).collect(java.util.stream.Collectors.toList());
        return ResponseEntity.ok(approvalService.batchApprove(ids, body));
    }

    @PostMapping("/batch-reject")
    public ResponseEntity<Map<String, Object>> batchReject(@RequestBody Map<String, Object> body) {
        @SuppressWarnings("unchecked")
        List<Long> ids = ((List<Integer>) body.get("ids")).stream().map(Integer::longValue).collect(java.util.stream.Collectors.toList());
        return ResponseEntity.ok(approvalService.batchReject(ids, body));
    }
}
