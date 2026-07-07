package vmm.dna.model;

import lombok.Data;

@Data
public class CalculateRequest {
    private String inputSequence;
    private DatasetSpecification datasetSpecification;
    private AlgoSpecification algoSpecification;
}
