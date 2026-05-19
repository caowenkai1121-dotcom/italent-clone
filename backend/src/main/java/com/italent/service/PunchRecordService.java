package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.PunchRecord;
import com.italent.repository.PunchRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
public class PunchRecordService {
    private final PunchRecordRepository repo;

    public List<PunchRecord> list(Long employeeId, LocalDate start, LocalDate end) {
        if (employeeId != null && start != null && end != null) return repo.findByEmployeeIdAndPunchDateBetween(employeeId, start, end);
        if (start != null && end != null) return repo.findByPunchDateBetween(start, end);
        if (employeeId != null) return repo.findByEmployeeId(employeeId);
        return repo.findAll();
    }

    public PunchRecord create(PunchRecord record) { return repo.save(record); }

    public PunchRecord update(Long id, PunchRecord updated) {
        PunchRecord existing = repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("PunchRecord not found"));
        if (updated.getTimeIn() != null) existing.setTimeIn(updated.getTimeIn());
        if (updated.getTimeOut() != null) existing.setTimeOut(updated.getTimeOut());
        if (updated.getStatus() != null) existing.setStatus(updated.getStatus());
        if (updated.getSource() != null) existing.setSource(updated.getSource());
        if (updated.getLocation() != null) existing.setLocation(updated.getLocation());
        if (updated.getRemark() != null) existing.setRemark(updated.getRemark());
        return repo.save(existing);
    }

    public void delete(Long id) { repo.deleteById(id); }

    public Map<String, Object> trends() {
        LocalDate end = LocalDate.now();
        LocalDate start = end.minusMonths(6);
        List<Object[]> stats = repo.statsByDateRange(start, end);
        Map<String, Map<String, Long>> grouped = new LinkedHashMap<>();
        for (Object[] row : stats) {
            String date = row[0].toString();
            String status = (String) row[1];
            long count = ((Number) row[2]).longValue();
            grouped.computeIfAbsent(date, k -> new LinkedHashMap<>()).put(status, count);
        }
        return Map.of("data", grouped);
    }

    public Map<String, Object> departmentComparison() {
        LocalDate end = LocalDate.now();
        LocalDate start = end.minusMonths(1);
        List<Object[]> stats = repo.statsByDepartment(start, end);
        Map<String, Map<String, Long>> grouped = new LinkedHashMap<>();
        for (Object[] row : stats) {
            String dept = (String) row[0];
            String status = (String) row[1];
            long count = ((Number) row[2]).longValue();
            grouped.computeIfAbsent(dept, k -> new LinkedHashMap<>()).put(status, count);
        }
        return Map.of("data", grouped);
    }

    public Map<String, Object> distribution() {
        LocalDate today = LocalDate.now();
        Map<String, Long> map = new LinkedHashMap<>();
        map.put("normal", repo.countByDateAndStatus(today, "正常"));
        map.put("late", repo.countByDateAndStatus(today, "迟到"));
        map.put("early", repo.countByDateAndStatus(today, "早退"));
        map.put("absent", repo.countByDateAndStatus(today, "缺勤"));
        map.put("leaveOut", repo.countByDateAndStatus(today, "外勤"));
        map.put("overtime", repo.countByDateAndStatus(today, "加班"));
        return Map.of("data", map);
    }

    public Map<String, Object> summary() {
        LocalDate today = LocalDate.now();
        long total = repo.countByPunchDate(today);
        long normal = repo.countByDateAndStatus(today, "正常");
        long late = repo.countByDateAndStatus(today, "迟到");
        long absent = repo.countByDateAndStatus(today, "缺勤");
        long leaveOut = repo.countByDateAndStatus(today, "外勤");
        return Map.of("total", total, "normal", normal, "late", late, "absent", absent, "leaveOut", leaveOut);
    }
}
