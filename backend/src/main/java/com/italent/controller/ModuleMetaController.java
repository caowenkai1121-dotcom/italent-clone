package com.italent.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/module-meta")
public class ModuleMetaController {

    private static final List<Map<String, String>> MODULES = List.of(
        Map.of("title", "组织管理", "description", "组织架构与岗位管理", "icon", "organization"),
        Map.of("title", "人员管理", "description", "人员信息与档案管理", "icon", "people"),
        Map.of("title", "考勤管理", "description", "考勤规则与打卡管理", "icon", "attendance"),
        Map.of("title", "审批管理", "description", "流程审批与管理", "icon", "approval"),
        Map.of("title", "招聘管理", "description", "招聘需求与流程管理", "icon", "recruitment"),
        Map.of("title", "培训管理", "description", "培训计划与资源管理", "icon", "training"),
        Map.of("title", "薪酬管理", "description", "薪酬核算与发放管理", "icon", "salary"),
        Map.of("title", "报表管理", "description", "数据报表与统计分析", "icon", "report")
    );

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        return ResponseEntity.ok(Map.of("data", MODULES));
    }
}
