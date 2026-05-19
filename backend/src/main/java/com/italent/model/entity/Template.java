package com.italent.model.entity;

import jakarta.validation.constraints.NotBlank;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "templates")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Template {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank
    private String name;
    private String type;
    @Column(columnDefinition = "TEXT")
    private String content;
    private String description;
    private Boolean inUse;
    private LocalDateTime createdAt;
}
