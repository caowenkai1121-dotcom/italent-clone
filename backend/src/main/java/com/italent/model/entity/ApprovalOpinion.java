package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "approval_opinions")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ApprovalOpinion {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(length = 500) private String text;
    @Column(length = 50) private String category;
    private Integer usedCount;
}
