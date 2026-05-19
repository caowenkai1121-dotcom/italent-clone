package com.italent.service;

import com.italent.exception.ResourceNotFoundException;
import com.italent.model.entity.NotificationSetting;
import com.italent.repository.NotificationSettingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class NotificationSettingService {

    private final NotificationSettingRepository repository;

    public List<NotificationSetting> list() {
        return repository.findAll();
    }

    public NotificationSetting get(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("NotificationSetting not found: " + id));
    }

    @Transactional
    public NotificationSetting update(Long id, NotificationSetting updated) {
        NotificationSetting existing = get(id);
        if (updated.getLabel() != null) existing.setLabel(updated.getLabel());
        if (updated.getDescription() != null) existing.setDescription(updated.getDescription());
        if (updated.getEmailEnabled() != null) existing.setEmailEnabled(updated.getEmailEnabled());
        if (updated.getSmsEnabled() != null) existing.setSmsEnabled(updated.getSmsEnabled());
        if (updated.getAppEnabled() != null) existing.setAppEnabled(updated.getAppEnabled());
        return repository.save(existing);
    }

    @Transactional
    public Map<String, Object> seed() {
        if (repository.count() > 0) return Map.of("count", 0, "message", "already seeded");
        String[][] data = {
            {"审批通知", "待审批事项到达时通知", "true", "false", "true"},
            {"公告通知", "公司公告发布时通知", "true", "true", "true"},
            {"打卡提醒", "上下班打卡前提醒", "false", "false", "true"},
            {"薪酬通知", "工资单生成时通知", "true", "false", "true"},
            {"动态提醒", "有人@我或回复我的动态时通知", "false", "false", "true"},
            {"系统通知", "系统升级或维护通知", "true", "true", "true"},
        };
        for (String[] row : data) {
            NotificationSetting s = new NotificationSetting();
            s.setLabel(row[0]); s.setDescription(row[1]);
            s.setEmailEnabled(Boolean.parseBoolean(row[2]));
            s.setSmsEnabled(Boolean.parseBoolean(row[3]));
            s.setAppEnabled(Boolean.parseBoolean(row[4]));
            repository.save(s);
        }
        return Map.of("count", data.length);
    }
}
