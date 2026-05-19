package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.Schedule;
import com.italent.repository.ScheduleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;

import jakarta.persistence.criteria.Predicate;

@Service
@RequiredArgsConstructor
public class ScheduleService {

    private final ScheduleRepository scheduleRepository;

    // ==================== List ====================

    public List<Schedule> list(Long departmentId) {
        return departmentId != null
                ? scheduleRepository.findByDepartmentId(departmentId)
                : scheduleRepository.findAll();
    }

    public Page<Schedule> listPaginated(int page, int size, String status, String search) {
        Specification<Schedule> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (status != null && !status.isEmpty()) {
                predicates.add(cb.equal(root.get("status"), status));
            }
            if (search != null && !search.isEmpty()) {
                predicates.add(cb.like(root.get("name"), "%" + search + "%"));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        return scheduleRepository.findAll(spec, PageRequest.of(page - 1, size, Sort.by(Sort.Direction.DESC, "id")));
    }

    // ==================== CRUD ====================

    public Schedule get(Long id) {
        return scheduleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Schedule not found with id: " + id));
    }

    public List<Schedule> findAll() {
        return scheduleRepository.findAll();
    }

    public Schedule findById(Long id) {
        return get(id);
    }

    @Transactional
    public Schedule create(Schedule schedule) {
        schedule.setId(null);
        schedule.setCreatedAt(LocalDateTime.now());
        schedule.setUpdatedAt(LocalDateTime.now());
        return scheduleRepository.save(schedule);
    }

    @Transactional
    public Schedule update(Long id, Schedule updated) {
        Schedule existing = get(id);
        if (updated.getName() != null) existing.setName(updated.getName());
        if (updated.getDepartmentId() != null) existing.setDepartmentId(updated.getDepartmentId());
        if (updated.getDepartmentName() != null) existing.setDepartmentName(updated.getDepartmentName());
        if (updated.getScheduleType() != null) existing.setScheduleType(updated.getScheduleType());
        if (updated.getDailyHours() != null) existing.setDailyHours(updated.getDailyHours());
        if (updated.getStartDate() != null) existing.setStartDate(updated.getStartDate());
        if (updated.getEndDate() != null) existing.setEndDate(updated.getEndDate());
        if (updated.getStatus() != null) existing.setStatus(updated.getStatus());
        existing.setUpdatedAt(LocalDateTime.now());
        return scheduleRepository.save(existing);
    }

    @Transactional
    public Map<String, Object> seed() {
        long count = scheduleRepository.count();
        if (count > 0) return Map.of("count", 0, "message", "already seeded");
        String[][] data = {
            {"标准白班", "固定班制", "8.0", "2026-01-01", "2026-12-31", "启用中"},
            {"弹性工作制", "弹性工作制", "8.0", "2026-01-01", "2026-12-31", "启用中"},
            {"项目冲刺排班", "排班制", "10.0", "2026-03-01", "2026-06-30", "启用中"},
            {"夜班轮值", "轮班制", "8.0", "2026-01-01", "2026-12-31", "启用中"},
            {"远程办公", "弹性工作制", "8.0", "2026-01-01", "2026-12-31", "启用中"},
            {"实习生排班", "固定班制", "6.0", "2026-01-01", "2026-12-31", "已停用"},
            {"寒假值班", "排班制", "8.0", "2026-01-15", "2026-02-15", "已归档"},
            {"暑期实习排班", "固定班制", "6.0", "2026-06-01", "2026-09-01", "已归档"},
        };
        String[] depts = {"研发中心", "产品部", "市场部", "销售部", "人力资源部", "财务部", "运营部", "设计部"};
        int i = 0;
        for (String[] row : data) {
            Schedule s = new Schedule();
            s.setName(row[0]);
            s.setScheduleType(row[1]);
            s.setDailyHours(Double.parseDouble(row[2]));
            s.setStartDate(LocalDate.parse(row[3]));
            s.setEndDate(LocalDate.parse(row[4]));
            s.setStatus(row[5]);
            s.setDepartmentId((long) (i % depts.length + 1));
            s.setDepartmentName(depts[i % depts.length]);
            s.setCreatedAt(LocalDateTime.now());
            s.setUpdatedAt(LocalDateTime.now());
            scheduleRepository.save(s);
            i++;
        }
        return Map.of("count", data.length);
    }

    @Transactional
    public void delete(Long id) {
        if (!scheduleRepository.existsById(id)) {
            throw new ResourceNotFoundException("Schedule not found with id: " + id);
        }
        scheduleRepository.deleteById(id);
    }
}
