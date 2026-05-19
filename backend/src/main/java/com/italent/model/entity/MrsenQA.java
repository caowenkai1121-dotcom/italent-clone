package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "mrsen_qas")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MrsenQA {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String question;

    @Column(name = "\"answer\"", columnDefinition = "TEXT")
    private String answer;

    private String category;

    private String tags;

    private String author;

    private Integer viewCount;

    private String status;

    private String createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = java.time.LocalDate.now().toString();
    }
}
