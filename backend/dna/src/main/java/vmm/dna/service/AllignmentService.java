package vmm.dna.service;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import vmm.dna.model.AlgoInput;
import vmm.dna.model.AlignmentResult;
import vmm.dna.model.CalculateRequest;
import vmm.dna.model.CalculateResponse;

import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

@Service
public abstract class AllignmentService {
    private final Parser parser;
    private final FileService fileService;

    public AllignmentService(Parser parser, FileService fileService) {
        this.parser = parser;
        this.fileService = fileService;
    }

    protected ArrayList<Integer> getMismatchIndexes(String query, String target) {
        if (query.length() != target.length()) {
            throw new Error("Output strings query and target, should have same length.");
        }
        ArrayList<Integer> mismatchIndexes = new ArrayList<>();

        int length = query.length();
        for (int i = 0; i < length; i++) {
            if (query.charAt(i) != target.charAt(i)) {
                mismatchIndexes.add(i);
            }
        }

        return mismatchIndexes;
    }

    abstract List<AlignmentResult> _algo(AlgoInput input);

    private void _calculate(AlgoInput input, CalculateResponse resp) {
        long startTime = System.nanoTime();

        resp.setResults(_algo(input));

        long endTime = System.nanoTime();

        long duration = endTime - startTime;
        resp.setExecutionTime(duration / 1_000_000.0); // in ms
    }

    private List<String> _parseDBData(CalculateRequest rq) throws IOException {
        String datasetName = fileService.sanitizeFileName(rq.getDatasetSpecification().getDatasetName());
        Resource fileResource = fileService.constructResource(datasetName);
        String allData = fileService.readFile(fileResource);
        return parser.parseAllData(allData, rq.getDatasetSpecification().getMaxNumOfData(), rq.getDatasetSpecification().getFirstNCharacters());
    }

    private String _parseInitSeq(String inputSeq) {
        return parser.parseTillFirstComment(inputSeq);
    }

    public CalculateResponse calculate(CalculateRequest rq) {
        CalculateResponse resp = new CalculateResponse();
        resp.setQuerySequence(_parseInitSeq(rq.getInputSequence()));
        try {
            List<String> data = _parseDBData(rq);
            AlgoInput input = new AlgoInput(data, resp.getQuerySequence(), rq.getAlgoSpecification());
            _calculate(input, resp);
        } catch (IOException e) {
            throw new ResponseStatusException(
                    HttpStatus.INTERNAL_SERVER_ERROR,
                    e.getMessage(),
                    e
            );
        }
        return resp;
    }

    protected enum Direction {
        DIAGONAL, UP, LEFT
    }
}
