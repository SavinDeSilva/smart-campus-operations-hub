package com.smartcampus.hub.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.file.Path;

@RestController
@RequestMapping("/api/files")
public class FileController {
  @Value("${app.upload-dir:uploads}")
  private String uploadDir;

  @GetMapping("/{folder}/{filename}")
  @PreAuthorize("isAuthenticated()")
  public ResponseEntity<Resource> getFile(@PathVariable String folder, @PathVariable String filename) {
    if (!"tickets".equals(folder) && !"resources".equals(folder)) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
    }
    Path path = Path.of(uploadDir, folder, filename).normalize();
    Path root = Path.of(uploadDir).normalize();
    if (!path.startsWith(root)) {
      return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
    }
    Resource file = new FileSystemResource(path);
    if (!file.exists()) {
      return ResponseEntity.notFound().build();
    }
    return ResponseEntity.ok(file);
  }
}

