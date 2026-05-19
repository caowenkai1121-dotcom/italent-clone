package com.italent.controller;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.SwapRequest;
import com.italent.repository.SwapRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/schedules/swaps")
@RequiredArgsConstructor
public class SwapRequestController {

    private final SwapRequestRepository swapRepo;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<SwapRequest> swaps = swapRepo.findAll();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("data", swaps);
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody SwapRequest swap) {
        SwapRequest saved = swapRepo.save(swap);
        return ResponseEntity.ok(Map.of("id", saved.getId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody SwapRequest swap) {
        SwapRequest existing = swapRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SwapRequest not found"));
        if (swap.getApplicantName() != null) existing.setApplicantName(swap.getApplicantName());
        if (swap.getOriginalSchedule() != null) existing.setOriginalSchedule(swap.getOriginalSchedule());
        if (swap.getTargetSchedule() != null) existing.setTargetSchedule(swap.getTargetSchedule());
        if (swap.getSwapDate() != null) existing.setSwapDate(swap.getSwapDate());
        if (swap.getRequesterId() != null) existing.setRequesterId(swap.getRequesterId());
        if (swap.getTargetId() != null) existing.setTargetId(swap.getTargetId());
        if (swap.getDate() != null) existing.setDate(swap.getDate());
        if (swap.getReason() != null) existing.setReason(swap.getReason());
        if (swap.getStatus() != null) existing.setStatus(swap.getStatus());
        swapRepo.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        swapRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
