package com.italent.controller;

import com.italent.model.entity.CadreProfile;
import com.italent.repository.CadreProfileRepository;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cadre-profiles")
public class CadreController {

    private final CadreProfileRepository repository;

    public CadreController(CadreProfileRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<List<CadreProfile>> list() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PostMapping("/seed")
    public ResponseEntity<List<CadreProfile>> seed() {
        if (repository.count() > 0) return ResponseEntity.ok(repository.findAll());
        List<CadreProfile> data = List.of(
            CadreProfile.builder().name("张建国").department("技术部").position("技术总监").cadreLevel("中层干部").appointmentDate("2024-03-15").termEndDate("2027-03-14").performanceRating("优秀").status("在任").build(),
            CadreProfile.builder().name("李明华").department("市场部").position("市场总监").cadreLevel("中层干部").appointmentDate("2024-06-01").termEndDate("2027-05-31").performanceRating("良好").status("在任").build(),
            CadreProfile.builder().name("王芳").department("人力资源部").position("HR总监").cadreLevel("中层干部").appointmentDate("2023-09-01").termEndDate("2026-08-31").performanceRating("优秀").status("在任").build(),
            CadreProfile.builder().name("陈志远").department("财务部").position("财务总监").cadreLevel("高层干部").appointmentDate("2023-01-15").termEndDate("2026-01-14").performanceRating("优秀").status("在任").build(),
            CadreProfile.builder().name("刘伟").department("技术部").position("架构师").cadreLevel("基层干部").appointmentDate("2025-01-01").termEndDate("2028-01-01").performanceRating("良好").status("在任").build()
        );
        repository.saveAll(data);
        return ResponseEntity.ok(data);
    }

    @PostMapping
    public ResponseEntity<CadreProfile> create(@Valid @RequestBody CadreProfile entity) {
        return ResponseEntity.ok(repository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody CadreProfile entity) {
        CadreProfile existing = repository.findById(id).orElseThrow();
        if (entity.getName() != null) existing.setName(entity.getName());
        if (entity.getDepartment() != null) existing.setDepartment(entity.getDepartment());
        if (entity.getPosition() != null) existing.setPosition(entity.getPosition());
        if (entity.getCadreLevel() != null) existing.setCadreLevel(entity.getCadreLevel());
        if (entity.getAppointmentDate() != null) existing.setAppointmentDate(entity.getAppointmentDate());
        if (entity.getTermEndDate() != null) existing.setTermEndDate(entity.getTermEndDate());
        if (entity.getPerformanceRating() != null) existing.setPerformanceRating(entity.getPerformanceRating());
        if (entity.getStatus() != null) existing.setStatus(entity.getStatus());
        repository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
