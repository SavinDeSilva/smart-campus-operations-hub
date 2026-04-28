package com.smartcampus.hub.service;

import com.smartcampus.hub.dto.resource.ResourceRequest;
import com.smartcampus.hub.exception.BadRequestException;
import com.smartcampus.hub.exception.NotFoundException;
import com.smartcampus.hub.model.Resource;
import com.smartcampus.hub.repository.ResourceRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class ResourceService {
  private final ResourceRepository resourceRepository;
  @Value("${app.upload-dir:uploads}")
  private String uploadDir;
  private static final long MAX_IMAGE_BYTES = 5L * 1024 * 1024;
  private static final Set<String> ALLOWED_IMAGE_TYPES = Set.of("image/jpeg", "image/png", "image/webp");

  public ResourceService(ResourceRepository resourceRepository) {
    this.resourceRepository = resourceRepository;
  }

  public List<Resource> findAll(String type, Integer minCapacity, String location) {
    Specification<Resource> spec = (root, query, cb) -> {
      List<Predicate> predicates = new ArrayList<>();
      if (type != null && !type.isBlank()) {
        predicates.add(cb.equal(cb.lower(root.get("type")), type.toLowerCase()));
      }
      if (minCapacity != null) {
        predicates.add(cb.greaterThanOrEqualTo(root.get("capacity"), minCapacity));
      }
      if (location != null && !location.isBlank()) {
        predicates.add(cb.like(cb.lower(root.get("location")), "%" + location.toLowerCase() + "%"));
      }
      return cb.and(predicates.toArray(new Predicate[0]));
    };
    return resourceRepository.findAll(spec);
  }

  public Resource create(ResourceRequest req) {
    Resource resource = new Resource();
    apply(req, resource);
    return resourceRepository.save(resource);
  }

  public Resource update(Long id, ResourceRequest req) {
    Resource resource = resourceRepository.findById(id).orElseThrow(() -> new NotFoundException("Resource not found"));
    apply(req, resource);
    return resourceRepository.save(resource);
  }

  public void delete(Long id) {
    if (!resourceRepository.existsById(id)) {
      throw new NotFoundException("Resource not found");
    }
    resourceRepository.deleteById(id);
  }

  public Resource getById(Long id) {
    return resourceRepository.findById(id).orElseThrow(() -> new NotFoundException("Resource not found"));
  }

  public String uploadImage(MultipartFile file) throws IOException {
    if (file == null || file.isEmpty()) {
      throw new BadRequestException("Image file is required");
    }
    if (file.getSize() > MAX_IMAGE_BYTES) {
      throw new BadRequestException("Image size cannot exceed 5MB");
    }
    if (file.getContentType() == null || !ALLOWED_IMAGE_TYPES.contains(file.getContentType())) {
      throw new BadRequestException("Only jpg, png, and webp images are allowed");
    }

    Path dir = Path.of(uploadDir, "resources");
    Files.createDirectories(dir);
    String originalName = file.getOriginalFilename() == null ? "resource-image" : file.getOriginalFilename();
    String safeName = originalName.replaceAll("[\\\\/\\s]+", "_").replaceAll("[^a-zA-Z0-9._-]", "");
    if (safeName.isBlank()) {
      safeName = "resource-image";
    }
    String filename = UUID.randomUUID() + "_" + safeName;
    Path path = dir.resolve(filename);
    Files.copy(file.getInputStream(), path, StandardCopyOption.REPLACE_EXISTING);
    return "resources/" + filename;
  }

  private void apply(ResourceRequest req, Resource resource) {
    if (!req.availableFrom().isBefore(req.availableTo())) {
      throw new BadRequestException("availableFrom must be before availableTo");
    }
    resource.setName(req.name());
    resource.setType(req.type());
    resource.setCapacity(req.capacity());
    resource.setLocation(req.location());
    resource.setImagePath(req.imagePath() == null || req.imagePath().isBlank() ? null : req.imagePath().trim());
    resource.setAvailability(req.availability());
    resource.setStatus(req.status());
    resource.setAvailableFrom(req.availableFrom());
    resource.setAvailableTo(req.availableTo());
  }
}

