package vmm.dna.model;

import lombok.Data;

@Data
public class DatasetSpecification {
    private String datasetName;
    private int maxNumOfData;
    private int firstNCharacters;
}
