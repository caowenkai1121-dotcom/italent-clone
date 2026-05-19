package com.italent.controller;

import com.italent.model.entity.HeadhunterRecommend;
import com.italent.repository.HeadhunterRecommendRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/headhunter-recommends")
@RequiredArgsConstructor
public class HeadhunterRecommendController {
    private final HeadhunterRecommendRepository repo;

    @GetMapping
    public ResponseEntity<List<HeadhunterRecommend>> list(@RequestParam(required = false) String status) {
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
        List<HeadhunterRecommend> data = List.of(
            HeadhunterRecommend.builder().candidateName("黄建明").positionName("技术总监").headhunterFirm("锐仕方达")
                .headhunterName("方顾问").recommendDate("2026-03-01").status("面试中")
                .expectedSalary("60K-80K").currentCompany("蚂蚁集团").education("硕士").experience("12年")
                .evaluation("候选人技术能力突出，曾主导多个亿级用户产品架构设计，管理过30人技术团队，沟通表达能力强。").build(),
            HeadhunterRecommend.builder().candidateName("宋文博").positionName("高级前端工程师").headhunterFirm("锐仕方达")
                .headhunterName("方顾问").recommendDate("2026-03-10").status("待筛选")
                .expectedSalary("25K-35K").currentCompany("百度").education("本科").experience("5年")
                .evaluation("专注前端领域，有React和Vue双栈经验，参与过百度核心搜索产品的前端开发。").build(),
            HeadhunterRecommend.builder().candidateName("林雨桐").positionName("产品总监").headhunterFirm("科锐国际")
                .headhunterName("郑顾问").recommendDate("2026-02-20").status("已通过")
                .expectedSalary("55K-70K").currentCompany("滴滴").education("MBA").experience("10年")
                .evaluation("拥有丰富的出行行业产品经验，曾主导滴滴核心业务流程优化项目，推动GMV增长30%。").build(),
            HeadhunterRecommend.builder().candidateName("韩雪峰").positionName("数据架构师").headhunterFirm("科锐国际")
                .headhunterName("郑顾问").recommendDate("2026-02-25").status("已拒绝")
                .expectedSalary("50K-65K").currentCompany("快手").education("博士").experience("9年")
                .evaluation("候选人数据架构能力强，但薪资期望超出预算范围，且对base城市有硬性要求。").build(),
            HeadhunterRecommend.builder().candidateName("马超").positionName("Java架构师").headhunterFirm("猎聘")
                .headhunterName("钱顾问").recommendDate("2026-03-05").status("面试中")
                .expectedSalary("45K-60K").currentCompany("美团").education("硕士").experience("8年")
                .evaluation("技术过硬，在美团负责核心交易系统的架构设计，高并发场景经验丰富，有带团队经验。").build(),
            HeadhunterRecommend.builder().candidateName("吴佳琪").positionName("测试经理").headhunterFirm("猎聘")
                .headhunterName("钱顾问").recommendDate("2026-03-12").status("待筛选")
                .expectedSalary("30K-40K").currentCompany("携程").education("本科").experience("7年")
                .evaluation("具备完整的测试体系建设经验，从0到1搭建过自动化测试平台，团队管理经验3年。").build()
        );
        repo.saveAll(data);
        return ResponseEntity.ok(Map.of("message", "seeded 6 headhunter recommends"));
    }

    @PostMapping
    public ResponseEntity<HeadhunterRecommend> create(@Valid @RequestBody HeadhunterRecommend entity) {
        return ResponseEntity.ok(repo.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody HeadhunterRecommend entity) {
        HeadhunterRecommend existing = repo.findById(id).orElseThrow();
        if (entity.getCandidateName() != null) existing.setCandidateName(entity.getCandidateName());
        if (entity.getPositionName() != null) existing.setPositionName(entity.getPositionName());
        if (entity.getHeadhunterFirm() != null) existing.setHeadhunterFirm(entity.getHeadhunterFirm());
        if (entity.getHeadhunterName() != null) existing.setHeadhunterName(entity.getHeadhunterName());
        if (entity.getRecommendDate() != null) existing.setRecommendDate(entity.getRecommendDate());
        if (entity.getStatus() != null) existing.setStatus(entity.getStatus());
        if (entity.getExpectedSalary() != null) existing.setExpectedSalary(entity.getExpectedSalary());
        if (entity.getCurrentCompany() != null) existing.setCurrentCompany(entity.getCurrentCompany());
        if (entity.getEducation() != null) existing.setEducation(entity.getEducation());
        if (entity.getExperience() != null) existing.setExperience(entity.getExperience());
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
