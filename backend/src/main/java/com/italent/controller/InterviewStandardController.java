package com.italent.controller;

import com.italent.model.entity.InterviewStandard;
import com.italent.repository.InterviewStandardRepository;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/interview-standards")
public class InterviewStandardController {

    private final InterviewStandardRepository repository;

    public InterviewStandardController(InterviewStandardRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<List<InterviewStandard>> list() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PostMapping("/seed")
    public ResponseEntity<List<InterviewStandard>> seed() {
        if (repository.count() > 0) return ResponseEntity.ok(repository.findAll());
        List<InterviewStandard> data = List.of(
            InterviewStandard.builder().name("技术岗面试标准").description("技术岗位面试评估标准，涵盖算法、系统设计和编码能力").position("软件开发工程师").criteria("算法能力(25%)、系统设计(25%)、编码能力(25%)、沟通表达(15%)、团队协作(10%)").status("启用").build(),
            InterviewStandard.builder().name("产品岗面试标准").description("产品经理面试评估标准，涵盖产品思维、数据分析和项目管理").position("产品经理").criteria("产品思维(30%)、数据分析(25%)、项目管理(20%)、用户研究(15%)、沟通表达(10%)").status("启用").build(),
            InterviewStandard.builder().name("管理岗面试标准").description("管理岗位面试评估标准，侧重领导力和战略思维").position("部门经理").criteria("领导力(30%)、战略思维(25%)、团队管理(20%)、业务理解(15%)、沟通协调(10%)").status("启用").build(),
            InterviewStandard.builder().name("设计岗面试标准").description("UI/UX设计师面试评估标准，涵盖视觉设计和用户体验").position("UI设计师").criteria("视觉设计(30%)、交互设计(25%)、用户研究(20%)、工具熟练度(15%)、审美能力(10%)").status("启用").build()
        );
        repository.saveAll(data);
        return ResponseEntity.ok(data);
    }

    @PostMapping
    public ResponseEntity<InterviewStandard> create(@Valid @RequestBody InterviewStandard entity) {
        return ResponseEntity.ok(repository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody InterviewStandard entity) {
        InterviewStandard existing = repository.findById(id).orElseThrow();
        if (entity.getName() != null) existing.setName(entity.getName());
        if (entity.getDescription() != null) existing.setDescription(entity.getDescription());
        if (entity.getPosition() != null) existing.setPosition(entity.getPosition());
        if (entity.getCriteria() != null) existing.setCriteria(entity.getCriteria());
        if (entity.getStatus() != null) existing.setStatus(entity.getStatus());
        repository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
