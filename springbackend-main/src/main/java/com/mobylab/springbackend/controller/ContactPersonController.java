package com.mobylab.springbackend.controller;

import com.mobylab.springbackend.service.ContactPersonService;
import com.mobylab.springbackend.service.dto.ContactPersonDto;
import com.mobylab.springbackend.service.dto.ContactPersonResponseDto;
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
@RequestMapping("/api/v1/companies/{companyId}/contacts")
public class ContactPersonController implements SecuredRestController {

    private static final Logger logger = LoggerFactory.getLogger(ContactPersonController.class);

    @Autowired
    private ContactPersonService contactPersonService;

    @GetMapping
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<List<ContactPersonResponseDto>> getContacts(@PathVariable UUID companyId) {
        logger.info("Request to get contacts for company {}", companyId);
        return ResponseEntity.ok(contactPersonService.getContactsByCompanyId(companyId));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER') or hasAuthority('USER') or hasAuthority('VIEWER')")
    public ResponseEntity<ContactPersonResponseDto> getContact(@PathVariable UUID companyId, @PathVariable UUID id) {
        logger.info("Request to get contact {} for company {}", id, companyId);
        return ResponseEntity.ok(contactPersonService.getContactById(companyId, id));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER')")
    public ResponseEntity<ContactPersonResponseDto> createContact(@PathVariable UUID companyId, @Valid @RequestBody ContactPersonDto dto) {
        logger.info("Request to create contact for company {}", companyId);
        return new ResponseEntity<>(contactPersonService.createContact(companyId, dto), HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER')")
    public ResponseEntity<ContactPersonResponseDto> updateContact(@PathVariable UUID companyId, @PathVariable UUID id, @Valid @RequestBody ContactPersonDto dto) {
        logger.info("Request to update contact {} for company {}", id, companyId);
        return ResponseEntity.ok(contactPersonService.updateContact(companyId, id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('ADMIN') or hasAuthority('MANAGER')")
    public ResponseEntity<Void> deleteContact(@PathVariable UUID companyId, @PathVariable UUID id) {
        logger.info("Request to delete contact {} for company {}", id, companyId);
        contactPersonService.deleteContact(companyId, id);
        return ResponseEntity.noContent().build();
    }
}
