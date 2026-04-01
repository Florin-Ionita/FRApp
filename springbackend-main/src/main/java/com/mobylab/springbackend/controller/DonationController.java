package com.mobylab.springbackend.controller;

import com.mobylab.springbackend.service.DonationService;
import com.mobylab.springbackend.service.dto.DonationDto;
import com.mobylab.springbackend.service.dto.DonationResponseDto;
import com.mobylab.springbackend.service.dto.PageResponseDto;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/donations")
public class DonationController implements SecuredRestController {

    private static final Logger logger = LoggerFactory.getLogger(DonationController.class);

    @Autowired
    private DonationService donationService;

    @GetMapping
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<PageResponseDto<DonationResponseDto>> getDonations(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        logger.info("Request to get donations, page={}, pageSize={}", page, pageSize);
        return ResponseEntity.ok(donationService.getDonations(page, pageSize));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<DonationResponseDto> getDonationById(@PathVariable UUID id) {
        logger.info("Request to get donation with id {}", id);
        return ResponseEntity.ok(donationService.getDonationById(id));
    }

    @GetMapping("/by-project/{projectId}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<PageResponseDto<DonationResponseDto>> getDonationsByProject(
            @PathVariable UUID projectId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        logger.info("Request to get donations for project {}", projectId);
        return ResponseEntity.ok(donationService.getDonationsByProject(projectId, page, pageSize));
    }

    @GetMapping("/by-company/{companyId}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<PageResponseDto<DonationResponseDto>> getDonationsByCompany(
            @PathVariable UUID companyId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int pageSize) {
        logger.info("Request to get donations from company {}", companyId);
        return ResponseEntity.ok(donationService.getDonationsByCompany(companyId, page, pageSize));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER')")
    public ResponseEntity<DonationResponseDto> createDonation(@Valid @RequestBody DonationDto donationDto) {
        logger.info("Request to create donation");
        return new ResponseEntity<>(donationService.createDonation(donationDto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER')")
    public ResponseEntity<DonationResponseDto> updateDonation(@PathVariable UUID id, @Valid @RequestBody DonationDto donationDto) {
        logger.info("Request to update donation with id {}", id);
        return ResponseEntity.ok(donationService.updateDonation(id, donationDto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER')")
    public ResponseEntity<Void> deleteDonation(@PathVariable UUID id) {
        logger.info("Request to delete donation with id {}", id);
        donationService.deleteDonation(id);
        return ResponseEntity.noContent().build();
    }
}
