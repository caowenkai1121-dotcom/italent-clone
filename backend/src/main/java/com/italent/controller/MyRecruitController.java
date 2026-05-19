package com.italent.controller;

import com.italent.model.entity.JobPosting;
import com.italent.model.entity.RecruitInterview;
import com.italent.model.entity.ReferralRecord;
import com.italent.repository.JobPostingRepository;
import com.italent.repository.RecruitInterviewRepository;
import com.italent.repository.ReferralRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/my-recruit")
@RequiredArgsConstructor
public class MyRecruitController {

    private final JobPostingRepository jobPostingRepo;
    private final ReferralRecordRepository referralRepo;
    private final RecruitInterviewRepository interviewRepo;

    @GetMapping("/job-postings")
    public ResponseEntity<Map<String, Object>> jobPostings(
            @RequestParam(required = false) Long employeeId) {
        List<JobPosting> list;
        if (employeeId != null && employeeId > 0) {
            list = jobPostingRepo.findByEmployeeId(employeeId);
        } else {
            list = jobPostingRepo.findAll();
        }
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("data", list);
        response.put("total", list.size());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/referrals")
    public ResponseEntity<Map<String, Object>> referrals(
            @RequestParam(required = false) Long employeeId) {
        List<ReferralRecord> list;
        if (employeeId != null && employeeId > 0) {
            list = referralRepo.findByEmployeeId(employeeId);
        } else {
            list = referralRepo.findAll();
        }
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("data", list);
        response.put("total", list.size());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/interviews")
    public ResponseEntity<Map<String, Object>> interviews(
            @RequestParam(required = false) Long employeeId) {
        List<RecruitInterview> list;
        if (employeeId != null && employeeId > 0) {
            list = interviewRepo.findByEmployeeId(employeeId);
        } else {
            list = interviewRepo.findAll();
        }
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("data", list);
        response.put("total", list.size());
        return ResponseEntity.ok(response);
    }
}
