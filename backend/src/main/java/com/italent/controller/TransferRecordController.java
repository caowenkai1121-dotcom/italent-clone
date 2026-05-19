package com.italent.controller;

import com.italent.model.entity.TransferRecord;
import com.italent.repository.TransferRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/transfer-records")
@RequiredArgsConstructor
public class TransferRecordController {
    private final TransferRecordRepository repo;

    @GetMapping
    public List<TransferRecord> list(@RequestParam(required = false) String status) {
        if (status != null && !status.isEmpty()) {
            return repo.findByStatusOrderByCreatedAtDesc(status);
        }
        return repo.findAllByOrderByCreatedAtDesc();
    }

    @PostMapping("/seed")
    public Map<String, Object> seed() {
        if (repo.count() > 0) return Map.of("skipped", true);
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        List<TransferRecord> records = new java.util.ArrayList<>();

        records.add(TransferRecord.builder()
                .employeeId(1L).employeeName("赵一").nickname("小赵")
                .fromDept("技术部").toDept("产品部")
                .fromPosition("前端工程师").toPosition("高级前端工程师")
                .transferDate("2025-03-15").type("调动").status("已完成")
                .createdAt(now.minusDays(30)).build());
        records.add(TransferRecord.builder()
                .employeeId(2L).employeeName("钱二").nickname("老钱")
                .fromDept("产品部").toDept("技术部")
                .fromPosition("产品经理").toPosition("高级产品经理")
                .transferDate("2025-04-20").type("晋升").status("已完成")
                .createdAt(now.minusDays(25)).build());
        records.add(TransferRecord.builder()
                .employeeId(3L).employeeName("孙三").nickname("阿三")
                .fromDept("市场部").toDept("运营部")
                .fromPosition("市场专员").toPosition("市场经理")
                .transferDate("2025-02-10").type("转岗").status("已完成")
                .createdAt(now.minusDays(40)).build());
        records.add(TransferRecord.builder()
                .employeeId(4L).employeeName("李四").nickname("四哥")
                .fromDept("设计部").toDept("产品部")
                .fromPosition("UI设计师").toPosition("高级UI设计师")
                .transferDate("2025-05-01").type("晋升").status("已完成")
                .createdAt(now.minusDays(20)).build());
        records.add(TransferRecord.builder()
                .employeeId(7L).employeeName("周七").nickname("小周")
                .fromDept("运营部").toDept("市场部")
                .fromPosition("运营专员").toPosition("运营经理")
                .transferDate("2025-01-15").type("调动").status("已完成")
                .createdAt(now.minusDays(50)).build());
        records.add(TransferRecord.builder()
                .employeeId(8L).employeeName("吴八").nickname("阿八")
                .fromDept("技术部").toDept("技术部")
                .fromPosition("后端工程师").toPosition("架构师")
                .transferDate("2025-06-01").type("晋升").status("已完成")
                .createdAt(now.minusDays(10)).build());
        records.add(TransferRecord.builder()
                .employeeId(9L).employeeName("郑九").nickname("小郑")
                .fromDept("财务部").toDept("财务部")
                .fromPosition("会计").toPosition("财务主管")
                .transferDate("2025-03-01").type("晋升").status("审批中")
                .createdAt(now.minusDays(35)).build());
        records.add(TransferRecord.builder()
                .employeeId(10L).employeeName("王十").nickname("老王")
                .fromDept("设计部").toDept("技术部")
                .fromPosition("交互设计师").toPosition("产品设计师")
                .transferDate("2025-04-15").type("转岗").status("审批中")
                .createdAt(now.minusDays(28)).build());

        repo.saveAll(records);
        return Map.of("success", true, "count", records.size());
    }
}
