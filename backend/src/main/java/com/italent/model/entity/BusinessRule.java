package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "business_rules")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class BusinessRule {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank
    private String name;
    private String ruleType;
    @Column(columnDefinition = "TEXT")
    private String content;
    private int priority;
    private boolean enabled;
    private String description;
    private LocalDateTime createdAt;
}
