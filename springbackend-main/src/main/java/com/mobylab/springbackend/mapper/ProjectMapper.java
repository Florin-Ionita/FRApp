package com.mobylab.springbackend.mapper;

import com.mobylab.springbackend.entity.Project;
import com.mobylab.springbackend.entity.User;
import com.mobylab.springbackend.service.dto.ProjectDto;
import com.mobylab.springbackend.service.dto.ProjectResponseDto;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.Timestamp;
import java.time.Instant;

@Component
public class ProjectMapper {

    public ProjectResponseDto toResponseDto(Project project, BigDecimal totalRaised) {
        BigDecimal raised = totalRaised != null ? totalRaised : BigDecimal.ZERO;
        Double percent = project.getGoalAmount().compareTo(BigDecimal.ZERO) > 0
                ? raised.multiply(BigDecimal.valueOf(100)).divide(project.getGoalAmount(), 2, RoundingMode.HALF_UP).doubleValue()
                : 0.0;

        return new ProjectResponseDto()
                .setId(project.getId())
                .setName(project.getName())
                .setDescription(project.getDescription())
                .setGoalAmount(project.getGoalAmount())
                .setBudget(project.getBudget())
                .setTotalRaised(raised)
                .setPercentComplete(percent)
                .setStatus(project.getStatus().name())
                .setStartDate(project.getStartDate())
                .setEndDate(project.getEndDate())
                .setManagerName(project.getManager() != null ? project.getManager().getUsername() : null)
                .setCreatedAt(project.getCreatedAt());
    }

    public Project toEntity(ProjectDto dto, User manager) {
        return new Project()
                .setName(dto.getName())
                .setDescription(dto.getDescription())
                .setGoalAmount(dto.getGoalAmount())
                .setBudget(dto.getBudget())
                .setStartDate(dto.getStartDate())
                .setEndDate(dto.getEndDate())
                .setStatus(dto.getStatus())
                .setManager(manager)
                .setCreatedAt(Timestamp.from(Instant.now()));
    }

    public void updateEntity(Project project, ProjectDto dto) {
        project.setName(dto.getName())
               .setDescription(dto.getDescription())
               .setGoalAmount(dto.getGoalAmount())
               .setBudget(dto.getBudget())
               .setStartDate(dto.getStartDate())
               .setEndDate(dto.getEndDate())
               .setStatus(dto.getStatus());
    }
}
