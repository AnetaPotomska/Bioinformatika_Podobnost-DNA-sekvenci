package vmm.dna.service;

import lombok.Data;
import org.springframework.stereotype.Service;
import vmm.dna.model.AlgoInput;
import vmm.dna.model.Alignment;
import vmm.dna.model.AlignmentResult;

import java.util.ArrayList;
import java.util.List;

@Service
public class LocalAlignmentService extends AllignmentService {
    public LocalAlignmentService(Parser parser, FileService fileService) {
        super(parser, fileService);
    }

    // Local method: Smith-Waterman
    @Override
    List<AlignmentResult> _algo(AlgoInput input) {
        List<AlignmentResult> results = new ArrayList<>();
        List<String> targetData = input.getTargetData();
        String querySequence = input.getQuerySequence();
        int threshold = input.getAlgoSpecification().getMinScoreThreshold();

        for (String targetSequence : targetData) {
            InitializedAlignment initializedAlignment = createMatrices(input, targetSequence);

            int[][] similarityMatrix = initializedAlignment.similarityMatrix;
            int m = similarityMatrix.length;
            int n = similarityMatrix[0].length;

            // Identify cells that meet the threshold
            for (int i = 1; i < m; i++) {
                for (int j = 1; j < n; j++) {
                    int score = similarityMatrix[i][j];
                    if (score >= threshold) {
                        Alignment alignment = traceBack(querySequence, targetSequence, initializedAlignment, i, j);
                        alignment.setMismatchIndexes(getMismatchIndexes(alignment.getQuery(), alignment.getTarget()));
                        results.add(new AlignmentResult(targetSequence, alignment));
                    }
                }
            }
        }

        // Sort and limit results
        results.sort((r1, r2) -> Integer.compare(r2.getAlignment().getScore(), r1.getAlignment().getScore()));
        return results.stream().limit(input.getAlgoSpecification().getMaxNeighbors()).toList();
    }

    private Alignment traceBack(String querySequence, String targetSequence, InitializedAlignment initializedAlignment, int i, int j) {
        AllignmentService.Direction[][] traceMatrix = initializedAlignment.traceMatrix;
        int[][] similarityMatrix = initializedAlignment.similarityMatrix;

        // Initialize alignment strings
        StringBuilder queryAlignment = new StringBuilder();
        StringBuilder targetAlignment = new StringBuilder();

        int score = similarityMatrix[i][j];

        // Traceback until a zero score is encountered
        while (similarityMatrix[i][j] != 0) {
            Direction direction = traceMatrix[i][j];
            if (direction == Direction.DIAGONAL) {
                queryAlignment.insert(0, querySequence.charAt(i - 1));
                targetAlignment.insert(0, targetSequence.charAt(j - 1));
                i--;
                j--;
            } else if (direction == Direction.UP) {
                queryAlignment.insert(0, querySequence.charAt(i - 1));
                targetAlignment.insert(0, "-");
                i--;
            } else if (direction == Direction.LEFT) {
                queryAlignment.insert(0, "-");
                targetAlignment.insert(0, targetSequence.charAt(j - 1));
                j--;
            }
        }

        return new Alignment(queryAlignment.toString(), targetAlignment.toString(), score);
    }

    private InitializedAlignment createMatrices(AlgoInput input, String targetSequence) {
        int matchScore = input.getAlgoSpecification().getMatchScore();
        int mismatchScore = input.getAlgoSpecification().getMismatchScore();
        int indelScore = input.getAlgoSpecification().getIndelScore();
        String querySequence = input.getQuerySequence();

        int m = querySequence.length();
        int n = targetSequence.length();

        int[][] similarityMatrix = new int[m + 1][n + 1];
        Direction[][] traceMatrix = new Direction[m + 1][n + 1];

        // Initialize similarityMatrix
        for (int i = 0; i <= m; i++) {
            similarityMatrix[i][0] = 0;
            traceMatrix[i][0] = Direction.UP;
        }
        for (int j = 0; j <= n; j++) {
            similarityMatrix[0][j] = 0;
            traceMatrix[0][j] = Direction.LEFT;
        }

        // Fill matrices
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                boolean isMatch = querySequence.charAt(i - 1) == targetSequence.charAt(j - 1);
                int matchMismatch = similarityMatrix[i - 1][j - 1] + (isMatch ? matchScore : mismatchScore);
                int delete = similarityMatrix[i - 1][j] + indelScore;
                int insert = similarityMatrix[i][j - 1] + indelScore;
                similarityMatrix[i][j] = Math.max(0, Math.max(matchMismatch, Math.max(delete, insert)));

                // Determine traceback direction
                if (similarityMatrix[i][j] == matchMismatch) {
                    traceMatrix[i][j] = Direction.DIAGONAL;
                } else if (similarityMatrix[i][j] == delete) {
                    traceMatrix[i][j] = Direction.UP;
                } else if (similarityMatrix[i][j] == insert) {
                    traceMatrix[i][j] = Direction.LEFT;
                }
            }
        }

        return new InitializedAlignment(traceMatrix, similarityMatrix);
    }

    @Data
    private static class InitializedAlignment {
        AllignmentService.Direction[][] traceMatrix;
        int[][] similarityMatrix;

        public InitializedAlignment(Direction[][] traceMatrix, int[][] similarityMatrix) {
            this.traceMatrix = traceMatrix;
            this.similarityMatrix = similarityMatrix;
        }
    }
}