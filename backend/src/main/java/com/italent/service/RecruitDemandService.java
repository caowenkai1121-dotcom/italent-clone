package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.RecruitDemand;
import com.italent.repository.EmployeeRepository;
import com.italent.repository.RecruitDemandRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class RecruitDemandService {

    private final RecruitDemandRepository repo;
    private final EmployeeRepository employeeRepository;

    public List<RecruitDemand> list(Long employeeId, String status) {
        List<RecruitDemand> records;
        if (employeeId != null) records = repo.findByEmployeeId(employeeId);
        else if (status != null && !status.isEmpty()) records = repo.findByStatus(status);
        else records = repo.findAll();
        enrich(records);
        return records;
    }

    private void enrich(List<RecruitDemand> records) {
        if (records.isEmpty()) return;
        Map<Long, String> nameMap = new HashMap<>();
        for (RecruitDemand r : records) {
            if (r.getEmployeeId() != null && !nameMap.containsKey(r.getEmployeeId())) {
                employeeRepository.findById(r.getEmployeeId()).ifPresent(e -> nameMap.put(e.getId(), e.getRealName()));
            }
        }
        for (RecruitDemand r : records) {
            r.setRealName(nameMap.getOrDefault(r.getEmployeeId(), "-"));
        }
    }

    @Transactional
    public RecruitDemand create(RecruitDemand record) {
        record.setId(null);
        record.setCreatedAt(LocalDateTime.now());
        if (record.getStatus() == null || record.getStatus().isBlank()) record.setStatus("审批中");
        return repo.save(record);
    }

    @Transactional
    public RecruitDemand update(Long id, RecruitDemand data) {
        RecruitDemand r = repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("RecruitDemand not found: " + id));
        if (data.getStatus() != null) r.setStatus(data.getStatus());
        if (data.getPositionName() != null) r.setPositionName(data.getPositionName());
        if (data.getDepartmentName() != null) r.setDepartmentName(data.getDepartmentName());
        if (data.getCount() != null) r.setCount(data.getCount());
        if (data.getUrgency() != null) r.setUrgency(data.getUrgency());
        if (data.getDeadline() != null) r.setDeadline(data.getDeadline());
        return repo.save(r);
    }

    @Transactional
    public void delete(Long id) {
        if (!repo.existsById(id)) throw new ResourceNotFoundException("RecruitDemand not found: " + id);
        repo.deleteById(id);
    }
}
