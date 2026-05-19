package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "learning_resources")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LearningResource {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "resource_type")
    private String resourceType;

    private String url;
    private String duration;
    private String teacher;
    private String status;
    private String category;

    @Column(name = "view_count")
    private int viewCount;

    private String createdAt;

    @PrePersist
    public void prePersist() {
        if (createdAt == null) createdAt = java.time.LocalDate.now().toString();
    }
}
