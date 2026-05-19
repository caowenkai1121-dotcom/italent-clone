package com.italent.controller;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.OvertimeRecord;
import com.italent.repository.OvertimeRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance/overtime")
@RequiredArgsConstructor
public class OvertimeRecordController {

    private final OvertimeRecordRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) String status,
                                                     @RequestParam(required = false) String department) {
        List<OvertimeRecord> list;
        if (status != null) {
            list = repository.findByStatus(status);
        } else if (department != null) {
            list = repository.findByDepartment(department);
        } else {
            list = repository.findAll();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", list);
        result.put("total", list.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody OvertimeRecord record) {
        OvertimeRecord saved = repository.save(record);
        return ResponseEntity.ok(Map.of("id", saved.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OvertimeRecord> get(@PathVariable Long id) {
        return ResponseEntity.ok(repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("OvertimeRecord not found")));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody OvertimeRecord record) {
        OvertimeRecord existing = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("OvertimeRecord not found"));
        if (record.getApplicantName() != null) existing.setApplicantName(record.getApplicantName());
        if (record.getDepartment() != null) existing.setDepartment(record.getDepartment());
        if (record.getOvertimeDate() != null) existing.setOvertimeDate(record.getOvertimeDate());
        if (record.getStartTime() != null) existing.setStartTime(record.getStartTime());
        if (record.getEndTime() != null) existing.setEndTime(record.getEndTime());
        if (record.getHours() != null) existing.setHours(record.getHours());
        if (record.getOvertimeType() != null) existing.setOvertimeType(record.getOvertimeType());
        if (record.getStatus() != null) existing.setStatus(record.getStatus());
        if (record.getReason() != null) existing.setReason(record.getReason());
        repository.save(existing);
        return ResponseEntity.ok(Map.of("id", existing.getId(), "message", "更新成功"));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        if (!repository.existsById(id)) throw new ResourceNotFoundException("OvertimeRecord not found");
        repository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "删除成功"));
    }
}
