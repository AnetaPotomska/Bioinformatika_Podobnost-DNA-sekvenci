package vmm.dna.service;

import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.text.Normalizer;
import java.util.Objects;

@Service
public class FileService {
    public void canAccessResource(Resource resource, String errMessage) {
        if (!resource.exists()) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    errMessage
            );
        }
    }

    public String[] getFileList(Resource resource, String errMessage) throws IOException {
        String[] fileNames = Objects.requireNonNull(resource.getFile().list());

        if (fileNames.length == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, errMessage);
        }
        return fileNames;
    }

    public String sanitizeFileName(String fileName) {
        if (fileName == null || fileName.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File name cannot be null or empty");
        }

        // Normalized ascii
        String normalized = Normalizer.normalize(fileName, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");

        // Only abc, numbers and _,. are allowed
        String sanitized = normalized.replaceAll("[^a-zA-Z0-9._-]", "_");

        // Check if fileName doesn't have . where it don't belong
        sanitized = sanitized.replaceAll("^\\.+", "").replaceAll("\\.+$", "");

        if (sanitized.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Sanitized file name is empty after processing");
        }

        return sanitized;
    }

    public String readFile(Resource fileResource) throws IOException {
        return new String(fileResource.getInputStream().readAllBytes());
    }

    public Resource constructResource(String fileName) {
        return new ClassPathResource("data/" + fileName);
    }
}
