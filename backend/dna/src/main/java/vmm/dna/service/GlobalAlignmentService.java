package vmm.dna.service;

import lombok.Data;
import org.springframework.stereotype.Service;
import vmm.dna.model.AlgoInput;
import vmm.dna.model.Alignment;
import vmm.dna.model.AlignmentResult;

import java.util.ArrayList;
import java.util.List;

@Service
public class GlobalAlignmentService extends AllignmentService {
    public GlobalAlignmentService(Parser parser, FileService fileService) {
        super(parser, fileService);
    }

    /**
     * Global method: Needleman-Wunsch
     * - Scoring/substitution matrix won't be used because of lack of using weights
     * - Gap penalty (indel) will be used linear = n * g, where n is number and g is indel score
     * - In definition it can return multiple possible alignments for single query and target, this implementation will return only one.
     */
    @Override
    List<AlignmentResult> _algo(AlgoInput input) {
        List<AlignmentResult> results = new ArrayList<>();
        List<String> targetData = input.getTargetData();
        int threshold = input.getAlgoSpecification().getMinScoreThreshold();

        // For every target sequence compute its alignment
        for (String targetSequence : targetData) {
            InitializedAlignment initializedAlignment = createMatrices(input, targetSequence);
            if (initializedAlignment.score >= threshold) {
                Alignment possibleAlignment = traceBack(input.getQuerySequence(), targetSequence, initializedAlignment);
                possibleAlignment.setMismatchIndexes(getMismatchIndexes(possibleAlignment.getQuery(), possibleAlignment.getTarget()));
                results.add(new AlignmentResult(targetSequence, possibleAlignment));
            }
        }

        results.sort((r1, r2) -> Integer.compare(r2.getAlignment().getScore(), r1.getAlignment().getScore()));
        return results.stream().limit(input.getAlgoSpecification().getMaxNeighbors()).toList();
    }

    private Alignment traceBack(String querySequence, String targetSequence, InitializedAlignment initializedAlignment) {
        AllignmentService.Direction[][] traceMatrix = initializedAlignment.traceMatrix;
        int score = initializedAlignment.score;
        int m = querySequence.length();
        int n = targetSequence.length();

        // Init
        StringBuilder queryAlignment = new StringBuilder();
        StringBuilder targetAlignment = new StringBuilder();

        while (m > 0 || n > 0) {
            Direction direction = traceMatrix[m][n];
            if (m > 0 && n > 0 && direction == Direction.DIAGONAL) {
                queryAlignment.insert(0, querySequence.charAt(m - 1));
                targetAlignment.insert(0, targetSequence.charAt(n - 1));
                m--;
                n--;
            } else if (m > 0 && direction == Direction.UP) {
                queryAlignment.insert(0, querySequence.charAt(m - 1));
                targetAlignment.insert(0, "-");
                m--;
            } else {
                queryAlignment.insert(0, "-");
                targetAlignment.insert(0, targetSequence.charAt(n - 1));
                n--;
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
            similarityMatrix[i][0] = i * indelScore;
            traceMatrix[i][0] = Direction.UP;
        }
        for (int j = 0; j <= n; j++) {
            similarityMatrix[0][j] = j * indelScore;
            traceMatrix[0][j] = Direction.LEFT;
        }

        // Fill matrices
        for (int i = 1; i <= m; i++) {
            for (int j = 1; j <= n; j++) {
                // Similarity matrix
                boolean isMatch = querySequence.charAt(i - 1) == targetSequence.charAt(j - 1);
                int matchMismatch = similarityMatrix[i - 1][j - 1] +
                        (isMatch ? matchScore : mismatchScore);
                int delete = similarityMatrix[i - 1][j] + indelScore;
                int insert = similarityMatrix[i][j - 1] + indelScore;
                similarityMatrix[i][j] = Math.max(matchMismatch, Math.max(delete, insert));

                // Trace matrix (place where multiple paths are possible)
                Direction direction;
                if (similarityMatrix[i][j] == matchMismatch) {
                    direction = Direction.DIAGONAL;
                } else if (similarityMatrix[i][j] == delete) {
                    direction = Direction.UP;
                } else {
                    direction = Direction.LEFT;
                }
                traceMatrix[i][j] = direction;
            }
        }

        // Score
        int score = similarityMatrix[m][n];

        return new InitializedAlignment(traceMatrix, score);
    }

    @Data
    private static class InitializedAlignment {
        AllignmentService.Direction[][] traceMatrix;
        int score;

        public InitializedAlignment(Direction[][] traceMatrix, int score) {
            this.traceMatrix = traceMatrix;
            this.score = score;
        }
    }
}
