package com.italent.controller;

import com.italent.model.entity.AICoachSession;
import com.italent.repository.AICoachSessionRepository;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai-coach-sessions")
public class AICoachSessionController {

    private final AICoachSessionRepository repository;

    public AICoachSessionController(AICoachSessionRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<List<AICoachSession>> list() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PostMapping("/seed")
    public ResponseEntity<List<AICoachSession>> seed() {
        if (repository.count() > 0) return ResponseEntity.ok(repository.findAll());
        List<AICoachSession> data = List.of(
            AICoachSession.builder().title("面试技巧训练").scenario("模拟真实面试场景").description("通过AI模拟面试官，帮助学员提升面试应对能力，涵盖常见问题、行为面试、压力面试等多种场景").difficulty("中级").duration(60).tags("面试,技巧,模拟").status("已发布").build(),
            AICoachSession.builder().title("管理沟通").scenario("管理沟通场景演练").description("模拟管理者与下属的一对一沟通、绩效面谈、冲突处理等场景，提升管理者的沟通能力").difficulty("高级").duration(45).tags("管理,沟通,领导力").status("已发布").build(),
            AICoachSession.builder().title("团队协作").scenario("跨部门协作场景").description("模拟跨部门项目协作中的沟通与协调场景，培养团队合作精神和解决冲突的能力").difficulty("初级").duration(30).tags("团队,协作,沟通").status("已发布").build(),
            AICoachSession.builder().title("技术面试模拟").scenario("技术面试场景").description("模拟技术面试流程，包括算法题、系统设计、代码审查等环节，提供实时反馈和改进建议").difficulty("高级").duration(90).tags("技术,面试,算法").status("已发布").build(),
            AICoachSession.builder().title("职业规划辅导").scenario("职业发展规划场景").description("通过AI对话引导学员梳理个人优势、职业兴趣和发展方向，制定个性化的职业发展规划").difficulty("初级").duration(40).tags("职业规划,发展,辅导").status("草稿").build()
        );
        repository.saveAll(data);
        return ResponseEntity.ok(data);
    }

    @PostMapping
    public ResponseEntity<AICoachSession> create(@Valid @RequestBody AICoachSession entity) {
        return ResponseEntity.ok(repository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody AICoachSession entity) {
        AICoachSession existing = repository.findById(id).orElseThrow();
        if (entity.getTitle() != null) existing.setTitle(entity.getTitle());
        if (entity.getScenario() != null) existing.setScenario(entity.getScenario());
        if (entity.getDescription() != null) existing.setDescription(entity.getDescription());
        if (entity.getDifficulty() != null) existing.setDifficulty(entity.getDifficulty());
        if (entity.getDuration() != null) existing.setDuration(entity.getDuration());
        if (entity.getTags() != null) existing.setTags(entity.getTags());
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
