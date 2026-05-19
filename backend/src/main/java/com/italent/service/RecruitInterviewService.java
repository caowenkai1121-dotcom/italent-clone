package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.RecruitInterview;
import com.italent.repository.RecruitInterviewRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RecruitInterviewService {

    private final RecruitInterviewRepository repo;

    public List<RecruitInterview> list(String status, String interviewer) {
        if (interviewer != null && !interviewer.isEmpty()) return repo.findByInterviewer(interviewer);
        if (status != null && !status.isEmpty()) return repo.findByStatus(status);
        return repo.findAll();
    }

    @Transactional
    public RecruitInterview create(RecruitInterview record) {
        record.setId(null);
        record.setCreatedAt(LocalDateTime.now());
        if (record.getStatus() == null || record.getStatus().isBlank()) record.setStatus("待面试");
        return repo.save(record);
    }

    @Transactional
    public RecruitInterview update(Long id, RecruitInterview data) {
        RecruitInterview r = repo.findById(id).orElseThrow(() -> new ResourceNotFoundException("Interview not found: " + id));
        if (data.getStatus() != null) r.setStatus(data.getStatus());
        if (data.getFeedback() != null) r.setFeedback(data.getFeedback());
        if (data.getInterviewDate() != null) r.setInterviewDate(data.getInterviewDate());
        if (data.getInterviewTime() != null) r.setInterviewTime(data.getInterviewTime());
        if (data.getInterviewer() != null) r.setInterviewer(data.getInterviewer());
        return repo.save(r);
    }

    @Transactional
    public void delete(Long id) {
        if (!repo.existsById(id)) throw new ResourceNotFoundException("Interview not found: " + id);
        repo.deleteById(id);
    }
}
