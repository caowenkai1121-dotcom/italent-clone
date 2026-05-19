package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "questionnaires")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class Questionnaire {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank
    @Column(length = 100) private String name;
    @Column(columnDefinition = "TEXT") private String description;
    @Column(name = "questionnaire_type", length = 50) private String questionnaireType;
    private Integer questionCount;
    @Column(length = 255) private String targetAudience;
    @Column(length = 50) private String deadline;
    @Column(length = 50) private String status;
    @Column(name = "created_at") private LocalDateTime createdAt;
    @PrePersist protected void onCreate() { if (createdAt == null) createdAt = LocalDateTime.now(); }
}
