package vmm.dna.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@Service
public class Parser {
    public String parseTillFirstComment(String sequence) {
        String[] lines = sequence.split("\n");
        StringBuilder parsedSequence = new StringBuilder();

        boolean flagStartedWith = false;
        for (String line : lines) {
            // end reading - new comment hit
            if (line.startsWith(">") && flagStartedWith) {
                break;
            }
            // only lines without comment
            if (!line.startsWith(">")) {
                parsedSequence.append(line.trim());
            }
            // (first) comment triggered
            else {
                flagStartedWith = true;
            }
        }

        String result = parsedSequence.toString().toUpperCase();
        if (!result.matches("[AGCT]*")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only AGCT characters allowed.");
        }

        return result;
    }

    public List<String> parseAllData(String allData, int maxNumOfData, int firstNCharacters) {
        String[] lines = allData.split("\n");
        StringBuilder parsedSequence = new StringBuilder();
        List<String> toRet = new ArrayList<>();

        int linesCnt = 0;
        boolean flagFirst = true;
        for (String line : lines) {
            //ignore first
            if (line.startsWith(">") && flagFirst) {
                continue;
            }
            flagFirst = false;
            // end when linesCnt maxNumOfData reached
            if (linesCnt == maxNumOfData) {
                break;
            }
            // only lines without comment
            if (!line.startsWith(">")) {
                for (char ch : line.trim().toCharArray()) {
                    if (parsedSequence.length() == firstNCharacters) {
                        break;
                    }
                    parsedSequence.append(ch);
                }
            }
            // save and create new StringBuilder
            else {
                linesCnt++;
                toRet.add(parsedSequence.toString().toUpperCase());
                parsedSequence = new StringBuilder();
            }
        }
        if (!parsedSequence.isEmpty() && linesCnt < maxNumOfData) {
            toRet.add(parsedSequence.toString().toUpperCase());
        }

        if (!toRet.stream().allMatch(sequence -> sequence.matches("[AGCT]*"))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Problem with dataset - only AGCT characters allowed.");
        }

        return toRet;
    }
}
