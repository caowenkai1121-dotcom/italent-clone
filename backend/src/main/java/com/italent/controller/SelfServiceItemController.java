package com.italent.controller;

import com.italent.model.entity.SelfServiceItem;
import com.italent.repository.SelfServiceItemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/self-service/items")
@RequiredArgsConstructor
public class SelfServiceItemController {
    private final SelfServiceItemRepository itemRepo;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) String category) {
        List<SelfServiceItem> items = (category != null && !category.isEmpty())
            ? itemRepo.findByCategoryOrderByIdAsc(category) : itemRepo.findAll();
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("data", items);
        response.put("total", items.size());
        return ResponseEntity.ok(response);
    }

    @PostMapping("/seed")
    @Transactional
    public ResponseEntity<Map<String, Object>> seed() {
        if (itemRepo.count() > 0) return ResponseEntity.ok(Map.of("message", "already seeded", "count", 0));
        String[][] data = {
            {"我要调动", "申请岗位调动", "人事", "🔄", "/self-service/transfer"},
            {"我要报销", "提交报销申请", "人事", "💰", "/self-service/reimburse"},
            {"开具证明", "在职/收入证明申请", "人事", "📜", "/self-service/certificate"},
            {"我要休假", "事假/病假/年假", "考勤", "🏖", "/common/vacation"},
            {"我要加班", "加班申请与调休", "考勤", "⏰", "/common/overtime"},
            {"我要出差", "出差与差旅报销", "考勤", "✈️", "/common/travel"},
            {"我要公出", "外出办事申请", "考勤", "🚶", "/common/out"},
            {"补卡申请", "忘记打卡补卡", "考勤", "💳", "/self-service/remedy"},
            {"用章申请", "公章/合同章使用", "行政", "🔖", "/self-service/seal"},
            {"物资申领", "办公用品/设备申领", "行政", "📦", "/self-service/supply"},
            {"会议室预约", "预定会议室", "行政", "🏢", "/self-service/room"},
        };
        for (String[] row : data) {
            itemRepo.save(SelfServiceItem.builder().name(row[0]).description(row[1])
                .category(row[2]).icon(row[3]).url(row[4]).build());
        }
        return ResponseEntity.ok(Map.of("success", true, "count", data.length));
    }
}
