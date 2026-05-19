package com.italent.controller;

import com.italent.model.entity.UserNotification;
import com.italent.repository.UserNotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class UserNotificationController {
    private final UserNotificationRepository notificationRepo;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) Long employeeId) {
        List<UserNotification> notifications = employeeId != null
            ? notificationRepo.findByEmployeeIdOrderByCreatedAtDesc(employeeId)
            : notificationRepo.findAll();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("data", notifications);
        response.put("total", notifications.size());
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<Map<String, Object>> markRead(@PathVariable Long id) {
        UserNotification n = notificationRepo.findById(id).orElseThrow();
        n.setRead(true);
        notificationRepo.save(n);
        return ResponseEntity.ok(Map.of("success", true, "id", id));
    }

    @PostMapping("/seed")
    @Transactional
    public ResponseEntity<Map<String, Object>> seed() {
        if (notificationRepo.count() > 0) return ResponseEntity.ok(Map.of("message", "already seeded", "count", 0));
        String[][] data = {
            {"张三提交了请假申请", "年假5天（5/10-5/14）", "leave", "false", "1", "2026-05-11T10:05:00"},
            {"李四的报销单已通过", "差旅费报销￥3,200", "reimbursement", "false", "1", "2026-05-11T09:35:00"},
            {"系统通知：Q2绩效考核启动", "请在5月20日前完成自评", "system", "true", "1", "2026-05-11T09:00:00"},
            {"王五@了你", "在动态中提到了你", "mention", "true", "1", "2026-05-11T08:00:00"},
        };
        for (String[] row : data) {
            notificationRepo.save(UserNotification.builder()
                .title(row[0]).content(row[1]).type(row[2]).read(Boolean.parseBoolean(row[3]))
                .employeeId(Long.parseLong(row[4])).createdAt(LocalDateTime.parse(row[5])).build());
        }
        return ResponseEntity.ok(Map.of("success", true, "count", data.length));
    }
}
