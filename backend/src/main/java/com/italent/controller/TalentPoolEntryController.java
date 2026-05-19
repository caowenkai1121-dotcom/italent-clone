package com.italent.controller;

import com.italent.model.entity.TalentPoolEntry;
import com.italent.repository.TalentPoolEntryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/talent-pool")
@RequiredArgsConstructor
public class TalentPoolEntryController {
    private final TalentPoolEntryRepository repo;

    @GetMapping
    public ResponseEntity<List<TalentPoolEntry>> list(@RequestParam(required = false) String status) {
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
        List<TalentPoolEntry> data = List.of(
            TalentPoolEntry.builder().candidateName("张伟").phone("13800001001").email("zhangwei@example.com")
                .skills("Java, Spring Boot, MySQL, Redis, 微服务").education("硕士").yearsOfExp(6)
                .currentCompany("阿里巴巴").currentPosition("高级Java工程师").source("内推").status("活跃")
                .tags("Java, 后端, 高级").notes("技术功底扎实，有双十一大促经验").addedDate("2026-03-10").build(),
            TalentPoolEntry.builder().candidateName("李娜").phone("13800001002").email("lina@example.com")
                .skills("React, Vue, TypeScript, Webpack, Node.js").education("本科").yearsOfExp(4)
                .currentCompany("字节跳动").currentPosition("前端工程师").source("猎头").status("活跃")
                .tags("前端, React, 中级").notes("有3个大型项目经验，沟通能力强").addedDate("2026-02-15").build(),
            TalentPoolEntry.builder().candidateName("王强").phone("13800001003").email("wangqiang@example.com")
                .skills("Python, TensorFlow, PyTorch, SQL, 数据挖掘").education("博士").yearsOfExp(8)
                .currentCompany("腾讯").currentPosition("算法专家").source("猎头").status("沉睡")
                .tags("AI, 算法, 高级").notes("前腾讯T9，有顶会论文发表").addedDate("2025-11-20").build(),
            TalentPoolEntry.builder().candidateName("赵敏").phone("13800001004").email("zhaomin@example.com")
                .skills("Figma, Sketch, Adobe Creative Suite, 用户研究").education("本科").yearsOfExp(5)
                .currentCompany("美团").currentPosition("资深UI设计师").source("招聘网站").status("已联系")
                .tags("设计, UI, 高级").notes("作品集优秀，有B端设计经验").addedDate("2026-01-05").build(),
            TalentPoolEntry.builder().candidateName("陈浩").phone("13800001005").email("chenhao@example.com")
                .skills("Golang, Kubernetes, Docker, Linux, 分布式系统").education("硕士").yearsOfExp(7)
                .currentCompany("华为").currentPosition("架构师").source("内推").status("活跃")
                .tags("架构, Go, 高级").notes("有大规模分布式系统设计经验").addedDate("2026-03-01").build(),
            TalentPoolEntry.builder().candidateName("刘洋").phone("13800001006").email("liuyang@example.com")
                .skills("测试自动化, Selenium, JMeter, CI/CD").education("本科").yearsOfExp(3)
                .currentCompany("网易").currentPosition("测试工程师").source("招聘网站").status("已联系")
                .tags("测试, 自动化, 中级").notes("有从0搭建自动化测试体系经验").addedDate("2026-02-28").build(),
            TalentPoolEntry.builder().candidateName("孙婷").phone("13800001007").email("sunting@example.com")
                .skills("产品规划, Axure, 数据分析, 用户增长").education("硕士").yearsOfExp(5)
                .currentCompany("小红书").currentPosition("高级产品经理").source("猎头").status("沉睡")
                .tags("产品, 增长, 高级").notes("操盘过百万DAU产品").addedDate("2025-12-10").build(),
            TalentPoolEntry.builder().candidateName("周磊").phone("13800001008").email("zhoulei@example.com")
                .skills("Java, Spring Cloud, Kafka, Elasticsearch, MongoDB").education("本科").yearsOfExp(8)
                .currentCompany("京东").currentPosition("技术经理").source("内推").status("活跃")
                .tags("Java, 管理, 高级").notes("带过15人团队，技术管理兼备").addedDate("2026-03-15").build()
        );
        repo.saveAll(data);
        return ResponseEntity.ok(Map.of("message", "seeded 8 talent pool entries"));
    }

    @PostMapping
    public ResponseEntity<TalentPoolEntry> create(@Valid @RequestBody TalentPoolEntry entity) {
        return ResponseEntity.ok(repo.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody TalentPoolEntry entity) {
        TalentPoolEntry existing = repo.findById(id).orElseThrow();
        if (entity.getCandidateName() != null) existing.setCandidateName(entity.getCandidateName());
        if (entity.getPhone() != null) existing.setPhone(entity.getPhone());
        if (entity.getEmail() != null) existing.setEmail(entity.getEmail());
        if (entity.getSkills() != null) existing.setSkills(entity.getSkills());
        if (entity.getEducation() != null) existing.setEducation(entity.getEducation());
        if (entity.getYearsOfExp() != null) existing.setYearsOfExp(entity.getYearsOfExp());
        if (entity.getCurrentCompany() != null) existing.setCurrentCompany(entity.getCurrentCompany());
        if (entity.getCurrentPosition() != null) existing.setCurrentPosition(entity.getCurrentPosition());
        if (entity.getSource() != null) existing.setSource(entity.getSource());
        if (entity.getStatus() != null) existing.setStatus(entity.getStatus());
        if (entity.getTags() != null) existing.setTags(entity.getTags());
        if (entity.getNotes() != null) existing.setNotes(entity.getNotes());
        if (entity.getAddedDate() != null) existing.setAddedDate(entity.getAddedDate());
        repo.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
