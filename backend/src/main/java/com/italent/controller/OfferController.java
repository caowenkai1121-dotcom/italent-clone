package com.italent.controller;

import jakarta.validation.Valid;
import com.italent.model.entity.Offer;
import com.italent.repository.OfferRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/offers")
@RequiredArgsConstructor
public class OfferController {
    private final OfferRepository offerRepository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> list(@RequestParam(required = false) String status) {
        List<Offer> offers;
        if (status != null && !status.isEmpty()) {
            offers = offerRepository.findByStatusOrderByCreatedAtDesc(status);
        } else {
            offers = offerRepository.findAll();
        }
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("data", offers);
        result.put("total", offers.size());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getOne(@PathVariable Long id) {
        Optional<Offer> offer = offerRepository.findById(id);
        if (offer.isPresent()) {
            return ResponseEntity.ok(offer.get());
        }
        return ResponseEntity.status(404).body(Map.of("error", "Offer not found"));
    }

    @PostMapping
    public ResponseEntity<Offer> create(@Valid @RequestBody Offer offer) {
        return ResponseEntity.ok(offerRepository.save(offer));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        Optional<Offer> existing = offerRepository.findById(id);
        if (existing.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("error", "Offer not found"));
        }
        Offer offer = existing.get();
        if (body.containsKey("candidateName")) offer.setCandidateName((String) body.get("candidateName"));
        if (body.containsKey("gender")) offer.setGender((String) body.get("gender"));
        if (body.containsKey("phone")) offer.setPhone((String) body.get("phone"));
        if (body.containsKey("email")) offer.setEmail((String) body.get("email"));
        if (body.containsKey("positionName")) offer.setPositionName((String) body.get("positionName"));
        if (body.containsKey("department")) offer.setDepartment((String) body.get("department"));
        if (body.containsKey("salary")) offer.setSalary((String) body.get("salary"));
        if (body.containsKey("offerDate")) offer.setOfferDate(body.get("offerDate") != null ? LocalDate.parse(body.get("offerDate").toString()) : null);
        if (body.containsKey("expectedStartDate")) offer.setExpectedStartDate(body.get("expectedStartDate") != null ? LocalDate.parse(body.get("expectedStartDate").toString()) : null);
        if (body.containsKey("actualStartDate")) offer.setActualStartDate(body.get("actualStartDate") != null ? LocalDate.parse(body.get("actualStartDate").toString()) : null);
        if (body.containsKey("status")) offer.setStatus((String) body.get("status"));
        if (body.containsKey("approver")) offer.setApprover((String) body.get("approver"));
        if (body.containsKey("remark")) offer.setRemark((String) body.get("remark"));
        if (body.containsKey("employeeId")) offer.setEmployeeId(body.get("employeeId") != null ? Long.valueOf(body.get("employeeId").toString()) : null);
        return ResponseEntity.ok(offerRepository.save(offer));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        if (!offerRepository.existsById(id)) {
            return ResponseEntity.status(404).body(Map.of("error", "Offer not found"));
        }
        offerRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("message", "已删除"));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestParam String status) {
        Optional<Offer> existing = offerRepository.findById(id);
        if (existing.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("error", "Offer not found"));
        }
        Offer offer = existing.get();
        offer.setStatus(status);
        if ("onboarded".equals(status)) {
            offer.setActualStartDate(LocalDate.now());
        }
        return ResponseEntity.ok(offerRepository.save(offer));
    }

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        long count = offerRepository.count();
        if (count > 0) {
            return ResponseEntity.ok(Map.of("message", "Already seeded", "count", count));
        }
        List<Offer> offers = List.of(
            Offer.builder()
                .candidateName("张明").gender("男").phone("13800138001").email("zhangming@example.com")
                .positionName("产品经理").department("产品部").salary("15K")
                .offerDate(LocalDate.of(2025, 1, 15)).expectedStartDate(LocalDate.of(2025, 2, 1))
                .status("待审批").approver("王经理").build(),
            Offer.builder()
                .candidateName("李华").gender("女").phone("13800138002").email("lihua@example.com")
                .positionName("前端开发").department("技术部").salary("18K")
                .offerDate(LocalDate.of(2025, 2, 1)).expectedStartDate(LocalDate.of(2025, 3, 1))
                .status("已通过").approver("张总").build(),
            Offer.builder()
                .candidateName("王军").gender("男").phone("13800138003").email("wangjun@example.com")
                .positionName("销售代表").department("销售部").salary("10K")
                .offerDate(LocalDate.of(2025, 1, 10)).expectedStartDate(LocalDate.of(2025, 2, 1))
                .actualStartDate(LocalDate.of(2025, 2, 1))
                .status("已入职").approver("李经理").employeeId(1L).build(),
            Offer.builder()
                .candidateName("赵丽").gender("女").phone("13800138004").email("zhaoli@example.com")
                .positionName("市场专员").department("市场部").salary("12K")
                .offerDate(LocalDate.of(2025, 3, 1)).expectedStartDate(LocalDate.of(2025, 3, 15))
                .status("待审批").approver("孙总监").build(),
            Offer.builder()
                .candidateName("孙磊").gender("男").phone("13800138005").email("sunlei@example.com")
                .positionName("Java开发").department("后端开发部").salary("20K")
                .offerDate(LocalDate.of(2025, 2, 15)).expectedStartDate(LocalDate.of(2025, 3, 15))
                .status("已通过").approver("陈副总").build(),
            Offer.builder()
                .candidateName("周婷").gender("女").phone("13800138006").email("zhouting@example.com")
                .positionName("HR专员").department("人力资源部").salary("8K")
                .offerDate(LocalDate.of(2025, 3, 10)).expectedStartDate(LocalDate.of(2025, 4, 1))
                .status("已拒绝").approver("吴经理").build()
        );
        offerRepository.saveAll(offers);
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("message", "Seeded 6 offers");
        result.put("count", offers.size());
        return ResponseEntity.ok(result);
    }
}
