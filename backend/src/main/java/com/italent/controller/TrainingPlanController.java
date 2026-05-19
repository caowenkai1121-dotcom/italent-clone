package com.italent.controller;

import com.italent.model.entity.TrainingPlan;
import com.italent.repository.TrainingPlanRepository;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/training-plans")
public class TrainingPlanController {

    private final TrainingPlanRepository repository;

    public TrainingPlanController(TrainingPlanRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<List<TrainingPlan>> list() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PostMapping("/seed")
    public ResponseEntity<List<TrainingPlan>> seed() {
        if (repository.count() > 0) return ResponseEntity.ok(repository.findAll());
        List<TrainingPlan> data = List.of(
            TrainingPlan.builder().name("2025年Q2技术培训计划").description("提升技术团队在云计算和微服务领域的能力").startDate("2025-04-01").endDate("2025-06-30").targetAudience("技术部全体员工").status("进行中").owner("张经理").participantCount(45).build(),
            TrainingPlan.builder().name("新员工90天融入计划").description("帮助新员工快速融入团队并掌握必要技能").startDate("2025-03-15").endDate("2025-06-15").targetAudience("2025年Q1入职员工").status("进行中").owner("HR部门").participantCount(12).build(),
            TrainingPlan.builder().name("管理层领导力提升计划").description("中高层管理者领导力系统培训").startDate("2025-05-01").endDate("2025-10-31").targetAudience("部门经理及以上").status("待启动").owner("李总监").participantCount(0).build(),
            TrainingPlan.builder().name("安全合规专项培训").description("全员信息安全意识和合规操作培训").startDate("2025-02-01").endDate("2025-03-31").targetAudience("全体员工").status("已完成").owner("安全部").participantCount(105).build(),
            TrainingPlan.builder().name("产品创新工作坊").description("通过设计思维和精益创业方法推动产品创新").startDate("2025-06-01").endDate("2025-08-31").targetAudience("产品部、设计部").status("待启动").owner("赵总监").participantCount(0).build()
        );
        repository.saveAll(data);
        return ResponseEntity.ok(data);
    }

    @PostMapping
    public ResponseEntity<TrainingPlan> create(@Valid @RequestBody TrainingPlan entity) {
        return ResponseEntity.ok(repository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody TrainingPlan entity) {
        TrainingPlan existing = repository.findById(id).orElseThrow();
        if (entity.getName() != null) existing.setName(entity.getName());
        if (entity.getDescription() != null) existing.setDescription(entity.getDescription());
        if (entity.getStartDate() != null) existing.setStartDate(entity.getStartDate());
        if (entity.getEndDate() != null) existing.setEndDate(entity.getEndDate());
        if (entity.getTargetAudience() != null) existing.setTargetAudience(entity.getTargetAudience());
        if (entity.getStatus() != null) existing.setStatus(entity.getStatus());
        if (entity.getOwner() != null) existing.setOwner(entity.getOwner());
        if (entity.getParticipantCount() != 0) existing.setParticipantCount(entity.getParticipantCount());
        repository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
