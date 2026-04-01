package com.mobylab.springbackend.controller;

import com.mobylab.springbackend.service.ProjectService;
import com.mobylab.springbackend.service.dto.PageResponseDto;
import com.mobylab.springbackend.service.dto.ProjectDto;
import com.mobylab.springbackend.service.dto.ProjectResponseDto;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/projects")
public class ProjectController implements SecuredRestController {

    private static final Logger logger = LoggerFactory.getLogger(ProjectController.class);

    @Autowired
    private ProjectService projectService;

    @GetMapping
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<PageResponseDto<ProjectResponseDto>> getProjects(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String search) {
        logger.info("Request to get projects, page={}, pageSize={}, search={}", page, pageSize, search);
        return ResponseEntity.ok(projectService.getProjects(page, pageSize, search));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<ProjectResponseDto> getProjectById(@PathVariable UUID id) {
        logger.info("Request to get project with id {}", id);
        return ResponseEntity.ok(projectService.getProjectById(id));
    }

    @GetMapping("/top")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<List<ProjectResponseDto>> getTopProjects(@RequestParam(defaultValue = "5") int limit) {
        logger.info("Request to get top {} projects", limit);
        return ResponseEntity.ok(projectService.getTopProjects(limit));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER')")
    public ResponseEntity<ProjectResponseDto> createProject(@Valid @RequestBody ProjectDto projectDto) {
        logger.info("Request to create project {}", projectDto.getName());
        return new ResponseEntity<>(projectService.createProject(projectDto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER')")
    public ResponseEntity<ProjectResponseDto> updateProject(@PathVariable UUID id, @Valid @RequestBody ProjectDto projectDto) {
        logger.info("Request to update project with id {}", id);
        return ResponseEntity.ok(projectService.updateProject(id, projectDto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER')")
    public ResponseEntity<Void> deleteProject(@PathVariable UUID id) {
        logger.info("Request to delete project with id {}", id);
        projectService.deleteProject(id);
        return ResponseEntity.noContent().build();
    }
}
