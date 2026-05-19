package com.italent.service;

import com.italent.model.entity.OperationLog;
import com.italent.repository.EmployeeRepository;
import com.italent.repository.OperationLogRepository;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class OperationLogService {

    private final OperationLogRepository repo;
    private final EmployeeRepository employeeRepository;

    public List<OperationLog> list(String operator, String action, String category,
                                    LocalDateTime from, LocalDateTime to) {
        Specification<OperationLog> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            if (operator != null && !operator.isEmpty()) {
                predicates.add(cb.like(root.get("realName"), "%" + operator + "%"));
            }
            if (action != null && !action.isEmpty()) {
                predicates.add(cb.equal(root.get("action"), action));
            }
            if (category != null && !category.isEmpty()) {
                predicates.add(cb.equal(root.get("category"), category));
            }
            if (from != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("createdAt"), from));
            }
            if (to != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("createdAt"), to));
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };
        List<OperationLog> logs = repo.findAll(spec);
        enrich(logs);
        return logs;
    }

    private void enrich(List<OperationLog> logs) {
        if (logs.isEmpty()) return;
        Map<Long, String> nameMap = new HashMap<>();
        for (OperationLog l : logs) {
            if (l.getEmployeeId() != null && !nameMap.containsKey(l.getEmployeeId())) {
                employeeRepository.findById(l.getEmployeeId()).ifPresent(e -> nameMap.put(e.getId(), e.getRealName()));
            }
        }
        for (OperationLog l : logs) {
            l.setRealName(nameMap.getOrDefault(l.getEmployeeId(), "-"));
        }
    }
}
