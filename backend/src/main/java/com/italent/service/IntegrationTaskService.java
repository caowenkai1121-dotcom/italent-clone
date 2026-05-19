package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.IntegrationTask;
import com.italent.repository.EmployeeRepository;
import com.italent.repository.IntegrationTaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class IntegrationTaskService {

    private final IntegrationTaskRepository repo;
    private final EmployeeRepository employeeRepository;

    public List<IntegrationTask> list(Long employeeId, String status, String category) {
        List<IntegrationTask> records;
        if (employeeId != null) records = repo.findByEmployeeId(employeeId);
        else if (status != null && !status.isEmpty()) records = repo.findByStatus(status);
        else if (category != null && !category.isEmpty()) records = repo.findByCategory(category);
        else records = repo.findAll();
        enrich(records);
        return records;
    }

    private void enrich(List<IntegrationTask> records) {
        if (records.isEmpty()) return;
        Map<Long, String> nameMap = new HashMap<>();
        for (IntegrationTask r : records) {
            if (r.getEmployeeId() != null && !nameMap.containsKey(r.getEmployeeId())) {
                employeeRepository.findById(r.getEmployeeId()).ifPresent(e -> nameMap.put(e.getId(), e.getRealName()));
            }
        }
        for (IntegrationTask r : records) {
            r.setRealName(nameMap.getOrDefault(r.getEmployeeId(), "-"));
        }
    }

    @Transactional
    public IntegrationTask create(IntegrationTask record) {
        record.setId(null);
        record.setCreatedAt(LocalDateTime.now());
        if (record.getStatus() == null || record.getStatus().isBlank()) record.setStatus("待完成");
        return repo.save(record);
    }

    @Transactional
    public IntegrationTask update(Long id, IntegrationTask data) {
        IntegrationTask r = repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("IntegrationTask not found: " + id));
        if (data.getStatus() != null) r.setStatus(data.getStatus());
        if (data.getTaskName() != null) r.setTaskName(data.getTaskName());
        if (data.getDescription() != null) r.setDescription(data.getDescription());
        if (data.getDueDate() != null) r.setDueDate(data.getDueDate());
        return repo.save(r);
    }

    @Transactional
    public void delete(Long id) {
        if (!repo.existsById(id)) throw new ResourceNotFoundException("IntegrationTask not found: " + id);
        repo.deleteById(id);
    }
}
