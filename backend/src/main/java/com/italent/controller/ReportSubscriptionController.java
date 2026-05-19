package com.italent.controller;

import com.italent.model.entity.ReportSubscription;
import com.italent.service.ReportSubscriptionService;
import lombok.RequiredArgsConstructor;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/reports/subscriptions")
@RequiredArgsConstructor
public class ReportSubscriptionController {

    private final ReportSubscriptionService service;

    @GetMapping
    public Map<String, Object> list() {
        var data = service.list();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", data);
        result.put("total", data.size());
        return result;
    }

    @GetMapping("/{id}")
    public Map<String, Object> get(@PathVariable Long id) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", service.get(id));
        return result;
    }

    @PostMapping
    public Map<String, Object> create(@Valid @RequestBody ReportSubscription sub) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", service.create(sub));
        return result;
    }

    @PutMapping("/{id}")
    public Map<String, Object> update(@PathVariable Long id, @Valid @RequestBody ReportSubscription sub) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", service.update(id, sub));
        return result;
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id) {
        service.delete(id);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", Map.of("success", true));
        return result;
    }
}
