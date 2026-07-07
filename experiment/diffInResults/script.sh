#!/bin/bash

# Params
DATASET_NAME="Acetobacter_pasteurianus_386B_uid214045_HF677570.ffn"
MAX_NUM_OF_DATA=1
FIRST_N_CHARACTERS=20
MAX_NEIGHBORS=40000
MIN_SCORE_THRESHOLD=0
MATCH_SCORE=1
MISMATCH_SCORE=-1
INDEL_SCORE=-2
GLOBAL_API_URL="http://localhost:3000/global"
LOCAL_API_URL="http://localhost:3000/local"
# From dataset Acetobacter_pasteurianus_386B_uid214045_HF677570 first 140 characters from first sequence
INIT_SEQ="ATGACAATCGGAGTGGACGA"

# Variable param dataset size
START=10
END=100
INCREMENT=10
SIMILARITY=()

for ((i=$START; i<=$END; i+=$INCREMENT)); do
    SIMILARITY+=($i)
done

# Change
change_dna_sequence() {
    local similirity=$1
    local dna=${INIT_SEQ}
    local chars=("A" "C" "G" "T")
    local operations=("delete" "insert" "substitute")

    # Calculate number of changes needed to match similarity
    local seq_length=${#dna}
    local num_changes=$((seq_length * (100 - similarity) / 100))

    for ((i=0; i<$num_changes; i++)); do
        local index=$((RANDOM % seq_length))
        local operation=${operations[RANDOM % ${#operations[@]}]}
        local new_char=${chars[RANDOM % ${#chars[@]}]}

        case $operation in
            "delete")
                dna="${dna:0:$index}${dna:$((index + 1))}"
                ;;
            "insert")
                dna="${dna:0:$index}${new_char}${dna:$index}"
                ;;
            "substitute")
                dna="${dna:0:$index}${new_char}${dna:$((index + 1))}"
                ;;
        esac
    done

    echo "$dna"
}

avg() {
    local data=($1)
    local sum=0
    local num=0
    local avg=0
    for length in $data; do
        sum=$((sum + length))
        num=$((num + 1))
    done
    if [ $num -gt 0 ]; then
        avg=$(echo "scale=3; $sum / $num" | bc)
    else
        avg=0
    fi
    echo $avg
} 


# Output
OUTPUT_FILE="output/table.md"
echo "| Úroveň podobnosti | Zkoumaná hodnota | Globální zarovnání | Lokální zarovnání |" > $OUTPUT_FILE
echo "| -- | -- | -- | -- |" >> $OUTPUT_FILE

# Go through every dataset size
for similarity in "${SIMILARITY[@]}"; do
    input_sequence=$(change_dna_sequence ${similarity})

    # create json payload
        json_payload=$(cat <<EOF
{
    "inputSequence": "$input_sequence",
    "datasetSpecification": {
        "datasetName": "$DATASET_NAME",
        "maxNumOfData": $MAX_NUM_OF_DATA,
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
    
        # Send rq on global
        global_response=$(curl -s -X POST $GLOBAL_API_URL -H "Content-Type: application/json" -d "$json_payload")

         # Get global results
        global_highest_score=$(echo "$global_response" | jq -r '.results[0].alignment.score // "N/A"')
        global_lowest_score=$(echo "$global_response" | jq -r '.results[-1].alignment.score // "N/A"')
        global_query_lengths=$(echo "$global_response" | jq -r '.results[].alignment.query | length')
        global_target_lengths=$(echo "$global_response" | jq -r '.results[].alignment.target | length')
        global_results_size=$(echo "$global_response" | jq '.results | length')

        global_query_avg_len=$(avg "$global_query_lengths")
        global_target_avg_len=$(avg "$global_target_lengths")
        
        # Send rq on local
        local_response=$(curl -s -X POST $LOCAL_API_URL -H "Content-Type: application/json" -d "$json_payload")

         # Get local results
        local_highest_score=$(echo "$local_response" | jq -r '.results[0].alignment.score // "N/A"')
        local_lowest_score=$(echo "$local_response" | jq -r '.results[-1].alignment.score // "N/A"')
        local_query_lengths=$(echo "$local_response" | jq -r '.results[].alignment.query | length')
        local_target_lengths=$(echo "$local_response" | jq -r '.results[].alignment.target | length')
        local_results_size=$(echo "$local_response" | jq '.results | length')

        local_query_avg_len=$(avg "$local_query_lengths")
        local_target_avg_len=$(avg "$local_target_lengths")

        echo "| ${similarity} | nejvyšší/nejnižší dosažené skóre | ${global_highest_score}/${global_lowest_score} | ${local_highest_score}/${local_lowest_score} |" >> $OUTPUT_FILE
        echo "| | průměrná velikost vstupní/výstupní sekvence | ${global_query_avg_len}/${global_target_avg_len} | ${local_query_avg_len}/${local_target_avg_len} |" >> $OUTPUT_FILE
        echo "| | počet výsledků | ${global_results_size} | ${local_results_size} |" >> $OUTPUT_FILE
done

echo "Done. To see results go to $OUTPUT_FILE file."