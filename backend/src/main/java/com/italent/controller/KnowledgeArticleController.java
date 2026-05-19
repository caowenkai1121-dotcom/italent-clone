package com.italent.controller;

import com.italent.model.entity.KnowledgeArticle;
import com.italent.repository.KnowledgeArticleRepository;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/knowledge-articles")
public class KnowledgeArticleController {

    private final KnowledgeArticleRepository repository;

    public KnowledgeArticleController(KnowledgeArticleRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<List<KnowledgeArticle>> list() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PostMapping("/seed")
    public ResponseEntity<List<KnowledgeArticle>> seed() {
        if (repository.count() > 0) return ResponseEntity.ok(repository.findAll());
        List<KnowledgeArticle> data = List.of(
            KnowledgeArticle.builder().title("新员工入职指南").content("欢迎加入公司！本指南涵盖入职流程、公司文化、规章制度和常见问题解答。").category("人力资源").tags("入职,新员工,指南").author("HR管理员").viewCount(1520).status("已发布").build(),
            KnowledgeArticle.builder().title("Java开发规范").content("本文档定义了Java编码规范，包括命名约定、代码格式、异常处理、日志规范等。").category("技术规范").tags("Java,编码规范,开发").author("技术委员会").viewCount(890).status("已发布").build(),
            KnowledgeArticle.builder().title("绩效考核流程说明").content("详细说明年度绩效考核的流程、评分标准、自评模板和面谈要求。").category("绩效管理").tags("绩效,考核,流程").author("HR经理").viewCount(670).status("已发布").build(),
            KnowledgeArticle.builder().title("费用报销制度").content("公司费用报销的标准流程、可报销项目分类、审批层级和发票要求。").category("财务管理").tags("报销,费用,财务").author("财务部").viewCount(1100).status("已发布").build(),
            KnowledgeArticle.builder().title("信息安全培训材料").content("信息安全基础知识、常见威胁识别、密码管理策略和数据保护要求。").category("信息安全").tags("安全,培训,密码").author("信息安全部").viewCount(430).status("已发布").build(),
            KnowledgeArticle.builder().title("远程办公指南").content("远程办公工具使用、沟通规范、工作纪律和效率提升建议。").category("行政制度").tags("远程办公,工具,效率").author("行政部").viewCount(760).status("草稿").build()
        );
        repository.saveAll(data);
        return ResponseEntity.ok(data);
    }

    @PostMapping
    public ResponseEntity<KnowledgeArticle> create(@Valid @RequestBody KnowledgeArticle entity) {
        return ResponseEntity.ok(repository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody KnowledgeArticle entity) {
        KnowledgeArticle existing = repository.findById(id).orElseThrow();
        if (entity.getTitle() != null) existing.setTitle(entity.getTitle());
        if (entity.getContent() != null) existing.setContent(entity.getContent());
        if (entity.getCategory() != null) existing.setCategory(entity.getCategory());
        if (entity.getTags() != null) existing.setTags(entity.getTags());
        if (entity.getAuthor() != null) existing.setAuthor(entity.getAuthor());
        if (entity.getViewCount() != null) existing.setViewCount(entity.getViewCount());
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
