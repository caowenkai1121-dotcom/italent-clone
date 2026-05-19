package com.italent.service;

import com.italent.model.entity.Department;
import com.italent.model.entity.Employee;
import com.italent.repository.DepartmentRepository;
import com.italent.repository.EmployeeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AnalyticsServiceTest {

    @Mock private EmployeeRepository employeeRepository;
    @Mock private DepartmentRepository departmentRepository;

    @InjectMocks
    private AnalyticsService analyticsService;

    private Employee emp1, emp2, emp3;
    private Department dept1, dept2;

    @BeforeEach
    void setUp() {
        dept1 = new Department(); dept1.setId(1L); dept1.setName("技术部"); dept1.setSortOrder(1);
        dept2 = new Department(); dept2.setId(2L); dept2.setName("产品部"); dept2.setSortOrder(2);

        emp1 = new Employee();
        emp1.setId(1L); emp1.setRealName("张三"); emp1.setGender("男");
        emp1.setEmploymentType("内部员工"); emp1.setEmployeeStatus("在职");
        emp1.setDepartmentId(1L); emp1.setBirthday(LocalDate.of(1990, 5, 15));
        emp1.setHireDate(LocalDate.of(2020, 1, 10));

        emp2 = new Employee();
        emp2.setId(2L); emp2.setRealName("李四"); emp2.setGender("女");
        emp2.setEmploymentType("实习生"); emp2.setEmployeeStatus("在职");
        emp2.setDepartmentId(1L); emp2.setBirthday(LocalDate.of(1998, 8, 20));
        emp2.setHireDate(LocalDate.of(2023, 6, 1));

        emp3 = new Employee();
        emp3.setId(3L); emp3.setRealName("王五"); emp3.setGender("男");
        emp3.setEmploymentType("内部员工"); emp3.setEmployeeStatus("离职");
        emp3.setDepartmentId(2L); emp3.setBirthday(LocalDate.of(1960, 1, 1));
        emp3.setHireDate(LocalDate.of(2018, 3, 15));
        emp3.setLeaveDate(LocalDate.of(2025, 12, 31));
    }

    @Test
    void ageGroups() {
        when(employeeRepository.findAll()).thenReturn(List.of(emp1, emp2, emp3));
        Map<String, Object> result = analyticsService.ageGroups();
        assertEquals(3, result.get("total"));
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> data = (List<Map<String, Object>>) result.get("data");
        assertEquals(5, data.size());
        assertTrue(data.get(0).containsKey("label"));
        assertTrue(data.get(0).containsKey("count"));
        assertTrue(data.get(0).containsKey("percentage"));
    }

    @Test
    void fullAnalytics() {
        when(employeeRepository.findAll()).thenReturn(List.of(emp1, emp2, emp3));
        when(departmentRepository.findByOrderBySortOrderAsc()).thenReturn(List.of(dept1, dept2));
        Map<String, Object> result = analyticsService.fullAnalytics();
        assertEquals(3, result.get("total"));
        assertEquals(2, result.get("departmentCount"));
        assertEquals(2L, result.get("maleCount"));
        assertEquals(1L, result.get("femaleCount"));
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> deptDist = (List<Map<String, Object>>) result.get("departmentDistribution");
        assertEquals(2, deptDist.size());
    }

    @Test
    void trend() {
        when(employeeRepository.findAll()).thenReturn(List.of(emp1, emp2, emp3));
        Map<String, Object> result = analyticsService.trend();
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> months = (List<Map<String, Object>>) result.get("data");
        assertEquals(12, months.size());
        Map<String, Object> latest = months.get(months.size() - 1);
        assertTrue(latest.containsKey("month"));
        assertTrue(latest.containsKey("hired"));
        assertTrue(latest.containsKey("left"));
    }

    @Test
    void turnover() {
        when(employeeRepository.findAll()).thenReturn(List.of(emp1, emp2, emp3));
        when(departmentRepository.findByOrderBySortOrderAsc()).thenReturn(List.of(dept1, dept2));
        Map<String, Object> result = analyticsService.turnover();
        assertTrue(result.containsKey("totalRate"));
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> types = (List<Map<String, Object>>) result.get("types");
        assertFalse(types.isEmpty());
    }

    @Test
    void summary() {
        when(employeeRepository.findAll()).thenReturn(List.of(emp1, emp2, emp3));
        when(departmentRepository.findByOrderBySortOrderAsc()).thenReturn(List.of(dept1, dept2));
        Map<String, Object> result = analyticsService.summary();
        assertEquals(3, result.get("total"));
        assertEquals(2L, result.get("active"));
        assertEquals(1L, result.get("resigned"));
        assertEquals(2, result.get("departmentCount"));
    }

    @Test
    void departmentDistribution() {
        when(employeeRepository.findAll()).thenReturn(List.of(emp1, emp2, emp3));
        when(departmentRepository.findByOrderBySortOrderAsc()).thenReturn(List.of(dept1, dept2));
        Map<String, Object> result = analyticsService.departmentDistribution();
        assertEquals(3, result.get("total"));
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> data = (List<Map<String, Object>>) result.get("data");
        assertEquals(2, data.size());
    }

    @Test
    void distributionEmploymentType() {
        when(employeeRepository.findAll()).thenReturn(List.of(emp1, emp2, emp3));
        Map<String, Object> result = analyticsService.distribution("employment-type");
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> data = (List<Map<String, Object>>) result.get("data");
        assertEquals(4, data.size());
        assertTrue(data.get(0).containsKey("percentage"));
    }

    @Test
    void distributionGender() {
        when(employeeRepository.findAll()).thenReturn(List.of(emp1, emp2, emp3));
        Map<String, Object> result = analyticsService.distribution("gender");
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> data = (List<Map<String, Object>>) result.get("data");
        assertEquals(2, data.size());
        assertTrue(data.get(0).containsKey("percentage"));
    }
}
