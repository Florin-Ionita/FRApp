package com.mobylab.springbackend.service.dto;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.LocalDate;
import java.util.UUID;

public class ProjectResponseDto {

    private UUID id;
    private String name;
    private String description;
    private BigDecimal goalAmount;
    private BigDecimal budget;
    private BigDecimal totalRaised;
    private Double percentComplete;
    private String status;
    private LocalDate startDate;
    private LocalDate endDate;
    private String managerName;
    private Timestamp createdAt;

    public UUID getId() { return id; }
    public ProjectResponseDto setId(UUID id) { this.id = id; return this; }

    public String getName() { return name; }
    public ProjectResponseDto setName(String name) { this.name = name; return this; }

    public String getDescription() { return description; }
    public ProjectResponseDto setDescription(String description) { this.description = description; return this; }

    public BigDecimal getGoalAmount() { return goalAmount; }
    public ProjectResponseDto setGoalAmount(BigDecimal goalAmount) { this.goalAmount = goalAmount; return this; }

    public BigDecimal getBudget() { return budget; }
    public ProjectResponseDto setBudget(BigDecimal budget) { this.budget = budget; return this; }

    public BigDecimal getTotalRaised() { return totalRaised; }
    public ProjectResponseDto setTotalRaised(BigDecimal totalRaised) { this.totalRaised = totalRaised; return this; }

    public Double getPercentComplete() { return percentComplete; }
    public ProjectResponseDto setPercentComplete(Double percentComplete) { this.percentComplete = percentComplete; return this; }

    public String getStatus() { return status; }
    public ProjectResponseDto setStatus(String status) { this.status = status; return this; }

    public LocalDate getStartDate() { return startDate; }
    public ProjectResponseDto setStartDate(LocalDate startDate) { this.startDate = startDate; return this; }

    public LocalDate getEndDate() { return endDate; }
    public ProjectResponseDto setEndDate(LocalDate endDate) { this.endDate = endDate; return this; }

    public String getManagerName() { return managerName; }
    public ProjectResponseDto setManagerName(String managerName) { this.managerName = managerName; return this; }

    public Timestamp getCreatedAt() { return createdAt; }
    public ProjectResponseDto setCreatedAt(Timestamp createdAt) { this.createdAt = createdAt; return this; }
}
