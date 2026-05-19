package com.italent.controller;

import com.italent.model.entity.Template;
import com.italent.repository.TemplateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/templates")
@RequiredArgsConstructor
public class TemplateController {
    private final TemplateRepository repo;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) String type) {
        List<Template> data = type != null ? repo.findByType(type) : repo.findAll();
        return ResponseEntity.ok(Map.of("data", data));
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody Template t) {
        t.setId(null);
        t.setCreatedAt(LocalDateTime.now());
        return ResponseEntity.ok(Map.of("id", repo.save(t).getId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody Template t) {
        var opt = repo.findById(id);
        if (opt.isEmpty()) return ResponseEntity.notFound().build();
        Template existing = opt.get();
        if (t.getName() != null) existing.setName(t.getName());
        if (t.getType() != null) existing.setType(t.getType());
        if (t.getContent() != null) existing.setContent(t.getContent());
        if (t.getDescription() != null) existing.setDescription(t.getDescription());
        if (t.getInUse() != null) existing.setInUse(t.getInUse());
        repo.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
