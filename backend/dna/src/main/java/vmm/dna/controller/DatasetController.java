package vmm.dna.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import vmm.dna.model.DatasetResponse;
import vmm.dna.service.DatasetService;

@RestController
@RequestMapping(path = "/dataset")
@CrossOrigin("http://localhost:8080")
public class DatasetController {
    private final DatasetService datasetService;

    public DatasetController(DatasetService datasetService) {
        this.datasetService = datasetService;
    }

    @GetMapping
    public ResponseEntity<DatasetResponse[]> getDatasets() {
        DatasetResponse[] datasets = datasetService.getDatasets();
        return ResponseEntity.ok(datasets);
    }
}
