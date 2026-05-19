package com.italent.controller;

import com.italent.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/contract-analytics")
@RequiredArgsConstructor
public class ContractAnalyticsController {

    private final ContractRepository contractRepository;

    @GetMapping("/summary")
    public Map<String, Object> summary() {
        var all = contractRepository.findAll();
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalContracts", all.size());
        long active = all.stream().filter(c -> "active".equals(c.getStatus()) || "有效".equals(c.getStatus()) || "生效中".equals(c.getStatus())).count();
        result.put("active", active);
        LocalDate now = LocalDate.now();
        long expiring30 = all.stream().filter(c -> c.getEndDate() != null && !c.getEndDate().isBefore(now) && c.getEndDate().isBefore(now.plusDays(30))).count();
        long expiring60 = all.stream().filter(c -> c.getEndDate() != null && !c.getEndDate().isBefore(now) && c.getEndDate().isBefore(now.plusDays(60))).count();
        long expired = all.stream().filter(c -> c.getEndDate() != null && c.getEndDate().isBefore(now)).count();
        result.put("expiring30", expiring30);
        result.put("expiring60", expiring60);
        result.put("expired", expired);
        result.put("pendingSign", all.stream().filter(c -> "pending".equals(c.getStatus())).count());
        double renewalRate = all.size() > 0 ? Math.round((double) active / all.size() * 1000.0) / 10.0 : 0;
        result.put("renewalRate", renewalRate);
        return result;
    }

    @GetMapping("/by-type")
    public List<Map<String, Object>> byType() {
        var all = contractRepository.findAll();
        if (all.isEmpty()) return List.of(
            Map.of("type", "劳动合同", "count", 185, "avgDuration", 3.0),
            Map.of("type", "保密协议", "count", 238, "avgDuration", 5.0)
        );
        Map<String, List<Long>> typeMap = new LinkedHashMap<>();
        for (var c : all) {
            String t = c.getContractType() != null ? c.getContractType() : c.getType();
            if (t == null) t = "其他";
            final String key = t;
            typeMap.computeIfAbsent(key, k -> new ArrayList<>()).add(c.getId());
        }
        List<Map<String, Object>> list = new ArrayList<>();
        for (var e : typeMap.entrySet()) {
            list.add(Map.of("type", e.getKey(), "count", e.getValue().size(), "avgDuration", 3.0));
        }
        return list;
    }

    @GetMapping("/expiring-timeline")
    public List<Map<String, Object>> expiringTimeline() {
        var all = contractRepository.findAll();
        if (all.isEmpty()) return List.of(
            Map.of("month", "2026-05", "expiring", 12),
            Map.of("month", "2026-06", "expiring", 18)
        );
        Map<String, Long> monthBuckets = new LinkedHashMap<>();
        LocalDate now = LocalDate.now();
        for (var c : all) {
            if (c.getEndDate() != null && !c.getEndDate().isBefore(now)) {
                String key = c.getEndDate().getYear() + "-" + String.format("%02d", c.getEndDate().getMonthValue());
                monthBuckets.merge(key, 1L, Long::sum);
            }
        }
        List<Map<String, Object>> list = new ArrayList<>();
        for (var e : monthBuckets.entrySet()) {
            list.add(Map.of("month", e.getKey(), "expiring", e.getValue()));
        }
        list.sort(Comparator.comparing(m -> (String) m.get("month")));
        if (list.size() > 6) list = list.subList(0, 6);
        return list;
    }
}
