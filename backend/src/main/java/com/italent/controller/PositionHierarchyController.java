package com.italent.controller;

import com.italent.model.entity.JobGrade;
import com.italent.model.entity.JobRank;
import com.italent.model.entity.JobSequence;
import com.italent.model.entity.PositionJob;
import com.italent.model.entity.RankCategory;
import com.italent.repository.JobGradeRepository;
import com.italent.repository.JobRankRepository;
import com.italent.repository.JobSequenceRepository;
import com.italent.repository.PositionJobRepository;
import com.italent.repository.RankCategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/position-hierarchy")
@RequiredArgsConstructor
public class PositionHierarchyController {

    private final JobSequenceRepository sequenceRepository;
    private final RankCategoryRepository categoryRepository;
    private final JobGradeRepository gradeRepository;
    private final JobRankRepository rankRepository;
    private final PositionJobRepository jobRepository;

    // ==================== Job Sequence endpoints ====================

    @GetMapping("/sequences")
    public ResponseEntity<Map<String, Object>> listSequences() {
        List<JobSequence> data = sequenceRepository.findByOrderBySortOrderAsc();
        return ResponseEntity.ok(Map.of("data", data, "total", data.size()));
    }

    @PostMapping("/sequences")
    public ResponseEntity<JobSequence> createSequence(@Valid @RequestBody JobSequence entity) {
        return ResponseEntity.ok(sequenceRepository.save(entity));
    }

    @PutMapping("/sequences/{id}")
    public ResponseEntity<JobSequence> updateSequence(@PathVariable Long id, @Valid @RequestBody JobSequence entity) {
        JobSequence existing = sequenceRepository.findById(id).orElseThrow();
        if (entity.getName() != null) existing.setName(entity.getName());
        if (entity.getDescription() != null) existing.setDescription(entity.getDescription());
        if (entity.getSortOrder() != null) existing.setSortOrder(entity.getSortOrder());
        return ResponseEntity.ok(sequenceRepository.save(existing));
    }

