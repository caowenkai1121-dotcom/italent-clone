package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "archive_records")
@Data @NoArgsConstructor @AllArgsConstructor @Builder
public class ArchiveRecord {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "archive_name", length = 100) private String archiveName;
    @Column(length = 100) private String sourceModule;
    @Column(length = 50) private String dataType;
    private Long recordCount;
    @Column(length = 50) private String archiveDate;
    @Column(length = 50) private String retentionPeriod;
    @Column(length = 255) private String storageLocation;
    @Column(length = 50) private String status;
    @Column(length = 100) private String operator;
    @Column(name = "created_at") private LocalDateTime createdAt;
    @PrePersist protected void onCreate() { if (createdAt == null) createdAt = LocalDateTime.now(); }
}
