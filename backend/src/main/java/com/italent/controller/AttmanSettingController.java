package com.italent.controller;

import com.italent.model.entity.AttmanSetting;
import com.italent.repository.AttmanSettingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/attman/settings")
@RequiredArgsConstructor
public class AttmanSettingController {

    private final AttmanSettingRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<AttmanSetting> list = repository.findAll();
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
            AttmanSetting.builder().name("上班时间").value("09:00").description("每日上班打卡时间").build(),
            AttmanSetting.builder().name("下班时间").value("18:00").description("每日下班打卡时间").build(),
            AttmanSetting.builder().name("午休开始").value("12:00").description("午休开始时间").build(),
            AttmanSetting.builder().name("午休结束").value("13:30").description("午休结束时间").build(),
            AttmanSetting.builder().name("迟到宽限").value("30分钟").description("迟到宽限时长").build(),
            AttmanSetting.builder().name("早退宽限").value("30分钟").description("早退宽限时长").build(),
            AttmanSetting.builder().name("工作时长").value("8小时").description("每日标准工作时长").build(),
            AttmanSetting.builder().name("弹性工作").value("true").description("是否启用弹性工作制").build()
        ));
        return ResponseEntity.ok(Map.of("success", true, "count", 8));
    }
}
