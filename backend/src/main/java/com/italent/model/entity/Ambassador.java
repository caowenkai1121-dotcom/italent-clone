package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "ambassadors")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Ambassador {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank
    private String name;
    private String school;
    private String grade;
    private String major;
    private String phone;
    private String status;
    private Integer referralCount;
    private Integer points;
    private Double totalBonus;
    private String joinDate;
    private String createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = java.time.LocalDate.now().toString();
    }
}
