package com.italent.controller;

import com.italent.model.entity.MrsenQA;
import com.italent.repository.MrsenQARepository;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/mrsen-qas")
public class MrsenQAController {

    private final MrsenQARepository repository;

    public MrsenQAController(MrsenQARepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<List<MrsenQA>> list() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PostMapping("/seed")
    public ResponseEntity<List<MrsenQA>> seed() {
        if (repository.count() > 0) return ResponseEntity.ok(repository.findAll());
        List<MrsenQA> data = List.of(
            MrsenQA.builder().question("公司年假如何计算？").answer("根据公司规定，员工入职满1年后享有5天年假，满5年后每年增加1天，最多不超过15天。年假按自然年计算，当年未休完的年假可延期至次年3月31日。").category("HR政策").tags("年假,休假,HR政策").author("HR管理员").viewCount(320).status("已发布").build(),
            MrsenQA.builder().question("加班工资如何计算？").answer("工作日加班按1.5倍工资计算，休息日加班按2倍工资计算，法定节假日加班按3倍工资计算。加班需提前申请并经直属上级审批。").category("薪酬福利").tags("加班,工资,薪酬").author("薪酬专员").viewCount(480).status("已发布").build(),
            MrsenQA.builder().question("绩效考核结果如何影响晋升？").answer("绩效考核结果是晋升的重要参考依据。连续两个季度绩效评定为A级的员工，将进入晋升候选池。晋升还需结合能力评估、岗位空缺和部门推荐等因素综合评定。").category("绩效考核").tags("绩效,晋升,考核").author("绩效经理").viewCount(250).status("已发布").build(),
            MrsenQA.builder().question("公司提供哪些培训资源？").answer("公司为员工提供丰富的培训资源，包括：线上学习平台2000+课程、定期内部讲座、外部培训机会（年度预算内）、导师辅导计划、认证考试费用补贴等。员工可通过OA系统申请培训。").category("培训发展").tags("培训,学习,发展").author("培训专员").viewCount(180).status("已发布").build(),
            MrsenQA.builder().question("招聘流程需要多久？").answer("标准招聘流程从发布职位到发出offer通常需要2-4周。流程包括：需求确认(1-2天)、简历筛选(3-5天)、初试(3-5天)、复试(3-5天)、背景调查(2-3天)、offer审批(2-3天)。").category("招聘流程").tags("招聘,流程,面试").author("招聘专员").viewCount(150).status("已发布").build(),
            MrsenQA.builder().question("企业文化活动有哪些？").answer("公司定期组织各类文化活动：每季度一次团建活动、月度生日会、年度年会、节日庆祝活动、兴趣社团（篮球、羽毛球、瑜伽等）、公益活动（每半年一次）。欢迎积极报名参加！").category("企业文化").tags("文化,活动,团建").author("企业文化专员").viewCount(210).status("已发布").build()
        );
        repository.saveAll(data);
        return ResponseEntity.ok(data);
    }

    @PostMapping
    public ResponseEntity<MrsenQA> create(@Valid @RequestBody MrsenQA entity) {
        return ResponseEntity.ok(repository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody MrsenQA entity) {
        MrsenQA existing = repository.findById(id).orElseThrow();
        if (entity.getQuestion() != null) existing.setQuestion(entity.getQuestion());
        if (entity.getAnswer() != null) existing.setAnswer(entity.getAnswer());
        if (entity.getCategory() != null) existing.setCategory(entity.getCategory());
        if (entity.getTags() != null) existing.setTags(entity.getTags());
        if (entity.getAuthor() != null) existing.setAuthor(entity.getAuthor());
        if (entity.getViewCount() != null) existing.setViewCount(entity.getViewCount());
        if (entity.getStatus() != null) existing.setStatus(entity.getStatus());
        if (entity.getCreatedAt() != null) existing.setCreatedAt(entity.getCreatedAt());
        repository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
