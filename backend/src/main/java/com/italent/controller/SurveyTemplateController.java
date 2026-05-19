package com.italent.controller;

import com.italent.model.entity.SurveyTemplate;
import com.italent.repository.SurveyTemplateRepository;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/survey-templates")
public class SurveyTemplateController {

    private final SurveyTemplateRepository repository;

    public SurveyTemplateController(SurveyTemplateRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<List<SurveyTemplate>> list() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PostMapping("/seed")
    public ResponseEntity<List<SurveyTemplate>> seed() {
        if (repository.count() > 0) return ResponseEntity.ok(repository.findAll());
        List<SurveyTemplate> data = List.of(
            SurveyTemplate.builder().name("员工满意度调查模板").description("标准化的员工满意度调查问卷模板，涵盖工作环境、薪酬福利、职业发展、管理效能、企业文化等维度").category("满意度").questionCount(50).useCount(120).status("已发布").build(),
            SurveyTemplate.builder().name("新员工入职体验调查模板").description("针对入职三个月内新员工的体验调查，了解入职培训、团队融入、工作适应等方面的情况").category("入职体验").questionCount(20).useCount(85).status("已发布").build(),
            SurveyTemplate.builder().name("培训效果评估模板").description("培训后的效果评估问卷，包括培训内容实用性、讲师水平、组织安排、学习收获等评价维度").category("培训评估").questionCount(15).useCount(200).status("已发布").build(),
            SurveyTemplate.builder().name("离职面谈问卷模板").description("标准化的离职面谈问卷，了解离职原因、工作体验、改进建议等，为公司优化管理提供参考").category("离职访谈").questionCount(25).useCount(60).status("已发布").build(),
            SurveyTemplate.builder().name("绩效面谈反馈模板").description("绩效考核后的一对一面谈反馈收集模板，帮助管理者了解员工对考核结果和面谈过程的感受").category("绩效反馈").questionCount(10).useCount(150).status("草稿").build()
        );
        repository.saveAll(data);
        return ResponseEntity.ok(data);
    }

    @PostMapping
    public ResponseEntity<SurveyTemplate> create(@Valid @RequestBody SurveyTemplate template) {
        return ResponseEntity.ok(repository.save(template));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody SurveyTemplate template) {
        SurveyTemplate existing = repository.findById(id).orElseThrow();
        if (template.getName() != null) existing.setName(template.getName());
        if (template.getDescription() != null) existing.setDescription(template.getDescription());
        if (template.getCategory() != null) existing.setCategory(template.getCategory());
        if (template.getQuestionCount() != null) existing.setQuestionCount(template.getQuestionCount());
        if (template.getUseCount() != null) existing.setUseCount(template.getUseCount());
        if (template.getStatus() != null) existing.setStatus(template.getStatus());
        repository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
