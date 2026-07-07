package vmm.dna.model;

import lombok.Data;

@Data
public class DatasetResponse {
    private String name;
    private String content;

    public DatasetResponse(String name, String content) {
        this.name = name;
        this.content = content;
    }
}
