package com.mobylab.springbackend.controller;

import com.mobylab.springbackend.entity.Role;
import com.mobylab.springbackend.entity.User;
import com.mobylab.springbackend.exception.BadRequestException;
import com.mobylab.springbackend.exception.ResourceNotFoundException;
import com.mobylab.springbackend.repository.RoleRepository;
import com.mobylab.springbackend.repository.UserRepository;
import com.mobylab.springbackend.service.dto.PageResponseDto;
import com.mobylab.springbackend.service.dto.UserCreateDto;
import com.mobylab.springbackend.service.dto.UserResponseDto;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/users")
public class UserController implements SecuredRestController {

    private static final Logger logger = LoggerFactory.getLogger(UserController.class);

    private static final Map<String, String> ROLE_MAP = Map.of(
            "Admin", "ADMIN",
            "Personnel", "USER",
            "Client", "VIEWER"
    );

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @GetMapping
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<PageResponseDto<UserResponseDto>> getUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int pageSize,
            @RequestParam(required = false) String search) {
        logger.info("Request to get users, page={}, pageSize={}", page, pageSize);

        Page<User> userPage;
        if (search != null && !search.isBlank()) {
            userPage = userRepository.findAll(
                    PageRequest.of(page, pageSize, Sort.by("username").ascending()));
        } else {
            userPage = userRepository.findAll(
                    PageRequest.of(page, pageSize, Sort.by("username").ascending()));
        }

        List<UserResponseDto> content = userPage.getContent().stream()
                .map(this::toResponseDto)
                .collect(Collectors.toList());

        PageResponseDto<UserResponseDto> response = new PageResponseDto<UserResponseDto>()
                .setContent(content)
                .setPage(userPage.getNumber())
                .setPageSize(userPage.getSize())
                .setTotalElements(userPage.getTotalElements())
                .setTotalPages(userPage.getTotalPages());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<UserResponseDto> getUserById(@PathVariable UUID id) {
        logger.info("Request to get user {}", id);
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User with id " + id + " not found"));
        return ResponseEntity.ok(toResponseDto(user));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<UserResponseDto> createUser(@RequestBody UserCreateDto dto) {
        logger.info("Request to create user {}", dto.getEmail());

        if (userRepository.existsUserByEmail(dto.getEmail())) {
            throw new BadRequestException("Email is already used");
        }

        String roleName = ROLE_MAP.getOrDefault(dto.getRole(), "VIEWER");
        Role role = roleRepository.findRoleByName(roleName)
                .orElseThrow(() -> new ResourceNotFoundException("Role " + roleName + " not found"));

        List<Role> roles = new ArrayList<>();
        roles.add(role);

        User user = new User()
                .setUsername(dto.getName())
                .setEmail(dto.getEmail())
                .setPassword(passwordEncoder.encode(dto.getPassword()))
                .setRoles(roles);

        user = userRepository.save(user);
        return new ResponseEntity<>(toResponseDto(user), HttpStatus.CREATED);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<Void> deleteUser(@PathVariable UUID id) {
        logger.info("Request to delete user {}", id);
        if (!userRepository.existsById(id)) {
            throw new ResourceNotFoundException("User with id " + id + " not found");
        }
        userRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private UserResponseDto toResponseDto(User user) {
        String roleName = user.getRoles() != null && !user.getRoles().isEmpty()
                ? user.getRoles().get(0).getName()
                : "VIEWER";
        return new UserResponseDto()
                .setId(user.getId())
                .setName(user.getUsername())
                .setEmail(user.getEmail())
                .setRole(roleName);
    }
}
