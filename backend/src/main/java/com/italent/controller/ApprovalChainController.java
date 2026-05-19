package com.italent.controller;

import com.italent.model.entity.ApprovalChain;
import com.italent.repository.ApprovalChainRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/approval-chains")
@RequiredArgsConstructor
public class ApprovalChainController {

    private final ApprovalChainRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<ApprovalChain> list = repository.findAll();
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
            ApprovalChain.builder().name("请假审批").approvers("[\"直属上级\",\"部门经理\",\"HRBP\"]").orderNum(1).description("请假审批流程").build(),
            ApprovalChain.builder().name("加班审批").approvers("[\"直属上级\",\"部门经理\"]").orderNum(2).description("加班审批流程").build(),
            ApprovalChain.builder().name("出差审批").approvers("[\"直属上级\",\"部门经理\",\"总经理\"]").orderNum(3).description("出差审批流程").build(),
            ApprovalChain.builder().name("报销审批").approvers("[\"直属上级\",\"财务经理\"]").orderNum(4).description("报销审批流程").build(),
            ApprovalChain.builder().name("招聘审批").approvers("[\"部门经理\",\"HRBP\",\"总经理\"]").orderNum(5).description("招聘审批流程").build()
        ));
        return ResponseEntity.ok(Map.of("success", true, "count", 5));
    }
}
