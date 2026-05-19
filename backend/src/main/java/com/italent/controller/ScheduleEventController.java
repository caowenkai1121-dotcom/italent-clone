package com.italent.controller;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.ScheduleEvent;
import com.italent.repository.ScheduleEventRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/schedule/events")
@RequiredArgsConstructor
public class ScheduleEventController {

    private final ScheduleEventRepository eventRepo;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        List<ScheduleEvent> events;
        if (startDate != null && endDate != null) {
            events = eventRepo.findByDateBetweenOrderByDateAsc(
                    LocalDate.parse(startDate), LocalDate.parse(endDate));
        } else if (employeeId != null) {
            events = eventRepo.findByEmployeeId(employeeId);
        } else {
            events = eventRepo.findAll();
        }
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("data", events);
        response.put("total", events.size());
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<ScheduleEvent> create(@Valid @RequestBody ScheduleEvent event) {
        return ResponseEntity.ok(eventRepo.save(event));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody ScheduleEvent event) {
        ScheduleEvent existing = eventRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ScheduleEvent not found"));
        if (event.getTitle() != null) existing.setTitle(event.getTitle());
        if (event.getDate() != null) existing.setDate(event.getDate());
        if (event.getTime() != null) existing.setTime(event.getTime());
        if (event.getLocation() != null) existing.setLocation(event.getLocation());
        if (event.getType() != null) existing.setType(event.getType());
        if (event.getDescription() != null) existing.setDescription(event.getDescription());
        if (event.getEmployeeId() != null) existing.setEmployeeId(event.getEmployeeId());
        eventRepo.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        eventRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/seed")
    @Transactional
    public ResponseEntity<Map<String, Object>> seed() {
        if (eventRepo.count() > 0) {
            return ResponseEntity.ok(Map.of("message", "already seeded", "count", 0));
        }
        String[][] data = {
            {"Q2产品规划评审会", "2026-05-08", "14:00-16:00", "A栋301会议室", "meeting", "Q2季度产品路线图规划与评审会议", "1"},
            {"技术部周会", "2026-05-08", "10:00-11:00", "B栋2楼大会议室", "meeting", "技术部每周例行周会", "1"},
            {"与张总1on1沟通", "2026-05-09", "09:30-10:00", "张总办公室", "1on1", "与张总的一对一沟通", "1"},
            {"前端代码审查", "2026-05-09", "15:00-16:30", "线上腾讯会议", "review", "前端代码质量审查", "1"},
            {"新产品技术方案讨论", "2026-05-10", "10:00-12:00", "A栋301会议室", "meeting", "新产品技术架构方案评审", "2"},
            {"面试-高级Java工程师", "2026-05-11", "14:00-15:00", "C栋面试间1", "interview", "高级Java工程师岗位面试", "2"},
            {"HR系统培训", "2026-05-12", "09:00-17:00", "培训中心201", "training", "HR系统操作培训", "1"},
            {"季度晋升答辩", "2026-05-13", "13:30-17:30", "董事会会议室", "probation", "Q1季度晋升答辩评审", "3"},
            {"员工生日会", "2026-05-14", "16:00-17:00", "员工休息区", "birthday", "5月份员工生日庆祝", "1"},
            {"新人入职培训", "2026-05-15", "10:00-12:00", "B栋培训室", "onboarding", "新员工入职培训第一期", "2"},
            {"Sprint回顾会", "2026-05-15", "16:00-17:00", "A栋301会议室", "meeting", "Sprint #042回顾与总结", "1"},
            {"面试-产品经理", "2026-05-16", "10:00-11:30", "C栋面试间2", "interview", "产品经理岗位面试", "2"},
            {"全员季度总结会", "2026-05-17", "15:00-17:00", "多功能厅", "meeting", "Q2季度工作总结与展望", "1"},
            {"安全合规培训", "2026-05-18", "14:00-16:00", "线上腾讯会议", "training", "数据安全合规培训", "3"},
            {"公司团建活动", "2026-05-19", "08:00-18:00", "户外拓展基地", "other", "春季团建活动", "1"},
        };
        int count = 0;
        for (String[] row : data) {
            eventRepo.save(ScheduleEvent.builder()
                    .title(row[0])
                    .date(LocalDate.parse(row[1]))
                    .time(row[2])
                    .location(row[3])
                    .type(row[4])
                    .description(row[5])
                    .employeeId(Long.parseLong(row[6]))
                    .createdAt(LocalDateTime.now())
                    .build());
            count++;
        }
        return ResponseEntity.ok(Map.of("success", true, "count", count));
    }
}
