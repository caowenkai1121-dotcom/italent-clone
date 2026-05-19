package com.italent.controller;

import com.italent.model.entity.ArchiveRecord;
import com.italent.repository.ArchiveRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/archive-records")
@RequiredArgsConstructor
public class ArchiveRecordController {

    private final ArchiveRecordRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<ArchiveRecord> list = repository.findAll();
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
            ArchiveRecord.builder().archiveName("员工档案2025").sourceModule("员工管理").dataType("基础信息").recordCount(500L).archiveDate("2025-12-31").retentionPeriod("永久").storageLocation("/data/archive/employee_2025").status("已完成").operator("王建国").build(),
            ArchiveRecord.builder().archiveName("薪酬历史2024").sourceModule("薪酬管理").dataType("薪资记录").recordCount(6000L).archiveDate("2024-12-31").retentionPeriod("10年").storageLocation("/data/archive/salary_2024").status("已完成").operator("吴婷").build(),
            ArchiveRecord.builder().archiveName("考勤记录2025H1").sourceModule("考勤管理").dataType("打卡数据").recordCount(50000L).archiveDate("2025-06-30").retentionPeriod("5年").storageLocation("/data/archive/attendance_2025h1").status("已完成").operator("李明").build(),
            ArchiveRecord.builder().archiveName("合同归档2025").sourceModule("合同管理").dataType("劳动合同").recordCount(200L).archiveDate("2025-12-31").retentionPeriod("离职后2年").storageLocation("/data/archive/contract_2025").status("进行中").operator("冯雪").build(),
            ArchiveRecord.builder().archiveName("招聘记录2025Q4").sourceModule("招聘管理").dataType("招聘数据").recordCount(1200L).archiveDate("2025-12-31").retentionPeriod("3年").storageLocation("/data/archive/recruit_2025q4").status("已完成").operator("孙丽").build(),
            ArchiveRecord.builder().archiveName("培训记录2025").sourceModule("培训管理").dataType("培训数据").recordCount(800L).archiveDate("2025-12-31").retentionPeriod("5年").storageLocation("/data/archive/training_2025").status("已完成").operator("张小红").build()
        ));
        return ResponseEntity.ok(Map.of("success", true, "count", 6));
    }
}
