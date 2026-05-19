package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.ReportSubscription;
import com.italent.repository.ReportSubscriptionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ReportSubscriptionService {

    private final ReportSubscriptionRepository repository;

    public List<ReportSubscription> list() {
        return repository.findAll();
    }

    public ReportSubscription get(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("ReportSubscription not found: " + id));
    }

    @Transactional
    public ReportSubscription create(ReportSubscription sub) {
        sub.setId(null);
        sub.setCreatedAt(LocalDateTime.now());
        return repository.save(sub);
    }

    @Transactional
    public ReportSubscription update(Long id, ReportSubscription updated) {
        ReportSubscription existing = get(id);
        if (updated.getReportName() != null) existing.setReportName(updated.getReportName());
        if (updated.getFrequency() != null) existing.setFrequency(updated.getFrequency());
        if (updated.getRecipients() != null) existing.setRecipients(updated.getRecipients());
        if (updated.getFormat() != null) existing.setFormat(updated.getFormat());
        if (updated.getStatus() != null) existing.setStatus(updated.getStatus());
        if (updated.getNextRun() != null) existing.setNextRun(updated.getNextRun());
        return repository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        if (!repository.existsById(id)) throw new ResourceNotFoundException("ReportSubscription not found: " + id);
        repository.deleteById(id);
    }

    @Transactional
    public Map<String, Object> seed() {
        if (repository.count() > 0) return Map.of("count", 0, "message", "already seeded");
        String[][] data = {
            {"员工花名册", "每月", "admin, zhangsan", "Excel", "启用", "2026-06-01"},
            {"考勤统计报表", "每周", "lisi, wangwu", "PDF", "启用", "2026-05-18"},
            {"薪酬汇总报表", "每月", "admin", "Excel", "暂停", "-"},
            {"招聘漏斗报表", "每季度", "zhaoliu", "PDF", "启用", "2026-07-01"},
            {"入职离职报表", "每月", "admin, hrteam", "Excel", "启用", "2026-06-01"},
            {"加班统计报表", "每月", "dept_managers", "PDF", "启用", "2026-06-01"},
            {"出勤率报表", "每周", "admin, lisi", "Excel", "暂停", "-"},
            {"个税申报报表", "每月", "finance", "Excel", "启用", "2026-06-05"},
            {"社保公积金报表", "每月", "hrteam, finance", "Excel", "启用", "2026-06-05"},
            {"培训完成率报表", "每季度", "training_dept", "PDF", "启用", "2026-07-01"},
        };
        for (String[] row : data) {
            ReportSubscription s = new ReportSubscription();
            s.setReportName(row[0]); s.setFrequency(row[1]); s.setRecipients(row[2]);
            s.setFormat(row[3]); s.setStatus(row[4]); s.setNextRun(row[5]);
            s.setCreatedAt(LocalDateTime.now());
            repository.save(s);
        }
        return Map.of("count", data.length);
    }
}
