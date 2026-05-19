package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "language_skills")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LanguageSkill {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, length = 50)
    private String language;
    @Column(length = 30)
    private String level;
    @Column(length = 100)
    private String certificate;
    @Column(length = 20)
    private String score;
    @Column(name = "employee_id")
    private Long employeeId;
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
