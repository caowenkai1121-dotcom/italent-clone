package com.italent.controller;

import com.italent.model.entity.ApprovalFlow;
import com.italent.repository.ApprovalFlowRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/flows")
@RequiredArgsConstructor
public class ApprovalFlowController {

    private final ApprovalFlowRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<ApprovalFlow> data = repository.findAll();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("data", data);
        response.put("total", data.size());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/seed")
    @Transactional
    public ResponseEntity<Map<String, Object>> seed() {
        if (repository.count() > 0) return ResponseEntity.ok(Map.of("count", 0, "message", "already seeded"));
        String[][] data = {
            {"请假审批流程", "5", "启用中", "2026-05-01"},
            {"报销审批流程", "7", "启用中", "2026-04-28"},
            {"合同审批流程", "6", "草稿", "2026-04-20"},
            {"入职审批流程", "4", "启用中", "2026-04-15"},
            {"离职审批流程", "8", "已停用", "2026-03-10"},
            {"加班审批流程", "4", "启用中", "2026-05-05"},
            {"出差审批流程", "5", "启用中", "2026-05-03"},
            {"调岗审批流程", "7", "草稿", "2026-04-25"},
            {"转正审批流程", "6", "启用中", "2026-04-18"},
            {"招聘审批流程", "5", "启用中", "2026-04-12"},
            {"采购审批流程", "6", "已停用", "2026-03-28"},
            {"用章审批流程", "3", "启用中", "2026-05-08"},
        };
        for (String[] row : data) {
            repository.save(new ApprovalFlow(row[0], Integer.parseInt(row[1]), row[2], row[3]));
        }
        return ResponseEntity.ok(Map.of("count", data.length));
    }
}
