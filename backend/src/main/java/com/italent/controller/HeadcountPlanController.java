package com.italent.controller;

import com.italent.model.entity.HeadcountPlan;
import com.italent.repository.HeadcountPlanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/headcount-plans")
@RequiredArgsConstructor
public class HeadcountPlanController {
    private final HeadcountPlanRepository repo;

    @GetMapping
    public List<HeadcountPlan> list(@RequestParam(required = false) String orgName) {
        if (orgName != null && !orgName.isEmpty()) {
            return repo.findByOrgName(orgName);
        }
        return repo.findAllByOrderByOrgNameAsc();
    }

    @PostMapping("/seed")
    public Map<String, Object> seed() {
        if (repo.count() > 0) return Map.of("skipped", true);
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        List<HeadcountPlan> plans = new java.util.ArrayList<>();

        plans.add(HeadcountPlan.builder()
                .orgName("技术部").approved(42).filled(38).vacant(4).budgeted(36).year(2025)
                .status("正常").createdAt(now).build());
        plans.add(HeadcountPlan.builder()
                .orgName("产品部").approved(15).filled(14).vacant(1).budgeted(13).year(2025)
                .status("接近满编").createdAt(now).build());
        plans.add(HeadcountPlan.builder()
                .orgName("市场部").approved(25).filled(22).vacant(3).budgeted(21).year(2025)
                .status("正常").createdAt(now).build());
        plans.add(HeadcountPlan.builder()
                .orgName("设计部").approved(12).filled(10).vacant(2).budgeted(10).year(2025)
                .status("正常").createdAt(now).build());
        plans.add(HeadcountPlan.builder()
                .orgName("运营部").approved(18).filled(17).vacant(1).budgeted(15).year(2025)
                .status("接近满编").createdAt(now).build());
        plans.add(HeadcountPlan.builder()
                .orgName("财务部").approved(8).filled(8).vacant(0).budgeted(7).year(2025)
                .status("满编").createdAt(now).build());

        repo.saveAll(plans);
        return Map.of("success", true, "count", plans.size());
    }

    @PostMapping
    public ResponseEntity<HeadcountPlan> create(@Valid @RequestBody HeadcountPlan entity) {
        return ResponseEntity.ok(repo.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody HeadcountPlan entity) {
        HeadcountPlan existing = repo.findById(id).orElseThrow();
        if (entity.getOrgName() != null) existing.setOrgName(entity.getOrgName());
        if (entity.getApproved() != null) existing.setApproved(entity.getApproved());
        if (entity.getFilled() != null) existing.setFilled(entity.getFilled());
        if (entity.getVacant() != null) existing.setVacant(entity.getVacant());
        if (entity.getBudgeted() != null) existing.setBudgeted(entity.getBudgeted());
        if (entity.getYear() != null) existing.setYear(entity.getYear());
        if (entity.getStatus() != null) existing.setStatus(entity.getStatus());
        repo.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
