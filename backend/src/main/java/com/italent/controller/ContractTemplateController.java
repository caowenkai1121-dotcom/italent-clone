package com.italent.controller;

import jakarta.validation.Valid;
import com.italent.model.entity.ContractTemplate;
import com.italent.repository.ContractTemplateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/contract-templates")
@RequiredArgsConstructor
public class ContractTemplateController {

    private final ContractTemplateRepository repository;

    @GetMapping
    public ResponseEntity<List<ContractTemplate>> list() {
        return ResponseEntity.ok(repository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ContractTemplate> get(@PathVariable Long id) {
        return repository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<ContractTemplate> create(@Valid @RequestBody ContractTemplate template) {
        template.setId(null);
        template.setCreatedAt(LocalDateTime.now());
        return ResponseEntity.ok(repository.save(template));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ContractTemplate> update(@PathVariable Long id, @Valid @RequestBody ContractTemplate updated) {
        return repository.findById(id).map(existing -> {
            if (updated.getName() != null) existing.setName(updated.getName());
            if (updated.getType() != null) existing.setType(updated.getType());
            if (updated.getContent() != null) existing.setContent(updated.getContent());
            if (updated.getDescription() != null) existing.setDescription(updated.getDescription());
            return ResponseEntity.ok(repository.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Boolean>> delete(@PathVariable Long id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return ResponseEntity.ok(Map.of("success", true));
        }
        return ResponseEntity.notFound().build();
    }
}
