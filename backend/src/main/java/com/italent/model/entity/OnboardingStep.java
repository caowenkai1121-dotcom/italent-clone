package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonProperty;
import java.time.LocalDateTime;

@Entity
@Table(name = "onboarding_steps")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OnboardingStep {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "step_number", nullable = false)
    private int stepNumber;

    @Column(nullable = false)
    private String label;

    private String description;

    @Column(name = "is_active")
    @JsonProperty("isActive")
    private boolean isActive;

    @Column(name = "sort_order")
    private int sortOrder;

    private LocalDateTime createdAt;

    public OnboardingStep(int stepNumber, String label, String description, boolean isActive, int sortOrder) {
        this.stepNumber = stepNumber;
        this.label = label;
        this.description = description;
        this.isActive = isActive;
        this.sortOrder = sortOrder;
        this.createdAt = LocalDateTime.now();
    }
}
