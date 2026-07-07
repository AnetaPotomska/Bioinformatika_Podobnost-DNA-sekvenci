package vmm.dna.model;

import lombok.Data;

@Data
public class AlignmentResult {
    String targetSequence;
    private Alignment alignment;

    public AlignmentResult(String targetSequence, Alignment alignment) {
        this.targetSequence = targetSequence;
        this.alignment = alignment;
    }
}
