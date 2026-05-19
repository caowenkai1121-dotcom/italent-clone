package com.italent.controller;

import com.italent.model.entity.Questionnaire;
import com.italent.repository.QuestionnaireRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/questionnaires")
@RequiredArgsConstructor
public class QuestionnaireController {

    private final QuestionnaireRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<Questionnaire> list = repository.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", list);
        result.put("total", list.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (repository.count() > 0)
            return ResponseEntity.ok(Map.of("success", true, "message", "already seeded"));
        repository.saveAll(List.of(
            Questionnaire.builder().name("入职满意度调查").description("新员工入职一个月后对岗位、团队、文化的满意度调查").questionnaireType("入职评估").questionCount(20).targetAudience("入职1-3个月新员工").deadline("2026-06-30").status("启用").build(),
            Questionnaire.builder().name("培训效果评估").description("培训结束后对课程内容、讲师水平、组织安排的反馈").questionnaireType("培训评估").questionCount(15).targetAudience("参加培训员工").deadline("2026-07-15").status("启用").build(),
            Questionnaire.builder().name("360度评估问卷").description("多维度领导力和能力评估，包括上级、同级、下级评价").questionnaireType("综合评估").questionCount(30).targetAudience("经理级以上").deadline("2026-08-01").status("启用").build(),
            Questionnaire.builder().name("离职面谈问卷").description("了解员工离职原因、对公司的建议和意见").questionnaireType("离职评估").questionCount(12).targetAudience("离职员工").deadline("2026-12-31").status("启用").build(),
            Questionnaire.builder().name("试用期考核评价").description("试用期员工工作表现、能力态度、发展潜力评估").questionnaireType("考核评估").questionCount(18).targetAudience("试用期员工").deadline("2026-09-30").status("启用").build()
        ));
        return ResponseEntity.ok(Map.of("success", true, "count", 5));
    }

    @PostMapping
    public ResponseEntity<Questionnaire> create(@Valid @RequestBody Questionnaire questionnaire) {
        return ResponseEntity.ok(repository.save(questionnaire));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody Questionnaire questionnaire) {
        Questionnaire existing = repository.findById(id).orElseThrow();
        if (questionnaire.getName() != null) existing.setName(questionnaire.getName());
        if (questionnaire.getDescription() != null) existing.setDescription(questionnaire.getDescription());
        if (questionnaire.getQuestionnaireType() != null) existing.setQuestionnaireType(questionnaire.getQuestionnaireType());
        if (questionnaire.getQuestionCount() != null) existing.setQuestionCount(questionnaire.getQuestionCount());
        if (questionnaire.getTargetAudience() != null) existing.setTargetAudience(questionnaire.getTargetAudience());
        if (questionnaire.getDeadline() != null) existing.setDeadline(questionnaire.getDeadline());
        if (questionnaire.getStatus() != null) existing.setStatus(questionnaire.getStatus());
        repository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
