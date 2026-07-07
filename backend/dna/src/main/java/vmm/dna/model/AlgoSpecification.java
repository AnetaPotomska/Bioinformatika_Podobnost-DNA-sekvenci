package vmm.dna.model;

import lombok.Data;

@Data
public class AlgoSpecification {
    private int maxNeighbors;
    private int minScoreThreshold;
    private int matchScore = 1;
    private int mismatchScore = -1;
    private int indelScore = -2;
}
