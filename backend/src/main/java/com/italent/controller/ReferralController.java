package com.italent.controller;

import com.italent.model.entity.ReferralRecord;
import com.italent.repository.ReferralRecordRepository;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/referral-records")
public class ReferralController {

    private final ReferralRecordRepository repository;

    public ReferralController(ReferralRecordRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<List<ReferralRecord>> list() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PostMapping("/seed")
    public ResponseEntity<List<ReferralRecord>> seed() {
        if (repository.count() > 0) return ResponseEntity.ok(repository.findAll());
        List<ReferralRecord> data = List.of(
            ReferralRecord.builder().referrerName("张三").candidateName("李四").position("Java开发工程师").referralDate("2026-04-15").interviewStatus("已通过").offerStatus("已接受").bonusAmount(3000.0).bonusStatus("待发放").points(100).build(),
            ReferralRecord.builder().referrerName("王五").candidateName("赵六").position("产品经理").referralDate("2026-04-10").interviewStatus("已通过").offerStatus("已接受").bonusAmount(5000.0).bonusStatus("已发放").points(150).build(),
            ReferralRecord.builder().referrerName("张三").candidateName("钱七").position("前端开发工程师").referralDate("2026-04-20").interviewStatus("面试中").offerStatus("待定").bonusAmount(0.0).bonusStatus("待定").points(20).build(),
            ReferralRecord.builder().referrerName("孙八").candidateName("周九").position("测试工程师").referralDate("2026-03-28").interviewStatus("已通过").offerStatus("已接受").bonusAmount(3000.0).bonusStatus("已发放").points(100).build(),
            ReferralRecord.builder().referrerName("王五").candidateName("吴十").position("UI设计师").referralDate("2026-04-05").interviewStatus("未通过").offerStatus("已拒绝").bonusAmount(0.0).bonusStatus("无").points(10).build(),
            ReferralRecord.builder().referrerName("张三").candidateName("郑十一").position("数据分析师").referralDate("2026-05-01").interviewStatus("待面试").offerStatus("待定").bonusAmount(0.0).bonusStatus("待定").points(5).build()
        );
        repository.saveAll(data);
        return ResponseEntity.ok(data);
    }

    @PostMapping
    public ResponseEntity<ReferralRecord> create(@Valid @RequestBody ReferralRecord entity) {
        return ResponseEntity.ok(repository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody ReferralRecord entity) {
        ReferralRecord existing = repository.findById(id).orElseThrow();
        if (entity.getReferrerName() != null) existing.setReferrerName(entity.getReferrerName());
        if (entity.getCandidateName() != null) existing.setCandidateName(entity.getCandidateName());
        if (entity.getPosition() != null) existing.setPosition(entity.getPosition());
        if (entity.getReferralDate() != null) existing.setReferralDate(entity.getReferralDate());
        if (entity.getInterviewStatus() != null) existing.setInterviewStatus(entity.getInterviewStatus());
        if (entity.getOfferStatus() != null) existing.setOfferStatus(entity.getOfferStatus());
        if (entity.getBonusAmount() != null) existing.setBonusAmount(entity.getBonusAmount());
        if (entity.getBonusStatus() != null) existing.setBonusStatus(entity.getBonusStatus());
        if (entity.getPoints() != null) existing.setPoints(entity.getPoints());
        repository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
