package com.mobylab.springbackend.service.dto;

import com.mobylab.springbackend.enums.ProjectStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDate;

public class ProjectDto {

    @NotBlank(message = "Project name is required")
    private String name;
    private String description;
    @NotNull(message = "Goal amount is required")
    @Positive(message = "Goal amount must be positive")
    private BigDecimal goalAmount;
    private BigDecimal budget;
    @NotNull(message = "Start date is required")
    private LocalDate startDate;
    private LocalDate endDate;
    @NotNull(message = "Status is required")
    private ProjectStatus status;

    public String getName() { return name; }
    public ProjectDto setName(String name) { this.name = name; return this; }

    public String getDescription() { return description; }
    public ProjectDto setDescription(String description) { this.description = description; return this; }

    public BigDecimal getGoalAmount() { return goalAmount; }
    public ProjectDto setGoalAmount(BigDecimal goalAmount) { this.goalAmount = goalAmount; return this; }

    public LocalDate getStartDate() { return startDate; }
    public ProjectDto setStartDate(LocalDate startDate) { this.startDate = startDate; return this; }

    public LocalDate getEndDate() { return endDate; }
    public ProjectDto setEndDate(LocalDate endDate) { this.endDate = endDate; return this; }

    public ProjectStatus getStatus() { return status; }
    public ProjectDto setStatus(ProjectStatus status) { this.status = status; return this; }

    public BigDecimal getBudget() { return budget; }
    public ProjectDto setBudget(BigDecimal budget) { this.budget = budget; return this; }
}
