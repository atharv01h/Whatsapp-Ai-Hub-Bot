package com.whatsapp.aihub.controller;

import com.whatsapp.aihub.dto.ApiResponse;
import com.whatsapp.aihub.entity.Document;
import com.whatsapp.aihub.rag.RagService;
import com.whatsapp.aihub.repository.DocumentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/knowledge")
@RequiredArgsConstructor
public class KnowledgeController {

    private final RagService ragService;
    private final DocumentRepository documentRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<List<Document>>> listDocuments() {
        return ResponseEntity.ok(ApiResponse.ok(documentRepository.findAllByOrderByCreatedAtDesc()));
    }

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<Document>> upload(@RequestParam("file") MultipartFile file) {
        try {
            String contentType = file.getContentType();
            String filename = file.getOriginalFilename();
            if (filename == null) {
                return ResponseEntity.badRequest().body(ApiResponse.error("No filename provided"));
            }
            String ext = filename.contains(".") ? filename.substring(filename.lastIndexOf('.') + 1).toLowerCase() : "";
            if (!List.of("pdf", "docx", "doc", "txt", "md", "markdown").contains(ext)) {
                return ResponseEntity.badRequest().body(ApiResponse.error("Unsupported file type: " + ext));
            }
            Document doc = ragService.saveDocument(file);
            return ResponseEntity.ok(ApiResponse.ok("Document uploaded and processing started", doc));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(ApiResponse.error("Upload failed: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteDocument(@PathVariable Long id) {
        ragService.deleteDocument(id);
        return ResponseEntity.ok(ApiResponse.ok(null));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<String>> search(
            @RequestParam String query,
            @RequestParam(defaultValue = "3") int topK) {
        String context = ragService.retrieveContext(query, topK);
        return ResponseEntity.ok(ApiResponse.ok(context));
    }
}
