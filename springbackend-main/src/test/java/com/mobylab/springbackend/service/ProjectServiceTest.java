package com.mobylab.springbackend.service;

import com.mobylab.springbackend.entity.Project;
import com.mobylab.springbackend.exception.ResourceNotFoundException;
import com.mobylab.springbackend.mapper.ProjectMapper;
import com.mobylab.springbackend.repository.DonationRepository;
import com.mobylab.springbackend.repository.ProjectRepository;
import com.mobylab.springbackend.repository.UserRepository;
import com.mobylab.springbackend.service.dto.ProjectResponseDto;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProjectServiceTest {

    @Mock
    private ProjectRepository projectRepository;
    @Mock
    private DonationRepository donationRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private ProjectMapper projectMapper;

    @InjectMocks
    private ProjectService projectService;

    @Test
    void getProjectById_shouldReturnProject() {
        UUID id = UUID.randomUUID();
        Project project = new Project().setName("Test Project");
        ProjectResponseDto dto = new ProjectResponseDto().setName("Test Project");
        BigDecimal totalRaised = new BigDecimal("5000");

        when(projectRepository.findById(id)).thenReturn(Optional.of(project));
        when(donationRepository.getTotalRaisedByProject(id)).thenReturn(totalRaised);
        when(projectMapper.toResponseDto(project, totalRaised)).thenReturn(dto);

        ProjectResponseDto result = projectService.getProjectById(id);

        assertNotNull(result);
        assertEquals("Test Project", result.getName());
    }

    @Test
    void getProjectById_shouldThrowWhenNotFound() {
        UUID id = UUID.randomUUID();
        when(projectRepository.findById(id)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> projectService.getProjectById(id));
    }

    @Test
    void deleteProject_shouldDeleteWhenExists() {
        UUID id = UUID.randomUUID();
        when(projectRepository.existsById(id)).thenReturn(true);

        projectService.deleteProject(id);

        verify(projectRepository).deleteById(id);
    }

    @Test
    void deleteProject_shouldThrowWhenNotExists() {
        UUID id = UUID.randomUUID();
        when(projectRepository.existsById(id)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> projectService.deleteProject(id));
    }
}
