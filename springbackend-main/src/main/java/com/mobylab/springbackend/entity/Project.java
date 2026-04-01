package com.mobylab.springbackend.entity;

import com.mobylab.springbackend.enums.ProjectStatus;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "projects", schema = "project")
public class Project {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id")
    private UUID id;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "goal_amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal goalAmount;

    @Column(name = "budget", precision = 15, scale = 2)
    private BigDecimal budget;

    @Column(name = "start_date", nullable = false)
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private ProjectStatus status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "manager_id")
    private User manager;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Timestamp createdAt;

    @OneToMany(mappedBy = "project")
    private List<Donation> donations;

    public UUID getId() {
        return id;
    }

    public Project setId(UUID id) {
        this.id = id;
        return this;
    }

    public String getName() {
        return name;
    }

    public Project setName(String name) {
        this.name = name;
        return this;
    }

    public String getDescription() {
        return description;
    }

    public Project setDescription(String description) {
        this.description = description;
        return this;
    }

    public BigDecimal getGoalAmount() {
        return goalAmount;
    }

    public Project setGoalAmount(BigDecimal goalAmount) {
        this.goalAmount = goalAmount;
        return this;
    }

    public BigDecimal getBudget() {
        return budget;
    }

    public Project setBudget(BigDecimal budget) {
        this.budget = budget;
        return this;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public Project setStartDate(LocalDate startDate) {
        this.startDate = startDate;
        return this;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public Project setEndDate(LocalDate endDate) {
        this.endDate = endDate;
        return this;
    }

    public ProjectStatus getStatus() {
        return status;
    }

    public Project setStatus(ProjectStatus status) {
        this.status = status;
        return this;
    }

    public User getManager() {
        return manager;
    }

    public Project setManager(User manager) {
        this.manager = manager;
        return this;
    }

    public Timestamp getCreatedAt() {
        return createdAt;
    }

    public Project setCreatedAt(Timestamp createdAt) {
        this.createdAt = createdAt;
        return this;
    }

    public List<Donation> getDonations() {
        return donations;
    }

    public Project setDonations(List<Donation> donations) {
        this.donations = donations;
        return this;
    }
}
