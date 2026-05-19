package com.italent.controller;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.ScheduleGroup;
import com.italent.repository.ScheduleGroupRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/schedules/groups")
@RequiredArgsConstructor
public class ScheduleGroupController {

    private final ScheduleGroupRepository groupRepo;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<ScheduleGroup> groups = groupRepo.findAll();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("data", groups);
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody ScheduleGroup group) {
        ScheduleGroup saved = groupRepo.save(group);
        return ResponseEntity.ok(Map.of("id", saved.getId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody ScheduleGroup group) {
        ScheduleGroup existing = groupRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ScheduleGroup not found"));
        if (group.getName() != null) existing.setName(group.getName());
        if (group.getDescription() != null) existing.setDescription(group.getDescription());
        if (group.getDepartmentName() != null) existing.setDepartmentName(group.getDepartmentName());
        if (group.getLeader() != null) existing.setLeader(group.getLeader());
        if (group.getScheduleCount() != null) existing.setScheduleCount(group.getScheduleCount());
        groupRepo.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        groupRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
