package com.italent.controller;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.Subset;
import com.italent.model.entity.SubsetRecord;
import com.italent.repository.SubsetRecordRepository;
import com.italent.repository.SubsetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/subsets")
@RequiredArgsConstructor
public class SubsetController {

    private final SubsetRepository repository;
    private final SubsetRecordRepository recordRepository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<Subset> list = repository.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", list);
        result.put("total", list.size());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/types")
    public ResponseEntity<List<String>> types() {
        return ResponseEntity.ok(List.of(
            "教育经历", "工作经历", "家庭成员", "考核结果", "培训经历",
            "表彰与奖励", "证书资质", "项目经验", "专业技能", "语言能力",
            "材料管理", "猎头费用", "办公用品申领", "奖惩记录", "推荐费子集"
        ));
    }

    @GetMapping("/records")
    public ResponseEntity<Map<String, Object>> listRecords(
            @RequestParam(required = false) Long employeeId,
            @RequestParam(required = false) String subsetType) {
        List<SubsetRecord> records;
        if (employeeId != null && subsetType != null) {
            records = recordRepository.findByEmployeeIdAndSubsetTypeOrderByCreatedAtDesc(employeeId, subsetType);
        } else if (employeeId != null) {
            records = recordRepository.findByEmployeeId(employeeId);
        } else if (subsetType != null) {
            records = recordRepository.findBySubsetType(subsetType);
        } else {
            records = recordRepository.findAll();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", records);
        result.put("total", records.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/records")
    public ResponseEntity<SubsetRecord> createRecord(@Valid @RequestBody SubsetRecord record) {
        return ResponseEntity.ok(recordRepository.save(record));
    }

    @PutMapping("/records/{id}")
    public ResponseEntity<SubsetRecord> updateRecord(@PathVariable Long id, @Valid @RequestBody SubsetRecord record) {
        SubsetRecord existing = recordRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("记录不存在"));
        if (record.getName() != null) existing.setName(record.getName());
        if (record.getField1() != null) existing.setField1(record.getField1());
        if (record.getField2() != null) existing.setField2(record.getField2());
        if (record.getField3() != null) existing.setField3(record.getField3());
        if (record.getField4() != null) existing.setField4(record.getField4());
        if (record.getField5() != null) existing.setField5(record.getField5());
        if (record.getDate1() != null) existing.setDate1(record.getDate1());
        if (record.getDate2() != null) existing.setDate2(record.getDate2());
        if (record.getDescription() != null) existing.setDescription(record.getDescription());
        return ResponseEntity.ok(recordRepository.save(existing));
    }

    @DeleteMapping("/records/{id}")
    public ResponseEntity<Map<String, Object>> deleteRecord(@PathVariable Long id) {
        recordRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (repository.count() > 0)
            return ResponseEntity.ok(Map.of("success", true, "message", "already seeded"));
        repository.saveAll(List.of(
            Subset.builder().name("教育经历").type("education").count(200).description("员工教育背景信息").build(),
            Subset.builder().name("工作经历").type("work").count(180).description("员工过往工作经历").build(),
            Subset.builder().name("家庭成员").type("family").count(150).description("员工家庭成员信息").build(),
            Subset.builder().name("考核结果").type("assessment").count(95).description("员工绩效考核结果").build(),
            Subset.builder().name("培训经历").type("training").count(120).description("员工培训学习记录").build(),
            Subset.builder().name("表彰与奖励").type("reward").count(65).description("员工表彰与奖励记录").build(),
            Subset.builder().name("证书资质").type("certificate").count(88).description("员工证书与执照信息").build(),
            Subset.builder().name("项目经验").type("project").count(70).description("员工参与项目经历").build(),
            Subset.builder().name("专业技能").type("skill").count(160).description("员工专业技能信息").build(),
            Subset.builder().name("语言能力").type("language").count(140).description("员工语言能力信息").build(),
            Subset.builder().name("材料管理").type("material").count(45).description("员工档案材料管理").build(),
            Subset.builder().name("猎头费用").type("headhunter").count(20).description("猎头费用记录").build(),
            Subset.builder().name("办公用品申领").type("office").count(35).description("办公用品申领记录").build(),
            Subset.builder().name("奖惩记录").type("discipline").count(55).description("员工奖惩记录").build(),
            Subset.builder().name("推荐费子集").type("referral").count(30).description("推荐费用记录").build()
        ));
        return ResponseEntity.ok(Map.of("success", true, "count", 15));
    }

    @PostMapping("/records/seed")
    public ResponseEntity<Map<String, Object>> seedRecords() {
        if (recordRepository.count() > 0)
            return ResponseEntity.ok(Map.of("success", true, "message", "already seeded"));
        List<SubsetRecord> records = new java.util.ArrayList<>();
        records.add(SubsetRecord.builder().employeeId(1L).subsetType("考核结果").name("2025年度考核").field1("A").field2("优秀").field3("年度综合评估").date1(java.time.LocalDate.of(2025,12,15)).description("全年绩效表现优秀，超额完成目标").build());
        records.add(SubsetRecord.builder().employeeId(1L).subsetType("培训经历").name("Spring Cloud微服务培训").field1("外部培训").field2("达内教育").field3("40课时").date1(java.time.LocalDate.of(2025,6,10)).date2(java.time.LocalDate.of(2025,6,15)).description("完成微服务架构实践课程").build());
        records.add(SubsetRecord.builder().employeeId(2L).subsetType("表彰与奖励").name("2025年度优秀员工").field1("公司级").field2("年度表彰").field3("奖金5000元").date1(java.time.LocalDate.of(2026,1,20)).build());
        records.add(SubsetRecord.builder().employeeId(3L).subsetType("专业技能").name("UI设计").field1("精通").field2("Figma/Sketch").field3("6年经验").build());
        records.add(SubsetRecord.builder().employeeId(3L).subsetType("专业技能").name("交互设计").field1("熟练").field2("Principle/AE").field3("4年经验").build());
        records.add(SubsetRecord.builder().employeeId(5L).subsetType("材料管理").name("身份证复印件").field1("已归档").field2("人事档案").date1(java.time.LocalDate.of(2025,1,15)).build());
        records.add(SubsetRecord.builder().employeeId(5L).subsetType("材料管理").name("学历证书").field1("已归档").field2("人事档案").date1(java.time.LocalDate.of(2025,1,15)).build());
        records.add(SubsetRecord.builder().employeeId(8L).subsetType("猎头费用").name("猎头推荐费-张小红").field1("已支付").field2("猎聘").field3("15000元").date1(java.time.LocalDate.of(2025,8,20)).build());
        records.add(SubsetRecord.builder().employeeId(8L).subsetType("办公用品申领").name("ThinkPad X1").field1("已发放").field2("IT设备").field3("1台").date1(java.time.LocalDate.of(2025,3,1)).build());
        records.add(SubsetRecord.builder().employeeId(10L).subsetType("奖惩记录").name("迟到警告").field1("警告").field2("考勤").date1(java.time.LocalDate.of(2025,7,5)).description("当月累计迟到3次").build());
        records.add(SubsetRecord.builder().employeeId(10L).subsetType("推荐费子集").name("推荐入职奖励").field1("已发放").field2("推荐入职").field3("2000元").date1(java.time.LocalDate.of(2025,10,1)).build());
        recordRepository.saveAll(records);
        return ResponseEntity.ok(Map.of("success", true, "count", records.size()));
    }
}
