package com.italent.controller;

import com.italent.model.entity.RecruitmentProject;
import com.italent.repository.RecruitmentProjectRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recruitment-projects")
@RequiredArgsConstructor
public class RecruitmentProjectController {
    private final RecruitmentProjectRepository repo;

    @GetMapping
    public ResponseEntity<List<RecruitmentProject>> list() {
        return ResponseEntity.ok(repo.findAll());
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (repo.count() > 0) {
            return ResponseEntity.ok(Map.of("message", "already seeded"));
        }
        List<RecruitmentProject> data = List.of(
            RecruitmentProject.builder().name("2026春季校园招聘").description("面向2026届应届毕业生的校园招聘项目，覆盖全国重点高校。")
                .projectType("校园招聘").startDate("2026-03-01").endDate("2026-05-31").status("进行中")
                .owner("张经理").targetCount(50).currentCount(23).build(),
            RecruitmentProject.builder().name("社会招聘-技术专场").description("针对中高级技术人才的专场招聘，聚焦Java、前端、算法方向。")
                .projectType("社会招聘").startDate("2026-04-01").endDate("2026-07-31").status("进行中")
                .owner("李经理").targetCount(30).currentCount(8).build(),
            RecruitmentProject.builder().name("高管招聘项目").description("面向VP及以上级别的高管招聘，由猎头渠道主推。")
                .projectType("高管招聘").startDate("2026-01-01").endDate("2026-06-30").status("进行中")
                .owner("王总").targetCount(3).currentCount(1).build(),
            RecruitmentProject.builder().name("实习生招聘").description("面向大二、大三在校学生的暑期实习生招聘计划。")
                .projectType("实习生招聘").startDate("2026-04-15").endDate("2026-06-15").status("待启动")
                .owner("赵经理").targetCount(20).currentCount(0).build(),
            RecruitmentProject.builder().name("海外人才引进").description("引进海外高端技术人才与科研人员，充实研发团队。")
                .projectType("海外招聘").startDate("2026-02-01").endDate("2026-12-31").status("进行中")
                .owner("陈总").targetCount(15).currentCount(3).build()
        );
        repo.saveAll(data);
        return ResponseEntity.ok(Map.of("message", "seeded 5 recruitment projects"));
    }

    @PostMapping
    public ResponseEntity<RecruitmentProject> create(@Valid @RequestBody RecruitmentProject entity) {
        return ResponseEntity.ok(repo.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody RecruitmentProject entity) {
        RecruitmentProject existing = repo.findById(id).orElseThrow();
        if (entity.getName() != null) existing.setName(entity.getName());
        if (entity.getDescription() != null) existing.setDescription(entity.getDescription());
        if (entity.getProjectType() != null) existing.setProjectType(entity.getProjectType());
        if (entity.getStartDate() != null) existing.setStartDate(entity.getStartDate());
        if (entity.getEndDate() != null) existing.setEndDate(entity.getEndDate());
        if (entity.getStatus() != null) existing.setStatus(entity.getStatus());
        if (entity.getOwner() != null) existing.setOwner(entity.getOwner());
        if (entity.getTargetCount() != null) existing.setTargetCount(entity.getTargetCount());
        if (entity.getCurrentCount() != null) existing.setCurrentCount(entity.getCurrentCount());
        repo.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
