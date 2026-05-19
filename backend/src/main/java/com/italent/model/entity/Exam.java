package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "exams")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Exam {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "exam_type")
    private String examType;

    private int duration;

    @Column(name = "total_score")
    private int totalScore;

    @Column(name = "pass_score")
    private int passScore;

    private String status;

    @Column(name = "participant_count")
    private int participantCount;

    @Column(name = "pass_count")
    private int passCount;

    private String createdAt;

    @PrePersist
    public void prePersist() {
        if (createdAt == null) createdAt = java.time.LocalDate.now().toString();
    }
}
