package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.SignRecord;
import com.italent.repository.EmployeeRepository;
import com.italent.repository.SignRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class SignService {
    private final SignRecordRepository repo;
    private final EmployeeRepository employeeRepository;

    public List<SignRecord> list(Long employeeId, String status) {
        List<SignRecord> records;
        if (employeeId != null) records = repo.findByEmployeeId(employeeId);
        else if (status != null && !status.isEmpty()) records = repo.findByStatus(status);
        else records = repo.findAll();
        Map<Long, String> nameMap = new HashMap<>();
        for (SignRecord r : records) {
            if (!nameMap.containsKey(r.getEmployeeId())) {
                employeeRepository.findById(r.getEmployeeId()).ifPresent(e -> nameMap.put(e.getId(), e.getRealName()));
            }
        }
        records.forEach(r -> r.setRealName(nameMap.getOrDefault(r.getEmployeeId(), "-")));
        return records;
    }

    @Transactional
    public SignRecord create(SignRecord r) {
        r.setId(null);
        return repo.save(r);
    }

    @Transactional
    public SignRecord updateStatus(Long id, String status) {
        SignRecord r = repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("SignRecord not found: " + id));
        r.setStatus(status);
        return repo.save(r);
    }

    @Transactional
    public SignRecord update(Long id, SignRecord entity) {
        SignRecord existing = repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("SignRecord not found: " + id));
        if (entity.getEmployeeId() != null) existing.setEmployeeId(entity.getEmployeeId());
        if (entity.getDocumentName() != null) existing.setDocumentName(entity.getDocumentName());
        if (entity.getDocumentType() != null) existing.setDocumentType(entity.getDocumentType());
        if (entity.getStatus() != null) existing.setStatus(entity.getStatus());
        if (entity.getSignDate() != null) existing.setSignDate(entity.getSignDate());
        if (entity.getExpireDate() != null) existing.setExpireDate(entity.getExpireDate());
        if (entity.getInitiator() != null) existing.setInitiator(entity.getInitiator());
        if (entity.getContent() != null) existing.setContent(entity.getContent());
        return repo.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        if (!repo.existsById(id)) throw new ResourceNotFoundException("SignRecord not found: " + id);
        repo.deleteById(id);
    }

    public long count() { return repo.count(); }
}
