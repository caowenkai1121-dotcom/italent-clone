package com.italent.controller;

import com.italent.model.entity.InterviewerEmpowerment;
import com.italent.repository.InterviewerEmpowermentRepository;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/interviewer-empowerments")
public class InterviewerEmpowermentController {

    private final InterviewerEmpowermentRepository repository;

    public InterviewerEmpowermentController(InterviewerEmpowermentRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<List<InterviewerEmpowerment>> list() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PostMapping("/seed")
    public ResponseEntity<List<InterviewerEmpowerment>> seed() {
        if (repository.count() > 0) return ResponseEntity.ok(repository.findAll());
        List<InterviewerEmpowerment> data = List.of(
            InterviewerEmpowerment.builder().title("面试官基础培训").description("面试官基础技能培训，包括面试流程、评估方法和沟通技巧").targetAudience("新任面试官").content("1.面试流程概述\n2.BEI行为事件访谈法\n3.STAR原则应用\n4.评分标准使用\n5.面试记录规范\n6.合规注意事项").status("进行中").build(),
            InterviewerEmpowerment.builder().title("技术面试进阶").description("技术面试深度培训，涵盖系统设计面试和编码面试技巧").targetAudience("技术面试官").content("1.系统设计面试框架\n2.编码面试评估要点\n3.技术深度探测方法\n4.白板面试技巧\n5.代码审查能力").status("已结束").build(),
            InterviewerEmpowerment.builder().title("无偏见面试培训").description("消除面试偏见，建立公平公正的面试评估体系").targetAudience("全体面试官").content("1.常见面试偏见类型\n2.结构化面试方法\n3.多元化招聘理念\n4.公平评估框架\n5.案例分析").status("已结束").build()
        );
        repository.saveAll(data);
        return ResponseEntity.ok(data);
    }

    @PostMapping
    public ResponseEntity<InterviewerEmpowerment> create(@Valid @RequestBody InterviewerEmpowerment entity) {
        return ResponseEntity.ok(repository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody InterviewerEmpowerment entity) {
        InterviewerEmpowerment existing = repository.findById(id).orElseThrow();
        if (entity.getTitle() != null) existing.setTitle(entity.getTitle());
        if (entity.getDescription() != null) existing.setDescription(entity.getDescription());
        if (entity.getTargetAudience() != null) existing.setTargetAudience(entity.getTargetAudience());
        if (entity.getContent() != null) existing.setContent(entity.getContent());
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
