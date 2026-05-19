package com.italent.controller;

import com.italent.model.entity.Exam;
import com.italent.repository.ExamRepository;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/exams")
public class ExamController {

    private final ExamRepository repository;

    public ExamController(ExamRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<List<Exam>> list() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PostMapping("/seed")
    public ResponseEntity<List<Exam>> seed() {
        if (repository.count() > 0) return ResponseEntity.ok(repository.findAll());
        List<Exam> data = List.of(
            Exam.builder().title("Java高级开发认证考试").description("考核Java并发编程、JVM调优和设计模式知识").examType("认证考试").duration(120).totalScore(100).passScore(60).status("已结束").participantCount(45).passCount(38).build(),
            Exam.builder().title("信息安全意识测试").description("全员信息安全基础知识测试").examType("在线测试").duration(30).totalScore(100).passScore(80).status("已结束").participantCount(105).passCount(97).build(),
            Exam.builder().title("项目管理PMP模拟考试").description("PMP认证模拟考试，覆盖五大过程组").examType("模拟考试").duration(240).totalScore(200).passScore(140).status("进行中").participantCount(20).passCount(0).build(),
            Exam.builder().title("新员工入职培训考核").description("公司制度、文化、安全规范综合考核").examType("在线测试").duration(45).totalScore(100).passScore(70).status("已结束").participantCount(12).passCount(12).build(),
            Exam.builder().title("Python数据分析能力测试").description("Python数据处理、可视化和统计分析实操测试").examType("实操考试").duration(90).totalScore(100).passScore(60).status("待开始").participantCount(0).passCount(0).build()
        );
        repository.saveAll(data);
        return ResponseEntity.ok(data);
    }

    @PostMapping
    public ResponseEntity<Exam> create(@Valid @RequestBody Exam entity) {
        return ResponseEntity.ok(repository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody Exam entity) {
        Exam existing = repository.findById(id).orElseThrow();
        if (entity.getTitle() != null) existing.setTitle(entity.getTitle());
        if (entity.getDescription() != null) existing.setDescription(entity.getDescription());
        if (entity.getExamType() != null) existing.setExamType(entity.getExamType());
        if (entity.getDuration() != 0) existing.setDuration(entity.getDuration());
        if (entity.getTotalScore() != 0) existing.setTotalScore(entity.getTotalScore());
        if (entity.getPassScore() != 0) existing.setPassScore(entity.getPassScore());
        if (entity.getStatus() != null) existing.setStatus(entity.getStatus());
        if (entity.getParticipantCount() != 0) existing.setParticipantCount(entity.getParticipantCount());
        if (entity.getPassCount() != 0) existing.setPassCount(entity.getPassCount());
        repository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
