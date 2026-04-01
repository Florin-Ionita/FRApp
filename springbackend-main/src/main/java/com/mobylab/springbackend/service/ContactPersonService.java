package com.mobylab.springbackend.service;

import com.mobylab.springbackend.entity.Company;
import com.mobylab.springbackend.entity.ContactPerson;
import com.mobylab.springbackend.exception.ResourceNotFoundException;
import com.mobylab.springbackend.repository.CompanyRepository;
import com.mobylab.springbackend.repository.ContactPersonRepository;
import com.mobylab.springbackend.service.dto.ContactPersonDto;
import com.mobylab.springbackend.service.dto.ContactPersonResponseDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@Transactional
public class ContactPersonService {

    @Autowired
    private ContactPersonRepository contactPersonRepository;
    @Autowired
    private CompanyRepository companyRepository;

    public List<ContactPersonResponseDto> getContactsByCompanyId(UUID companyId) {
        if (!companyRepository.existsById(companyId)) {
            throw new ResourceNotFoundException("Company with id " + companyId + " not found");
        }
        return contactPersonRepository.findByCompanyId(companyId).stream()
                .map(this::toResponseDto)
                .collect(Collectors.toList());
    }

    public ContactPersonResponseDto getContactById(UUID companyId, UUID id) {
        ContactPerson contact = contactPersonRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contact person with id " + id + " not found"));
        return toResponseDto(contact);
    }

    public ContactPersonResponseDto createContact(UUID companyId, ContactPersonDto dto) {
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Company with id " + companyId + " not found"));
        ContactPerson contact = new ContactPerson()
                .setCompany(company)
                .setFirstName(dto.getFirstName())
                .setLastName(dto.getLastName())
                .setEmail(dto.getEmail())
                .setPhone(dto.getPhone())
                .setPosition(dto.getPosition());
        contact = contactPersonRepository.save(contact);
        return toResponseDto(contact);
    }

    public ContactPersonResponseDto updateContact(UUID companyId, UUID id, ContactPersonDto dto) {
        ContactPerson contact = contactPersonRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contact person with id " + id + " not found"));
        contact.setFirstName(dto.getFirstName())
               .setLastName(dto.getLastName())
               .setEmail(dto.getEmail())
               .setPhone(dto.getPhone())
               .setPosition(dto.getPosition());
        contact = contactPersonRepository.save(contact);
        return toResponseDto(contact);
    }

    public void deleteContact(UUID companyId, UUID id) {
        if (!contactPersonRepository.existsById(id)) {
            throw new ResourceNotFoundException("Contact person with id " + id + " not found");
        }
        contactPersonRepository.deleteById(id);
    }

    private ContactPersonResponseDto toResponseDto(ContactPerson contact) {
        return new ContactPersonResponseDto()
                .setId(contact.getId())
                .setFirstName(contact.getFirstName())
                .setLastName(contact.getLastName())
                .setEmail(contact.getEmail())
                .setPhone(contact.getPhone())
                .setPosition(contact.getPosition())
                .setCompanyId(contact.getCompany().getId())
                .setCompanyName(contact.getCompany().getName());
    }
}
