package com.italent.controller;

import com.italent.model.entity.FeedPost;
import com.italent.repository.FeedPostRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dynamic/posts")
@RequiredArgsConstructor
public class FeedPostController {
    private final FeedPostRepository feedPostRepository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<FeedPost> posts = feedPostRepository.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", posts);
        result.put("total", posts.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/seed")
    @Transactional
    public ResponseEntity<Map<String, Object>> seed() {
        if (feedPostRepository.count() > 0) return ResponseEntity.ok(Map.of("count", 0, "message", "already seeded"));
        Object[][] data = {
            {"张三", "技术部", "Z", "今天完成了新版本的性能优化，页面加载速度提升了40%！", "10分钟前", 12, 3, "分享"},
            {"李四", "产品部", "L", "新版需求文档已更新到知识库，欢迎大家查阅并提出意见。", "30分钟前", 8, 5, "动态"},
            {"王五", "设计部", "W", "分享了一组最新的UI设计规范文档", "1小时前", 15, 2, "分享"},
            {"admin", "技术部", "A", "完成了本月的代码审查报告，整体质量良好。", "2小时前", 20, 7, "工作计划"},
            {"赵六", "市场部", "Z", "本周五下午2点在大会议室进行Q2市场策略讨论，请大家准时参加。", "3小时前", 6, 12, "动态"},
            {"HR小助手", "人事部", "H", "【招聘】高级前端工程师岗位已发布，欢迎内推优秀候选人！", "4小时前", 25, 8, "招聘"},
            {"陈八", "技术部", "C", "明天开始休年假5天，期间工作已交接给张三。", "5小时前", 10, 3, "假勤"},
            {"财务小助手", "财务部", "F", "5月份工资单已生成，请各位同事登录系统查看。", "昨天 16:30", 30, 15, "薪酬"},
            {"李总监", "技术部", "L", "Q2技术规划已提交审批，请大家关注审批进度。", "昨天 15:20", 18, 6, "审批中心"},
            {"周九", "技术部", "Z", "Ocean数据平台已上线新版数据看板，欢迎体验反馈！", "昨天 11:00", 22, 9, "Ocean"},
            {"孙七", "运营部", "S", "下周团建活动方案投票开始啦，请大家在群里投票选择。", "昨天 10:15", 35, 20, "其他"},
            {"吴十", "人事部", "W", "【招聘】产品经理岗位本周已收到15份简历，初筛进行中。", "前天 09:00", 14, 4, "招聘"},
        };
        for (Object[] row : data) {
            feedPostRepository.save(FeedPost.builder()
                .author((String) row[0]).dept((String) row[1]).avatar((String) row[2])
                .content((String) row[3]).timeStr((String) row[4]).likes((int) row[5])
                .comments((int) row[6]).type((String) row[7]).build());
        }
        return ResponseEntity.ok(Map.of("count", data.length));
    }

    @PostMapping
    public ResponseEntity<FeedPost> create(@Valid @RequestBody FeedPost entity) {
        return ResponseEntity.ok(feedPostRepository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody FeedPost entity) {
        FeedPost existing = feedPostRepository.findById(id).orElseThrow();
        if (entity.getAuthor() != null) existing.setAuthor(entity.getAuthor());
        if (entity.getDept() != null) existing.setDept(entity.getDept());
        if (entity.getAvatar() != null) existing.setAvatar(entity.getAvatar());
        if (entity.getContent() != null) existing.setContent(entity.getContent());
        if (entity.getTimeStr() != null) existing.setTimeStr(entity.getTimeStr());
        if (entity.getLikes() != 0) existing.setLikes(entity.getLikes());
        if (entity.getComments() != 0) existing.setComments(entity.getComments());
        if (entity.getType() != null) existing.setType(entity.getType());
        feedPostRepository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        feedPostRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
