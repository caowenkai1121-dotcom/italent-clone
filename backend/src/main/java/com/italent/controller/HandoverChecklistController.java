package com.italent.controller;

import com.italent.model.entity.HandoverChecklist;
import com.italent.repository.HandoverChecklistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/handover-checklist")
@RequiredArgsConstructor
public class HandoverChecklistController {
    private final HandoverChecklistRepository repo;

    @GetMapping
    public Map<String, Object> list() {
        List<HandoverChecklist> data = repo.findAllByOrderBySortOrderAsc();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", data);
        result.put("total", data.size());
        return result;
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (repo.count() > 0) return ResponseEntity.ok(Map.of("message", "already seeded", "count", 0));
        String[] items = {"工作文档交接", "项目进度说明", "客户关系移交", "系统权限变更", "财务事项清算", "物品归还确认"};
        for (int i = 0; i < items.length; i++) {
            repo.save(new HandoverChecklist(items[i], i));
        }
        return ResponseEntity.ok(Map.of("success", true, "count", items.length));
    }
}
