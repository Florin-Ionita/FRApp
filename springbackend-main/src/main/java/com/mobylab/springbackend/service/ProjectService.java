package com.mobylab.springbackend.service;

import com.mobylab.springbackend.entity.Project;
import com.mobylab.springbackend.entity.User;
import com.mobylab.springbackend.exception.ResourceNotFoundException;
import com.mobylab.springbackend.mapper.ProjectMapper;
import com.mobylab.springbackend.repository.DonationRepository;
import com.mobylab.springbackend.repository.ProjectRepository;
import com.mobylab.springbackend.repository.UserRepository;
import com.mobylab.springbackend.service.dto.PageResponseDto;
import com.mobylab.springbackend.service.dto.ProjectDto;
import com.mobylab.springbackend.service.dto.ProjectResponseDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class ProjectService {

    @Autowired
    private ProjectRepository projectRepository;
    @Autowired
    private DonationRepository donationRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private ProjectMapper projectMapper;

    public PageResponseDto<ProjectResponseDto> getProjects(int page, int pageSize, String search) {
        Pageable pageable = PageRequest.of(page, pageSize, Sort.by("name").ascending());
        Page<Project> projectPage;

        if (search != null && !search.isBlank()) {
            projectPage = projectRepository.searchProjects(search, pageable);
        } else {
            projectPage = projectRepository.findAll(pageable);
        }

        var content = projectPage.getContent().stream()
                .map(p -> {
                    BigDecimal totalRaised = donationRepository.getTotalRaisedByProject(p.getId());
                    return projectMapper.toResponseDto(p, totalRaised);
                })
                .collect(Collectors.toList());

        return new PageResponseDto<ProjectResponseDto>()
                .setContent(content)
                .setPage(projectPage.getNumber())
                .setPageSize(projectPage.getSize())
                .setTotalElements(projectPage.getTotalElements())
                .setTotalPages(projectPage.getTotalPages());
    }

    public ProjectResponseDto getProjectById(UUID id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project with id " + id + " not found"));
        BigDecimal totalRaised = donationRepository.getTotalRaisedByProject(id);
        return projectMapper.toResponseDto(project, totalRaised);
    }

    public ProjectResponseDto createProject(ProjectDto dto) {
        UserDetails userDetails = (UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User manager = userRepository.findUserByEmail(userDetails.getUsername()).orElse(null);
        Project project = projectMapper.toEntity(dto, manager);
        project = projectRepository.save(project);
        return projectMapper.toResponseDto(project, BigDecimal.ZERO);
    }

    public ProjectResponseDto updateProject(UUID id, ProjectDto dto) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project with id " + id + " not found"));
        projectMapper.updateEntity(project, dto);
        project = projectRepository.save(project);
        BigDecimal totalRaised = donationRepository.getTotalRaisedByProject(id);
        return projectMapper.toResponseDto(project, totalRaised);
    }

    public void deleteProject(UUID id) {
        if (!projectRepository.existsById(id)) {
            throw new ResourceNotFoundException("Project with id " + id + " not found");
        }
        projectRepository.deleteById(id);
    }

    public List<ProjectResponseDto> getTopProjects(int limit) {
        Pageable pageable = PageRequest.of(0, limit);
        return projectRepository.findTopProjectsByDonations(pageable).stream()
                .map(row -> new ProjectResponseDto()
                        .setId((UUID) row[0])
                        .setName((String) row[1])
                        .setTotalRaised((BigDecimal) row[2]))
                .collect(Collectors.toList());
    }
}
