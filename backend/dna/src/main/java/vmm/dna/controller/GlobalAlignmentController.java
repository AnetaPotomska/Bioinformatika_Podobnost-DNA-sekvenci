package vmm.dna.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import vmm.dna.model.CalculateRequest;
import vmm.dna.model.CalculateResponse;
import vmm.dna.service.GlobalAlignmentService;

@RestController
@RequestMapping(path = "/global")
@CrossOrigin("http://localhost:8080")
public class GlobalAlignmentController {
    private final GlobalAlignmentService globalAlignmentService;

    public GlobalAlignmentController(GlobalAlignmentService globalAlignmentService) {
        this.globalAlignmentService = globalAlignmentService;
    }

    @PostMapping
    public ResponseEntity<CalculateResponse> calculate(@RequestBody CalculateRequest rq) throws ResponseStatusException {
        return ResponseEntity.ok(globalAlignmentService.calculate(rq));
    }
}
