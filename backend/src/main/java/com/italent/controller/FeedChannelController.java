package com.italent.controller;

import com.italent.model.entity.FeedChannel;
import com.italent.repository.FeedChannelRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/feed-channels")
@RequiredArgsConstructor
public class FeedChannelController {

    private final FeedChannelRepository repository;

    @GetMapping
    public Map<String, Object> list() {
        List<FeedChannel> data = repository.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", data);
        result.put("total", data.size());
        return result;
    }

    @PostMapping("/seed")
    public Map<String, Object> seed() {
        if (repository.count() > 0) return Map.of("count", 0, "message", "already seeded");
        String[] channels = {"我的动态", "公开动态", "工作计划", "招聘", "假勤", "薪酬", "审批中心", "Ocean", "其他"};
        for (int i = 0; i < channels.length; i++)
            repository.save(new FeedChannel(channels[i], i));
        return Map.of("count", channels.length);
    }

    @PostMapping
    public ResponseEntity<FeedChannel> create(@Valid @RequestBody FeedChannel entity) {
        return ResponseEntity.ok(repository.save(entity));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable Long id, @Valid @RequestBody FeedChannel entity) {
        FeedChannel existing = repository.findById(id).orElseThrow();
        if (entity.getName() != null) existing.setName(entity.getName());
        if (entity.getSortOrder() != 0) existing.setSortOrder(entity.getSortOrder());
        repository.save(existing);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable Long id) {
        repository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
