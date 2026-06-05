package com.whatsapp.aihub.rag;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.whatsapp.aihub.entity.Document;
import com.whatsapp.aihub.entity.DocumentChunk;
import com.whatsapp.aihub.repository.DocumentChunkRepository;
import com.whatsapp.aihub.repository.DocumentRepository;
import com.whatsapp.aihub.service.SettingService;
import dev.langchain4j.data.document.DocumentParser;
import dev.langchain4j.data.document.loader.FileSystemDocumentLoader;
import dev.langchain4j.data.document.parser.TextDocumentParser;
import dev.langchain4j.data.document.parser.apache.pdfbox.ApachePdfBoxDocumentParser;
import dev.langchain4j.data.document.parser.apache.poi.ApachePoiDocumentParser;
import dev.langchain4j.data.document.splitter.DocumentSplitters;
import dev.langchain4j.data.embedding.Embedding;
import dev.langchain4j.data.segment.TextSegment;
import dev.langchain4j.model.embedding.EmbeddingModel;
import dev.langchain4j.model.embedding.onnx.allminilml6v2.AllMiniLmL6V2EmbeddingModel;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RagService {

    private final DocumentRepository documentRepository;
    private final DocumentChunkRepository documentChunkRepository;
    private final SettingService settingService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private EmbeddingModel embeddingModel;
    private static final String DOCUMENTS_DIR = "./data/documents";

    @PostConstruct
    public void init() {
        try {
            embeddingModel = new AllMiniLmL6V2EmbeddingModel();
            log.info("Embedding model loaded: AllMiniLmL6V2");
        } catch (Exception e) {
            log.error("Failed to load embedding model: {}", e.getMessage());
        }
    }

    @Async
    @Transactional
    public void processDocument(Long documentId, String filePath, String fileType) {
        Document doc = documentRepository.findById(documentId).orElse(null);
        if (doc == null) return;

        try {
            Path path = Paths.get(filePath);
            DocumentParser parser = switch (fileType.toLowerCase()) {
                case "pdf" -> new ApachePdfBoxDocumentParser();
                case "docx", "doc" -> new ApachePoiDocumentParser();
                default -> new TextDocumentParser();
            };

            dev.langchain4j.data.document.Document langchainDoc =
                    FileSystemDocumentLoader.loadDocument(path, parser);

            List<TextSegment> segments = DocumentSplitters.recursive(500, 50)
                    .split(langchainDoc);

            documentChunkRepository.deleteByDocumentId(documentId);

            List<DocumentChunk> chunks = new ArrayList<>();
            for (int i = 0; i < segments.size(); i++) {
                TextSegment segment = segments.get(i);
                String content = segment.text();

                String embeddingJson = "[]";
                if (embeddingModel != null) {
                    try {
                        Embedding embedding = embeddingModel.embed(content).content();
                        embeddingJson = objectMapper.writeValueAsString(embedding.vectorAsList());
                    } catch (Exception e) {
                        log.warn("Failed to generate embedding for chunk {}: {}", i, e.getMessage());
                    }
                }

                chunks.add(DocumentChunk.builder()
                        .documentId(documentId)
                        .chunkIndex(i)
                        .content(content)
                        .embedding(embeddingJson)
                        .tokenCount(content.length() / 4)
                        .build());
            }

            documentChunkRepository.saveAll(chunks);

            doc.setChunkCount(chunks.size());
            doc.setStatus(Document.DocumentStatus.READY);
            documentRepository.save(doc);
            log.info("Processed document {}: {} chunks", documentId, chunks.size());

        } catch (Exception e) {
            log.error("Failed to process document {}: {}", documentId, e.getMessage(), e);
            doc.setStatus(Document.DocumentStatus.FAILED);
            doc.setErrorMessage(e.getMessage());
            documentRepository.save(doc);
        }
    }

    public String retrieveContext(String query, int topK) {
        if (embeddingModel == null) return "";

        try {
            Embedding queryEmbedding = embeddingModel.embed(query).content();
            float[] queryVector = queryEmbedding.vector();

            List<DocumentChunk> allChunks = documentChunkRepository.findAll();
            if (allChunks.isEmpty()) return "";

            List<Map.Entry<DocumentChunk, Double>> scored = new ArrayList<>();
            for (DocumentChunk chunk : allChunks) {
                if (chunk.getEmbedding() == null || chunk.getEmbedding().equals("[]")) continue;
                try {
                    List<Double> embeddingList = objectMapper.readValue(chunk.getEmbedding(),
                            objectMapper.getTypeFactory().constructCollectionType(List.class, Double.class));
                    double similarity = cosineSimilarity(queryVector, embeddingList);
                    scored.add(Map.entry(chunk, similarity));
                } catch (Exception e) {
                    log.warn("Failed to parse embedding for chunk {}: {}", chunk.getId(), e.getMessage());
                }
            }

            scored.sort((a, b) -> Double.compare(b.getValue(), a.getValue()));
            List<Map.Entry<DocumentChunk, Double>> topChunks = scored.stream()
                    .limit(topK).collect(Collectors.toList());

            if (topChunks.isEmpty()) return "";

            StringBuilder context = new StringBuilder("Relevant context from knowledge base:\n\n");
            for (int i = 0; i < topChunks.size(); i++) {
                context.append("--- Excerpt ").append(i + 1).append(" ---\n");
                context.append(topChunks.get(i).getKey().getContent()).append("\n\n");
            }
            return context.toString();

        } catch (Exception e) {
            log.error("RAG retrieval failed: {}", e.getMessage());
            return "";
        }
    }

    public Document saveDocument(MultipartFile file) throws IOException {
        String originalFilename = file.getOriginalFilename();
        String extension = getExtension(originalFilename);
        String storedFilename = UUID.randomUUID() + "." + extension;
        Path targetPath = Paths.get(DOCUMENTS_DIR, storedFilename);
        Files.createDirectories(targetPath.getParent());
        file.transferTo(targetPath.toFile());

        Document doc = documentRepository.save(Document.builder()
                .filename(storedFilename)
                .originalFilename(originalFilename)
                .filePath(targetPath.toAbsolutePath().toString())
                .fileType(extension)
                .fileSize(file.getSize())
                .status(Document.DocumentStatus.PROCESSING)
                .build());

        processDocument(doc.getId(), doc.getFilePath(), extension);
        return doc;
    }

    @Transactional
    public void deleteDocument(Long documentId) {
        documentRepository.findById(documentId).ifPresent(doc -> {
            try { Files.deleteIfExists(Paths.get(doc.getFilePath())); } catch (IOException e) { /* ignore */ }
            documentChunkRepository.deleteByDocumentId(documentId);
            documentRepository.delete(doc);
        });
    }

    private double cosineSimilarity(float[] a, List<Double> b) {
        if (a.length != b.size()) return 0;
        double dot = 0, normA = 0, normB = 0;
        for (int i = 0; i < a.length; i++) {
            dot += a[i] * b.get(i);
            normA += a[i] * a[i];
            normB += b.get(i) * b.get(i);
        }
        if (normA == 0 || normB == 0) return 0;
        return dot / (Math.sqrt(normA) * Math.sqrt(normB));
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) return "txt";
        return filename.substring(filename.lastIndexOf('.') + 1).toLowerCase();
    }
}
