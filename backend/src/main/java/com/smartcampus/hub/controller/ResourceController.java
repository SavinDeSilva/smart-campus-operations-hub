package com.smartcampus.hub.controller;

import com.smartcampus.hub.dto.resource.ResourceRequest;
import com.smartcampus.hub.model.Resource;
import com.smartcampus.hub.service.ResourceService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

import java.util.List;

@RestController
@RequestMapping("/api/resources")
public class ResourceController {
  private final ResourceService resourceService;

  public ResourceController(ResourceService resourceService) {
    this.resourceService = resourceService;
  }

  @GetMapping
  public List<Resource> all(
      @RequestParam(required = false) String type,
      @RequestParam(required = false) Integer minCapacity,
      @RequestParam(required = false) String location
  ) {
    return resourceService.findAll(type, minCapacity, location);
  }

  @GetMapping("/{id}")
  public Resource byId(@PathVariable Long id) {
    return resourceService.getById(id);
  }

  @PostMapping
  @PreAuthorize("hasAnyRole('ADMIN','TECHNICIAN')")
  public Resource create(@Valid @RequestBody ResourceRequest request) {
    return resourceService.create(request);
  }

  @PostMapping("/image")
  @PreAuthorize("hasAnyRole('ADMIN','TECHNICIAN')")
  public Map<String, String> uploadImage(@RequestParam("file") MultipartFile file) throws IOException {
    String path = resourceService.uploadImage(file);
    return Map.of("path", path);
  }

  @PutMapping("/{id}")
  @PreAuthorize("hasAnyRole('ADMIN','TECHNICIAN')")
  public Resource update(@PathVariable Long id, @Valid @RequestBody ResourceRequest request) {
    return resourceService.update(id, request);
  }

  @DeleteMapping("/{id}")
  @PreAuthorize("hasRole('ADMIN')")
  public void delete(@PathVariable Long id) {
    resourceService.delete(id);
  }
}

