package com.italent.controller;

import com.italent.model.entity.ReportCatalog;
import com.italent.repository.ReportCatalogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/report-catalogs")
@RequiredArgsConstructor
public class ReportCatalogController {
    private final ReportCatalogRepository repo;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) String category) {
        List<ReportCatalog> data = category != null ? repo.findByCategory(category) : repo.findAll();
        return ResponseEntity.ok(Map.of("data", data));
    }

    @GetMapping("/{id}/export")
    public ResponseEntity<String> export(@PathVariable Long id) {
        var opt = repo.findById(id);
        if (opt.isEmpty()) return ResponseEntity.notFound().build();
        ReportCatalog r = opt.get();
        StringBuilder sb = new StringBuilder();
        sb.append("Report Name,Category,Description\n");
        sb.append(r.getName()).append(",").append(r.getCategory()).append(",").append(r.getDescription()).append("\n");
        return ResponseEntity.ok(sb.toString());
    }
}
