package com.italent.controller;

import com.italent.model.entity.*;
import com.italent.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/culture")
@RequiredArgsConstructor
public class CultureController {
    private final EnterpriseMedalRepository medalRepo;
    private final BlessingRecordRepository blessingRepo;
    private final EnterpriseTagRepository tagRepo;
    private final RewardRecordRepository rewardRepo;

    @GetMapping("/medals")
    public ResponseEntity<List<EnterpriseMedal>> listMedals() {
        return ResponseEntity.ok(medalRepo.findAll());
    }

    @GetMapping("/blessings")
    public ResponseEntity<List<BlessingRecord>> listBlessings() {
        return ResponseEntity.ok(blessingRepo.findAll());
    }

    @GetMapping("/tags")
    public ResponseEntity<List<EnterpriseTag>> listTags() {
        return ResponseEntity.ok(tagRepo.findAll());
    }

    @GetMapping("/rewards")
    public ResponseEntity<List<RewardRecord>> listRewards() {
        return ResponseEntity.ok(rewardRepo.findAll());
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalRewards", rewardRepo.count());
        stats.put("totalMedals", medalRepo.count());
        stats.put("totalBlessings", blessingRepo.count());
        stats.put("totalTags", tagRepo.count());
        return ResponseEntity.ok(stats);
    }

    @PostMapping("/blessings")
    public ResponseEntity<BlessingRecord> createBlessing(@Valid @RequestBody Map<String, String> body) {
        BlessingRecord b = new BlessingRecord();
        b.setEmployeeName(body.getOrDefault("employeeName", ""));
        b.setEvent(body.getOrDefault("event", ""));
        b.setType(body.getOrDefault("type", "birthday"));
        b.setMessage(body.getOrDefault("message", ""));
        return ResponseEntity.ok(blessingRepo.save(b));
    }

    @PostMapping("/medals")
    public ResponseEntity<EnterpriseMedal> createMedal(@Valid @RequestBody Map<String, String> body) {
        EnterpriseMedal m = new EnterpriseMedal();
        m.setName(body.getOrDefault("name", ""));
        m.setLevel(body.getOrDefault("level", "铜"));
        m.setDescription(body.getOrDefault("description", ""));
        m.setIcon(body.getOrDefault("icon", ""));
        m.setEmployeeCount(0);
        return ResponseEntity.ok(medalRepo.save(m));
    }

    @PostMapping("/tags")
    public ResponseEntity<EnterpriseTag> createTag(@Valid @RequestBody Map<String, String> body) {
        EnterpriseTag t = new EnterpriseTag();
        t.setName(body.getOrDefault("name", ""));
        t.setColor(body.getOrDefault("color", "#3370ff"));
        t.setDescription(body.getOrDefault("description", ""));
        t.setUserCount(0);
        return ResponseEntity.ok(tagRepo.save(t));
    }

    @PostMapping("/rewards")
    public ResponseEntity<RewardRecord> createReward(@Valid @RequestBody Map<String, String> body) {
        RewardRecord r = new RewardRecord();
        r.setFromEmployeeName(body.getOrDefault("fromEmployeeName", ""));
        r.setToEmployeeName(body.getOrDefault("toEmployeeName", ""));
        r.setAmount(Integer.parseInt(body.getOrDefault("amount", "0")));
        r.setReason(body.getOrDefault("reason", ""));
        return ResponseEntity.ok(rewardRepo.save(r));
    }

    @PutMapping("/blessings/{id}")
    public ResponseEntity<Map<String, Object>> updateBlessing(@PathVariable Long id, @Valid @RequestBody Map<String, String> body) {
        BlessingRecord b = blessingRepo.findById(id).orElseThrow();
        if (body.containsKey("employeeName")) b.setEmployeeName(body.get("employeeName"));
        if (body.containsKey("event")) b.setEvent(body.get("event"));
        if (body.containsKey("type")) b.setType(body.get("type"));
        if (body.containsKey("message")) b.setMessage(body.get("message"));
        if (body.containsKey("employeeId")) b.setEmployeeId(Long.parseLong(body.get("employeeId")));
        blessingRepo.save(b);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/blessings/{id}")
    public ResponseEntity<Map<String, Object>> deleteBlessing(@PathVariable Long id) {
        blessingRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PutMapping("/medals/{id}")
    public ResponseEntity<Map<String, Object>> updateMedal(@PathVariable Long id, @Valid @RequestBody Map<String, String> body) {
        EnterpriseMedal m = medalRepo.findById(id).orElseThrow();
        if (body.containsKey("name")) m.setName(body.get("name"));
        if (body.containsKey("level")) m.setLevel(body.get("level"));
        if (body.containsKey("description")) m.setDescription(body.get("description"));
        if (body.containsKey("icon")) m.setIcon(body.get("icon"));
        if (body.containsKey("employeeCount")) m.setEmployeeCount(Integer.parseInt(body.get("employeeCount")));
        medalRepo.save(m);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/medals/{id}")
    public ResponseEntity<Map<String, Object>> deleteMedal(@PathVariable Long id) {
        medalRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PutMapping("/tags/{id}")
    public ResponseEntity<Map<String, Object>> updateTag(@PathVariable Long id, @Valid @RequestBody Map<String, String> body) {
        EnterpriseTag t = tagRepo.findById(id).orElseThrow();
        if (body.containsKey("name")) t.setName(body.get("name"));
        if (body.containsKey("color")) t.setColor(body.get("color"));
        if (body.containsKey("description")) t.setDescription(body.get("description"));
        if (body.containsKey("userCount")) t.setUserCount(Integer.parseInt(body.get("userCount")));
        tagRepo.save(t);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/tags/{id}")
    public ResponseEntity<Map<String, Object>> deleteTag(@PathVariable Long id) {
        tagRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @PutMapping("/rewards/{id}")
    public ResponseEntity<Map<String, Object>> updateReward(@PathVariable Long id, @Valid @RequestBody Map<String, String> body) {
        RewardRecord r = rewardRepo.findById(id).orElseThrow();
        if (body.containsKey("fromEmployeeName")) r.setFromEmployeeName(body.get("fromEmployeeName"));
        if (body.containsKey("toEmployeeName")) r.setToEmployeeName(body.get("toEmployeeName"));
        if (body.containsKey("reason")) r.setReason(body.get("reason"));
        if (body.containsKey("amount")) r.setAmount(Integer.parseInt(body.get("amount")));
        if (body.containsKey("fromEmployeeId")) r.setFromEmployeeId(Long.parseLong(body.get("fromEmployeeId")));
        if (body.containsKey("toEmployeeId")) r.setToEmployeeId(Long.parseLong(body.get("toEmployeeId")));
        rewardRepo.save(r);
        return ResponseEntity.ok(Map.of("success", true));
    }

    @DeleteMapping("/rewards/{id}")
    public ResponseEntity<Map<String, Object>> deleteReward(@PathVariable Long id) {
        rewardRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }
}
