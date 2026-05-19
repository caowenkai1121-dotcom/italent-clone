package com.italent.controller;

import com.italent.model.entity.*;
import com.italent.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/attman/filters")
@RequiredArgsConstructor
public class AttmanFilterController {
    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final PositionRepository positionRepository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getFilters() {
        List<Employee> employees = employeeRepository.findAll();
        List<Department> departments = departmentRepository.findByOrderBySortOrderAsc();
        List<Position> positions = positionRepository.findAll();
        Map<String, Object> filters = new LinkedHashMap<>();
        filters.put("employeeNames", employees.stream().map(Employee::getRealName).filter(Objects::nonNull).distinct().sorted().collect(Collectors.toList()));
        filters.put("departments", departments.stream().map(Department::getName).filter(Objects::nonNull).distinct().sorted().collect(Collectors.toList()));
        filters.put("positions", positions.stream().map(Position::getName).filter(Objects::nonNull).distinct().sorted().collect(Collectors.toList()));
        filters.put("personnelCategories", employees.stream().map(Employee::getEmploymentType).filter(Objects::nonNull).distinct().sorted().collect(Collectors.toList()));
        filters.put("employeeStatuses", employees.stream().map(Employee::getEmployeeStatus).filter(Objects::nonNull).distinct().sorted().collect(Collectors.toList()));
        filters.put("workLocations", employees.stream().map(Employee::getWorkLocation).filter(Objects::nonNull).distinct().sorted().collect(Collectors.toList()));
        filters.put("attendanceMethods", List.of("GPS打卡", "WiFi打卡", "考勤机", "蓝牙打卡"));
        filters.put("workHourSystems", List.of("标准工时制", "综合工时制", "不定时工时制"));
        return ResponseEntity.ok(filters);
    }
}
