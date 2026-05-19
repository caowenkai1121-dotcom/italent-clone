package com.italent.service;

import com.italent.model.entity.Blacklist;
import com.italent.model.entity.Employee;
import com.italent.repository.BlacklistRepository;
import com.italent.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BlacklistService {
    private final BlacklistRepository blacklistRepository;
    private final EmployeeRepository employeeRepository;

    public Map<String, Object> list(int page, int size, String search) {
        List<Blacklist> all = blacklistRepository.findAll();
        List<Map<String, Object>> enriched = all.stream()
            .map(this::enrich)
            .collect(Collectors.toList());

        if (search != null && !search.isEmpty()) {
            String q = search.toLowerCase();
            enriched = enriched.stream()
                .filter(e -> String.valueOf(e.getOrDefault("employeeName", "")).toLowerCase().contains(q)
                    || String.valueOf(e.getOrDefault("employeeNumber", "")).toLowerCase().contains(q)
                    || String.valueOf(e.getOrDefault("reason", "")).toLowerCase().contains(q))
                .collect(Collectors.toList());
        }

        int start = page * size;
        int end = Math.min(start + size, enriched.size());
        List<Map<String, Object>> paged = start < enriched.size() ? enriched.subList(start, end) : List.of();

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", paged);
        result.put("total", enriched.size());
        result.put("page", page);
        result.put("size", size);
        return result;
    }

    public Blacklist add(Long employeeId, String reason, String operatorName) {
        if (blacklistRepository.existsByEmployeeId(employeeId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "员工已在黑名单中");
        }
        Employee emp = employeeRepository.findById(employeeId).orElse(null);
        Blacklist bl = Blacklist.builder()
            .employeeId(employeeId)
            .employeeName(emp != null ? emp.getRealName() : "")
            .reason(reason)
            .operatorName(operatorName)
            .build();
        return blacklistRepository.save(bl);
    }

    public void remove(Long id) {
        blacklistRepository.deleteById(id);
    }

    public int batchOperation(List<Long> ids, String action, String reason, String operatorName) {
        int count = 0;
        if ("add".equals(action)) {
            for (Long employeeId : ids) {
                if (!blacklistRepository.existsByEmployeeId(employeeId)) {
                    Employee emp = employeeRepository.findById(employeeId).orElse(null);
                    Blacklist bl = Blacklist.builder()
                        .employeeId(employeeId)
                        .employeeName(emp != null ? emp.getRealName() : "")
                        .reason(reason)
                        .operatorName(operatorName)
                        .build();
                    blacklistRepository.save(bl);
                    count++;
                }
            }
        } else {
            for (Long employeeId : ids) {
                blacklistRepository.findByEmployeeId(employeeId).ifPresent(blacklistRepository::delete);
                count++;
            }
        }
        return count;
    }

    private Map<String, Object> enrich(Blacklist bl) {
        Map<String, Object> item = new LinkedHashMap<>();
        item.put("id", bl.getId());
        item.put("employeeId", bl.getEmployeeId());
        item.put("employeeName", bl.getEmployeeName());
        item.put("reason", bl.getReason());
        item.put("operatorName", bl.getOperatorName());
        item.put("blacklistedAt", bl.getBlacklistedAt());
        item.put("createdAt", bl.getCreatedAt());
        employeeRepository.findById(bl.getEmployeeId()).ifPresent(emp -> {
            item.put("employeeNumber", emp.getEmployeeNumber());
            item.put("employeeStatus", emp.getEmployeeStatus());
            item.put("departmentId", emp.getDepartmentId());
        });
        return item;
    }
}
