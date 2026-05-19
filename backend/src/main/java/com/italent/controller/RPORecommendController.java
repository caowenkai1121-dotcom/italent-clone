package com.italent.controller;

import com.italent.model.entity.RPORecommend;
import com.italent.repository.RPORecommendRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/rpo-recommends")
@RequiredArgsConstructor
public class RPORecommendController {
    private final RPORecommendRepository repo;

    @GetMapping
    public ResponseEntity<List<RPORecommend>> list(@RequestParam(required = false) String status) {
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
        List<RPORecommend> data = List.of(
            RPORecommend.builder().candidateName("徐晓明").positionName("Java高级工程师").rpoFirm("外企德科")
                .contactPerson("刘经理").recommendDate("2026-03-01").status("待筛选")
                .batchName("2026春招-第一批").expectedSalary("20K-28K").education("本科").phone("13900001001")
                .evaluation("候选人Java基础扎实，有金融行业项目经验，沟通良好，配合度高。").build(),
            RPORecommend.builder().candidateName("何燕").positionName("前端开发工程师").rpoFirm("外企德科")
                .contactPerson("刘经理").recommendDate("2026-03-01").status("面试中")
                .batchName("2026春招-第一批").expectedSalary("15K-22K").education("本科").phone("13900001002")
                .evaluation("候选人前端技术全面，Vue/React均有实际项目经验，学习能力强，适合团队快速融入。").build(),
            RPORecommend.builder().candidateName("沈建强").positionName("测试工程师").rpoFirm("中智")
                .contactPerson("黄主管").recommendDate("2026-03-05").status("已通过")
                .batchName("2026春招-第二批").expectedSalary("14K-20K").education("本科").phone("13900001003")
                .evaluation("3年自动化测试经验，熟悉Selenium和Appium，有电商项目测试经验，责任心强。").build(),
            RPORecommend.builder().candidateName("郑丽华").positionName("产品运营").rpoFirm("中智")
                .contactPerson("黄主管").recommendDate("2026-03-05").status("已拒绝")
                .batchName("2026春招-第二批").expectedSalary("12K-18K").education("本科").phone("13900001004")
                .evaluation("候选人背景尚可，但在面试中表现出对加班文化抵触，与团队文化匹配度不高。").build(),
            RPORecommend.builder().candidateName("朱伟").positionName("运维工程师").rpoFirm("万宝盛华")
                .contactPerson("梁总监").recommendDate("2026-03-08").status("待筛选")
                .batchName("2026春招-第三批").expectedSalary("18K-25K").education("本科").phone("13900001005")
                .evaluation("5年运维经验，熟悉Kubernetes和Docker，有自动化运维体系建设经验，稳定性好。").build(),
            RPORecommend.builder().candidateName("许婷").positionName("UI设计师").rpoFirm("万宝盛华")
                .contactPerson("梁总监").recommendDate("2026-03-08").status("面试中")
                .batchName("2026春招-第三批").expectedSalary("14K-20K").education("硕士").phone("13900001006")
                .evaluation("设计感好，作品集质量高，有B端SaaS产品设计经验，对设计系统有深刻理解。").build()
        );
        repo.saveAll(data);
        return ResponseEntity.ok(Map.of("message", "seeded 6 RPO recommends"));
    }

    @PostMapping
    public ResponseEntity<RPORecommend> create(@Valid @RequestBody RPORecommend entity) {
        return ResponseEntity.ok(repo.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody RPORecommend entity) {
        RPORecommend existing = repo.findById(id).orElseThrow();
        if (entity.getCandidateName() != null) existing.setCandidateName(entity.getCandidateName());
        if (entity.getPositionName() != null) existing.setPositionName(entity.getPositionName());
        if (entity.getRpoFirm() != null) existing.setRpoFirm(entity.getRpoFirm());
        if (entity.getContactPerson() != null) existing.setContactPerson(entity.getContactPerson());
        if (entity.getRecommendDate() != null) existing.setRecommendDate(entity.getRecommendDate());
        if (entity.getStatus() != null) existing.setStatus(entity.getStatus());
        if (entity.getBatchName() != null) existing.setBatchName(entity.getBatchName());
        if (entity.getExpectedSalary() != null) existing.setExpectedSalary(entity.getExpectedSalary());
        if (entity.getEducation() != null) existing.setEducation(entity.getEducation());
        if (entity.getPhone() != null) existing.setPhone(entity.getPhone());
        if (entity.getEvaluation() != null) existing.setEvaluation(entity.getEvaluation());
        repo.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
