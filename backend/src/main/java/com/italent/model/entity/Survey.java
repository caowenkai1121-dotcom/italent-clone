package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "surveys")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Survey {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String title;

    @Column(name = "\"description\"", columnDefinition = "TEXT")
    private String description;

    @Column(name = "survey_type")
    private String surveyType;

    private String startDate;

    private String endDate;

    private String targetAudience;

    private Integer questionCount;

    private Integer responseCount;

    private String status;

    private String createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = java.time.LocalDate.now().toString();
    }
}
