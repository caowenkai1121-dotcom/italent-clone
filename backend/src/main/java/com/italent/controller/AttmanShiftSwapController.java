package com.italent.controller;

import com.italent.model.entity.SwapRequest;
import com.italent.repository.SwapRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attendance/shift-swaps")
@RequiredArgsConstructor
public class AttmanShiftSwapController {

    private final SwapRequestRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<SwapRequest> list = repository.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", list);
        result.put("total", list.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody SwapRequest swap) {
        SwapRequest saved = repository.save(swap);
        return ResponseEntity.ok(Map.of("id", saved.getId()));
    }
}
