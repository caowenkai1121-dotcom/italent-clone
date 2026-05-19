package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Email;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "talent_pool_entries")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class TalentPoolEntry {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "candidate_name", length = 50) private String candidateName;
    @Column(length = 20) private String phone;
    @NotBlank
    @Email
    @Column(length = 100) private String email;
    @Column(columnDefinition = "TEXT") private String skills;
    @Column(length = 50) private String education;
    @Column(name = "years_of_exp") private Integer yearsOfExp;
    @Column(name = "current_company", length = 100) private String currentCompany;
    @Column(name = "current_position", length = 100) private String currentPosition;
    @Column(length = 50) private String source;
    @Column(length = 20) private String status;
    @Column(length = 200) private String tags;
    @Column(columnDefinition = "TEXT") private String notes;
    @Column(name = "added_date", length = 50) private String addedDate;
    @Column(name = "created_at") private LocalDateTime createdAt;
    @PrePersist protected void onCreate() { if (createdAt == null) { createdAt = LocalDateTime.now(); } }
}
