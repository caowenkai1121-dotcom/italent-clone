package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.Department;
import com.italent.repository.DepartmentRepository;
import com.italent.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;

    // ==================== CRUD ====================

    public Department get(Long id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + id));
    }

    public List<Department> list() {
        return departmentRepository.findByOrderBySortOrderAsc();
    }

    @Transactional
    public Department create(Department department) {
        department.setId(null);
        department.setCreatedAt(LocalDateTime.now());
        department.setUpdatedAt(LocalDateTime.now());
        return departmentRepository.save(department);
    }

    @Transactional
    public Department update(Long id, Department updated) {
        Department existing = get(id);
        if (updated.getName() != null) existing.setName(updated.getName());
        if (updated.getCode() != null) existing.setCode(updated.getCode());
        if (updated.getParentId() != null) existing.setParentId(updated.getParentId());
        if (updated.getManagerId() != null) existing.setManagerId(updated.getManagerId());
        if (updated.getSortOrder() != null) existing.setSortOrder(updated.getSortOrder());
        existing.setUpdatedAt(LocalDateTime.now());
        return departmentRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        if (!departmentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Department not found with id: " + id);
        }
        departmentRepository.deleteById(id);
    }

    // ==================== Tree Structure ====================

    public List<Map<String, Object>> getTree() {
        List<Department> all = departmentRepository.findAll();
        Map<Long, Long> empCounts = new HashMap<>();
        for (Object[] row : employeeRepository.countByDepartment()) {
            empCounts.put((Long) row[0], (Long) row[1]);
        }
        Map<Long, List<Department>> childrenMap = all.stream()
                .filter(d -> d.getParentId() != null && d.getParentId() != 0)
                .collect(Collectors.groupingBy(Department::getParentId));

        return all.stream()
                .filter(d -> d.getParentId() == null || d.getParentId() == 0)
                .map(d -> buildTreeNode(d, childrenMap, empCounts))
                .collect(Collectors.toList());
    }

    public List<Department> getChildren(Long parentId) {
        return departmentRepository.findByParentId(parentId);
    }

    public List<Department> getTopLevel() {
        return departmentRepository.findByParentIdIsNull();
    }

    // ==================== Helper ====================

    private Map<String, Object> buildTreeNode(Department dept, Map<Long, List<Department>> childrenMap, Map<Long, Long> empCounts) {
        Map<String, Object> node = new HashMap<>();
        node.put("id", dept.getId());
        node.put("name", dept.getName());
        node.put("code", dept.getCode());
        node.put("parentId", dept.getParentId());
        node.put("managerId", dept.getManagerId());
        node.put("sortOrder", dept.getSortOrder());
        node.put("employeeCount", empCounts.getOrDefault(dept.getId(), 0L));

        List<Department> children = childrenMap.getOrDefault(dept.getId(), List.of());
        node.put("children", children.stream()
                .map(c -> buildTreeNode(c, childrenMap, empCounts))
                .collect(Collectors.toList()));
        return node;
    }
}
