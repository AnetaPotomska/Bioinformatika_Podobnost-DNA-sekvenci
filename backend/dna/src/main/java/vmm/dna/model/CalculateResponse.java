package vmm.dna.model;

import lombok.Data;

import java.util.List;

@Data
public class CalculateResponse {
    // Result list
    private List<AlignmentResult> results;
    // Parsed from requested sequence
    private String querySequence;
    // How long for calculation [ms]
    private double executionTime;
}
