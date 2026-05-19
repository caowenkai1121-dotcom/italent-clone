package com.italent.service;

import com.italent.model.entity.Employee;
import com.italent.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OnboardingService {
    private final EmployeeRepository employeeRepository;

    private static final Set<String> ONBOARDING_STATUSES = Set.of("试用期", "待入职");

    public List<Employee> listOnboarding() {
        return employeeRepository.findAll().stream()
            .filter(e -> e.getEmployeeStatus() != null && ONBOARDING_STATUSES.contains(e.getEmployeeStatus()))
            .collect(Collectors.toList());
    }

    public Employee create(Employee employee) {
        if (employee.getEmployeeStatus() == null) {
            employee.setEmployeeStatus("待入职");
        }
        if (employee.getHireDate() == null) {
            employee.setHireDate(LocalDate.now());
        }
        return employeeRepository.save(employee);
    }

    public Map<String, Object> importFromRecords(List<Map<String, String>> records) {
        List<Employee> created = new ArrayList<>();
        int errors = 0;
        for (Map<String, String> record : records) {
            try {
                Employee emp = new Employee();
                emp.setRealName(record.getOrDefault("realName", record.getOrDefault("name", "")));
                emp.setNickname(record.getOrDefault("nickname", emp.getRealName()));
                emp.setEmail(record.getOrDefault("email", ""));
                emp.setPhone(record.getOrDefault("phone", ""));
                emp.setGender(record.getOrDefault("gender", ""));
                emp.setEmploymentType(record.getOrDefault("employmentType", "正式"));
                emp.setEmployeeStatus("待入职");
                emp.setHireDate(LocalDate.now());
                emp.setCreatedAt(LocalDateTime.now());
                emp.setUpdatedAt(LocalDateTime.now());
                if (record.containsKey("departmentId")) {
                    emp.setDepartmentId(Long.parseLong(record.get("departmentId")));
                }
                if (record.containsKey("positionId")) {
                    emp.setPositionId(Long.parseLong(record.get("positionId")));
                }
                if (record.containsKey("idNumber")) {
                    emp.setIdNumber(record.get("idNumber"));
                    emp.setIdType(record.getOrDefault("idType", "身份证"));
                }
                if (record.containsKey("workLocation")) {
                    emp.setWorkLocation(record.get("workLocation"));
                }
                if (record.containsKey("education")) {
                    emp.setEducation(record.get("education"));
                }
                created.add(employeeRepository.save(emp));
            } catch (Exception e) {
                errors++;
            }
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("count", created.size());
        result.put("errors", errors);
        result.put("data", created);
        return result;
    }
}
