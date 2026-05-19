package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "headhunter_recommends")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class HeadhunterRecommend {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "candidate_name", length = 50) private String candidateName;
    @Column(name = "position_name", length = 100) private String positionName;
    @Column(name = "headhunter_firm", length = 100) private String headhunterFirm;
    @Column(name = "headhunter_name", length = 50) private String headhunterName;
    @Column(name = "recommend_date", length = 50) private String recommendDate;
    @Column(length = 20) private String status;
    @Column(name = "expected_salary", length = 50) private String expectedSalary;
    @Column(name = "current_company", length = 100) private String currentCompany;
    @Column(length = 50) private String education;
    @Column(length = 50) private String experience;
    @Column(columnDefinition = "TEXT") private String evaluation;
    @Column(name = "created_at") private LocalDateTime createdAt;
    @PrePersist protected void onCreate() { if (createdAt == null) { createdAt = LocalDateTime.now(); } }
}
