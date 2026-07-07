package vmm.dna.model;

import lombok.Data;

import java.util.ArrayList;

@Data
public class Alignment {
    private String query;
    private String target;
    private ArrayList<Integer> mismatchIndexes;
    private int score;


    public Alignment(String query, String target, int score) {
        this.query = query;
        this.target = target;
        this.score = score;
    }
}
