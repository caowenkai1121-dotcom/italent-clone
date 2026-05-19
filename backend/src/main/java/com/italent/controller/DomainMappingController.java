package com.italent.controller;

import com.italent.model.entity.DomainMapping;
import com.italent.repository.DomainMappingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/domain-mappings")
@RequiredArgsConstructor
public class DomainMappingController {

    private final DomainMappingRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<DomainMapping> list = repository.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", list);
        result.put("total", list.size());
        return ResponseEntity.ok(result);
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (repository.count() > 0)
            return ResponseEntity.ok(Map.of("success", true, "message", "already seeded"));
        repository.saveAll(List.of(
            DomainMapping.builder().domain("api.italent.cn").targetUrl("http://192.168.1.100:8080").protocol("http").port(8080).environment("生产环境").description("内部API网关").status("启用").build(),
            DomainMapping.builder().domain("oa.italent.cn").targetUrl("https://oa.internal.cn").protocol("https").port(443).environment("生产环境").description("OA系统").status("启用").build(),
            DomainMapping.builder().domain("cdn.italent.cn").targetUrl("https://cdn.italent.cn").protocol("https").port(443).environment("生产环境").description("CDN资源").status("启用").build(),
            DomainMapping.builder().domain("smtp.italent.cn").targetUrl("smtp://mail.italent.cn:25").protocol("smtp").port(25).environment("生产环境").description("邮件服务").status("启用").build(),
            DomainMapping.builder().domain("sso.italent.cn").targetUrl("https://auth.italent.cn/sso").protocol("https").port(443).environment("生产环境").description("单点登录").status("启用").build()
        ));
        return ResponseEntity.ok(Map.of("success", true, "count", 5));
    }

    @PostMapping
    public ResponseEntity<DomainMapping> create(@Valid @RequestBody DomainMapping entity) {
        return ResponseEntity.ok(repository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody DomainMapping entity) {
        DomainMapping existing = repository.findById(id).orElseThrow();
        if (entity.getDomain() != null) existing.setDomain(entity.getDomain());
        if (entity.getTargetUrl() != null) existing.setTargetUrl(entity.getTargetUrl());
        if (entity.getProtocol() != null) existing.setProtocol(entity.getProtocol());
        if (entity.getPort() != null) existing.setPort(entity.getPort());
        if (entity.getEnvironment() != null) existing.setEnvironment(entity.getEnvironment());
        if (entity.getDescription() != null) existing.setDescription(entity.getDescription());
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
