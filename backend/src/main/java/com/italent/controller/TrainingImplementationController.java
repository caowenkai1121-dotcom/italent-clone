package com.italent.controller;

import com.italent.model.entity.TrainingImplementation;
import com.italent.repository.TrainingImplementationRepository;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/training-implementations")
public class TrainingImplementationController {

    private final TrainingImplementationRepository repository;

    public TrainingImplementationController(TrainingImplementationRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<List<TrainingImplementation>> list() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PostMapping("/seed")
    public ResponseEntity<List<TrainingImplementation>> seed() {
        if (repository.count() > 0) return ResponseEntity.ok(repository.findAll());
        List<TrainingImplementation> data = List.of(
            TrainingImplementation.builder().planId(1L).planName("2025年Q2技术培训计划").sessionName("云原生架构实战").trainer("张教授").location("301培训室").startDate("2025-04-15").endDate("2025-04-16").status("已完成").attendeeCount(38).maxAttendees(40).feedback("内容充实，案例丰富").build(),
            TrainingImplementation.builder().planId(1L).planName("2025年Q2技术培训计划").sessionName("微服务设计与部署").trainer("王架构师").location("线上直播").startDate("2025-05-10").endDate("2025-05-11").status("进行中").attendeeCount(32).maxAttendees(50).feedback("").build(),
            TrainingImplementation.builder().planId(2L).planName("新员工90天融入计划").sessionName("企业文化与价值观").trainer("HR培训专员").location("102会议室").startDate("2025-03-20").endDate("2025-03-20").status("已完成").attendeeCount(12).maxAttendees(15).feedback("互动性强，氛围轻松").build(),
            TrainingImplementation.builder().planId(2L).planName("新员工90天融入计划").sessionName("岗位技能实操").trainer("各团队导师").location("工位").startDate("2025-04-01").endDate("2025-06-01").status("进行中").attendeeCount(12).maxAttendees(12).feedback("").build(),
            TrainingImplementation.builder().planId(4L).planName("安全合规专项培训").sessionName("个人信息保护法解读").trainer("赵顾问").location("大会议室").startDate("2025-02-10").endDate("2025-02-10").status("已完成").attendeeCount(98).maxAttendees(100).feedback("讲解清晰，案例贴近实际").build(),
            TrainingImplementation.builder().planId(4L).planName("安全合规专项培训").sessionName("数据安全操作演练").trainer("陈安全").location("线上直播").startDate("2025-02-20").endDate("2025-02-20").status("已完成").attendeeCount(105).maxAttendees(120).feedback("实操环节很有帮助").build()
        );
        repository.saveAll(data);
        return ResponseEntity.ok(data);
    }

    @PostMapping
    public ResponseEntity<TrainingImplementation> create(@Valid @RequestBody TrainingImplementation entity) {
        return ResponseEntity.ok(repository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody TrainingImplementation entity) {
        TrainingImplementation existing = repository.findById(id).orElseThrow();
        if (entity.getPlanId() != null) existing.setPlanId(entity.getPlanId());
        if (entity.getPlanName() != null) existing.setPlanName(entity.getPlanName());
        if (entity.getSessionName() != null) existing.setSessionName(entity.getSessionName());
        if (entity.getTrainer() != null) existing.setTrainer(entity.getTrainer());
        if (entity.getLocation() != null) existing.setLocation(entity.getLocation());
        if (entity.getStartDate() != null) existing.setStartDate(entity.getStartDate());
        if (entity.getEndDate() != null) existing.setEndDate(entity.getEndDate());
        if (entity.getStatus() != null) existing.setStatus(entity.getStatus());
        if (entity.getAttendeeCount() != 0) existing.setAttendeeCount(entity.getAttendeeCount());
        if (entity.getMaxAttendees() != 0) existing.setMaxAttendees(entity.getMaxAttendees());
        if (entity.getFeedback() != null) existing.setFeedback(entity.getFeedback());
        repository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
