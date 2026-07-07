# DNA SEQUENCE SIMILARITY backend

This is backend for DNA sequence similarity project for NI-VMM course from CTU FIT developed by Aneta Potomská. Main part of this project is 
- implementation of **Needleman-Wunsch algorithm** (global alignment) and **Smith-Waterman algorithm** (local alignment). 
- parsing of provided dna sequence and database sequences.

More information contains [README.md in main folder](../../README.md) 

## Information

This is a [Spring Boot](https://spring.io/projects/spring-boot) project created
with [
`Spring Initializr`](https://start.spring.io/).

## Getting Started

First, run the development server:

```bash
./gradlew bootRun
```

*Note that gradle will be stuck on `80% EXECUTING`, this however doesn't mean that server is not running.*

## Endpoints

Open [http://localhost:3000](http://localhost:3000) with your browser to see the
result. Only available paths are:
| HTTP request | path | information |
| ------------ | ---- | ----------- |
| GET | `/dataset` | get all datasets name and content (=whole string containing file content) | 
| POST | `/global` | post request for calculation using global alignment | 
| POST | `/local` | post request for calculation using local alignment | 

## Request json for calulcation

Request for both `/global` and `/local` is the same json structure: 

```json
{
    "inputSequence": string,
    "datasetSpecification": {
        "datasetName": string,
        "maxNumOfData": number,
        "firstNCharacters": number,
    },
    "algoSpecification": {
        "maxNeighbors": number,
        "minScoreThreshold": number,
        "matchScore": number,
        "mismatchScore": number,
        "indelScore": number
    }
}
```