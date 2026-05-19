package com.italent.controller;

import com.italent.model.entity.BudgetItem;
import com.italent.repository.BudgetItemRepository;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/budgets")
public class BudgetController {

    private final BudgetItemRepository repository;

    public BudgetController(BudgetItemRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public ResponseEntity<List<BudgetItem>> list() {
        return ResponseEntity.ok(repository.findAll());
    }

    @PostMapping("/seed")
    public ResponseEntity<List<BudgetItem>> seed() {
        if (repository.count() > 0) return ResponseEntity.ok(repository.findAll());
        List<BudgetItem> data = List.of(
            BudgetItem.builder().department("技术部").year(2026).month(1).category("人力成本").budgetAmount(500000.0).actualAmount(485000.0).status("已执行").build(),
            BudgetItem.builder().department("技术部").year(2026).month(2).category("人力成本").budgetAmount(520000.0).actualAmount(510000.0).status("已执行").build(),
            BudgetItem.builder().department("市场部").year(2026).month(1).category("营销费用").budgetAmount(300000.0).actualAmount(285000.0).status("已执行").build(),
            BudgetItem.builder().department("市场部").year(2026).month(2).category("营销费用").budgetAmount(320000.0).actualAmount(330000.0).status("超预算").build(),
            BudgetItem.builder().department("人力资源部").year(2026).month(1).category("培训费用").budgetAmount(150000.0).actualAmount(120000.0).status("已执行").build(),
            BudgetItem.builder().department("人力资源部").year(2026).month(2).category("培训费用").budgetAmount(150000.0).actualAmount(80000.0).status("进行中").build(),
            BudgetItem.builder().department("财务部").year(2026).month(1).category("运营成本").budgetAmount(200000.0).actualAmount(195000.0).status("已执行").build(),
            BudgetItem.builder().department("财务部").year(2026).month(2).category("运营成本").budgetAmount(200000.0).actualAmount(180000.0).status("已执行").build()
        );
        repository.saveAll(data);
        return ResponseEntity.ok(data);
    }

    @PostMapping
    public ResponseEntity<BudgetItem> create(@Valid @RequestBody BudgetItem entity) {
        return ResponseEntity.ok(repository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody BudgetItem entity) {
        BudgetItem existing = repository.findById(id).orElseThrow();
        if (entity.getDepartment() != null) existing.setDepartment(entity.getDepartment());
        if (entity.getYear() != null) existing.setYear(entity.getYear());
        if (entity.getMonth() != null) existing.setMonth(entity.getMonth());
        if (entity.getCategory() != null) existing.setCategory(entity.getCategory());
        if (entity.getBudgetAmount() != null) existing.setBudgetAmount(entity.getBudgetAmount());
        if (entity.getActualAmount() != null) existing.setActualAmount(entity.getActualAmount());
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
