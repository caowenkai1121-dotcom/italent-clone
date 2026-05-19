package com.italent.controller;

import com.italent.model.entity.Shift;
import com.italent.service.ShiftService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/shifts")
@RequiredArgsConstructor
public class ShiftController {
    private final ShiftService service;

    @GetMapping
    public ResponseEntity<List<Shift>> list() { return ResponseEntity.ok(service.list()); }

    @GetMapping("/{id}")
    public ResponseEntity<Shift> get(@PathVariable Long id) { return ResponseEntity.ok(service.get(id)); }

    @PostMapping
    public ResponseEntity<Shift> create(@Valid @RequestBody Shift shift) { return ResponseEntity.ok(service.create(shift)); }

    @PutMapping("/{id}")
    public ResponseEntity<Shift> update(@PathVariable Long id, @Valid @RequestBody Shift shift) { return ResponseEntity.ok(service.update(id, shift)); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) { service.delete(id); return ResponseEntity.ok(Map.of("success", true)); }
}
