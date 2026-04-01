package com.mobylab.springbackend.repository;

import com.mobylab.springbackend.entity.ContactPerson;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ContactPersonRepository extends JpaRepository<ContactPerson, UUID> {

    List<ContactPerson> findByCompanyId(UUID companyId);
}
