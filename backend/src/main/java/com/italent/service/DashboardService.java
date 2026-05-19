package com.italent.service;

import com.italent.model.entity.AttendanceRecord;
import com.italent.repository.AttendanceRepository;
import com.italent.repository.DepartmentRepository;
import com.italent.repository.EmployeeRepository;
import com.italent.repository.LeaveRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRepository leaveRepository;

    public Map<String, Object> getDashboard() {
        Map<String, Object> data = new HashMap<>();

        long totalEmployees = employeeRepository.count();
        long activeEmployees = employeeRepository.countByStatus("在职");
        long departmentsCount = departmentRepository.count();
        long pendingLeavesCount = leaveRepository.findByStatus("pending").size();

        data.put("totalEmployees", totalEmployees);
        data.put("activeEmployees", activeEmployees);
        data.put("departmentsCount", departmentsCount);
        data.put("pendingLeavesCount", pendingLeavesCount);

        double attendanceRate = calculateTodayAttendanceRate();
        data.put("attendanceRateToday", Math.round(attendanceRate * 100.0) / 100.0);

        List<Object[]> typeCounts = employeeRepository.countByEmploymentType();
        Map<String, Long> employeeDistributionByType = new LinkedHashMap<>();
        for (Object[] row : typeCounts) {
            employeeDistributionByType.put(String.valueOf(row[0]), (Long) row[1]);
        }
        data.put("employeeDistributionByType", employeeDistributionByType);

        return data;
    }

    private double calculateTodayAttendanceRate() {
        List<AttendanceRecord> todayRecords = attendanceRepository.findByDate(LocalDate.now());
        if (todayRecords.isEmpty()) {
            return 0.0;
        }
        long present = todayRecords.stream()
                .filter(r -> "normal".equals(r.getStatus()) || "late".equals(r.getStatus()))
                .count();
        return (double) present / todayRecords.size() * 100.0;
    }
}
