package vmm.dna.service;

import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import vmm.dna.model.DatasetResponse;

import java.io.IOException;
import java.util.Arrays;
import java.util.Comparator;

@Service
public class DatasetService {
    private final FileService fileService;

    public DatasetService(FileService fileService) {
        this.fileService = fileService;
    }

    public DatasetResponse[] getDatasets() {
        try {
            Resource resource = new ClassPathResource("data/");
            fileService.canAccessResource(resource, "Dataset directory not accessible");

            String[] fileNames = fileService.getFileList(resource, "No datasets found");

            DatasetResponse[] datasets = new DatasetResponse[fileNames.length];
            for (int i = 0; i < fileNames.length; i++) {
                String fileName = fileNames[i];
                Resource fileResource = fileService.constructResource(fileName);
                fileService.canAccessResource(resource, "Dataset file not accessible");
                String content = fileService.readFile(fileResource);
                datasets[i] = new DatasetResponse(fileNames[i], content);
            }

            Arrays.sort(datasets, Comparator.comparing(DatasetResponse::getName));
            return datasets;
        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    e.getMessage(),
                    e
            );
        }
    }
}
