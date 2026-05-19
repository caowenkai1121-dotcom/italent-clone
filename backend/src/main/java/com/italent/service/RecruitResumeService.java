package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.RecruitResume;
import com.italent.repository.RecruitResumeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RecruitResumeService {

    private final RecruitResumeRepository repo;

    public List<RecruitResume> list(String status, String search) {
        if (search != null && !search.isEmpty()) {
            return repo.findByCandidateNameContainingOrApplyPositionContaining(search, search);
        }
        if (status != null && !status.isEmpty()) return repo.findByStatus(status);
        return repo.findAll();
    }

    @Transactional
    public RecruitResume create(RecruitResume record) {
        record.setId(null);
        record.setCreatedAt(LocalDateTime.now());
        if (record.getStatus() == null || record.getStatus().isBlank()) record.setStatus("新简历");
        return repo.save(record);
    }

    @Transactional
    public RecruitResume update(Long id, RecruitResume data) {
        RecruitResume r = repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Resume not found: " + id));
        if (data.getStatus() != null) r.setStatus(data.getStatus());
        if (data.getCandidateName() != null) r.setCandidateName(data.getCandidateName());
        if (data.getApplyPosition() != null) r.setApplyPosition(data.getApplyPosition());
        if (data.getEducation() != null) r.setEducation(data.getEducation());
        if (data.getGender() != null) r.setGender(data.getGender());
        return repo.save(r);
    }

    @Transactional
    public void delete(Long id) {
        if (!repo.existsById(id)) throw new ResourceNotFoundException("Resume not found: " + id);
        repo.deleteById(id);
    }
}
