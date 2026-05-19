package com.italent.controller;

import com.italent.model.entity.Ambassador;
import com.italent.repository.AmbassadorRepository;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ambassadors")
public class AmbassadorController {

    private final AmbassadorRepository repository;

    public AmbassadorController(AmbassadorRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<List<Ambassador>> list() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PostMapping("/seed")
    public ResponseEntity<List<Ambassador>> seed() {
        if (repository.count() > 0) return ResponseEntity.ok(repository.findAll());
        List<Ambassador> data = List.of(
            Ambassador.builder().name("刘晓明").school("北京大学").grade("大三").major("计算机科学").phone("13800001001").status("活跃").referralCount(8).points(240).totalBonus(2400.0).joinDate("2025-09-01").build(),
            Ambassador.builder().name("陈雪").school("清华大学").grade("研二").major("软件工程").phone("13800001002").status("活跃").referralCount(5).points(150).totalBonus(1500.0).joinDate("2025-10-15").build(),
            Ambassador.builder().name("王强").school("浙江大学").grade("大四").major("电子信息工程").phone("13800001003").status("活跃").referralCount(3).points(90).totalBonus(900.0).joinDate("2026-01-10").build(),
            Ambassador.builder().name("赵丽").school("复旦大学").grade("研一").major("数据科学").phone("13800001004").status("待审核").referralCount(0).points(0).totalBonus(0.0).joinDate("2026-04-20").build(),
            Ambassador.builder().name("孙鹏").school("上海交通大学").grade("大三").major("信息安全").phone("13800001005").status("已离职").referralCount(12).points(360).totalBonus(3600.0).joinDate("2025-03-01").build()
        );
        repository.saveAll(data);
        return ResponseEntity.ok(data);
    }

    @PostMapping
    public ResponseEntity<Ambassador> create(@Valid @RequestBody Ambassador entity) {
        return ResponseEntity.ok(repository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody Ambassador entity) {
        Ambassador existing = repository.findById(id).orElseThrow();
        if (entity.getName() != null) existing.setName(entity.getName());
        if (entity.getSchool() != null) existing.setSchool(entity.getSchool());
        if (entity.getGrade() != null) existing.setGrade(entity.getGrade());
        if (entity.getMajor() != null) existing.setMajor(entity.getMajor());
        if (entity.getPhone() != null) existing.setPhone(entity.getPhone());
        if (entity.getStatus() != null) existing.setStatus(entity.getStatus());
        if (entity.getReferralCount() != null) existing.setReferralCount(entity.getReferralCount());
        if (entity.getPoints() != null) existing.setPoints(entity.getPoints());
        if (entity.getTotalBonus() != null) existing.setTotalBonus(entity.getTotalBonus());
        if (entity.getJoinDate() != null) existing.setJoinDate(entity.getJoinDate());
        repository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
