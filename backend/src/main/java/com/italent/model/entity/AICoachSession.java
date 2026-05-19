package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "ai_coach_sessions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AICoachSession {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String title;

    @Column(name = "\"scenario\"")
    private String scenario;

    @Column(name = "\"description\"", columnDefinition = "TEXT")
    private String description;

    private String difficulty;

    private Integer duration;

    private String tags;

    private String status;

    private String createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = java.time.LocalDate.now().toString();
    }
}
