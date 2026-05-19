package com.italent.controller;

import com.italent.model.entity.JobPosting;
import com.italent.repository.JobPostingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/job-postings")
@RequiredArgsConstructor
public class JobPostingController {
    private final JobPostingRepository repo;

    @GetMapping
    public ResponseEntity<List<JobPosting>> list(@RequestParam(required = false) String status) {
        if (status != null && !status.isBlank()) {
            return ResponseEntity.ok(repo.findByStatus(status));
        }
        return ResponseEntity.ok(repo.findAll());
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (repo.count() > 0) {
            return ResponseEntity.ok(Map.of("message", "already seeded"));
        }
        List<JobPosting> data = List.of(
            JobPosting.builder().title("前端开发工程师").departmentName("技术部").positionType("技术类").headcount(3)
                .salary("15K-25K").location("北京").status("在招").urgency("急招")
                .description("负责公司核心产品的前端开发工作，参与技术方案设计与实现。")
                .requirements("1. 3年以上前端开发经验；2. 精通React/Vue等主流框架；3. 熟悉TypeScript；4. 有良好的沟通能力。")
                .publishDate("2026-03-15").deadline("2026-06-15").owner("张经理").build(),
            JobPosting.builder().title("Java后端工程师").departmentName("技术部").positionType("技术类").headcount(5)
                .salary("18K-30K").location("上海").status("在招").urgency("普通")
                .description("负责后端服务开发与维护，参与系统架构设计。")
                .requirements("1. 5年以上Java开发经验；2. 精通Spring Boot/Spring Cloud；3. 熟悉MySQL、Redis；4. 有微服务架构经验优先。")
                .publishDate("2026-02-20").deadline("2026-05-20").owner("李经理").build(),
            JobPosting.builder().title("产品经理").departmentName("产品部").positionType("产品类").headcount(2)
                .salary("20K-35K").location("深圳").status("已关闭").urgency("普通")
                .description("负责产品规划与需求管理，协调技术、设计团队推动产品落地。")
                .requirements("1. 3年以上B端产品经验；2. 具备数据分析能力；3. 优秀的沟通协调能力。")
                .publishDate("2026-01-10").deadline("2026-04-10").owner("王经理").build(),
            JobPosting.builder().title("UI设计师").departmentName("设计部").positionType("设计类").headcount(1)
                .salary("12K-20K").location("北京").status("在招").urgency("急招")
                .description("负责产品界面设计，包括Web端和移动端。")
                .requirements("1. 3年以上UI设计经验；2. 熟练使用Figma/Sketch；3. 有设计系统搭建经验。")
                .publishDate("2026-03-01").deadline("2026-06-01").owner("赵经理").build(),
            JobPosting.builder().title("数据分析师").departmentName("数据部").positionType("数据类").headcount(2)
                .salary("16K-28K").location("杭州").status("在招").urgency("普通")
                .description("负责业务数据分析与报表开发，为决策提供数据支持。")
                .requirements("1. 2年以上数据分析经验；2. 精通SQL和Python；3. 熟悉BI工具；4. 有统计学基础。")
                .publishDate("2026-03-20").deadline("2026-06-20").owner("陈经理").build(),
            JobPosting.builder().title("测试工程师").departmentName("技术部").positionType("技术类").headcount(3)
                .salary("13K-22K").location("上海").status("已关闭").urgency("普通")
                .description("负责产品功能测试与自动化测试体系建设。")
                .requirements("1. 3年以上测试经验；2. 熟悉自动化测试框架；3. 有性能测试经验优先。")
                .publishDate("2025-12-01").deadline("2026-03-01").owner("李经理").build()
        );
        repo.saveAll(data);
        return ResponseEntity.ok(Map.of("message", "seeded 6 job postings"));
    }

    @PostMapping
    public ResponseEntity<JobPosting> create(@Valid @RequestBody JobPosting entity) {
        return ResponseEntity.ok(repo.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody JobPosting entity) {
        JobPosting existing = repo.findById(id).orElseThrow();
        if (entity.getTitle() != null) existing.setTitle(entity.getTitle());
        if (entity.getDepartmentName() != null) existing.setDepartmentName(entity.getDepartmentName());
        if (entity.getPositionType() != null) existing.setPositionType(entity.getPositionType());
        if (entity.getHeadcount() != null) existing.setHeadcount(entity.getHeadcount());
        if (entity.getSalary() != null) existing.setSalary(entity.getSalary());
        if (entity.getLocation() != null) existing.setLocation(entity.getLocation());
        if (entity.getStatus() != null) existing.setStatus(entity.getStatus());
        if (entity.getUrgency() != null) existing.setUrgency(entity.getUrgency());
        if (entity.getDescription() != null) existing.setDescription(entity.getDescription());
        if (entity.getRequirements() != null) existing.setRequirements(entity.getRequirements());
        if (entity.getPublishDate() != null) existing.setPublishDate(entity.getPublishDate());
        if (entity.getDeadline() != null) existing.setDeadline(entity.getDeadline());
        if (entity.getOwner() != null) existing.setOwner(entity.getOwner());
        repo.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