    @DeleteMapping("/sequences/{id}")
    public ResponseEntity<Map<String, Object>> deleteSequence(@PathVariable Long id) {
        sequenceRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    // ==================== Rank Category endpoints ====================

    @GetMapping("/categories")
    public ResponseEntity<Map<String, Object>> listCategories() {
        List<RankCategory> data = categoryRepository.findByOrderBySortOrderAsc();
        return ResponseEntity.ok(Map.of("data", data, "total", data.size()));
    }

    @PostMapping("/categories")
    public ResponseEntity<RankCategory> createCategory(@Valid @RequestBody RankCategory entity) {
        return ResponseEntity.ok(categoryRepository.save(entity));
    }

    @PutMapping("/categories/{id}")
    public ResponseEntity<RankCategory> updateCategory(@PathVariable Long id, @Valid @RequestBody RankCategory entity) {
        RankCategory existing = categoryRepository.findById(id).orElseThrow();
        if (entity.getName() != null) existing.setName(entity.getName());
        if (entity.getDescription() != null) existing.setDescription(entity.getDescription());
        if (entity.getSortOrder() != null) existing.setSortOrder(entity.getSortOrder());
        return ResponseEntity.ok(categoryRepository.save(existing));
    }

    @DeleteMapping("/categories/{id}")
    public ResponseEntity<Map<String, Object>> deleteCategory(@PathVariable Long id) {
        categoryRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    // ==================== Job Grade endpoints ====================

    @GetMapping("/grades")
    public ResponseEntity<Map<String, Object>> listGrades(@RequestParam(required = false) Long sequenceId) {
        List<JobGrade> data;
        if (sequenceId != null) {
            data = gradeRepository.findBySequenceIdOrderByLevelAsc(sequenceId);
        } else {
            data = gradeRepository.findByOrderBySortOrderAsc();
        }
        return ResponseEntity.ok(Map.of("data", data, "total", data.size()));
    }

    @PostMapping("/grades")
    public ResponseEntity<JobGrade> createGrade(@Valid @RequestBody JobGrade entity) {
        return ResponseEntity.ok(gradeRepository.save(entity));
    }

    @PutMapping("/grades/{id}")
    public ResponseEntity<JobGrade> updateGrade(@PathVariable Long id, @Valid @RequestBody JobGrade entity) {
        JobGrade existing = gradeRepository.findById(id).orElseThrow();
        if (entity.getName() != null) existing.setName(entity.getName());
        if (entity.getSequenceId() != null) existing.setSequenceId(entity.getSequenceId());
        if (entity.getLevel() != null) existing.setLevel(entity.getLevel());
        if (entity.getDescription() != null) existing.setDescription(entity.getDescription());
        if (entity.getSortOrder() != null) existing.setSortOrder(entity.getSortOrder());
        return ResponseEntity.ok(gradeRepository.save(existing));
    }

    @DeleteMapping("/grades/{id}")
    public ResponseEntity<Map<String, Object>> deleteGrade(@PathVariable Long id) {
        gradeRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    // ==================== Job Rank endpoints ====================

    @GetMapping("/ranks")
    public ResponseEntity<Map<String, Object>> listRanks(
            @RequestParam(required = false) Long gradeId,
            @RequestParam(required = false) Long categoryId) {
        List<JobRank> data;
        if (gradeId != null) {
            data = rankRepository.findByGradeId(gradeId);
        } else if (categoryId != null) {
            data = rankRepository.findByCategoryId(categoryId);
        } else {
            data = rankRepository.findByOrderBySortOrderAsc();
        }
        return ResponseEntity.ok(Map.of("data", data, "total", data.size()));
    }

    @PostMapping("/ranks")
    public ResponseEntity<JobRank> createRank(@Valid @RequestBody JobRank entity) {
        return ResponseEntity.ok(rankRepository.save(entity));
    }

    @PutMapping("/ranks/{id}")
    public ResponseEntity<JobRank> updateRank(@PathVariable Long id, @Valid @RequestBody JobRank entity) {
        JobRank existing = rankRepository.findById(id).orElseThrow();
        if (entity.getName() != null) existing.setName(entity.getName());
        if (entity.getGradeId() != null) existing.setGradeId(entity.getGradeId());
        if (entity.getCategoryId() != null) existing.setCategoryId(entity.getCategoryId());
        if (entity.getDescription() != null) existing.setDescription(entity.getDescription());
        if (entity.getSortOrder() != null) existing.setSortOrder(entity.getSortOrder());
        return ResponseEntity.ok(rankRepository.save(existing));
    }

    @DeleteMapping("/ranks/{id}")
    public ResponseEntity<Map<String, Object>> deleteRank(@PathVariable Long id) {
        rankRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    // ==================== Position Job endpoints ====================

    @GetMapping("/jobs")
    public ResponseEntity<Map<String, Object>> listJobs(@RequestParam(required = false) Long sequenceId) {
        List<PositionJob> data;
        if (sequenceId != null) {
            data = jobRepository.findBySequenceId(sequenceId);
        } else {
            data = jobRepository.findByOrderBySortOrderAsc();
        }
        return ResponseEntity.ok(Map.of("data", data, "total", data.size()));
    }

    @PostMapping("/jobs")
    public ResponseEntity<PositionJob> createJob(@Valid @RequestBody PositionJob entity) {
        return ResponseEntity.ok(jobRepository.save(entity));
    }

    @PutMapping("/jobs/{id}")
    public ResponseEntity<PositionJob> updateJob(@PathVariable Long id, @Valid @RequestBody PositionJob entity) {
        PositionJob existing = jobRepository.findById(id).orElseThrow();
        if (entity.getName() != null) existing.setName(entity.getName());
        if (entity.getSequenceId() != null) existing.setSequenceId(entity.getSequenceId());
        if (entity.getDescription() != null) existing.setDescription(entity.getDescription());
        if (entity.getSortOrder() != null) existing.setSortOrder(entity.getSortOrder());
        return ResponseEntity.ok(jobRepository.save(existing));
    }

    @DeleteMapping("/jobs/{id}")
    public ResponseEntity<Map<String, Object>> deleteJob(@PathVariable Long id) {
        jobRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("success", true));
    }

    // ==================== Seed Endpoint ====================

    @PostMapping("/seed")
    public ResponseEntity<Map<String, Object>> seed() {
        if (sequenceRepository.count() > 0) {
            return ResponseEntity.ok(Map.of("success", true, "message", "Already seeded"));
        }

        // Seed sequences
        List<JobSequence> sequences = sequenceRepository.saveAll(List.of(
                JobSequence.builder().name("管理序列").description("Management track").sortOrder(1).build(),
                JobSequence.builder().name("技术序列").description("Technical track").sortOrder(2).build(),
                JobSequence.builder().name("专业序列").description("Professional track").sortOrder(3).build(),
                JobSequence.builder().name("营销序列").description("Marketing & Sales track").sortOrder(4).build(),
                JobSequence.builder().name("操作序列").description("Operations track").sortOrder(5).build()
        ));

        // Seed categories
        List<RankCategory> categories = categoryRepository.saveAll(List.of(
                RankCategory.builder().name("初级").description("Junior level").sortOrder(1).build(),
                RankCategory.builder().name("中级").description("Mid level").sortOrder(2).build(),
                RankCategory.builder().name("高级").description("Senior level").sortOrder(3).build(),
                RankCategory.builder().name("资深").description("Staff level").sortOrder(4).build(),
                RankCategory.builder().name("专家").description("Expert level").sortOrder(5).build(),
                RankCategory.builder().name("首席").description("Principal level").sortOrder(6).build()
        ));

        // Map sequence names to IDs
        Long mgmtId = sequences.get(0).getId();
        Long techId = sequences.get(1).getId();
        Long profId = sequences.get(2).getId();
        Long salesId = sequences.get(3).getId();
        Long opsId = sequences.get(4).getId();

        // Seed grades
        List<JobGrade> grades = gradeRepository.saveAll(List.of(
                // Management: M1-M6
                JobGrade.builder().name("M1").sequenceId(mgmtId).level(1).sortOrder(1).build(),
                JobGrade.builder().name("M2").sequenceId(mgmtId).level(2).sortOrder(2).build(),
                JobGrade.builder().name("M3").sequenceId(mgmtId).level(3).sortOrder(3).build(),
                JobGrade.builder().name("M4").sequenceId(mgmtId).level(4).sortOrder(4).build(),
                JobGrade.builder().name("M5").sequenceId(mgmtId).level(5).sortOrder(5).build(),
                JobGrade.builder().name("M6").sequenceId(mgmtId).level(6).sortOrder(6).build(),
                // Technical: T1-T10
                JobGrade.builder().name("T1").sequenceId(techId).level(1).sortOrder(7).build(),
                JobGrade.builder().name("T2").sequenceId(techId).level(2).sortOrder(8).build(),
                JobGrade.builder().name("T3").sequenceId(techId).level(3).sortOrder(9).build(),
                JobGrade.builder().name("T4").sequenceId(techId).level(4).sortOrder(10).build(),
                JobGrade.builder().name("T5").sequenceId(techId).level(5).sortOrder(11).build(),
                JobGrade.builder().name("T6").sequenceId(techId).level(6).sortOrder(12).build(),
                JobGrade.builder().name("T7").sequenceId(techId).level(7).sortOrder(13).build(),
                JobGrade.builder().name("T8").sequenceId(techId).level(8).sortOrder(14).build(),
                JobGrade.builder().name("T9").sequenceId(techId).level(9).sortOrder(15).build(),
                JobGrade.builder().name("T10").sequenceId(techId).level(10).sortOrder(16).build(),
                // Professional: P1-P8
                JobGrade.builder().name("P1").sequenceId(profId).level(1).sortOrder(17).build(),
                JobGrade.builder().name("P2").sequenceId(profId).level(2).sortOrder(18).build(),
                JobGrade.builder().name("P3").sequenceId(profId).level(3).sortOrder(19).build(),
                JobGrade.builder().name("P4").sequenceId(profId).level(4).sortOrder(20).build(),
                JobGrade.builder().name("P5").sequenceId(profId).level(5).sortOrder(21).build(),
                JobGrade.builder().name("P6").sequenceId(profId).level(6).sortOrder(22).build(),
                JobGrade.builder().name("P7").sequenceId(profId).level(7).sortOrder(23).build(),
                JobGrade.builder().name("P8").sequenceId(profId).level(8).sortOrder(24).build(),
                // Marketing & Sales: S1-S5
                JobGrade.builder().name("S1").sequenceId(salesId).level(1).sortOrder(25).build(),
                JobGrade.builder().name("S2").sequenceId(salesId).level(2).sortOrder(26).build(),
                JobGrade.builder().name("S3").sequenceId(salesId).level(3).sortOrder(27).build(),
                JobGrade.builder().name("S4").sequenceId(salesId).level(4).sortOrder(28).build(),
                JobGrade.builder().name("S5").sequenceId(salesId).level(5).sortOrder(29).build(),
                // Operations: O1-O4
                JobGrade.builder().name("O1").sequenceId(opsId).level(1).sortOrder(30).build(),
                JobGrade.builder().name("O2").sequenceId(opsId).level(2).sortOrder(31).build(),
                JobGrade.builder().name("O3").sequenceId(opsId).level(3).sortOrder(32).build(),
                JobGrade.builder().name("O4").sequenceId(opsId).level(4).sortOrder(33).build()
        ));

        // Map categories
        Long catJuniorId = categories.get(0).getId();
        Long catMidId = categories.get(1).getId();
        Long catSeniorId = categories.get(2).getId();
        Long catStaffId = categories.get(3).getId();
        Long catExpertId = categories.get(4).getId();
        Long catPrincipalId = categories.get(5).getId();

        // Map grade names to IDs
        Long t1Id = getGradeIdByName(grades, "T1");
        Long t2Id = getGradeIdByName(grades, "T2");
        Long t3Id = getGradeIdByName(grades, "T3");
        Long t4Id = getGradeIdByName(grades, "T4");
        Long t5Id = getGradeIdByName(grades, "T5");
        Long t6Id = getGradeIdByName(grades, "T6");
        Long t7Id = getGradeIdByName(grades, "T7");
        Long t8Id = getGradeIdByName(grades, "T8");
        Long m1Id = getGradeIdByName(grades, "M1");
        Long m2Id = getGradeIdByName(grades, "M2");
        Long m3Id = getGradeIdByName(grades, "M3");
        Long m4Id = getGradeIdByName(grades, "M4");
        Long m5Id = getGradeIdByName(grades, "M5");
        Long p1Id = getGradeIdByName(grades, "P1");
        Long p2Id = getGradeIdByName(grades, "P2");
        Long p3Id = getGradeIdByName(grades, "P3");
        Long p4Id = getGradeIdByName(grades, "P4");
        Long p5Id = getGradeIdByName(grades, "P5");
        Long s1Id = getGradeIdByName(grades, "S1");
        Long s2Id = getGradeIdByName(grades, "S2");
        Long s3Id = getGradeIdByName(grades, "S3");
        Long o1Id = getGradeIdByName(grades, "O1");
        Long o2Id = getGradeIdByName(grades, "O2");

        // Seed ranks
        rankRepository.saveAll(List.of(
                // Technical ranks
                JobRank.builder().name("初级工程师").gradeId(t2Id).categoryId(catJuniorId).description("Junior Engineer").sortOrder(1).build(),
                JobRank.builder().name("中级工程师").gradeId(t3Id).categoryId(catMidId).description("Mid-level Engineer").sortOrder(2).build(),
                JobRank.builder().name("高级工程师").gradeId(t5Id).categoryId(catSeniorId).description("Senior Engineer").sortOrder(3).build(),
                JobRank.builder().name("资深工程师").gradeId(t6Id).categoryId(catStaffId).description("Staff Engineer").sortOrder(4).build(),
                JobRank.builder().name("技术专家").gradeId(t7Id).categoryId(catExpertId).description("Technical Expert").sortOrder(5).build(),
                JobRank.builder().name("首席工程师").gradeId(t8Id).categoryId(catPrincipalId).description("Principal Engineer").sortOrder(6).build(),
                // Management ranks
                JobRank.builder().name("初级主管").gradeId(m1Id).categoryId(catJuniorId).description("Junior Supervisor").sortOrder(7).build(),
                JobRank.builder().name("中级经理").gradeId(m2Id).categoryId(catMidId).description("Mid-level Manager").sortOrder(8).build(),
                JobRank.builder().name("高级经理").gradeId(m3Id).categoryId(catSeniorId).description("Senior Manager").sortOrder(9).build(),
                JobRank.builder().name("资深总监").gradeId(m4Id).categoryId(catStaffId).description("Staff Director").sortOrder(10).build(),
                JobRank.builder().name("副总裁").gradeId(m5Id).categoryId(catExpertId).description("Vice President").sortOrder(11).build(),
                // Professional ranks
                JobRank.builder().name("初级专员").gradeId(p1Id).categoryId(catJuniorId).description("Junior Specialist").sortOrder(12).build(),
                JobRank.builder().name("中级专员").gradeId(p2Id).categoryId(catMidId).description("Mid-level Specialist").sortOrder(13).build(),
                JobRank.builder().name("高级专员").gradeId(p3Id).categoryId(catSeniorId).description("Senior Specialist").sortOrder(14).build(),
                JobRank.builder().name("资深专员").gradeId(p4Id).categoryId(catStaffId).description("Staff Specialist").sortOrder(15).build(),
                JobRank.builder().name("专业专家").gradeId(p5Id).categoryId(catExpertId).description("Professional Expert").sortOrder(16).build(),
                // Sales ranks
                JobRank.builder().name("初级销售").gradeId(s1Id).categoryId(catJuniorId).description("Junior Sales").sortOrder(17).build(),
                JobRank.builder().name("中级销售").gradeId(s2Id).categoryId(catMidId).description("Mid-level Sales").sortOrder(18).build(),
                JobRank.builder().name("高级销售").gradeId(s3Id).categoryId(catSeniorId).description("Senior Sales").sortOrder(19).build(),
                // Operations ranks
                JobRank.builder().name("初级操作员").gradeId(o1Id).categoryId(catJuniorId).description("Junior Operator").sortOrder(20).build(),
                JobRank.builder().name("中级操作员").gradeId(o2Id).categoryId(catMidId).description("Mid-level Operator").sortOrder(21).build()
        ));

        // Seed jobs
        jobRepository.saveAll(List.of(
                PositionJob.builder().name("软件工程师").sequenceId(techId).description("Software Engineer").sortOrder(1).build(),
                PositionJob.builder().name("产品经理").sequenceId(techId).description("Product Manager").sortOrder(2).build(),
                PositionJob.builder().name("技术总监").sequenceId(techId).description("Technical Director").sortOrder(3).build(),
                PositionJob.builder().name("架构师").sequenceId(techId).description("Architect").sortOrder(4).build(),
                PositionJob.builder().name("测试工程师").sequenceId(techId).description("QA Engineer").sortOrder(5).build(),
                PositionJob.builder().name("HR经理").sequenceId(mgmtId).description("HR Manager").sortOrder(6).build(),
                PositionJob.builder().name("市场经理").sequenceId(salesId).description("Marketing Manager").sortOrder(7).build(),
                PositionJob.builder().name("销售代表").sequenceId(salesId).description("Sales Representative").sortOrder(8).build(),
                PositionJob.builder().name("运营主管").sequenceId(opsId).description("Operations Supervisor").sortOrder(9).build(),
                PositionJob.builder().name("财务专员").sequenceId(profId).description("Finance Specialist").sortOrder(10).build()
        ));

        return ResponseEntity.ok(Map.of("success", true, "message", "Seed data created"));
    }

    private Long getGradeIdByName(List<JobGrade> grades, String name) {
        return grades.stream()
                .filter(g -> g.getName().equals(name))
                .findFirst()
                .map(JobGrade::getId)
                .orElse(null);
    }
}
