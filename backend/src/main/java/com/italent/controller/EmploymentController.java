package com.italent.controller;

import com.italent.model.entity.*;
import com.italent.service.EmploymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/employment")
@RequiredArgsConstructor
public class EmploymentController {
    private final EmploymentService service;

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> summary() {
        return ResponseEntity.ok(service.summary());
    }

    @GetMapping("/employees")
    public ResponseEntity<Map<String, Object>> listByFilter(
            @RequestParam(defaultValue = "all") String filter,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(service.listByFilter(filter, page, size, search));
    }

    @PutMapping("/employees/{id}/status")
    public ResponseEntity<Map<String, Object>> updateStatus(
            @PathVariable Long id, @Valid @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(service.updateEmployeeStatus(id,
                body.get("status"), body.get("remark")));
    }

    @GetMapping("/transfers")
    public ResponseEntity<Map<String, Object>> transferList(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(service.transferList(page, size, type, status));
    }

    @PostMapping("/transfers")
    public ResponseEntity<TransferRecord> createTransfer(@Valid @RequestBody TransferRecord record) {
        return ResponseEntity.ok(service.createTransfer(record));
    }

    @PutMapping("/transfers/{id}/status")
    public ResponseEntity<TransferRecord> updateTransferStatus(
            @PathVariable Long id, @Valid @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(service.updateTransferStatus(id, body.get("status")));
    }

    @GetMapping("/records")
    public ResponseEntity<Map<String, Object>> employmentRecords(
            @RequestParam(required = false) Long employeeId) {
        return ResponseEntity.ok(service.employmentRecords(employeeId));
    }

    @PostMapping("/records")
    public ResponseEntity<EmploymentRecord> addRecord(@Valid @RequestBody EmploymentRecord record) {
        return ResponseEntity.ok(service.addEmploymentRecord(record));
    }

    @GetMapping("/reporting-lines")
    public ResponseEntity<Map<String, Object>> reportingLines() {
        return ResponseEntity.ok(service.reportingLines());
    }
}
