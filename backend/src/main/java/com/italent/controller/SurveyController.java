package com.italent.controller;

import com.italent.model.entity.Survey;
import com.italent.repository.SurveyRepository;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/surveys")
public class SurveyController {

    private final SurveyRepository repository;

    public SurveyController(SurveyRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<List<Survey>> list() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PostMapping("/seed")
    public ResponseEntity<List<Survey>> seed() {
        if (repository.count() > 0) return ResponseEntity.ok(repository.findAll());
        List<Survey> data = List.of(
            Survey.builder().title("年度员工满意度调查").description("全面了解员工对公司管理、工作环境、薪酬福利、职业发展等方面的满意度，为改进管理提供依据").surveyType("满意度调查").startDate("2025-12-01").endDate("2025-12-31").targetAudience("全体员工").questionCount(50).responseCount(856).status("进行中").build(),
            Survey.builder().title("季度工作状态调查").description("了解员工当前的工作状态、压力水平和工作负荷，及时发现潜在问题并提供支持").surveyType("工作状态调查").startDate("2025-10-01").endDate("2025-10-15").targetAudience("全体员工").questionCount(20).responseCount(920).status("已结束").build(),
            Survey.builder().title("培训需求调查").description("收集员工对培训内容、形式和时间安排的需求，为制定下一年度培训计划提供参考").surveyType("需求调查").startDate("2025-11-01").endDate("2025-11-20").targetAudience("全体员工").questionCount(15).responseCount(680).status("已结束").build(),
            Survey.builder().title("团队协作评估调查").description("评估各部门内部的团队协作状况，包括沟通效率、分工协作、相互支持等维度").surveyType("评估调查").startDate("2025-09-15").endDate("2025-09-30").targetAudience("研发中心,产品部").questionCount(25).responseCount(340).status("已结束").build(),
            Survey.builder().title("领导力评估调查").description("对中高层管理者进行360度领导力评估，包括战略思维、团队建设、决策能力等维度").surveyType("评估调查").startDate("2025-11-15").endDate("2025-12-05").targetAudience("经理及以上").questionCount(40).responseCount(120).status("进行中").build(),
            Survey.builder().title("薪酬福利满意度调查").description("了解员工对当前薪酬水平、福利政策、激励机制的满意度，对标行业水平提出优化建议").surveyType("满意度调查").startDate("2025-10-20").endDate("2025-11-10").targetAudience("全体员工").questionCount(30).responseCount(750).status("已结束").build()
        );
        repository.saveAll(data);
        return ResponseEntity.ok(data);
    }

    @PostMapping
    public ResponseEntity<Survey> create(@Valid @RequestBody Survey survey) {
        return ResponseEntity.ok(repository.save(survey));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody Survey survey) {
        Survey existing = repository.findById(id).orElseThrow();
        if (survey.getTitle() != null) existing.setTitle(survey.getTitle());
        if (survey.getDescription() != null) existing.setDescription(survey.getDescription());
        if (survey.getSurveyType() != null) existing.setSurveyType(survey.getSurveyType());
        if (survey.getStartDate() != null) existing.setStartDate(survey.getStartDate());
        if (survey.getEndDate() != null) existing.setEndDate(survey.getEndDate());
        if (survey.getTargetAudience() != null) existing.setTargetAudience(survey.getTargetAudience());
        if (survey.getQuestionCount() != null) existing.setQuestionCount(survey.getQuestionCount());
        if (survey.getResponseCount() != null) existing.setResponseCount(survey.getResponseCount());
        if (survey.getStatus() != null) existing.setStatus(survey.getStatus());
        repository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
