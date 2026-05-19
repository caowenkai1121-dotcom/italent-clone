package com.italent.service;

import com.italent.model.entity.Contract;
import com.italent.model.entity.Department;
import com.italent.model.entity.Employee;
import com.italent.repository.ContractRepository;
import com.italent.repository.DepartmentRepository;
import com.italent.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.Period;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AnalyticsService {
    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final ContractRepository contractRepository;

    public Map<String, Object> ageGroups() {
        List<Employee> employees = employeeRepository.findAll();
        int total = employees.size();
        int under25 = 0, age26to30 = 0, age31to35 = 0, age36to40 = 0, over40 = 0;
        LocalDate now = LocalDate.now();
        for (Employee emp : employees) {
            if (emp.getBirthday() == null) continue;
            int age = Period.between(emp.getBirthday(), now).getYears();
            if (age <= 25) under25++;
            else if (age <= 30) age26to30++;
            else if (age <= 35) age31to35++;
            else if (age <= 40) age36to40++;
            else over40++;
        }
        List<Map<String, Object>> groups = new ArrayList<>();
        String[] labels = {"25岁以下", "26-30岁", "31-35岁", "36-40岁", "40岁以上"};
        int[] counts = {under25, age26to30, age31to35, age36to40, over40};
        for (int i = 0; i < labels.length; i++) {
            Map<String, Object> group = new LinkedHashMap<>();
            group.put("label", labels[i]);
            group.put("count", counts[i]);
            group.put("percentage", total > 0 ? Math.round(counts[i] * 1000.0 / total) / 10.0 : 0);
            groups.add(group);
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", groups);
        result.put("total", total);
        return result;
    }

    public Map<String, Object> fullAnalytics() {
        List<Employee> employees = employeeRepository.findAll();
        List<Department> departments = departmentRepository.findByOrderBySortOrderAsc();
        int total = employees.size();
        List<Map<String, Object>> deptDist = departments.stream()
            .map(dept -> {
                long count = employees.stream().filter(e -> dept.getId().equals(e.getDepartmentId())).count();
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("name", dept.getName());
                item.put("count", count);
                item.put("percentage", total > 0 ? Math.round(count * 1000.0 / total) / 10.0 : 0);
                return item;
            })
            .filter(item -> (long) item.get("count") > 0)
            .collect(Collectors.toList());

        String[] types = {"内部员工", "实习生", "劳务人员", "外部人员"};
        List<Map<String, Object>> typeDist = Arrays.stream(types)
            .map(t -> {
                long count = employees.stream().filter(e -> t.equals(e.getEmploymentType())).count();
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("name", t); item.put("count", count);
                item.put("percentage", total > 0 ? Math.round(count * 1000.0 / total) / 10.0 : 0);
                return item;
            }).collect(Collectors.toList());

        long male = employees.stream().filter(e -> "男".equals(e.getGender())).count();
        long female = employees.stream().filter(e -> "女".equals(e.getGender())).count();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("total", total);
        result.put("departmentCount", departments.size());
        result.put("maleCount", male);
        result.put("femaleCount", female);
        result.put("departmentDistribution", deptDist);
        result.put("typeDistribution", typeDist);
        return result;
    }

    public Map<String, Object> trend() {
        List<Employee> employees = employeeRepository.findAll();
        LocalDate now = LocalDate.now();
        List<Map<String, Object>> months = new ArrayList<>();
        int runningTotal = employees.size();
        for (int i = 11; i >= 0; i--) {
            LocalDate monthStart = now.minusMonths(i).withDayOfMonth(1);
            LocalDate monthEnd = monthStart.plusMonths(1).minusDays(1);
            String monthLabel = String.format("%d-%02d", monthStart.getYear(), monthStart.getMonthValue());
            int hired = (int) employees.stream()
                .filter(e -> e.getHireDate() != null && !e.getHireDate().isBefore(monthStart) && !e.getHireDate().isAfter(monthEnd))
                .count();
            int leftThisMonth = (int) employees.stream()
                .filter(e -> e.getLeaveDate() != null && !e.getLeaveDate().isBefore(monthStart) && !e.getLeaveDate().isAfter(monthEnd))
                .count();
            runningTotal = runningTotal - hired + leftThisMonth;
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("month", monthLabel);
            item.put("hired", hired);
            item.put("left", leftThisMonth);
            item.put("netGrowth", hired - leftThisMonth);
            item.put("total", Math.max(0, runningTotal));
            months.add(item);
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", months);
        return result;
    }

    public Map<String, Object> turnover() {
        List<Employee> employees = employeeRepository.findAll();
        int total = employees.size();
        long leftCount = employees.stream().filter(e -> "离职".equals(e.getEmployeeStatus())).count();
        double rate = total > 0 ? Math.round(leftCount * 1000.0 / total) / 10.0 : 0;

        long voluntaryCount = employees.stream().filter(e -> "离职".equals(e.getEmployeeStatus()) && e.getLeaveDate() != null).count();
        long probationCount = employees.stream().filter(e -> "离职".equals(e.getEmployeeStatus()) && e.getLeaveDate() != null && e.getHireDate() != null && e.getHireDate().plusMonths(6).isAfter(e.getLeaveDate())).count();
        long retiredCount = employees.stream().filter(e -> "退休".equals(e.getEmployeeStatus())).count();

        List<Map<String, Object>> types = new ArrayList<>();
        String[][] typeLabels = {{"主动离职", String.valueOf(Math.max(0, voluntaryCount - probationCount))}, {"试用期离职", String.valueOf(probationCount)}, {"退休", String.valueOf(retiredCount)}};
        for (String[] tl : typeLabels) {
            long tc = Long.parseLong(tl[1]);
            Map<String, Object> t = new LinkedHashMap<>();
            t.put("type", tl[0]);
            t.put("count", tc);
            t.put("percentage", leftCount > 0 ? Math.round(tc * 1000.0 / leftCount) / 10.0 : 0);
            types.add(t);
        }

        List<Map<String, Object>> deptRates = departmentRepository.findByOrderBySortOrderAsc().stream()
            .map(dept -> {
                long deptTotal = employees.stream().filter(e -> dept.getId().equals(e.getDepartmentId())).count();
                long deptLeft = employees.stream().filter(e -> dept.getId().equals(e.getDepartmentId()) && "离职".equals(e.getEmployeeStatus())).count();
                Map<String, Object> dr = new LinkedHashMap<>();
                dr.put("dept", dept.getName());
                dr.put("rate", deptTotal > 0 ? Math.round(deptLeft * 1000.0 / deptTotal) / 10.0 : 0);
                return dr;
            }).collect(Collectors.toList());

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalRate", rate);
        result.put("types", types);
        result.put("deptRates", deptRates);
        return result;
    }

    public Map<String, Object> summary() {
        List<Employee> employees = employeeRepository.findAll();
        int total = employees.size();
        long active = employees.stream().filter(e -> !"离职".equals(e.getEmployeeStatus())).count();
        long resigned = employees.stream().filter(e -> "离职".equals(e.getEmployeeStatus())).count();
        int departmentCount = departmentRepository.findByOrderBySortOrderAsc().size();
        LocalDate now = LocalDate.now();
        LocalDate monthStart = now.withDayOfMonth(1);
        long newThisMonth = employees.stream()
            .filter(e -> e.getHireDate() != null && !e.getHireDate().isBefore(monthStart))
            .count();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("total", total);
        result.put("active", active);
        result.put("resigned", resigned);
        result.put("newThisMonth", newThisMonth);
        result.put("departmentCount", departmentCount);
        return result;
    }

    public Map<String, Object> departmentDistribution() {
        List<Employee> employees = employeeRepository.findAll();
        List<Department> departments = departmentRepository.findByOrderBySortOrderAsc();
        int total = employees.size();
        List<Map<String, Object>> data = departments.stream()
            .map(dept -> {
                long count = employees.stream().filter(e -> dept.getId().equals(e.getDepartmentId())).count();
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("name", dept.getName());
                item.put("count", count);
                item.put("percentage", total > 0 ? Math.round(count * 1000.0 / total) / 10.0 : 0);
                return item;
            }).collect(Collectors.toList());
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", data);
        result.put("total", total);
        return result;
    }

    public Map<String, Object> distribution(String field) {
        List<Employee> employees = employeeRepository.findAll();
        int total = employees.size();
        List<Map<String, Object>> data;
        switch (field) {
            case "employment-type":
                Map<String, String> typeMapping = new LinkedHashMap<>();
                typeMapping.put("内部员工", "正式");
                typeMapping.put("实习生", "实习");
                typeMapping.put("劳务人员", "劳务");
                typeMapping.put("外部人员", "外包");
                data = typeMapping.entrySet().stream()
                    .map(e -> {
                        long count = employees.stream().filter(emp -> e.getValue().equals(emp.getEmploymentType())).count();
                        Map<String, Object> item = new LinkedHashMap<>();
                        item.put("name", e.getKey()); item.put("count", count);
                        item.put("percentage", total > 0 ? Math.round(count * 1000.0 / total) / 10.0 : 0);
                        return item;
                    }).collect(Collectors.toList());
                break;
            case "status":
                long active = employees.stream().filter(e -> "在职".equals(e.getEmployeeStatus())).count();
                long resigned = employees.stream().filter(e -> "离职".equals(e.getEmployeeStatus())).count();
                data = List.of(
                    Map.of("name", "在职", "count", active, "percentage", total > 0 ? Math.round(active * 1000.0 / total) / 10.0 : 0),
                    Map.of("name", "离职", "count", resigned, "percentage", total > 0 ? Math.round(resigned * 1000.0 / total) / 10.0 : 0)
                );
                break;
            case "gender":
                long male = employees.stream().filter(e -> "男".equals(e.getGender())).count();
                long female = employees.stream().filter(e -> "女".equals(e.getGender())).count();
                data = List.of(
                    Map.of("name", "男", "count", male, "percentage", total > 0 ? Math.round(male * 1000.0 / total) / 10.0 : 0),
                    Map.of("name", "女", "count", female, "percentage", total > 0 ? Math.round(female * 1000.0 / total) / 10.0 : 0)
                );
                break;
            default:
                data = List.of();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", data);
        result.put("total", total);
        return result;
    }

    public Map<String, Object> contractDistribution() {
        List<Contract> contracts = contractRepository.findAll();
        List<Employee> employees = employeeRepository.findAll();
        Map<Long, Employee> empMap = employees.stream()
                .collect(Collectors.toMap(Employee::getId, e -> e));
        int totalEmployees = employees.size();
        int totalContracts = contracts.size();

        // By contract type
        Map<String, Long> typeCounts = contracts.stream()
                .collect(Collectors.groupingBy(c -> c.getContractType() != null ? c.getContractType() : "未知", LinkedHashMap::new, Collectors.counting()));
        List<Map<String, Object>> typeDist = typeCounts.entrySet().stream()
                .map(e -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("name", e.getKey());
                    item.put("count", e.getValue());
                    item.put("percentage", totalContracts > 0 ? Math.round(e.getValue() * 1000.0 / totalContracts) / 10.0 : 0);
                    return item;
                }).collect(Collectors.toList());

        // By status
        LocalDate now = LocalDate.now();
        long activeCount = contracts.stream().filter(c -> c.getEndDate() != null && !c.getEndDate().isBefore(now)).count();
        long expiredCount = contracts.stream().filter(c -> c.getEndDate() != null && c.getEndDate().isBefore(now)).count();
        long noContractCount = totalEmployees - (long) employees.stream()
                .filter(e -> contracts.stream().anyMatch(c -> c.getEmployeeId().equals(e.getId())))
                .count();

        List<Map<String, Object>> statusDist = new ArrayList<>();
        for (String[] sl : new String[][]{{"有效合同", String.valueOf(activeCount)}, {"已过期", String.valueOf(expiredCount)}, {"无合同", String.valueOf(Math.max(0, noContractCount))}}) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("name", sl[0]);
            item.put("count", Long.parseLong(sl[1]));
            item.put("percentage", totalEmployees > 0 ? Math.round(Long.parseLong(sl[1]) * 1000.0 / totalEmployees) / 10.0 : 0);
            statusDist.add(item);
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalContracts", totalContracts);
        result.put("totalEmployees", totalEmployees);
        result.put("activeContracts", activeCount);
        result.put("expiredContracts", expiredCount);
        result.put("noContractCount", noContractCount);
        result.put("typeDistribution", typeDist);
        result.put("statusDistribution", statusDist);
        return result;
    }
}
