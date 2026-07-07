#!/bin/bash

# Params
DATASET_NAME="Acetobacter_pasteurianus_386B_uid214045_HF677570.ffn"
FIRST_N_CHARACTERS=500
MAX_NEIGHBORS=100000
MIN_SCORE_THRESHOLD=0
MATCH_SCORE=1
MISMATCH_SCORE=-1
INDEL_SCORE=-2
METHOD="global"
API_URL="http://localhost:3000/${METHOD}"

# Variable param dataset size
START=300
END=2500
INCREMENT=300
DATASET_SIZES=()

for ((i=$START; i<=$END; i+=$INCREMENT)); do
    DATASET_SIZES+=($i)
done

# Generating
generate_dna_sequence() {
    local length=$1
    local dna=""
    local chars=("A" "C" "G" "T")
    for ((i = 0; i < length; i++)); do
        dna+=${chars[RANDOM % 4]}
    done
    echo "$dna"
}

# output
OUTPUT_FILE="output/${METHOD}.csv"
echo "DatasetSize,AvgRuntime" > $OUTPUT_FILE

# Go through every dataset size
for dataset_size in "${DATASET_SIZES[@]}"; do
    echo "Testing with dataset size: $dataset_size"
    total_time=0
    num_tests=10

    # For every dataset size do 10 rounds
    for ((test = 1; test <= num_tests; test++)); do
        input_sequence=$(generate_dna_sequence ${FIRST_N_CHARACTERS})

        # create json payload
        json_payload=$(cat <<EOF
{
    "inputSequence": "$input_sequence",
    "datasetSpecification": {
        "datasetName": "$DATASET_NAME",
        "maxNumOfData": $dataset_size,
        "firstNCharacters": $FIRST_N_CHARACTERS
    },
    "algoSpecification": {
        "maxNeighbors": $MAX_NEIGHBORS,
        "minScoreThreshold": $MIN_SCORE_THRESHOLD,
        "matchScore": $MATCH_SCORE,
        "mismatchScore": $MISMATCH_SCORE,
        "indelScore": $INDEL_SCORE
    }
}
EOF
        )

        # Send rq
        response=$(curl -s -X POST $API_URL -H "Content-Type: application/json" -d "$json_payload")

        # Get execution time
        execution_time=$(echo "$response" | jq -r '.executionTime')
        if ! [[ $execution_time =~ ^[0-9]+(\.[0-9]+)?$ ]]; then
            echo "Error: Invalid executionTime in response: $response"
            exit 1
        fi

        total_time=$(echo "$total_time + $execution_time" | bc)

        echo "  Test $test: $execution_time s"
    done

    # Calculate avg
    avg_runtime=$(echo "scale=3; $total_time / $num_tests" | bc)
    echo "Average runtime for dataset size $dataset_size: $avg_runtime s"

    # Save to file
    echo "$dataset_size,$avg_runtime" >> $OUTPUT_FILE
done

echo "Done. To see results go to $OUTPUT_FILE file."