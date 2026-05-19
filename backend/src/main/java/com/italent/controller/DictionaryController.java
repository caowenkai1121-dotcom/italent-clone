package com.italent.controller;

import com.italent.model.entity.Dictionary;
import com.italent.repository.DictionaryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dictionary")
@RequiredArgsConstructor
public class DictionaryController {
    private final DictionaryRepository repo;

    @GetMapping
    public Map<String, Object> list(@RequestParam(required = false) String category) {
        List<Dictionary> data;
        if (category != null && !category.isEmpty()) {
            data = repo.findByCategoryOrderBySortOrderAsc(category);
        } else {
            data = repo.findAll();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", data);
        result.put("total", data.size());
        return result;
    }

    @GetMapping("/grouped")
    public Map<String, Object> grouped() {
        List<Dictionary> all = repo.findAll();
        Map<String, List<String>> grouped = all.stream()
            .collect(Collectors.groupingBy(
                Dictionary::getCategory,
                LinkedHashMap::new,
                Collectors.mapping(Dictionary::getLabel, Collectors.toList())
            ));
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", grouped);
        return result;
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (repo.count() > 0) return ResponseEntity.ok(Map.of("message", "already seeded", "count", 0));

        List<Dictionary> items = new ArrayList<>();
        int sort = 0;

        // Employment types
        for (String s : new String[]{"内部员工", "实习生", "劳务人员", "外部人员"})
            items.add(new Dictionary("employmentType", s, sort++));

        // Employee statuses
        sort = 0;
        for (String s : new String[]{"在职", "离职", "退休", "试用", "停薪留职"})
            items.add(new Dictionary("employeeStatus", s, sort++));

        // Work locations
        sort = 0;
        for (String s : new String[]{"北京", "上海", "广州", "深圳", "杭州", "成都", "武汉"})
            items.add(new Dictionary("workLocation", s, sort++));

        // Contract types
        sort = 0;
        for (String s : new String[]{"固定期限", "无固定期限", "实习协议", "保密协议", "竞业协议"})
            items.add(new Dictionary("contractType", s, sort++));

        // Contract statuses
        sort = 0;
        for (String s : new String[]{"生效中", "已到期", "已终止", "待签订"})
            items.add(new Dictionary("contractStatus", s, sort++));

        // Job categories
        sort = 0;
        for (String s : new String[]{"技术", "产品", "设计", "运营", "市场", "销售", "人事", "财务", "行政"})
            items.add(new Dictionary("jobCategory", s, sort++));

        // Education levels
        sort = 0;
        for (String s : new String[]{"博士", "硕士", "本科", "大专", "高中", "其他"})
            items.add(new Dictionary("educationLevel", s, sort++));

        // ID types
        sort = 0;
        for (String s : new String[]{"身份证", "护照", "港澳通行证", "台胞证"})
            items.add(new Dictionary("idType", s, sort++));

        // Org unit types
        sort = 0;
        for (String s : new String[]{"公司", "部门", "小组", "中心", "事业部"})
            items.add(new Dictionary("orgUnitType", s, sort++));

        // Personnel types
        sort = 0;
        for (String s : new String[]{"正式员工", "外包"})
            items.add(new Dictionary("personnelType", s, sort++));

        // Transfer types
        sort = 0;
        for (String s : new String[]{"调动", "晋升", "转岗", "借调"})
            items.add(new Dictionary("transferType", s, sort++));

        // Attendance types
        sort = 0;
        for (String s : new String[]{"正常", "加班", "出差", "请假"})
            items.add(new Dictionary("attendanceType", s, sort++));

        // Attendance statuses
        sort = 0;
        for (String s : new String[]{"正常", "迟到", "早退", "缺勤", "请假"})
            items.add(new Dictionary("attendanceStatus", s, sort++));

        // Leave types
        sort = 0;
        for (String s : new String[]{"年假", "事假", "病假", "婚假", "产假", "陪产假", "丧假", "调休"})
            items.add(new Dictionary("leaveType", s, sort++));

        // Schedule statuses
        sort = 0;
        for (String s : new String[]{"启用中", "已停用", "已归档"})
            items.add(new Dictionary("scheduleStatus", s, sort++));

        // Leave statuses
        sort = 0;
        for (String s : new String[]{"待审批", "已通过", "已拒绝"})
            items.add(new Dictionary("leaveStatus", s, sort++));

        // Personnel categories (for AttmanProfile)
        sort = 0;
        for (String s : new String[]{"正式员工", "实习生", "劳务工", "外包人员", "退休返聘", "兼职"})
            items.add(new Dictionary("personnelCategory", s, sort++));

        // Work hour systems
        sort = 0;
        for (String s : new String[]{"标准工时制", "综合工时制", "不定时工时制"})
            items.add(new Dictionary("workHourSystem", s, sort++));

        // Attendance methods
        sort = 0;
        for (String s : new String[]{"GPS打卡", "WiFi打卡", "考勤机", "蓝牙打卡"})
            items.add(new Dictionary("attendanceMethod", s, sort++));

        // Gender
        sort = 0;
        for (String s : new String[]{"男", "女"})
            items.add(new Dictionary("gender", s, sort++));

        // Leave approval status (for LeaveMgrPage)
        sort = 0;
        for (String s : new String[]{"待审批", "已通过", "已拒绝"})
            items.add(new Dictionary("approvalStatus", s, sort++));

        // Filter tabs / view modes
        sort = 0;
        for (String s : new String[]{"全部", "待签署", "已完成", "已过期"})
            items.add(new Dictionary("signStatus", s, sort++));

        repo.saveAll(items);
        return ResponseEntity.ok(Map.of("success", true, "count", items.size()));
    }
}
