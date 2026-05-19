package com.italent.controller;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.Department;
import com.italent.model.entity.Position;
import com.italent.repository.DepartmentRepository;
import com.italent.repository.EmployeeRepository;
import com.italent.repository.PositionRepository;
import com.italent.service.DepartmentService;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/organization")
@RequiredArgsConstructor
public class OrganizationController {
    private final DepartmentService deptService;
    private final PositionRepository positionRepo;
    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;

    @GetMapping("/tree")
    public ResponseEntity<List<Map<String, Object>>> tree() { return ResponseEntity.ok(deptService.getTree()); }

    @GetMapping("/management")
    public ResponseEntity<Map<String, Object>> management() {
        return ResponseEntity.ok(Map.of("departments", deptService.list(), "totalEmployees", employeeRepository.count()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Department> getById(@PathVariable Long id) { return ResponseEntity.ok(deptService.get(id)); }

    @PostMapping
    public ResponseEntity<Department> create(@Valid @RequestBody Department d) { return ResponseEntity.ok(deptService.create(d)); }

    @PutMapping("/{id}")
    public ResponseEntity<Department> update(@PathVariable Long id, @Valid @RequestBody Department d) { return ResponseEntity.ok(deptService.update(id, d)); }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) { deptService.delete(id); return ResponseEntity.ok(Map.of("success", true)); }

    @GetMapping("/departments")
    public ResponseEntity<List<Department>> departments() { return ResponseEntity.ok(deptService.list()); }

    @GetMapping("/departments/{id}")
    public ResponseEntity<Department> getDept(@PathVariable Long id) { return ResponseEntity.ok(deptService.get(id)); }

    @PostMapping("/departments")
    public ResponseEntity<Department> createDept(@Valid @RequestBody Department d) { return ResponseEntity.ok(deptService.create(d)); }

    @PutMapping("/departments/{id}")
    public ResponseEntity<Department> updateDept(@PathVariable Long id, @Valid @RequestBody Department d) { return ResponseEntity.ok(deptService.update(id, d)); }

    @DeleteMapping("/departments/{id}")
    public ResponseEntity<Map<String, Object>> deleteDept(@PathVariable Long id) { deptService.delete(id); return ResponseEntity.ok(Map.of("success", true)); }

    @GetMapping("/positions")
    public ResponseEntity<List<Position>> positions() { return ResponseEntity.ok(positionRepo.findAll()); }

    @PostMapping("/positions")
    public ResponseEntity<Position> createPosition(@Valid @RequestBody Position p) { return ResponseEntity.ok(positionRepo.save(p)); }

    @PutMapping("/positions/{id}")
    public ResponseEntity<Position> updatePosition(@PathVariable Long id, @Valid @RequestBody Position p) {
        Position existing = positionRepo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Position not found"));
        if (p.getName() != null) existing.setName(p.getName());
        if (p.getDepartmentId() != null) existing.setDepartmentId(p.getDepartmentId());
        if (p.getRank() != null) existing.setRank(p.getRank());
        if (p.getCategory() != null) existing.setCategory(p.getCategory());
        if (p.getCode() != null) existing.setCode(p.getCode());
        if (p.getStatus() != null) existing.setStatus(p.getStatus());
        return ResponseEntity.ok(positionRepo.save(existing));
    }

    @DeleteMapping("/positions/{id}")
    public ResponseEntity<Map<String, Object>> deletePosition(@PathVariable Long id) { positionRepo.deleteById(id); return ResponseEntity.ok(Map.of("success", true)); }

    @PutMapping("/reorder")
    public ResponseEntity<Map<String, Object>> reorder(@RequestBody List<ReorderItem> items) {
        for (ReorderItem item : items) {
            Department dept = departmentRepository.findById(item.getId()).orElse(null);
            if (dept != null) {
                if (item.getParentId() != null) dept.setParentId(item.getParentId());
                if (item.getSortOrder() != null) dept.setSortOrder(item.getSortOrder());
                departmentRepository.save(dept);
            }
        }
        return ResponseEntity.ok(Map.of("success", true));
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    static class ReorderItem {
        private Long id;
        private Long parentId;
        private Integer sortOrder;
    }
}
