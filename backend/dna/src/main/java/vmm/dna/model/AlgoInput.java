package vmm.dna.model;

import lombok.Data;

import java.util.List;

@Data
public class AlgoInput {
    List<String> targetData;
    private String querySequence;
    private AlgoSpecification algoSpecification;

    public AlgoInput(List<String> targetData, String querySequence, AlgoSpecification algoSpecification) {
        this.targetData = targetData;
        this.querySequence = querySequence;
        this.algoSpecification = algoSpecification;
    }
}
