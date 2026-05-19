package com.italent.model.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "training_implementations")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TrainingImplementation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "plan_id")
    private Long planId;

    @Column(name = "plan_name")
    private String planName;

    @Column(name = "session_name")
    private String sessionName;

    private String trainer;
    private String location;

    @Column(name = "start_date")
    private String startDate;

    @Column(name = "end_date")
    private String endDate;

    private String status;

    @Column(name = "attendee_count")
    private int attendeeCount;

    @Column(name = "max_attendees")
    private int maxAttendees;

    private String feedback;

    private String createdAt;

    @PrePersist
    public void prePersist() {
        if (createdAt == null) createdAt = java.time.LocalDate.now().toString();
    }
}
