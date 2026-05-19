package com.italent.controller;

import com.italent.model.entity.LearningResource;
import com.italent.repository.LearningResourceRepository;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/learning-resources")
public class LearningResourceController {

    private final LearningResourceRepository repository;

    public LearningResourceController(LearningResourceRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<List<LearningResource>> list() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PostMapping("/seed")
    public ResponseEntity<List<LearningResource>> seed() {
        if (repository.count() > 0) return ResponseEntity.ok(repository.findAll());
        List<LearningResource> data = List.of(
            LearningResource.builder().title("新员工入职培训").description("帮助新员工快速了解公司文化、制度和流程").resourceType("course").url("/courses/onboarding").duration("4小时").teacher("HR培训专员").status("已发布").category("入职培训").viewCount(1250).build(),
            LearningResource.builder().title("Java高级开发课程").description("深入讲解Java并发编程、JVM调优、设计模式").resourceType("video").url("/videos/java-advanced").duration("12小时").teacher("张教授").status("已发布").category("技术培训").viewCount(890).build(),
            LearningResource.builder().title("领导力发展计划").description("培养中高层管理者的领导力和战略思维").resourceType("course").url("/courses/leadership").duration("8小时").teacher("李总监").status("进行中").category("管理培训").viewCount(560).build(),
            LearningResource.builder().title("项目管理实战指南").description("项目管理方法论与敏捷实践").resourceType("document").url("/docs/pm-guide").duration("6小时").teacher("王经理").status("已发布").category("项目管理").viewCount(720).build(),
            LearningResource.builder().title("数据安全与合规培训").description("GDPR、个人信息保护法合规要求培训").resourceType("video").url("/videos/data-security").duration("3小时").teacher("赵顾问").status("已发布").category("安全培训").viewCount(430).build(),
            LearningResource.builder().title("Python数据分析入门").description("使用Python进行数据清洗、分析和可视化").resourceType("course").url("/courses/python-data").duration("10小时").teacher("陈老师").status("草稿").category("技术培训").viewCount(0).build()
        );
        repository.saveAll(data);
        return ResponseEntity.ok(data);
    }

    @PostMapping
    public ResponseEntity<LearningResource> create(@Valid @RequestBody LearningResource entity) {
        return ResponseEntity.ok(repository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody LearningResource entity) {
        LearningResource existing = repository.findById(id).orElseThrow();
        if (entity.getTitle() != null) existing.setTitle(entity.getTitle());
        if (entity.getDescription() != null) existing.setDescription(entity.getDescription());
        if (entity.getResourceType() != null) existing.setResourceType(entity.getResourceType());
        if (entity.getUrl() != null) existing.setUrl(entity.getUrl());
        if (entity.getDuration() != null) existing.setDuration(entity.getDuration());
        if (entity.getTeacher() != null) existing.setTeacher(entity.getTeacher());
        if (entity.getStatus() != null) existing.setStatus(entity.getStatus());
        if (entity.getCategory() != null) existing.setCategory(entity.getCategory());
        if (entity.getViewCount() != 0) existing.setViewCount(entity.getViewCount());
        repository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
