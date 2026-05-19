package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.ApplicationRecord;
import com.italent.repository.ApplicationRepository;
import com.italent.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository repo;
    private final EmployeeRepository employeeRepository;

    public List<ApplicationRecord> list(Long employeeId, String status, String applicationType) {
        List<ApplicationRecord> records;
        if (employeeId != null) {
            records = repo.findByEmployeeId(employeeId);
        } else if (status != null && !status.isEmpty()) {
            records = repo.findByStatus(status);
        } else if (applicationType != null && !applicationType.isEmpty()) {
            records = repo.findByApplicationType(applicationType);
        } else {
            records = repo.findAll();
        }
        enrich(records);
        return records;
    }

    private void enrich(List<ApplicationRecord> records) {
        if (records.isEmpty()) return;
        Map<Long, String> nameMap = new HashMap<>();
        for (ApplicationRecord r : records) {
            if (r.getEmployeeId() != null && !nameMap.containsKey(r.getEmployeeId())) {
                employeeRepository.findById(r.getEmployeeId()).ifPresent(e -> nameMap.put(e.getId(), e.getRealName()));
            }
            if (r.getApproverId() != null && !nameMap.containsKey(r.getApproverId())) {
                employeeRepository.findById(r.getApproverId()).ifPresent(e -> nameMap.put(e.getId(), e.getRealName()));
            }
        }
        for (ApplicationRecord r : records) {
            r.setRealName(nameMap.getOrDefault(r.getEmployeeId(), "-"));
            r.setApproverName(nameMap.getOrDefault(r.getApproverId(), "-"));
        }
    }

    @Transactional
    public ApplicationRecord create(ApplicationRecord record) {
        record.setId(null);
        record.setCreatedAt(LocalDateTime.now());
        record.setUpdatedAt(LocalDateTime.now());
        if (record.getStatus() == null || record.getStatus().isBlank()) record.setStatus("待审批");
        if (record.getApproverId() == null) record.setApproverId(1L);
        return repo.save(record);
    }

    @Transactional
    public ApplicationRecord approve(Long id) {
        ApplicationRecord r = repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Application not found: " + id));
        r.setStatus("已通过");
        r.setUpdatedAt(LocalDateTime.now());
        return repo.save(r);
    }

    @Transactional
    public ApplicationRecord reject(Long id) {
        ApplicationRecord r = repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Application not found: " + id));
        r.setStatus("已驳回");
        r.setUpdatedAt(LocalDateTime.now());
        return repo.save(r);
    }

    @Transactional
    public void delete(Long id) {
        if (!repo.existsById(id)) throw new ResourceNotFoundException("Application not found: " + id);
        repo.deleteById(id);
    }

    @Transactional
    public ApplicationRecord update(Long id, ApplicationRecord updated) {
        ApplicationRecord existing = repo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found: " + id));
        if (updated.getEmployeeId() != null) existing.setEmployeeId(updated.getEmployeeId());
        if (updated.getApplicationType() != null) existing.setApplicationType(updated.getApplicationType());
        if (updated.getSubType() != null) existing.setSubType(updated.getSubType());
        if (updated.getStartDate() != null) existing.setStartDate(updated.getStartDate());
        if (updated.getEndDate() != null) existing.setEndDate(updated.getEndDate());
        if (updated.getFormData() != null) existing.setFormData(updated.getFormData());
        if (updated.getReason() != null) existing.setReason(updated.getReason());
        if (updated.getStatus() != null) existing.setStatus(updated.getStatus());
        if (updated.getApproverId() != null) existing.setApproverId(updated.getApproverId());
        existing.setUpdatedAt(LocalDateTime.now());
        return repo.save(existing);
    }
}
