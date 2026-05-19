package com.italent.controller;

import com.italent.model.entity.LeaveRecord;
import com.italent.service.LeaveService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance/leaves")
@RequiredArgsConstructor
public class AttendanceLeaveController {
    private final LeaveService service;

    @GetMapping
    public ResponseEntity<List<LeaveRecord>> list(@RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) String status) {
        return ResponseEntity.ok(service.list(employeeId, status));
    }

    @PostMapping
    public ResponseEntity<LeaveRecord> create(@Valid @RequestBody LeaveRecord r) {
        return ResponseEntity.ok(service.create(r));
    }

    @PutMapping("/{id}")
    public ResponseEntity<LeaveRecord> update(@PathVariable Long id, @Valid @RequestBody LeaveRecord record) {
        return ResponseEntity.ok(service.update(id, record));
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<LeaveRecord> approve(@PathVariable Long id) {
        return ResponseEntity.ok(service.approve(id));
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        List<LeaveRecord> records = new java.util.ArrayList<>();
        List<String> types = List.of("年假", "事假", "病假", "婚假", "产假", "陪产假", "丧假", "调休", "工伤假", "其他");
        for (int i = 0; i < 10; i++) {
            LeaveRecord r = LeaveRecord.builder()
                    .employeeId(1L)
                    .leaveType(types.get(i))
                    .startDate(java.time.LocalDate.now().plusDays(i))
                    .endDate(java.time.LocalDate.now().plusDays(i))
                    .days(1.0 + i)
                    .reason("sample reason " + (i + 1))
                    .status("pending")
                    .build();
            records.add(service.create(r));
        }
        return ResponseEntity.ok(Map.of("success", true, "count", records.size()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
