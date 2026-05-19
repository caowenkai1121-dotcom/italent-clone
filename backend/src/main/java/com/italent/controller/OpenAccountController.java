package com.italent.controller;

import com.italent.model.entity.OpenAccount;
import com.italent.repository.OpenAccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/open/accounts")
@RequiredArgsConstructor
public class OpenAccountController {

    private final OpenAccountRepository repository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        List<OpenAccount> data = repository.findAll();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("data", data);
        response.put("total", data.size());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/seed")
    @Transactional
    public ResponseEntity<Map<String, Object>> seed() {
        if (repository.count() > 0) return ResponseEntity.ok(Map.of("count", 0, "message", "already seeded"));
        String[][] data = {
            {"企业微信", "admin@company", "2026-03-15", "已绑定"},
            {"钉钉", "admin_dingtalk", "2026-04-20", "已绑定"},
            {"飞书", "-", "-", "未绑定"},
            {"微信服务号", "openid_xxx", "2026-02-10", "已绑定"},
        };
        for (String[] row : data) {
            repository.save(new OpenAccount(row[0], row[1], row[2], row[3]));
        }
        return ResponseEntity.ok(Map.of("count", data.length));
    }

    @PostMapping
    public ResponseEntity<OpenAccount> create(@Valid @RequestBody OpenAccount account) {
        return ResponseEntity.ok(repository.save(account));
    }

    @PutMapping("/{id}")
    public ResponseEntity<OpenAccount> update(@PathVariable Long id, @Valid @RequestBody OpenAccount account) {
        OpenAccount existing = repository.findById(id).orElseThrow();
        existing.setPlatform(account.getPlatform());
        existing.setAccount(account.getAccount());
        existing.setBindTime(account.getBindTime());
        existing.setStatus(account.getStatus());
        return ResponseEntity.ok(repository.save(existing));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
